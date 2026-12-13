// Modo Jogo online (WebRTC P2P via Trystero)
import { SalaXadrez } from '../net/sala-xadrez.js'
import { ChessEngine } from '../core/chess-engine.js'

export class ModoRemoto {
  constructor(opcoes) {
    this.nome = opcoes.nome || 'Jogador'
    this.codigo = opcoes.codigo || null
    this.corPreferida = opcoes.corPreferida || 'w'
    this.souCriador = opcoes.souCriador || false
    this.sala = null
    this.engine = new ChessEngine()
    this.minhaCor = null
    this.adversario = null
    this.latencia = null
    this.callbacks = {}
    this.pedidoEmpatePendente = false
    this.pedidoRematchPendente = false
    this._jogoIniciado = false
  }

  async iniciar() {
    this.sala = new SalaXadrez({
      codigo: this.codigo,
      nome: this.nome,
      souCriador: this.souCriador,
      corPreferida: this.corPreferida
    })

    this._ligarEventosSala()

    try {
      const { codigo, link } = await this.sala.entrar()
      this.callbacks.onConectado?.({ codigo, link })
      return { codigo, link }
    } catch (err) {
      this.callbacks.onErro?.(err.message)
      throw err
    }
  }

  _ligarEventosSala() {
    this.sala.addEventListener('entrou', (e) => {
      this.callbacks.onEntrou?.(e.detail)
    })

    this.sala.addEventListener('sala-atualizada', (e) => {
      const info = e.detail
      if (info?.cores) {
        // Usa a cor resolvida pelo SalaXadrez (inclui fallback p/ cliente)
        if (info.cor) this.minhaCor = info.cor
        else if (info.cores.w === this.sala.meuId) this.minhaCor = 'w'
        else if (info.cores.b === this.sala.meuId) this.minhaCor = 'b'
        this.callbacks.onCorAtribuida?.(this.minhaCor, info.cores)
      }
      if (info?.iniciado && !this._jogoIniciado) {
        this._jogoIniciado = true
        this.callbacks.onJogoIniciado?.()
      }
      // Sorteio de quem começa (compartilhado pelo dono).
      if (info.comeca) this.callbacks.onComecaDefinido?.(info.comeca)
    })

    this.sala.addEventListener('participantes', (e) => {
      const { lista } = e.detail
      this.adversario = lista.find(p => !p.eu) || null
      this.callbacks.onParticipantes?.(lista)
    })

    this.sala.addEventListener('jogo-atualizado', (e) => {
      const estado = e.detail
      if (estado) {
        // O estado completo (FEN + histórico) é aplicado pelo main em
        // onJogoAtualizado. Não mexer no engine aqui: carregarFen apagava
        // o histórico e podia deixar a UI dessincronizada.
        this.callbacks.onJogoAtualizado?.(estado)
        this._verificarFimDeJogo(estado)
      }
    })

    this.sala.addEventListener('comando-recebido', (e) => {
      const { tipo, lance, fen, mensagem, de } = e.detail
      this._tratarComando(tipo, { lance, fen, mensagem, de })
    })

    this.sala.addEventListener('adversario-saiu', () => {
      this.latencia = null
      this.callbacks.onLatencia?.(null)
      this.callbacks.onAdversarioSaiu?.()
    })

    // Latência real (ping/pong) medida pela sala.
    this.sala.addEventListener('latencia', (e) => {
      this.latencia = e.detail
      this.callbacks.onLatencia?.(e.detail)
    })

    this.sala.addEventListener('falha-conexao', (e) => {
      this.callbacks.onFalhaConexao?.(e.detail)
    })

    this.sala.addEventListener('relay-falhou', () => {
      this.callbacks.onRelayFalhou?.()
    })

    this.sala.addEventListener('erro', (e) => {
      this.callbacks.onErro?.(e.detail?.message || 'Erro na sala')
    })

    this.sala.addEventListener('saiu', () => {
      this.callbacks.onSaiu?.()
    })
  }

  _tratarComando(tipo, dados) {
    switch (tipo) {
      case 'lance':
        if (dados.lance && dados.fen) {
          this.callbacks.onLanceAdversario?.(dados.lance)
        }
        break
      case 'pedir-empate':
        this.pedidoEmpatePendente = true
        this.callbacks.onPedidoEmpate?.()
        break
      case 'aceitar-empate':
        this.callbacks.onEmpateAceito?.()
        break
      case 'recusar-empate':
        this.pedidoEmpatePendente = false
        this.callbacks.onEmpateRecusado?.()
        break
      case 'desistir':
        this.callbacks.onAdversarioDesistiu?.()
        break
      case 'pedir-rematch':
        this.pedidoRematchPendente = true
        this.callbacks.onPedidoRematch?.()
        break
      case 'chat':
        this.callbacks.onChat?.(dados.mensagem, dados.de)
        break
    }
  }

  // Fazer um lance (chamado pela UI)
  async tentarLance(origem, destino, promocao) {
    if (this.engine.fimDeJogo) return false
    if (this.engine.turno !== this.minhaCor) return false

    const lance = this.engine.tentarLance(origem, destino, promocao)
    if (!lance) return false

    // Publicar estado atualizado
    const novoEstado = this.engine.serializar()
    await this.sala.publicarLance(lance, novoEstado)

    this.callbacks.onLanceFeito?.(lance, novoEstado)
    this._verificarFimDeJogo(novoEstado)
    return true
  }

  _verificarFimDeJogo(estado) {
    if (estado.xequeMate) {
      const vencedor = estado.turno === this.minhaCor ? 'Adversário' : 'Você'
      this.callbacks.onFimDeJogo?.({ tipo: 'xeque-mate', vencedor, resultado: estado.resultado })
    } else if (estado.afogamento || estado.empate) {
      this.callbacks.onFimDeJogo?.({ tipo: 'empate', vencedor: 'Empate', resultado: '1/2-1/2' })
    }
  }

  // Ações de jogo
  async pedirEmpate() {
    await this.sala.pedirEmpate()
  }

  async aceitarEmpate() {
    this.pedidoEmpatePendente = false
    await this.sala.aceitarEmpate()
  }

  async recusarEmpate() {
    this.pedidoEmpatePendente = false
    await this.sala.recusarEmpate()
  }

  async desistir() {
    await this.sala.desistir()
    this.callbacks.onFimDeJogo?.({ tipo: 'desistencia', vencedor: 'Adversário', resultado: this.minhaCor === 'w' ? '0-1' : '1-0' })
  }

  async pedirRematch() {
    await this.sala.pedirRematch()
  }

  async aceitarRematch() {
    this.pedidoRematchPendente = false
    // Reiniciar motor local
    this.engine = new ChessEngine()
    // Notificar sala para reiniciar (precisa implementar no SalaXadrez)
    await this.sala.enviarComando('aceitar-rematch')
    this.callbacks.onRematchAceito?.()
  }

  async enviarChat(mensagem) {
    await this.sala.enviarChat(mensagem)
    this.callbacks.onChat?.(mensagem, this.sala.meuId, true) // próprio
  }

  on(evento, callback) {
    this.callbacks[evento] = callback
  }

  async sair() {
    if (this.sala) {
      await this.sala.sair()
      this.sala = null
    }
  }

  get turno() { return this.engine.turno }
  get fimDeJogo() { return this.engine.fimDeJogo }
  get fen() { return this.engine.fen }
  get ehMinhaVez() { return this.engine.turno === this.minhaCor }
  get jogoIniciado() { return this.sala?.salaInfo?.get()?.iniciado || false }
  get comeca() { return this.sala?.salaInfo?.get()?.comeca || null }
}