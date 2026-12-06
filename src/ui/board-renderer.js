// Renderizador do tabuleiro em SVG — acessível, responsivo, com drag/drop e click-click
import { ChessEngine, PECAS_UNICODE, ARQUIVOS, RANKS, casaParaIndices, indicesParaCasa, corDaCasa } from '../core/chess-engine.js'

// SVGs das peças (estilo Lichess / Wikimedia, domínio público)
const PECAS_SVG = {
  w: {
    k: `<svg viewBox="0 0 45 45"><path fill="#fff" stroke="#000" stroke-width="1.5" d="M22.5 5c-1.5 0-3 1-4 2.5 0 0-1 3 0 5 1 2 3 3.5 5 3.5s4-1.5 5-3.5c1-2 0-5 0-5-1-1.5-2.5-2.5-4-2.5zM15 25h30v5c0 3-2 5-5 5H20c-3 0-5-2-5-5v-5z"/></svg>`,
    q: `<svg viewBox="0 0 45 45"><path fill="#fff" stroke="#000" stroke-width="1.5" d="M22.5 5c-2 0-3.5 1.5-4 3.5 0 0-1 3 0 5 1 2 3 3.5 5 3.5s4-1.5 5-3.5c1-2 0-5 0-5-0.5-2-2-3.5-4-3.5zM12 25c0-3 2-5 5-5h11c3 0 5 2 5 5v5H12v-5z"/></svg>`,
    r: `<svg viewBox="0 0 45 45"><path fill="#fff" stroke="#000" stroke-width="1.5" d="M10 15h25v25H10v-25zm0 5v20h25v-20H10zm5 5h5v10H15v-10zm15 0h5v10H30v-10z"/></svg>`,
    b: `<svg viewBox="0 0 45 45"><path fill="#fff" stroke="#000" stroke-width="1.5" d="M22.5 5c-3 0-5 2-6 5 0 0 1 4 6 9 5-5 6-9 6-9 1-3 3-5 6-5h0zM15 30h15v5H15v-5z"/></svg>`,
    n: `<svg viewBox="0 0 45 45"><path fill="#fff" stroke="#000" stroke-width="1.5" d="M30 35H15c0-3 2-5 5-5h5c0-5 3-8 7-9l3-3c2-2 4-3 7-3h5c3 0 5 1 7 3l3 3c4 1 7 4 7 9h5c3 0 5 2 5 5z"/></svg>`,
    p: `<svg viewBox="0 0 45 45"><path fill="#fff" stroke="#000" stroke-width="1.5" d="M22.5 10c-2 0-3.5 1.5-4 3.5 0 1 2 2.5 4 2.5s4-1.5 4-3.5c0-2-1.5-3.5-4-3.5zM15 25c0-2 1.5-3.5 4-3.5s4 1.5 4 3.5v10H15v-10z"/></svg>`
  },
  b: {
    k: `<svg viewBox="0 0 45 45"><path fill="#222" stroke="#000" stroke-width="1.5" d="M22.5 5c-1.5 0-3 1-4 2.5 0 0-1 3 0 5 1 2 3 3.5 5 3.5s4-1.5 5-3.5c1-2 0-5 0-5-1-1.5-2.5-2.5-4-2.5zM15 25h30v5c0 3-2 5-5 5H20c-3 0-5-2-5-5v-5z"/></svg>`,
    q: `<svg viewBox="0 0 45 45"><path fill="#222" stroke="#000" stroke-width="1.5" d="M22.5 5c-2 0-3.5 1.5-4 3.5 0 0-1 3 0 5 1 2 3 3.5 5 3.5s4-1.5 5-3.5c1-2 0-5 0-5-0.5-2-2-3.5-4-3.5zM12 25c0-3 2-5 5-5h11c3 0 5 2 5 5v5H12v-5z"/></svg>`,
    r: `<svg viewBox="0 0 45 45"><path fill="#222" stroke="#000" stroke-width="1.5" d="M10 15h25v25H10v-25zm0 5v20h25v-20H10zm5 5h5v10H15v-10zm15 0h5v10H30v-10z"/></svg>`,
    b: `<svg viewBox="0 0 45 45"><path fill="#222" stroke="#000" stroke-width="1.5" d="M22.5 5c-3 0-5 2-6 5 0 0 1 4 6 9 5-5 6-9 6-9 1-3 3-5 6-5h0zM15 30h15v5H15v-5z"/></svg>`,
    n: `<svg viewBox="0 0 45 45"><path fill="#222" stroke="#000" stroke-width="1.5" d="M30 35H15c0-3 2-5 5-5h5c0-5 3-8 7-9l3-3c2-2 4-3 7-3h5c3 0 5 1 7 3l3 3c4 1 7 4 7 9h5c3 0 5 2 5 5z"/></svg>`,
    p: `<svg viewBox="0 0 45 45"><path fill="#222" stroke="#000" stroke-width="1.5" d="M22.5 10c-2 0-3.5 1.5-4 3.5 0 1 2 2.5 4 2.5s4-1.5 4-3.5c0-2-1.5-3.5-4-3.5zM15 25c0-2 1.5-3.5 4-3.5s4 1.5 4 3.5v10H15v-10z"/></svg>`
  }
}

