// Modo Solo vs IA — Stockfish WASM rodando em Web Worker (UCI).
import { ChessEngine } from '../core/chess-engine.js'
import { NIVEIS_IA } from '../config.js'

// Tempo de "respirar" entre a sua jogada e a resposta da CPU.
//
// A peça leva 550ms para chegar ao destino (DURACAO_MOVIMENTO no main.js) e o
// aviso "Vez do computador" só aparece depois disso, ficando ~1,1s na tela.
// Com 250ms a CPU disparava o lance ANTES de o aviso terminar, então as duas
// mensagens praticamente se sobrepunham e a partida corria em velocidade de
// máquina.
//
// 3s deixava o aviso completo na tela e uma pausa confortável antes da
// resposta. O tempo que o Stockfish gasta pensando (movetime, por nível) vem
// DEPOIS disso, então a sensação total fica: seu lance → 0,55s → "Vez do
// computador" (~2,4s na tela) → lance da CPU → "Sua vez".
// Ajuste fino: 1500 ainda é rápido de ler, 3000 é o que está no ar.
const ESPERA_IA_MS = 3000

// Posição inicial com as pretas a mover — usada quando o sorteio define que
// as pretas começam (o app já faz o mesmo no modo online).
const FEN_INICIAL_PRETO = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR b KQkq - 0 1'

export class ModoSolo {
  constructor(opcoes) {
    this.comeca = opcoes.comeca === 'b' ? 'b' : 'w'
    this.engine = this.comeca === 'b'
      ? new ChessEngine(FEN_INICIAL_PRETO)
      : new ChessEngine()
    this.nivelIA = opcoes.nivel || 10
    this.corHumano = opcoes.corHumano || 'w' // 'w' | 'b'
    this.corIA = this.corHumano === 'w' ? 'b' : 'w'
    this.iaPensando = false
    this.worker = null
    this.callbacks = {}
    this._nivelAplicado = null
    this._aoPronto = null
    this._pronto = false
    this._primeiroLancePendente = false
    // Geração da partida: sobe a cada desfazer. O Stockfish roda num worker e
    // um "bestmove" pedido antes do desfazer ainda pode chegar depois; se for
    // aplicado numa posição que já não existe, o tabuleiro quebra. Comparando
    // a geração, a resposta velha é descartada.
    this._geracao = 0
  }

