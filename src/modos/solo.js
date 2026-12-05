// Modo Solo vs IA
import { ChessEngine } from '../core/chess-engine.js'

export class ModoSolo {
  constructor(opcoes) {
    this.engine = new ChessEngine()
    this.nivelIA = opcoes.nivel || 10
    this.corHumano = opcoes.corHumano || 'w' // 'w' | 'b'
    this.corIA = this.corHumano === 'w' ? 'b' : 'w'
    this.iaPensando = false
    this.worker = null
    this.callbacks = {}
  }

  async iniciar() {
    // Iniciar worker do Stockfish
    this.worker = new Worker(new URL('../core/stockfish-worker.js', import.meta.url), { type: 'module' })
    this.worker.onmessage = (e) => this._tratarWorker(e.data)
    this.worker.postMessage({ type: 'init' })
    await new Promise(r => this.worker.onmessage = (e) => { if (e.data.type === 'pronto') r() })

    // Se IA joga de brancas, fazer primeiro lance
    if (this.corIA === 'w') {
      setTimeout(() => this._lanceIA(), 500)
    }
  }

  _tratarWorker(msg) {
    const { type, payload } = msg
    switch (type) {
      case 'melhorLance':
        this._aplicarLanceIA(payload.uci)
        break
      case 'erro':
        console.error('Erro Stockfish:', payload.message)
        this.iaPensando = false
        this.callbacks.onIaErro?.(payload.message)
        break
      case 'info':
        this.callbacks.onIaPensando?.(payload)
        break
    }
  }

  async _lanceIA() {
    if (this.iaPensando || this.engine.fimDeJogo) return
    if (this.engine.turno !== this.corIA) return

    this.iaPensando = true
    this.callbacks.onIaComecou?.()

    this.worker.postMessage({
      type: 'melhorLance',
      payload: { fen: this.engine.fen, nivel: this.nivelIA, requestId: Date.now() }
    })
  }

  _aplicarLanceIA(uci) {
    const origem = uci.slice(0, 2)
    const destino = uci.slice(2, 4)
    const promocao = uci[4] || 'q'

    const lance = this.engine.tentarLance(origem, destino, promocao)
    if (lance) {
      this.iaPensando = false
      this.callbacks.onLanceFeito?.(lance, this.engine.serializar())
      this._verificarFimDeJogo()

      // Se não acabou, notificar turno do humano
      if (!this.engine.fimDeJogo) {
        this.callbacks.onTurnoHumano?.()
      }
    } else {
      console.error('Lance IA inválido:', uci)
      this.iaPensando = false
    }
  }

  // Lance do humano
  tentarLanceHumano(origem, destino, promocao) {
    if (this.iaPensando || this.engine.fimDeJogo) return false
    if (this.engine.turno !== this.corHumano) return false

    const lance = this.engine.tentarLance(origem, destino, promocao)
    if (!lance) return false

    this.callbacks.onLanceFeito?.(lance, this.engine.serializar())
    this._verificarFimDeJogo()

    // IA responde
    if (!this.engine.fimDeJogo) {
      setTimeout(() => this._lanceIA(), 300)
    }
    return true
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
    this.worker?.postMessage({ type: 'definirNivel', payload: { nivel: this.nivelIA } })
  }

  // Nova partida
  novaPartida(corHumano = null) {
    if (corHumano !== null) {
      this.corHumano = corHumano
      this.corIA = this.corHumano === 'w' ? 'b' : 'w'
    }
    this.engine = new ChessEngine()
    this.iaPensando = false
    this.callbacks.onNovaPartida?.(this.engine.serializar())

    if (this.corIA === 'w') {
      setTimeout(() => this._lanceIA(), 500)
    }
  }

  // Desfazer lance (volta 2 meios-lances: humano + IA)
  desfazer() {
    if (this.engine.metadeMovimento >= 2) {
      this.engine.desfazer() // IA
      this.engine.desfazer() // Humano
      this.callbacks.onLanceFeito?.(null, this.engine.serializar())
    }
  }

  destruir() {
    this.worker?.terminate()
    this.worker = null
  }
}