export class BoardRenderer {
  static contador = 0

  constructor(container, engine, opcoes = {}) {
    this.container = container
    this.engine = engine
    this.uid = ++BoardRenderer.contador
    this.orientacao = opcoes.orientacao || 'w' // 'w' = brancas embaixo
    this.tamanhoCasa = 56
    this.margem = 24 // espaço para coordenadas

    // Estado de interação
    this.casaSelecionada = null
    this.lancesLegais = []
    this.arrastando = false
    this.pecaArrastando = null
    this.posicaoArrastando = { x: 0, y: 0 }
    this.ultimoLance = null
    this.xequeMate = false
    this.empate = false
    this.modoArrastar = true
    this.somHabilitado = true

    // Callbacks
    this.onLance = opcoes.onLance || (() => {})
    this.onPromocao = opcoes.onPromocao || (() => {})

    this.#criarSVG()
    this.#ligarEventos()
    this.renderizar()
  }

  #criarSVG() {
    const largura = this.tamanhoCasa * 8 + this.margem * 2
    const altura = largura

    this.svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
    this.svg.setAttribute('viewBox', `0 0 ${largura} ${altura}`)
    this.svg.setAttribute('class', 'tabuleiro-svg')
    this.svg.style.width = '100%'
    this.svg.style.height = '100%'
    this.svg.style.display = 'block'

    // Defs: gradientes, filtros
    this.defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs')
    this.svg.appendChild(this.defs)
    this.#criarDefs()

    // Grupos em ordem de z-index
    this.grupoCasas = this.#criarGrupo('casas')
    this.grupoCoordenadas = this.#criarGrupo('coordenadas')
    this.grupoDestaques = this.#criarGrupo('destaques')
    this.grupoPecas = this.#criarGrupo('pecas')
    this.grupoArrastando = this.#criarGrupo('arrastando')
    this.grupoUltimoLance = this.#criarGrupo('ultimo-lance')
    this.grupoXeque = this.#criarGrupo('xeque')

    this.svg.append(
      this.grupoCasas,
      this.grupoCoordenadas,
      this.grupoDestaques,
      this.grupoPecas,
      this.grupoUltimoLance,
      this.grupoXeque,
      this.grupoArrastando
    )

    // Só as casas recebem clique: peças, destaques e coordenadas são visuais.
    // Sem isso, o clique na peça (ou na casa de destino destacada) não chega ao tabuleiro.
    ;[
      this.grupoCoordenadas,
      this.grupoDestaques,
      this.grupoPecas,
      this.grupoUltimoLance,
      this.grupoXeque,
      this.grupoArrastando
    ].forEach((grupo) => { grupo.style.pointerEvents = 'none' })

