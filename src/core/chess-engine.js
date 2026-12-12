// Wrapper do chess.js com utilitários para o jogo
import { Chess } from 'chess.js'

export class ChessEngine {
  constructor(fen = undefined) {
    this.chess = fen ? new Chess(fen) : new Chess()
    this.historico = [] // { san, uci, from, to, promotion, captured, flags, fenAntes, fenDepois }
  }

  // Estado atual
  get fen() { return this.chess.fen() }
  get pgn() { return this.chess.pgn() }
  get turno() { return this.chess.turn() } // 'w' | 'b'
  get emXeque() { return this.chess.isCheck() }
  get xequeMate() { return this.chess.isCheckmate() }
  get afogamento() { return this.chess.isStalemate() }
  get empate() { return this.chess.isDraw() }
  get fimDeJogo() { return this.chess.isGameOver() }
  get resultado() {
    if (this.xequeMate) return this.turno === 'w' ? '0-1' : '1-0'
    if (this.afogamento || this.empate) return '1/2-1/2'
    return '*'
  }
  get metadeMovimento() { return this.chess.history().length }
  get movimentoCompleto() { return Math.floor(this.metadeMovimento / 2) + 1 }

  // Lances legais da casa de origem
  lancesLegaisDe(casa) {
    return this.chess.moves({ square: casa, verbose: true })
  }

  // Todos os lances legais
  todosLancesLegais(opcoes = {}) {
    return this.chess.moves({ ...opcoes, verbose: true })
  }

  // Tentar fazer um lance
  tentarLance(origem, destino, promocao = 'q') {
    // O chess.js LANÇA EXCEÇÃO em lance ilegal (não devolve null). Aqui a
    // exceção vira `null`, que é o contrato esperado por todos os modos:
    //   • UI mostra que a jogada foi recusada;
    //   • a IA não deixa `iaPensando` preso quando recebe um UCI inválido;
    //   • o remoto não derruba a partida com um estado dessincronizado.
    const fenAntes = this.chess.fen()
    const cor = this.chess.turn()

    let lance = null
    try {
      lance = this.chess.move({ from: origem, to: destino, promotion: promocao })
    } catch {
      return null
    }
    if (!lance) return null

    const registro = {
      san: lance.san,
      uci: `${origem}${destino}${lance.promotion ? lance.promotion : ''}`,
      from: origem,
      to: destino,
      // Cor de quem jogou. É o campo usado para separar as capturas de
      // brancas e pretas nas barras dos jogadores.
      color: lance.color || cor,
      piece: lance.piece || null,
      promotion: lance.promotion || null,
      captured: lance.captured || null,
      flags: lance.flags,
      fenAntes,
      fenDepois: this.chess.fen()
    }

    this.historico.push(registro)
    return registro
  }

  // Desfazer último lance
  desfazer() {
    const lance = this.chess.undo()
    if (lance) this.historico.pop()
    return lance
  }

  // Obter peça em uma casa
  pecaEm(casa) {
    return this.chess.get(casa)
  }

  // Tabuleiro como array 8x8 para renderização
  getTabuleiro() {
    return this.chess.board()
  }

  // Carregar posição por FEN
  carregarFen(fen) {
    const ok = this.chess.load(fen)
    if (ok) this.historico = []
    return ok
  }

  // Carregar PGN
  carregarPgn(pgn) {
    const ok = this.chess.loadPgn(pgn)
    if (ok) this.historico = []
    return ok
  }

  // Serializar estado completo
  serializar() {
    return {
      fen: this.fen,
      pgn: this.pgn,
      historico: this.historico,
      turno: this.turno,
      emXeque: this.emXeque,
      xequeMate: this.xequeMate,
      afogamento: this.afogamento,
      empate: this.empate,
      fimDeJogo: this.fimDeJogo,
      resultado: this.resultado
    }
  }

  // Restaurar estado serializado
  static desserializar(dados) {
    const engine = new ChessEngine(dados.fen)
    engine.historico = dados.historico || []
    return engine
  }

  // Notação algébrica para coordenadas
  static sanParaUci(san, chess) {
    const lance = chess.move(san)
    if (!lance) return null
    chess.undo()
    return `${lance.from}${lance.to}${lance.promotion || ''}`
  }
}

// Peças Unicode para fallback
export const PECAS_UNICODE = {
  w: { k: '♔', q: '♕', r: '♖', b: '♗', n: '♘', p: '♙' },
  b: { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' }
}

// Nomes das peças em português
export const NOMES_PECAS = {
  k: 'Rei', q: 'Dama', r: 'Torre', b: 'Bispo', n: 'Cavalo', p: 'Peão'
}

// Arquivos e ranks
export const ARQUIVOS = 'abcdefgh'
export const RANKS = '12345678'

export function casaParaIndices(casa) {
  const arquivo = ARQUIVOS.indexOf(casa[0])
  const rank = 8 - parseInt(casa[1], 10)
  return { x: arquivo, y: rank }
}

export function indicesParaCasa(x, y) {
  if (x < 0 || x > 7 || y < 0 || y > 7) return null
  return `${ARQUIVOS[x]}${8 - y}`
}

export function corDaCasa(x, y) {
  return (x + y) % 2 === 0 ? 'clara' : 'escura'
}