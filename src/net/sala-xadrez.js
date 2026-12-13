// Sala de Xadrez P2P — adaptado do screenshare-web/sala.js
// Usa Trystero (v0.27+) para WebRTC + signaling (Nostr relays)
import { joinRoom } from 'trystero'
import { APP_ID, MAX_PARTICIPANTES, TURN_CONFIG, normalizarCodigo, gerarCodigo, linkDaSala } from '../config.js'

const PERFIL_INICIAL = Object.freeze({
  nome: '',
  cor: null, // 'w' | 'b' | null
  pronto: false
})

// Medição de latência: um ping a cada 5 s, respondido na hora pelo outro lado.
const INTERVALO_PING_MS = 5000
const MAX_PINGS_PENDENTES = 6

export class SalaXadrez extends EventTarget {
  constructor({ codigo, nome, souCriador = false, corPreferida = 'w' }) {
    super()
    this.codigo = normalizarCodigo(codigo) || gerarCodigo()
    this.nome = nome
    this.souCriadorInicial = souCriador
    this.corPreferida = corPreferida // cor que eu quero jogar
    this.corAtribuida = null // 'w' | 'b' - definida pela sala

    this.room = null
    this.self = null
    this.perfil = null
    this.estadoJogo = null // estado sincronizado do tabuleiro
    this.comando = null // ações: lance, empate, desistir, rematch
    this.salaInfo = null // info da sala: dono, limite, corAtribuida
    this.ping = null // ação de ping/pong para medir a latência real
    this.latencia = null // último RTT medido em ms
    this.pingSeq = 0
    this.pingsPendentes = new Map()
    this.pingTimer = null

    this.saindo = false
    this.timers = new Set()
  }

  get eu() { return this.self }
  get meuId() { return this.self?.userId }
  get souDono() { return this.salaInfo?.get()?.dono === this.meuId }

  get totalParticipantes() {
    if (!this.room) return 0
    const users = this.room.getUsers()
    return Object.keys(users).length
  }

  get podeComecar() {
    return this.totalParticipantes === 2
  }

  get jogadorBrancas() {
    const info = this.salaInfo?.get()
    if (!info?.cores) return null
    return info.cores.w
  }

  get jogadorPretas() {
    const info = this.salaInfo?.get()
    if (!info?.cores) return null
    return info.cores.b
  }

  // Minha cor atribuída
  get minhaCor() {
    return this.corAtribuida
  }

  async entrar() {
    const config = {
      appId: APP_ID,
      relayConfig: {
        urls: [
          'wss://relay.damus.io',
          'wss://nostr.wine',
          'wss://relay.nostr.band',
          'wss://nostr.mom'
        ],
        redundancy: 3
      },
      turnConfig: TURN_CONFIG.length ? TURN_CONFIG : undefined
    }

    console.log('[SalaXadrez] Conectando à sala:', this.codigo)
    this.room = joinRoom(config, this.codigo)

    // Timeout para room.ready
    const readyPromise = this.room.ready
    const timeoutPromise = new Promise((_, reject) => 
      setTimeout(() => reject(new Error('Timeout: room.ready > 30s')), 30000)
    )
    
    try {
      await Promise.race([readyPromise, timeoutPromise])
      console.log('[SalaXadrez] room.ready resolvido')
    } catch (e) {
      console.error('[SalaXadrez] Erro no room.ready:', e)
      throw e
    }

    this.self = await this.room.getSelf()
    console.log('[SalaXadrez] getSelf():', this.self?.userId)

    // Namespaces
    this.perfil = this.room.makeUserState('perfil', { ...PERFIL_INICIAL })
    this.estadoJogo = this.room.makeState('jogo')
    this.comando = this.room.makeAction('comando')
    this.salaInfo = this.room.makeState('sala', { dono: null, cores: {}, iniciado: false })
    this.ping = this.room.makeAction('ping')

    // Tratamento de erros
    this.room.onError((erro) => this._tratarErro(erro))

    // Publicar meu perfil
    await this.perfil.set({ ...PERFIL_INICIAL, nome: this.nome, cor: this.corPreferida })
    console.log('[SalaXadrez] Perfil publicado')

    // Dono define atribuição de cores
    if (this.souCriadorInicial && !this.salaInfo.get()?.dono) {
      await this._definirDonosECores()
    }

    this._ligarEventos()
    this._emitir('entrou', { codigo: this.codigo, link: linkDaSala(this.codigo) })

    return { codigo: this.codigo, link: linkDaSala(this.codigo) }
  }

