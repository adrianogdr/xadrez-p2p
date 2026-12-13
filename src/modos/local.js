// Modo Jogo local (Hotseat - dois jogadores no mesmo computador)
import { ChessEngine } from '../core/chess-engine.js'

export class ModoLocal {
  constructor() {
    this.engine = new ChessEngine()
    this.callbacks = {}
  }

  iniciar() {
    this.engine = new ChessEngine()
    this.callbacks.onNovaPartida?.(this.engine.serializar())
  }

  tentarLance(origem, destino, promocao) {
    if (this.engine.fimDeJogo) return false

    const lance = this.engine.tentarLance(origem, destino, promocao)
    if (!lance) return false

    this.callbacks.onLanceFeito?.(lance, this.engine.serializar())
    this._verificarFimDeJogo()
    return true
  }

  _verificarFimDeJogo() {
    if (this.engine.xequeMate) {
      const vencedor = this.engine.turno === 'w' ? 'Pretas' : 'Brancas'
      this.callbacks.onFimDeJogo?.({ tipo: 'xeque-mate', vencedor, resultado: this.engine.resultado })
    } else if (this.engine.afogamento) {
      this.callbacks.onFimDeJogo?.({ tipo: 'afogamento', vencedor: 'Empate', resultado: '1/2-1/2' })
    } else if (this.engine.empate) {
      this.callbacks.onFimDeJogo?.({ tipo: 'empate', vencedor: 'Empate', resultado: '1/2-1/2' })
    }
  }

  on(evento, callback) {
    this.callbacks[evento] = callback
  }

  novaPartida() {
    this.engine = new ChessEngine()
    this.callbacks.onNovaPartida?.(this.engine.serializar())
  }

  desfazer() {
    if (this.engine.metadeMovimento > 0) {
      this.engine.desfazer()
      this.callbacks.onLanceFeito?.(null, this.engine.serializar())
    }
  }

  // Para compatibilidade com interface unificada
  get turno() { return this.engine.turno }
  get fimDeJogo() { return this.engine.fimDeJogo }
  get fen() { return this.engine.fen }
}