    this.container.appendChild(this.svg)
    this.#desenharCasas()
    this.#desenharCoordenadas()
  }

  #criarGrupo(classe) {
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g')
    g.setAttribute('class', classe)
    return g
  }

  #criarDefs() {
    // Gradiente casas claras
    const gradClara = document.createElementNS('http://www.w3.org/2000/svg', 'linearGradient')
    gradClara.setAttribute('id', `grad-clara-${this.uid}`)
    gradClara.setAttribute('x1', '0%'); gradClara.setAttribute('y1', '0%')
    gradClara.setAttribute('x2', '0%'); gradClara.setAttribute('y2', '100%')
    gradClara.innerHTML = '<stop offset="0%" stop-color="#f0d9b5"/><stop offset="100%" stop-color="#e8d1a8"/>'
    this.defs.appendChild(gradClara)

    // Gradiente casas escuras
    const gradEscura = document.createElementNS('http://www.w3.org/2000/svg', 'linearGradient')
    gradEscura.setAttribute('id', `grad-escura-${this.uid}`)
    gradEscura.setAttribute('x1', '0%'); gradEscura.setAttribute('y1', '0%')
    gradEscura.setAttribute('x2', '0%'); gradEscura.setAttribute('y2', '100%')
    gradEscura.innerHTML = '<stop offset="0%" stop-color="#b58863"/><stop offset="100%" stop-color="#a67c58"/>'
    this.defs.appendChild(gradEscura)

    // Filtro sombra para peça arrastando
    const filtro = document.createElementNS('http://www.w3.org/2000/svg', 'filter')
    filtro.setAttribute('id', `sombra-arrastar-${this.uid}`)
    filtro.setAttribute('x', '-50%'); filtro.setAttribute('y', '-50%')
    filtro.setAttribute('width', '200%'); filtro.setAttribute('height', '200%')
    filtro.innerHTML = '<feDropShadow dx="2" dy="2" stdDeviation="3" flood-color="#000" flood-opacity="0.3"/>'
    this.defs.appendChild(filtro)

    // Filtro brilho xeque
    const brilho = document.createElementNS('http://www.w3.org/2000/svg', 'filter')
    brilho.setAttribute('id', `brilho-xeque-${this.uid}`)
    brilho.innerHTML = '<feGaussianBlur stdDeviation="4" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>'
    this.defs.appendChild(brilho)
  }

  #desenharCasas() {
    this.grupoCasas.innerHTML = ''
    for (let y = 0; y < 8; y++) {
      for (let x = 0; x < 8; x++) {
        const casa = indicesParaCasa(x, y)
        const cor = corDaCasa(x, y)
        const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect')
        rect.setAttribute('x', this.margem + x * this.tamanhoCasa)
        rect.setAttribute('y', this.margem + y * this.tamanhoCasa)
        rect.setAttribute('width', this.tamanhoCasa)
        rect.setAttribute('height', this.tamanhoCasa)
        rect.setAttribute('fill', `url(#grad-${cor}-${this.uid})`)
        rect.setAttribute('data-casa', casa)
        rect.setAttribute('class', 'casa')
        this.grupoCasas.appendChild(rect)
      }
    }
  }

  #desenharCoordenadas() {
    this.grupoCoordenadas.innerHTML = ''
    const fonte = '11px system-ui, sans-serif'
    const corTexto = '#666'

    // Arquivos (a-h) - embaixo e em cima
    for (let x = 0; x < 8; x++) {
      const arquivo = this.orientacao === 'w' ? ARQUIVOS[x] : ARQUIVOS[7 - x]
      // Embaixo
      const t1 = document.createElementNS('http://www.w3.org/2000/svg', 'text')
      t1.setAttribute('x', this.margem + x * this.tamanhoCasa + this.tamanhoCasa / 2)
      t1.setAttribute('y', this.margem * 2 + 8 * this.tamanhoCasa - 4)
      t1.setAttribute('text-anchor', 'middle')
      t1.setAttribute('font', fonte)
      t1.setAttribute('fill', corTexto)
      t1.textContent = arquivo
      this.grupoCoordenadas.appendChild(t1)
      // Em cima
      const t2 = t1.cloneNode(true)
      t2.setAttribute('y', this.margem - 6)
      this.grupoCoordenadas.appendChild(t2)
    }

    // Ranks (1-8) - esquerda e direita
    for (let y = 0; y < 8; y++) {
      const rank = this.orientacao === 'w' ? 8 - y : y + 1
      // Esquerda
      const t1 = document.createElementNS('http://www.w3.org/2000/svg', 'text')
      t1.setAttribute('x', this.margem - 8)
      t1.setAttribute('y', this.margem + y * this.tamanhoCasa + this.tamanhoCasa / 2 + 4)
      t1.setAttribute('text-anchor', 'end')
      t1.setAttribute('font', fonte)
      t1.setAttribute('fill', corTexto)
      t1.textContent = rank
      this.grupoCoordenadas.appendChild(t1)
      // Direita
      const t2 = t1.cloneNode(true)
      t2.setAttribute('x', this.margem * 2 + 8 * this.tamanhoCasa + 8)
      t2.setAttribute('text-anchor', 'start')
      this.grupoCoordenadas.appendChild(t2)
    }
  }

  #ligarEventos() {
    // Click nas casas
    this.grupoCasas.addEventListener('click', (e) => {
      if (this.ignorarClique) {
        this.ignorarClique = false
        return
      }
      const rect = e.target.closest('.casa')
      if (!rect) return
      const casa = rect.dataset.casa
      this.#tratarClick(casa)
    })

    // Drag & Drop (mouse) — começa pela casa, já que as peças são pointer-events: none
    this.grupoCasas.addEventListener('mousedown', (e) => this.#iniciarArrastar(e))
    window.addEventListener('mousemove', (e) => this.#arrastar(e))
    window.addEventListener('mouseup', () => this.#finalizarArrastar())

    // Touch
    this.grupoCasas.addEventListener('touchstart', (e) => this.#iniciarArrastar(e), { passive: false })
    window.addEventListener('touchmove', (e) => this.#arrastar(e), { passive: false })
    window.addEventListener('touchend', () => this.#finalizarArrastar())

    // Prevenir scroll no tabuleiro durante drag
    this.svg.addEventListener('touchmove', (e) => {
      if (this.arrastando) e.preventDefault()
    }, { passive: false })
  }

  #tratarClick(casa) {
    if (this.engine.fimDeJogo) return

    const peca = this.engine.pecaEm(casa)

    if (this.casaSelecionada) {
      // Já tinha uma casa selecionada
      if (casa === this.casaSelecionada) {
        // Click na mesma casa = desselecionar
        this.#limparSelecao()
        return
      }

      // Tentar fazer lance
      const lanceValido = this.lancesLegais.find(l => l.to === casa)
      if (lanceValido) {
        this.#tentarLance(this.casaSelecionada, casa)
      } else {
        // Click em outra peça própria = trocar seleção
        if (peca && peca.color === this.engine.turno) {
          this.#selecionarCasa(casa)
        } else {
          this.#limparSelecao()
        }
      }
    } else {
      // Nenhuma casa selecionada
      if (peca && peca.color === this.engine.turno) {
        this.#selecionarCasa(casa)
      }
    }
  }

  #selecionarCasa(casa) {
    this.casaSelecionada = casa
    this.lancesLegais = this.engine.lancesLegaisDe(casa)
    this.renderizar()
  }

  #limparSelecao() {
    this.casaSelecionada = null
    this.lancesLegais = []
    this.renderizar()
  }

  async #tentarLance(origem, destino, promocao) {
    // Verificar se é promoção de peão
    const peca = this.engine.pecaEm(origem)
    if (peca && peca.type === 'p') {
      const rankDestino = parseInt(destino[1], 10)
      if ((peca.color === 'w' && rankDestino === 8) || (peca.color === 'b' && rankDestino === 1)) {
        if (!promocao) {
          // Pedir escolha de promoção
          this.#mostrarPromocao(origem, destino, peca.color)
          return
        }
      }
    }
    this.onLance(origem, destino, promocao || 'q')
  }

  #mostrarPromocao(origem, destino, cor) {
    this.onPromocao(origem, destino, cor, (pecaPromocao) => {
      this.onLance(origem, destino, pecaPromocao)
    })
  }

  // --- Drag & Drop ---

  // Converte o evento em coordenadas de tela (mouse ou toque)
  #pontoEvento(e) {
    const toque = e.touches?.[0] || e.changedTouches?.[0]
    const clientX = e.clientX ?? toque?.clientX
    const clientY = e.clientY ?? toque?.clientY
    if (clientX == null || clientY == null) return null
    return { x: clientX, y: clientY }
  }

  #iniciarArrastar(e) {
    if (this.engine.fimDeJogo) return
    if (e.type === 'mousedown' && e.button !== 0) return

    const rect = e.target.closest('.casa')
    if (!rect) return
    const casa = rect.dataset.casa
    const peca = this.engine.pecaEm(casa)
    if (!peca || peca.color !== this.engine.turno) return

    const ponto = this.#pontoEvento(e)
    if (!ponto) return

    // Ainda não é drag: só vira drag se o ponteiro andar alguns pixels.
    this.candidatoArrastar = { casa, peca, inicio: ponto }
  }

  #arrastar(e) {
    // Mouse pressionado sem movimento = clique (não inicia drag)
    if (this.candidatoArrastar && !this.arrastando) {
      const ponto = this.#pontoEvento(e)
      if (!ponto) return
      const dx = ponto.x - this.candidatoArrastar.inicio.x
      const dy = ponto.y - this.candidatoArrastar.inicio.y
      if (Math.hypot(dx, dy) < 4) return

      const { casa, peca } = this.candidatoArrastar
      this.arrastando = true
      this.pecaArrastando = {
        casa,
        peca,
        elemento: this.grupoPecas.querySelector(`[data-casa="${casa}"]`)
      }

      // Esconder peça original, mostrar no grupo arrastando
      if (this.pecaArrastando.elemento) this.pecaArrastando.elemento.style.display = 'none'
    }

    if (!this.arrastando) return
    e.preventDefault()

    const rect = this.svg.getBoundingClientRect()
    const ponto = this.#pontoEvento(e)
    if (!ponto) return
    this.posicaoArrastando = {
      x: ponto.x - rect.left - this.tamanhoCasa / 2,
      y: ponto.y - rect.top - this.tamanhoCasa / 2
    }
    this.#renderizarPecaArrastando()
  }

  #finalizarArrastar() {
    // Sem movimento suficiente: deixa o evento de clique cuidar da seleção
    if (this.candidatoArrastar && !this.arrastando) {
      this.candidatoArrastar = null
      return
    }
    if (!this.arrastando) return

    const { casa } = this.pecaArrastando
    this.arrastando = false
    this.candidatoArrastar = null
    this.pecaArrastando = null

    // Restaurar peça original
    const elOriginal = this.grupoPecas.querySelector(`[data-casa="${casa}"]`)
    if (elOriginal) elOriginal.style.display = ''
    this.grupoArrastando.innerHTML = ''

    // Verificar drop em casa válida
    const rect = this.svg.getBoundingClientRect()
    const clientX = this.posicaoArrastando.x + rect.left + this.tamanhoCasa / 2
    const clientY = this.posicaoArrastando.y + rect.top + this.tamanhoCasa / 2
    const elementoSobMouse = document.elementFromPoint(clientX, clientY)
    const casaDestino = elementoSobMouse?.closest('.casa')?.dataset.casa

    // Um clique fantasma costuma vir depois do mouseup do drag: ignorar.
    this.ignorarClique = true
    setTimeout(() => { this.ignorarClique = false }, 60)

    if (casaDestino && casaDestino !== casa) {
      const lanceValido = this.engine.lancesLegaisDe(casa).find(l => l.to === casaDestino)
      if (lanceValido) {
        this.#tentarLance(casa, casaDestino)
        return
      }
    }

    // Lance inválido - animar volta
    this.#animarVolta(casa)
  }

  #animarVolta(casa) {
    const el = this.grupoPecas.querySelector(`[data-casa="${casa}"]`)
    if (!el) return
    el.style.transition = 'transform 0.15s ease-out'
    el.style.transform = 'scale(1.2)'
    setTimeout(() => {
      el.style.transform = ''
      setTimeout(() => el.style.transition = '', 150)
    }, 150)
  }

  #renderizarPecaArrastando() {
    if (!this.pecaArrastando) return
    const { peca, casa } = this.pecaArrastando
    const { x, y } = this.posicaoArrastando

    this.grupoArrastando.innerHTML = ''
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g')
    g.setAttribute('transform', `translate(${x}, ${y})`)
    g.setAttribute('filter', `url(#sombra-arrastar-${this.uid})`)
    g.style.pointerEvents = 'none'

    const svgPeca = this.#criarElementoPeca(peca, casa, this.tamanhoCasa)
    svgPeca.style.width = `${this.tamanhoCasa}px`
    svgPeca.style.height = `${this.tamanhoCasa}px`
    g.appendChild(svgPeca)
    this.grupoArrastando.appendChild(g)
  }

  // --- Renderização principal ---
  renderizar() {
    this.#renderizarPecas()
    this.#renderizarDestaques()
    this.#renderizarUltimoLance()
    this.#renderizarXeque()
  }

  #renderizarPecas() {
    this.grupoPecas.innerHTML = ''
    const tabuleiro = this.engine.getTabuleiro()

    for (let y = 0; y < 8; y++) {
      for (let x = 0; x < 8; x++) {
        const peca = tabuleiro[y][x]
        if (!peca) continue

        const casa = indicesParaCasa(x, y)
        if (this.pecaArrastando?.casa === casa) continue // não renderizar a que está sendo arrastada

        const el = this.#criarElementoPeca(peca, casa, this.tamanhoCasa)
        this.grupoPecas.appendChild(el)
      }
    }
  }

  #criarElementoPeca(peca, casa, tamanho) {
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g')
    g.setAttribute('class', 'peca')
    g.setAttribute('data-casa', casa)
    g.setAttribute('data-cor', peca.color)
    g.setAttribute('data-tipo', peca.type)

    // Posição no tabuleiro (considerando orientação)
    const { x, y } = this.coordenadasSVG(casa)
    g.setAttribute('transform', `translate(${x}, ${y})`)

    // SVG da peça
    const svgStr = PECAS_SVG[peca.color][peca.type]
    const wrapper = document.createElement('div')
    wrapper.innerHTML = svgStr
    const svgPeca = wrapper.firstElementChild
    svgPeca.setAttribute('width', tamanho)
    svgPeca.setAttribute('height', tamanho)
    svgPeca.style.width = `${tamanho}px`
    svgPeca.style.height = `${tamanho}px`

    g.appendChild(svgPeca)
    return g
  }

  // Método público para conversão de casa para coordenadas SVG (usado pelo TutorialEngine)
  coordenadasSVG(casa) {
    const { x, y } = casaParaIndices(casa)
    const xFinal = this.orientacao === 'w' ? x : 7 - x
    const yFinal = this.orientacao === 'w' ? y : 7 - y
    return {
      x: this.margem + xFinal * this.tamanhoCasa,
      y: this.margem + yFinal * this.tamanhoCasa
    }
  }

  #renderizarDestaques() {
    this.grupoDestaques.innerHTML = ''

    // Casa selecionada
    if (this.casaSelecionada) {
      const { x, y } = this.coordenadasSVG(this.casaSelecionada)
      const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect')
      rect.setAttribute('x', x)
      rect.setAttribute('y', y)
      rect.setAttribute('width', this.tamanhoCasa)
      rect.setAttribute('height', this.tamanhoCasa)
      rect.setAttribute('fill', '#fff3cd')
      rect.setAttribute('class', 'destaque-selecionada')
      this.grupoDestaques.appendChild(rect)
    }

    // Casas destino (lances legais)
    for (const lance of this.lancesLegais) {
      const { x, y } = this.coordenadasSVG(lance.to)
      const centroX = x + this.tamanhoCasa / 2
      const centroY = y + this.tamanhoCasa / 2

      const pecaAlvo = this.engine.pecaEm(lance.to)
      if (pecaAlvo) {
        // Anel de captura
        const anel = document.createElementNS('http://www.w3.org/2000/svg', 'circle')
        anel.setAttribute('cx', centroX)
        anel.setAttribute('cy', centroY)
        anel.setAttribute('r', this.tamanhoCasa * 0.42)
        anel.setAttribute('fill', 'none')
        anel.setAttribute('stroke', '#dc3545')
        anel.setAttribute('stroke-width', 3)
        anel.setAttribute('class', 'destaque-captura')
        this.grupoDestaques.appendChild(anel)
      } else {
        // Ponto central para movimento normal
        const ponto = document.createElementNS('http://www.w3.org/2000/svg', 'circle')
        ponto.setAttribute('cx', centroX)
        ponto.setAttribute('cy', centroY)
        ponto.setAttribute('r', this.tamanhoCasa * 0.15)
        ponto.setAttribute('fill', '#28a745')
        ponto.setAttribute('class', 'destaque-movimento')
        this.grupoDestaques.appendChild(ponto)
      }
    }
  }

  #renderizarUltimoLance() {
    this.grupoUltimoLance.innerHTML = ''
    if (!this.ultimoLance) return

    for (const casa of [this.ultimoLance.from, this.ultimoLance.to]) {
      const { x, y } = this.coordenadasSVG(casa)
      const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect')
      rect.setAttribute('x', x + 2)
      rect.setAttribute('y', y + 2)
      rect.setAttribute('width', this.tamanhoCasa - 4)
      rect.setAttribute('height', this.tamanhoCasa - 4)
      rect.setAttribute('fill', '#ffdf7f')
      rect.setAttribute('class', 'ultimo-lance')
      rect.style.opacity = '0.6'
      this.grupoUltimoLance.appendChild(rect)
    }
  }

  #renderizarXeque() {
    this.grupoXeque.innerHTML = ''
    if (!this.engine.emXeque) return

    // Encontrar rei em xeque
    const tabuleiro = this.engine.getTabuleiro()
    let reiCasa = null
    for (let y = 0; y < 8; y++) {
      for (let x = 0; x < 8; x++) {
        const p = tabuleiro[y][x]
        if (p && p.type === 'k' && p.color === this.engine.turno) {
          reiCasa = indicesParaCasa(x, y)
          break
        }
      }
    }

    if (reiCasa) {
      const { x, y } = this.coordenadasSVG(reiCasa)
      const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect')
      rect.setAttribute('x', x)
      rect.setAttribute('y', y)
      rect.setAttribute('width', this.tamanhoCasa)
      rect.setAttribute('height', this.tamanhoCasa)
      rect.setAttribute('fill', '#dc3545')
      rect.setAttribute('class', 'xeque-brilho')
      rect.style.opacity = '0.3'
      rect.style.animation = 'pulsar 1s infinite'
      this.grupoXeque.appendChild(rect)
    }
  }

  // --- API pública ---

  // Chamado após lance bem-sucedido
  aoLanceFeito(lance, novoFen) {
    this.ultimoLance = { from: lance.from, to: lance.to }
    this.casaSelecionada = null
    this.lancesLegais = []
    this.renderizar()
  }

  // Definir orientação do tabuleiro
  setOrientacao(cor) {
    this.orientacao = cor
    this.#desenharCoordenadas()
    this.renderizar()
  }

  // Virar tabuleiro
  virar() {
    this.setOrientacao(this.orientacao === 'w' ? 'b' : 'w')
  }

  // Atualizar estado de fim de jogo
  setFimDeJogo(xequeMate, empate) {
    this.xequeMate = xequeMate
    this.empate = empate
  }

  // Som
  setSom(habilitado) {
    this.somHabilitado = habilitado
  }

  // Destruir
  destruir() {
    this.svg.remove()
    window.removeEventListener('mousemove', this.#arrastar)
    window.removeEventListener('mouseup', this.#finalizarArrastar)
    window.removeEventListener('touchmove', this.#arrastar)
    window.removeEventListener('touchend', this.#finalizarArrastar)
  }
}