  async _definirDonosECores() {
    const users = this.room.getUsers()
    const outrosIds = Object.keys(users).filter(id => id !== this.meuId)
    const todosIds = [this.meuId, ...outrosIds]

    // Atribuir cores: criador pega sua preferida, outro pega a restante
    const cores = {}
    cores[this.corPreferida] = this.meuId
    cores[this.corPreferida === 'w' ? 'b' : 'w'] = outrosIds[0] || null

    await this.salaInfo.set({
      dono: this.meuId,
      cores,
      iniciado: false
    })

    // Definir minha cor localmente já que o onChange ainda não está registrado
    this.corAtribuida = this.corPreferida
  }

  _ligarEventos() {
    // Mudança na info da sala (cores, dono, iniciado, comeca)
    this.salaInfo.onChange(() => {
      const info = this.salaInfo.get()
      if (info?.cores) {
        // Descobrir minha cor diretamente
        if (info.cores.w === this.meuId) this.corAtribuida = 'w'
        else if (info.cores.b === this.meuId) this.corAtribuida = 'b'
        // Cliente: cor não atribuída ainda (criador definiu como null).
        // Determina a cor oposta à do criador/dono.
        else if (!this.souCriadorInicial && info.dono) {
          if (info.cores.w === info.dono) this.corAtribuida = 'b'
          else if (info.cores.b === info.dono) this.corAtribuida = 'w'
        }
      }
      this._emitir('sala-atualizada', { ...info, cor: this.corAtribuida })
      // Quando os dois estão na sala, o dono sorteia quem começa.
      this.#tentarSortearInicio()
    }, { replay: true })

    // Estado do jogo sincronizado
    this.estadoJogo.onChange((estado) => {
      if (estado) this._emitir('jogo-atualizado', estado)
    }, { replay: true })

    // Participantes - onUserJoin/onUserLeave para usuários (com replay para late join)
    this.room.onUserJoin(() => {
      this._emitirParticipantes()
      this._medirPing?.()
      this.#tentarSortearInicio()
    }, { replay: true })
    this.room.onUserLeave(() => {
      this.latencia = null
      this._emitirParticipantes()
      this._emitir('adversario-saiu')
    })

    // Comandos do adversário - usar onMessage do makeAction
    this.comando.onMessage((data, context) => {
      if (!data) return
      // Ignorar próprios comandos (echo)
      if (context.userId === this.meuId) return
      this._emitir('comando-recebido', { ...data, de: context.userId })
    })

    // Latência real: quem envia guarda a hora local; o outro lado responde na
    // hora com o mesmo id, e o RTT é calculado com UM relógio só (não depende
    // de os dois aparelhos estarem sincronizados).
    this.ping.onMessage((dados, contexto) => {
      if (!dados) return
      if (dados.tipo === 'ping') {
        this.ping
          .send({ tipo: 'pong', id: dados.id }, { target: contexto.peerId })
          .catch(() => { /* conexão caiu: ignora */ })
        return
      }
      if (dados.tipo !== 'pong') return
      const enviadoEm = this.pingsPendentes.get(dados.id)
      if (enviadoEm === undefined) return
      this.pingsPendentes.delete(dados.id)
      const ms = Math.round(performance.now() - enviadoEm)
      if (!Number.isFinite(ms) || ms < 0 || ms > 60000) return
      this.latencia = ms
      this._emitir('latencia', ms)
    })
    this._iniciarPing()

    // Streams de vídeo não usadas
    this.room.onPeerStream(() => {}, { replay: true })
  }

