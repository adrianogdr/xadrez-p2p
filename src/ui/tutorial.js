// Sistema de Tutorial Interativo
// Lições em JSON, overlay com setas animadas, highlights, prática guiada
import { t } from '../i18n.js';

const capitalizar = (texto) => texto.charAt(0).toUpperCase() + texto.slice(1);

// Traduz uma chave do i18n; se não existir, mantém o texto original.
const tr = (chave, fallback) => t(chave, {}, fallback);

const tituloDoPasso = (passo) =>
  tr(`licao${capitalizar(passo.id)}Titulo`, passo.titulo);

const explicacaoDoPasso = (passo) =>
  tr(`licao${capitalizar(passo.id)}Explicacao`, passo.explicacao);

const objetivoDoPasso = (passo) =>
  tr(`licao${capitalizar(passo.id)}Objetivo`, passo.pratica?.objetivo || '');

export const LICOES = {
  basico: {
    titulo: '🎯 Básico — Movimentos das Peças',
    descricao: 'Aprenda como cada peça se move no tabuleiro.',
    passos: [
      {
        id: 'peao',
        titulo: 'O Peão',
        explicacao: 'Peões avançam 1 casa para frente. Na primeira jogada, podem avançar 2. Capturam na diagonal.',
        setup: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
        destaques: [
          { casa: 'e2', tipo: 'origem', label: 'Peão inicial' },
          { casa: 'e3', tipo: 'destino', label: '1 casa' },
          { casa: 'e4', tipo: 'destino', label: '2 casas (1ª vez)' },
          { casa: 'd3', tipo: 'captura', label: 'Captura' },
          { casa: 'f3', tipo: 'captura', label: 'Captura' }
        ],
        seta: { de: 'e2', para: 'e4' },
        pratica: { fen: 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1', objetivo: 'Mova o peão de e2 para e4' }
      },
      {
        id: 'torre',
        titulo: 'A Torre',
        explicacao: 'Torres movem-se em linha reta (horizontal/vertical) quantas casas quiserem. Não saltam peças.',
        setup: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
        destaques: [
          { casa: 'a1', tipo: 'origem', label: 'Torre' },
          { casa: 'a2', tipo: 'destino' },
          { casa: 'a3', tipo: 'destino' },
          { casa: 'a4', tipo: 'destino' },
          { casa: 'a5', tipo: 'destino' },
          { casa: 'b1', tipo: 'destino' },
          { casa: 'c1', tipo: 'destino' },
          { casa: 'd1', tipo: 'destino' }
        ],
        seta: { de: 'a1', para: 'a4' },
        pratica: { fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', objetivo: 'Mova a torre de a1 para a4' }
      },
      {
        id: 'bispo',
        titulo: 'O Bispo',
        explicacao: 'Bispos movem-se na diagonal. Cada bispo fica sempre em casas da mesma cor.',
        setup: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
        destaques: [
          { casa: 'c1', tipo: 'origem', label: 'Bispo casas claras' },
          { casa: 'd2', tipo: 'destino' },
          { casa: 'e3', tipo: 'destino' },
          { casa: 'f4', tipo: 'destino' },
          { casa: 'g5', tipo: 'destino' },
          { casa: 'h6', tipo: 'destino' }
        ],
        seta: { de: 'c1', para: 'f4' },
        pratica: { fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', objetivo: 'Mova o bispo de c1 para f4' }
      },
      {
        id: 'cavalo',
        titulo: 'O Cavalo',
        explicacao: 'Cavalos movem-se em "L": 2 casas numa direção + 1 perpendicular. Única peça que SALTA outras.',
        setup: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
        destaques: [
          { casa: 'g1', tipo: 'origem', label: 'Cavalo' },
          { casa: 'f3', tipo: 'destino', label: 'f3' },
          { casa: 'h3', tipo: 'destino', label: 'h3' },
          { casa: 'e2', tipo: 'destino', label: 'e2' }
        ],
        seta: { de: 'g1', para: 'f3' },
        pratica: { fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', objetivo: 'Mova o cavalo de g1 para f3' }
      },
      {
        id: 'dama',
        titulo: 'A Dama (Rainha)',
        explicacao: 'A peça mais forte. Move-se como torre + bispo: linhas retas e diagonais.',
        setup: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
        destaques: [
          { casa: 'd1', tipo: 'origem', label: 'Dama' },
          { casa: 'd2', tipo: 'destino' },
          { casa: 'd3', tipo: 'destino' },
          { casa: 'e2', tipo: 'destino' },
          { casa: 'f3', tipo: 'destino' },
          { casa: 'g4', tipo: 'destino' },
          { casa: 'h5', tipo: 'destino' }
        ],
        seta: { de: 'd1', para: 'h5' },
        pratica: { fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', objetivo: 'Mova a dama de d1 para h5' }
      },
      {
        id: 'rei',
        titulo: 'O Rei',
        explicacao: 'Move-se 1 casa em qualquer direção. O objetivo do jogo é capturar o rei adversário (xeque-mate).',
        setup: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
        destaques: [
          { casa: 'e1', tipo: 'origem', label: 'Rei' },
          { casa: 'e2', tipo: 'destino' },
          { casa: 'd2', tipo: 'destino' },
          { casa: 'f2', tipo: 'destino' },
          { casa: 'd1', tipo: 'destino' },
          { casa: 'f1', tipo: 'destino' }
        ],
        seta: { de: 'e1', para: 'e2' },
        pratica: { fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', objetivo: 'Mova o rei de e1 para e2' }
      }
    ]
  },
  especiais: {
    titulo: '⭐ Lances Especiais',
    descricao: 'Roque, promoção, captura en passant.',
    passos: [
      {
        id: 'roque-pequeno',
        titulo: 'Roque Pequeno (lado do rei)',
        explicacao: 'Rei move 2 casas para a torre, torre passa por cima. Requisitos: nem rei nem torre moveram, rei não em xeque, casas intermediárias livres e não atacadas.',
        setup: 'r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1',
        destaques: [
          { casa: 'e1', tipo: 'origem', label: 'Rei' },
          { casa: 'h1', tipo: 'origem', label: 'Torre' },
          { casa: 'f1', tipo: 'destino', label: 'Torre vai para f1' },
          { casa: 'g1', tipo: 'destino', label: 'Rei vai para g1' }
        ],
        seta: { de: 'e1', para: 'g1' },
        pratica: { fen: 'r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1', objetivo: 'Faça o roque pequeno (e1-g1)' }
      },
      {
        id: 'roque-grande',
        titulo: 'Roque Grande (lado da dama)',
        explicacao: 'Similar, mas rei vai para c1 e torre para d1. Mais casas precisam estar livres.',
        setup: 'r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1',
        destaques: [
          { casa: 'e1', tipo: 'origem', label: 'Rei' },
          { casa: 'a1', tipo: 'origem', label: 'Torre' },
          { casa: 'd1', tipo: 'destino', label: 'Torre vai para d1' },
          { casa: 'c1', tipo: 'destino', label: 'Rei vai para c1' }
        ],
        seta: { de: 'e1', para: 'c1' },
        pratica: { fen: 'r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1', objetivo: 'Faça o roque grande (e1-c1)' }
      },
      {
        id: 'promocao',
        titulo: 'Promoção de Peão',
        explicacao: 'Quando um peão chega na última fileira, VIRA outra peça (dama, torre, bispo ou cavalo). Quase sempre vira dama.',
        setup: '8/4P3/8/8/8/8/8/4k3 w - - 0 1',
        destaques: [
          { casa: 'e7', tipo: 'origem', label: 'Peão na 7ª' },
          { casa: 'e8', tipo: 'destino', label: 'Promove em e8' }
        ],
        seta: { de: 'e7', para: 'e8' },
        pratica: { fen: '8/4P3/8/8/8/8/8/4k3 w - - 0 1', objetivo: 'Promova o peão em e7 para dama' }
      },
      {
        id: 'en-passant',
        titulo: 'Captura En Passant',
        explicacao: 'Peão adversário avança 2 casas e passa ao lado do seu peão. Você pode capturá-lo "como se tivesse avançado 1". Só vale no lance IMEDIATO.',
        setup: '8/8/8/3pP3/8/8/8/8 w - d6 0 1',
        destaques: [
          { casa: 'e5', tipo: 'origem', label: 'Seu peão' },
          { casa: 'd6', tipo: 'destino', label: 'Peão adversário' },
          { casa: 'd6', tipo: 'captura', label: 'Captura en passant → peça removida de d5' }
        ],
        seta: { de: 'e5', para: 'd6' },
        pratica: { fen: '8/8/8/3pP3/8/8/8/8 w - d6 0 1', objetivo: 'Capture en passant em d6' }
      }
    ]
  },
  xeque: {
    titulo: '🛡️ Xeque e Xeque-mate',
    descricao: 'Entenda xeque, xeque-mate e afogamento.',
    passos: [
      {
        id: 'xeque-simples',
        titulo: 'Xeque Simples',
        explicacao: 'O rei está sob ataque. Deve sair do xeque: mover o rei, bloquear ou capturar a peça atacante.',
        setup: 'rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq - 1 2',
        destaques: [
          { casa: 'e4', tipo: 'origem', label: 'Cavalo ataca f7' },
          { casa: 'f7', tipo: 'xeque', label: 'Rei em xeque!' }
        ],
        seta: { de: 'e4', para: 'f7' },
        pratica: { fen: 'rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq - 1 2', objetivo: 'Saia do xeque com o rei' }
      },
      {
        id: 'xeque-mate-basico',
        titulo: 'Xeque-mate Básico (Dama + Rei)',
        explicacao: 'Dama na 7ª fileira + rei adversário na 8ª = mate. O rei não tem para onde ir.',
        setup: 'r6k/5Q2/8/8/8/8/8/6K1 w - - 0 1',
        destaques: [
          { casa: 'f7', tipo: 'origem', label: 'Dama controla 7ª' },
          { casa: 'h8', tipo: 'xeque', label: 'Rei encurralado' }
        ],
        seta: { de: 'f7', para: 'f8' },
        pratica: { fen: 'r6k/5Q2/8/8/8/8/8/6K1 w - - 0 1', objetivo: 'Dê xeque-mate movendo a dama para f8' }
      },
      {
        id: 'afogamento',
        titulo: 'Afogamento (Empate)',
        explicacao: 'Não é xeque, mas o jogador não tem NENHUM lance legal. Empate!',
        setup: '7k/5Q2/6K1/8/8/8/8/8 b - - 0 1',
        destaques: [
          { casa: 'f7', tipo: 'origem', label: 'Dama controla tudo' },
          { casa: 'h8', tipo: 'xeque', label: 'Rei sem lances' }
        ],
        pratica: { fen: '7k/5Q2/6K1/8/8/8/8/8 b - - 0 1', objetivo: 'Observe: pretas não têm lances — é empate!' }
      }
    ]
  },
  estrategia: {
    titulo: '🧠 Conceitos Básicos de Estratégia',
    descricao: 'Controle do centro, desenvolvimento, segurança do rei.',
    passos: [
      {
        id: 'centro',
        titulo: 'Controle do Centro',
        explicacao: 'Casas e4, d4, e5, d5 são o centro. Peões e peças no centro controlam mais casas.',
        setup: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
        destaques: [
          { casa: 'e4', tipo: 'destino', label: 'Centro' },
          { casa: 'd4', tipo: 'destino', label: 'Centro' },
          { casa: 'e5', tipo: 'destino', label: 'Centro' },
          { casa: 'd5', tipo: 'destino', label: 'Centro' }
        ],
        pratica: { fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', objetivo: 'Ocupe o centro com e4 ou d4' }
      },
      {
        id: 'desenvolvimento',
        titulo: 'Desenvolvimento Rápido',
        explicacao: 'Tire cavalos e bispos das casas iniciais. Não mova a mesma peça duas vezes na abertura. Não tire a dama cedo.',
        setup: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
        destaques: [
          { casa: 'g1', tipo: 'origem', label: 'Cavalo → f3' },
          { casa: 'f1', tipo: 'origem', label: 'Bispo → c4/e2' },
          { casa: 'b1', tipo: 'origem', label: 'Cavalo → c3' },
          { casa: 'c1', tipo: 'origem', label: 'Bispo → e3/g5' }
        ],
        pratica: { fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', objetivo: 'Desenvolva um cavalo para f3 ou c3' }
      },
      {
        id: 'seguranca-rei',
        titulo: 'Segurança do Rei — Roque Cedo',
        explicacao: 'Roque cedo (lances 5-10). Rei seguro atrás de peões. Não avance peões na frente do rei sem necessidade.',
        setup: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
        destaques: [
          { casa: 'e1', tipo: 'origem', label: 'Rei' },
          { casa: 'h1', tipo: 'origem', label: 'Torre' },
          { casa: 'g1', tipo: 'destino', label: 'Roque pequeno' }
        ],
        pratica: { fen: 'rnbqkbnr/pppppppp/8/8/8/5N2/PPPPPPPP/RNBQKB1R w KQkq - 1 2', objetivo: 'Faça o roque pequeno' }
      }
    ]
  },
  pratica: {
    titulo: '🎮 Prática Guiada — Mini-partidas',
    descricao: 'Jogue posições guiadas passo a passo.',
    passos: [
      {
        id: 'mate-do-louco',
        titulo: 'Mate do Louco (2 lances)',
        explicacao: 'O xeque-mate mais rápido. Brancas jogam mal: 1. f3 e5 2. g4 Dh4#',
        setup: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
        sequencia: [
          { san: 'f3', explicacao: 'Brancas enfraquecem a diagonal e1-h4' },
          { san: 'e5', explicacao: 'Pretas ocupam o centro' },
          { san: 'g4', explicacao: 'Brancas pioram: abrem mais a diagonal' },
          { san: 'Qh4#', explicacao: 'Xeque-mate! Dama em h4, rei em e1 sem defesa' }
        ],
        pratica: { fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', objetivo: 'Tente evitar o mate do louco jogando bem' }
      },
      {
        id: 'mate-do-pastor',
        titulo: 'Mate do Pastor (4 lances)',
        explicacao: 'Ataque rápido em f7: 1. e4 e5 2. Bc4 Bc5 3. Qh5 Nf6?? 4. Qxf7#',
        setup: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
        sequencia: [
          { san: 'e4', explicacao: 'Centro' },
          { san: 'e5', explicacao: 'Centro' },
          { san: 'Bc4', explicacao: 'Bispo ataca f7' },
          { san: 'Bc5', explicacao: 'Pretas desenvolvem' },
          { san: 'Qh5', explicacao: 'Dama também ataca f7' },
          { san: 'Nf6??', explicacao: 'Erro! Bloqueia a dama mas deixa f7' },
          { san: 'Qxf7#', explicacao: 'Xeque-mate em f7' }
        ],
        pratica: { fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', objetivo: 'Como pretas, defenda f7 corretamente (ex: g6 ou Qe7)' }
      }
    ]
  }
}

export class TutorialEngine {
  constructor(boardRenderer, chessEngine) {
    this.board = boardRenderer
    this.engine = chessEngine
    this.licaoAtual = null
    this.passoAtual = 0
    this.modoPratica = false
    this.callbacks = {}
  }

  // Iniciar uma lição
  iniciarLicao(categoriaId, passoId = 0) {
    const categoria = LICOES[categoriaId]
    if (!categoria) return false

    this.licaoAtual = categoria
    this.licaoAtualId = categoriaId
    this.passoAtual = passoId
    this.modoPratica = false

    this.#carregarPasso()
    return true
  }

  // Iniciar modo prática (jogador tenta fazer o lance)
  iniciarPratica(categoriaId, passoId) {
    const categoria = LICOES[categoriaId]
    if (!categoria || !categoria.passos[passoId]?.pratica) return false

    this.licaoAtual = categoria
    this.licaoAtualId = categoriaId
    this.passoAtual = passoId
    this.modoPratica = true

    const passo = categoria.passos[passoId]
    this.engine.carregarFen(passo.pratica.fen)
    this.board.engine = this.engine
    this.board.renderizar()
    this.#mostrarObjetivo(objetivoDoPasso(passo))

    // Configurar callback de verificação
    this.callbacks.onLance = (origem, destino, promocao) => {
      this.#verificarLancePratica(origem, destino, promocao, passo.pratica)
    }

    return true
  }

  #carregarPasso() {
    if (!this.licaoAtual) return
    const passo = this.licaoAtual.passos[this.passoAtual]
    if (!passo) return

    // Carregar posição
    if (passo.setup) {
      this.engine.carregarFen(passo.setup)
    }
    this.board.engine = this.engine

    // Limpar destaques anteriores
    this.board.lancesLegais = []
    this.board.casaSelecionada = null

    // Renderizar primeiro: renderizar() limpa o grupo de destaques.
    this.board.renderizar()

    // Aplicar destaques da lição
    this.#aplicarDestaques(passo.destaques || [])

    // Mostrar seta animada
    if (passo.seta) {
      this.#mostrarSeta(passo.seta.de, passo.seta.para)
    }

    // Atualizar UI
    this.#atualizarUI(passo)
  }

  #aplicarDestaques(destaques) {
    // O BoardRenderer usa this.lancesLegais e this.casaSelecionada para highlights
    // Para tutorial, vamos usar um método customizado via CSS classes no SVG
    const grupoDestaques = this.board.grupoDestaques
    if (!grupoDestaques) return

    for (const d of destaques) {
      const { x, y } = this.board.coordenadasSVG(d.casa)
      const centroX = x + this.board.tamanhoCasa / 2
      const centroY = y + this.board.tamanhoCasa / 2

      let el
      switch (d.tipo) {
        case 'origem':
          el = document.createElementNS('http://www.w3.org/2000/svg', 'rect')
          el.setAttribute('x', x + 4)
          el.setAttribute('y', y + 4)
          el.setAttribute('width', this.board.tamanhoCasa - 8)
          el.setAttribute('height', this.board.tamanhoCasa - 8)
          el.setAttribute('fill', 'none')
          el.setAttribute('stroke', '#0d6efd')
          el.setAttribute('stroke-width', 3)
          el.setAttribute('rx', 6)
          break
        case 'destino':
          el = document.createElementNS('http://www.w3.org/2000/svg', 'circle')
          el.setAttribute('cx', centroX)
          el.setAttribute('cy', centroY)
          el.setAttribute('r', this.board.tamanhoCasa * 0.18)
          el.setAttribute('fill', '#198754')
          el.setAttribute('opacity', '0.8')
          break
        case 'captura':
          el = document.createElementNS('http://www.w3.org/2000/svg', 'circle')
          el.setAttribute('cx', centroX)
          el.setAttribute('cy', centroY)
          el.setAttribute('r', this.board.tamanhoCasa * 0.4)
          el.setAttribute('fill', 'none')
          el.setAttribute('stroke', '#dc3545')
          el.setAttribute('stroke-width', 3)
          break
        case 'xeque':
          el = document.createElementNS('http://www.w3.org/2000/svg', 'rect')
          el.setAttribute('x', x)
          el.setAttribute('y', y)
          el.setAttribute('width', this.board.tamanhoCasa)
          el.setAttribute('height', this.board.tamanhoCasa)
          el.setAttribute('fill', '#dc3545')
          el.setAttribute('opacity', '0.25')
          break
      }

      if (el) {
        el.setAttribute('class', 'tutorial-destaque')
        if (d.label) {
          const texto = document.createElementNS('http://www.w3.org/2000/svg', 'text')
          texto.setAttribute('x', centroX)
          texto.setAttribute('y', y - 4)
          texto.setAttribute('text-anchor', 'middle')
          texto.setAttribute('font', '10px system-ui')
          texto.setAttribute('fill', '#333')
          texto.textContent = d.label
          grupoDestaques.appendChild(texto)
        }
        grupoDestaques.appendChild(el)
      }
    }
  }

  #mostrarSeta(de, para) {
    const { x: x1, y: y1 } = this.board.coordenadasSVG(de)
    const { x: x2, y: y2 } = this.board.coordenadasSVG(para)
    const cx1 = x1 + this.board.tamanhoCasa / 2
    const cy1 = y1 + this.board.tamanhoCasa / 2
    const cx2 = x2 + this.board.tamanhoCasa / 2
    const cy2 = y2 + this.board.tamanhoCasa / 2

    // Calcular ângulo para ponta da seta
    const angulo = Math.atan2(cy2 - cy1, cx2 - cx1)
    const distPonta = 18
    const px = cx2 - Math.cos(angulo) * distPonta
    const py = cy2 - Math.sin(angulo) * distPonta

    const grupoDestaques = this.board.grupoDestaques

    // Linha da seta
    const linha = document.createElementNS('http://www.w3.org/2000/svg', 'line')
    linha.setAttribute('x1', cx1)
    linha.setAttribute('y1', cy1)
    linha.setAttribute('x2', px)
    linha.setAttribute('y2', py)
    linha.setAttribute('stroke', '#0d6efd')
    linha.setAttribute('stroke-width', 4)
    linha.setAttribute('stroke-linecap', 'round')
    linha.setAttribute('class', 'tutorial-seta')
    linha.style.animation = 'seta-pulsar 1.5s ease-in-out infinite'
    grupoDestaques.appendChild(linha)

    // Ponta da seta (triângulo)
    const tamanhoPonta = 12
    const ponta = document.createElementNS('http://www.w3.org/2000/svg', 'polygon')
    const ax = px + Math.cos(angulo) * tamanhoPonta
    const ay = py + Math.sin(angulo) * tamanhoPonta
    const bx = px - Math.cos(angulo) * tamanhoPonta * 0.5 + Math.sin(angulo) * tamanhoPonta * 0.5
    const by = py - Math.sin(angulo) * tamanhoPonta * 0.5 - Math.cos(angulo) * tamanhoPonta * 0.5
    const cx = px - Math.cos(angulo) * tamanhoPonta * 0.5 - Math.sin(angulo) * tamanhoPonta * 0.5
    const cy = py - Math.sin(angulo) * tamanhoPonta * 0.5 + Math.cos(angulo) * tamanhoPonta * 0.5
    ponta.setAttribute('points', `${ax},${ay} ${bx},${by} ${cx},${cy}`)
    ponta.setAttribute('fill', '#0d6efd')
    ponta.setAttribute('class', 'tutorial-seta')
    grupoDestaques.appendChild(ponta)
  }

  #verificarLancePratica(origem, destino, promocao, pratica) {
    const lanceEsperado = this.#calcularLanceEsperado(pratica.fen, pratica.objetivo)
    // Simplificação: verificar se o lance leva ao FEN objetivo
    const engineTemp = new ChessEngine(pratica.fen)
    const resultado = engineTemp.tentarLance(origem, destino, promocao)

    if (resultado && engineTemp.fen === this.engine.fen) {
      // Lance correto!
      this.#mostrarFeedback(t('correto'), 'sucesso')
      setTimeout(() => this.proximoPasso(), 1500)
    } else {
      this.#mostrarFeedback(t('tenteNovamente', { objetivo: objetivoDoPasso({ id: this.licaoAtual.passos[this.passoAtual].id, pratica }) }), 'erro')
    }
  }

  #calcularLanceEsperado(fen, objetivo) {
    // Parsing simples do objetivo para extrair lance esperado
    // Ex: "Mova o peão de e2 para e4" -> { from: 'e2', to: 'e4' }
    const match = objetivo.match(/([a-h][1-8]).*?([a-h][1-8])/)
    if (match) return { from: match[1], to: match[2] }
    return null
  }

  proximoPasso() {
    if (!this.licaoAtual) return
    if (this.passoAtual < this.licaoAtual.passos.length - 1) {
      this.passoAtual++
      this.#carregarPasso()
    } else {
      this.#mostrarFeedback(t('licaoConcluida'), 'sucesso')
      this.callbacks.onConcluido?.()
    }
  }

  passoAnterior() {
    if (!this.licaoAtual) return
    if (this.passoAtual > 0) {
      this.passoAtual--
      this.#carregarPasso()
    }
  }

  #atualizarUI(passo) {
    this.callbacks.onAtualizarUI?.({
      titulo: tr(`tut${capitalizar(this.licaoAtualId || '')}`, this.licaoAtual.titulo),
      passoTitulo: tituloDoPasso(passo),
      explicacao: explicacaoDoPasso(passo),
      numero: this.passoAtual + 1,
      total: this.licaoAtual.passos.length,
      temProximo: this.passoAtual < this.licaoAtual.passos.length - 1,
      temAnterior: this.passoAtual > 0,
      modoPratica: this.modoPratica
    })
  }

  #mostrarObjetivo(objetivo) {
    this.callbacks.onObjetivo?.(objetivo)
  }

  #mostrarFeedback(msg, tipo) {
    this.callbacks.onFeedback?.(msg, tipo)
  }

  // Callbacks para UI
  on(evento, callback) {
    this.callbacks[evento] = callback
  }

  // Limpar destaques do tutorial
  limpar() {
    this.licaoAtual = null
    this.passoAtual = 0
    this.modoPratica = false
    this.board.lancesLegais = []
    this.board.casaSelecionada = null
    this.board.grupoDestaques.innerHTML = ''
    this.board.renderizar()
  }
}

// CSS para animações do tutorial (injeta no head)
export function injetarEstilosTutorial() {
  if (document.getElementById('tutorial-estilos')) return
  const style = document.createElement('style')
  style.id = 'tutorial-estilos'
  style.textContent = `
    @keyframes seta-pulsar {
      0%, 100% { opacity: 0.6; stroke-width: 3; }
      50% { opacity: 1; stroke-width: 5; }
    }
    @keyframes pulsar {
      0%, 100% { opacity: 0.2; }
      50% { opacity: 0.4; }
    }
    .tutorial-destaque { pointer-events: none; }
    .tutorial-seta { pointer-events: none; filter: drop-shadow(0 2px 3px rgba(0,0,0,0.3)); }
  `
  document.head.appendChild(style)
}