  async iniciar() {
    if (this.worker) this.destruir()

    // O stockfish-lite.js já é um worker completo: recebe comandos UCI por
    // postMessage e devolve as linhas do motor. Ele mesmo localiza o .wasm
    // ao lado do próprio arquivo (public/vendor/stockfish-lite.wasm).
    const url = `${import.meta.env.BASE_URL}vendor/stockfish-lite.js`
    this.worker = new Worker(url)

    this.worker.onerror = (event) => {
      const mensagem = event?.message || 'Falha ao carregar o Stockfish'
      this.iaPensando = false
      this.callbacks.onIaErro?.(mensagem)
    }

    this.worker.onmessage = (e) => {
      try {
        this._tratarWorker(e.data)
      } catch (erro) {
        // Um erro inesperado no processamento não pode congelar a partida.
        this.iaPensando = false
        this.callbacks.onIaErro?.(erro?.message || 'Erro ao processar a resposta da IA')
      }
    }

    await new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        this._aoPronto = null
        reject(new Error('O Stockfish demorou demais para iniciar'))
      }, 30000)

      this._aoPronto = (msg) => {
        if (msg !== 'readyok') return
        clearTimeout(timeout)
        this._aoPronto = null
        resolve()
      }

      this.worker.postMessage('uci')
      this.worker.postMessage('isready')
    })

    // A IA só abre a partida depois que o sorteio de quem começa termina
    // (o main chama pedirPrimeiroLance após esconder o overlay).
    this._pronto = true
    this._tentarPrimeiroLance()
  }

  // Chamado pelo main quando o overlay do sorteio sai da tela. Se a vez é da
  // IA (porque o sorteio deu a cor dela), ela faz o primeiro lance; se for do
  // humano, nada acontece e ele começa normalmente.
  pedirPrimeiroLance() {
    this._primeiroLancePendente = true
    this._tentarPrimeiroLance()
  }

  _tentarPrimeiroLance() {
    if (!this._pronto || !this._primeiroLancePendente) return
    if (this.comeca !== this.corIA || this.engine.fimDeJogo) {
      this._primeiroLancePendente = false
      return
    }
    this._primeiroLancePendente = false
    setTimeout(() => this._lanceIA(), 450)
  }

  _enviar(comando) {
    this.worker?.postMessage(comando)
  }

  _tratarWorker(msg) {
    if (typeof msg !== 'string') return

    if (this._aoPronto) {
      this._aoPronto(msg)
      return
    }

    if (msg.startsWith('bestmove')) {
      const uci = msg.split(/\s+/)[1]
      if (uci && uci !== '(none)') {
        // Resposta de um pensamento anterior ao último desfazer: ignora. A
        // geração é comparada com a do PEDIDO, não com a de agora.
        if (this._geracaoPedido !== this._geracao) {
          this.iaPensando = false
          return
        }
        this._aplicarLanceIA(uci)
      } else {
        this.iaPensando = false
      }
      return
    }

    const info = msg.match(/^info\s+depth\s+(\d+).*?score\s+(cp|mate)\s+(-?\d+)/)
    if (info && this.iaPensando) {
      const depth = Number(info[1])
      const valor = Number(info[3])
      const score = info[2] === 'cp' ? valor / 100 : (valor > 0 ? 99 : -99)
      this.callbacks.onIaPensando?.({ depth, score })
    }
  }

  _definirNivel(nivel) {
    if (this._nivelAplicado === nivel) return
    // Skill Level do Stockfish vai de 0 a 20
    const skill = Math.min(20, Math.max(0, Math.floor((nivel - 1) * 20 / 19)))
    this._enviar(`setoption name Skill Level value ${skill}`)
    this._nivelAplicado = nivel
  }

  async _lanceIA() {
    if (!this.worker || this.iaPensando || this.engine.fimDeJogo) return
    if (this.engine.turno !== this.corIA) return

    this.iaPensando = true
    this.callbacks.onIaComecou?.()

    // Marca a geração deste pedido: se a pessoa desfizer enquanto o Stockfish
    // pensa, a resposta chega com essa marca velha e é descartada.
    this._geracaoPedido = this._geracao
    this._definirNivel(this.nivelIA)
    const cfg = NIVEIS_IA[this.nivelIA - 1]
    this._enviar(`position fen ${this.engine.fen}`)
    this._enviar(`go movetime ${cfg?.movetime || 700}`)
  }

  _aplicarLanceIA(uci) {
    // Sempre libera a flag antes de qualquer coisa: um erro aqui não pode
    // deixar `iaPensando` preso e travar a sua vez para o resto da partida.
    this.iaPensando = false

    const origem = uci.slice(0, 2)
    const destino = uci.slice(2, 4)
    const promocao = uci[4] || 'q'

    let lance = this.engine.tentarLance(origem, destino, promocao)
    if (!lance) {
      // Acontece se o Stockfish devolver um UCI inválido (posição
      // dessincronizada). Nunca deixa a partida travada: avisa e joga o
      // primeiro lance legal disponível como emergência.
      const legais = this.engine.todosLancesLegais()
      this.callbacks.onIaErro?.(
        `A IA devolveu um lance inválido (${uci}); usando um lance legal de emergência.`
      )
      const emergencia = legais[0]
      if (!emergencia) return
      lance = this.engine.tentarLance(
        emergencia.from,
        emergencia.to,
        emergencia.promotion || 'q'
      )
    }

    if (!lance) {
      this.callbacks.onIaErro?.('A IA não conseguiu concluir a jogada.')
      return
    }

    this.callbacks.onLanceFeito?.(lance, this.engine.serializar())
    this._verificarFimDeJogo()

    if (!this.engine.fimDeJogo) {
      this.callbacks.onTurnoHumano?.()
    }
  }

  // Lance do humano
  tentarLanceHumano(origem, destino, promocao) {
    if (this.engine.fimDeJogo) return false
    if (this.engine.turno !== this.corHumano) return false

    // Não deveria acontecer, mas se a flag "pensando" ficou presa de uma
    // resposta perdida da IA, libera a sua vez em vez de bloquear a jogada.
    if (this.iaPensando) {
      this.iaPensando = false
      this.callbacks.onIaErro?.('A IA não respondeu a tempo; liberando a sua vez.')
    }

    const lance = this.engine.tentarLance(origem, destino, promocao)
    if (!lance) return false

    this.callbacks.onLanceFeito?.(lance, this.engine.serializar())
    this._verificarFimDeJogo()

    // IA responde
    if (!this.engine.fimDeJogo) {
      setTimeout(() => this._lanceIA(), ESPERA_IA_MS)
    }
    return true
  }

  /**
   * Volta jogadas contra a CPU. Sem limite: dá para voltar a partida inteira
   * pelo histórico, lance por lance.
   *
   * Regra: depois do desfazer a vez tem que ser SUA. Se agora é a sua vez, o
   * último lance foi da CPU, então voltam DOIS (o dela e o seu anterior). Se
   * agora é a vez da CPU, o último lance foi o seu, então volta UM.
   *
   * Se a CPU estiver pensando, a resposta pendente é descartada (a geração
   * sobe) e o desfazer é imediato.
   */
  desfazerLanceHumano() {
    if (!this.engine) return false

    // Nada feito ainda, ou só a abertura da IA (sorteio de quem começa):
    // não existe lance seu para voltar.
    if (!this._temLanceHumano()) return false

    const minhaVez = this.engine.turno === this.corHumano
    const voltar = minhaVez ? 2 : 1
    if (this.engine.historico.length < voltar) return false

    this._geracao += 1
    this.iaPensando = false

    for (let i = 0; i < voltar; i++) {
      if (!this.engine.desfazer()) break
    }

    // lance = null: o main redesenha o tabuleiro sem animação de lance.
    const estado = this.engine.serializar()
    this.callbacks.onLanceFeito?.(null, estado)
    this.callbacks.onTurnoHumano?.()
    return true
  }

  /** Dá para desfazer agora? (usado pelo botão) */
  get podeDesfazer() {
    if (!this.engine || !this._temLanceHumano()) return false
    const minhaVez = this.engine.turno === this.corHumano
    return this.engine.historico.length >= (minhaVez ? 2 : 1)
  }

  _temLanceHumano() {
    return Boolean(
      this.engine?.historico?.some((lance) => lance.color === this.corHumano)
    )
  }

  _verificarFimDeJogo() {
    if (this.engine.xequeMate) {
      const vencedor = this.engine.turno === this.corHumano ? 'IA' : 'Você'
      this.callbacks.onFimDeJogo?.({ tipo: 'xeque-mate', vencedor, resultado: this.engine.resultado })
    } else if (this.engine.afogamento) {
      this.callbacks.onFimDeJogo?.({ tipo: 'afogamento', vencedor: 'Empate', resultado: '1/2-1/2' })
    } else if (this.engine.empate) {
      this.callbacks.onFimDeJogo?.({ tipo: 'empate', vencedor: 'Empate', resultado: '1/2-1/2' })
    }
  }

  // Callbacks
  on(evento, callback) {
    this.callbacks[evento] = callback
  }

  // Definir nível da IA (1-20)
  setNivel(nivel) {
    this.nivelIA = Math.max(1, Math.min(20, nivel))
  }

  // Nova partida
  novaPartida(corHumano = null) {
    if (corHumano !== null) {
      this.corHumano = corHumano
      this.corIA = this.corHumano === 'w' ? 'b' : 'w'
    }
    this.engine = this.comeca === 'b'
      ? new ChessEngine(FEN_INICIAL_PRETO)
      : new ChessEngine()
    this.iaPensando = false
    this._primeiroLancePendente = this.comeca === this.corIA
    this.callbacks.onNovaPartida?.(this.engine.serializar())

    this._tentarPrimeiroLance()
  }

  destruir() {
    if (this.worker) {
      try { this.worker.postMessage('quit') } catch { /* ignora */ }
      try { this.worker.terminate() } catch { /* ignora */ }
    }
    this.worker = null
    this.iaPensando = false
  }
}