  // Dono sorteia qual COR começa quando os dois jogadores estão na sala.
  // O resultado é gravado em salaInfo (estado compartilhado), então ambos
  // veem o mesmo sorteio.
  #tentarSortearInicio() {
    if (!this.souCriadorInicial || this.saindo || !this.salaInfo || !this.room) return
    const info = this.salaInfo.get() || {}
    if (info.comeca) return // já sorteado
    const total = Object.keys(this.room.getUsers()).length + 1
    if (total < 2) return
    const comeca = Math.random() < 0.5 ? 'w' : 'b'
    const novo = { ...this.salaInfo.get(), comeca, sorteioFeito: true, iniciado: true }
    this.salaInfo.set(novo)
      .then(() => {
        this._emitir('sala-atualizada', { ...novo, cor: this.corAtribuida })
        this._emitirParticipantes()
      })
      .catch(() => { /* ignora falha; tentará de novo no próximo evento */ })
  }

  _emitirParticipantes() {
    if (!this.room || !this.self) return
    const info = this.salaInfo.get()
    const users = this.room.getUsers()
    const lista = [{
      id: this.self.userId,
      nome: this.nome,
      cor: this.corAtribuida,
      eu: true,
      pronto: this.meuPerfil.pronto
    }]
    for (const [userId, userInfo] of Object.entries(users)) {
      if (userId === this.meuId) continue
      const perfil = this.perfil.get(userId) || {}
      lista.push({
        id: userId,
        nome: perfil.nome || `Jogador ${String(userId).slice(-4).toUpperCase()}`,
        cor: info?.cores?.w === userId ? 'w' : info?.cores?.b === userId ? 'b' : null,
        eu: false,
        pronto: perfil.pronto || false
      })
    }
    this._emitir('participantes', { lista, total: this.totalParticipantes })
  }

  get meuPerfil() {
    return { ...PERFIL_INICIAL, ...(this.perfil?.get() ?? {}) }
  }

  // === Ações do jogo ===

  // Publicar lance (chamado por quem fez o lance)
  async publicarLance(lance, novoEstado) {
    if (!this.estadoJogo) return
    await this.estadoJogo.set(novoEstado)
    // Também envia via comando para notificação imediata
    await this.comando.send({ tipo: 'lance', lance, fen: novoEstado.fen })
  }

  // Enviar comando genérico
  async enviarComando(tipo, payload = {}) {
    await this.comando.send({ tipo, ...payload })
  }

  // Pedir empate
  async pedirEmpate() {
    await this.enviarComando('pedir-empate')
  }

  // Aceitar empate
  async aceitarEmpate() {
    await this.enviarComando('aceitar-empate')
  }

  // Recusar empate
  async recusarEmpate() {
    await this.enviarComando('recusar-empate')
  }

  // Desistir
  async desistir() {
    await this.enviarComando('desistir')
  }

  // Rematch
  async pedirRematch() {
    await this.enviarComando('pedir-rematch')
  }

  // Marcar como pronto (para início)
  async definirPronto(pronto) {
    await this.perfil.set({ ...this.meuPerfil, pronto })
  }

  // Chat
  async enviarChat(mensagem) {
    await this.enviarComando('chat', { mensagem })
  }

  // === Utilitários ===

  _iniciarPing() {
    if (this.pingTimer) return
    const medir = () => {
      if (this.saindo || !this.room || !this.ping) return
      const peers = Object.keys(this.room.getPeers?.() || {})
      if (!peers.length) return
      const id = ++this.pingSeq
      this.pingsPendentes.set(id, performance.now())
      // Se algum pong se perder, não deixa pendências acumularem.
      if (this.pingsPendentes.size > MAX_PINGS_PENDENTES) {
        const maisAntigo = this.pingsPendentes.keys().next().value
        this.pingsPendentes.delete(maisAntigo)
      }
      this.ping.send({ tipo: 'ping', id }, { target: peers }).catch(() => {
        this.pingsPendentes.delete(id)
      })
    }
    medir()
    this._medirPing = medir
    this.pingTimer = setInterval(medir, INTERVALO_PING_MS)
  }

  _emitir(tipo, detalhe) {
    this.dispatchEvent(new CustomEvent(tipo, { detail: detalhe }))
  }

  _tratarErro(erro) {
    console.warn('[sala] erro', erro)
    this._emitir('erro', erro)

    if (erro.code === 'room-full') {
      this._emitir('sala-cheia')
    } else if (erro.code === 'peer-connect-failed') {
      const peers = this.room?.getPeers()
      const peer = peers?.[erro.peerId]
      const userId = peer?.userId || null
      this._emitir('falha-conexao', {
        peerId: erro.peerId,
        userId,
        nome: userId ? this.nomeDoUsuario(userId) : '',
        codigo: String(userId || erro.peerId || '').slice(-4).toUpperCase(),
        turnConfigurado: erro.turnConfigured
      })
    } else if (erro.code === 'relay-failed') {
      this._emitir('relay-falhou')
    }
  }

  nomeDoUsuario(userId) {
    if (!userId) return 'Convidado'
    if (userId === this.meuId) return this.nome
    const perfil = this.perfil?.get(userId)
    const nome = perfil?.nome?.trim()
    return nome || `Convidado ${String(userId).slice(-4).toUpperCase()}`
  }

  async sair() {
    if (this.saindo) return
    this.saindo = true

    for (const id of this.timers) clearTimeout(id)
    this.timers.clear()
    if (this.pingTimer) {
      clearInterval(this.pingTimer)
      this.pingTimer = null
    }
    this.pingsPendentes.clear()
    this.latencia = null

    const room = this.room
    this.room = null
    this.self = null

    if (room) {
      try { await room.leave() } catch (e) { console.warn('[sala] leave falhou', e) }
    }

    this._emitir('saiu')
  }
}