// Arena Board — Tabuleiro SVG estilo Stitch
// Renderização otimizada, acessível, com drag/drop e click-click
import { ChessEngine, PECAS_UNICODE, ARQUIVOS, RANKS, casaParaIndices, indicesParaCasa, corDaCasa } from '../core/chess-engine.js'

// SVGs das peças (estilo Lichess / domínio público)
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
    k: `<svg viewBox="0 0 45 45"><path fill="#1a1a1a" stroke="#000" stroke-width="1.5" d="M22.5 5c-1.5 0-3 1-4 2.5 0 0-1 3 0 5 1 2 3 3.5 5 3.5s4-1.5 5-3.5c1-2 0-5 0-5-1-1.5-2.5-2.5-4-2.5zM15 25h30v5c0 3-2 5-5 5H20c-3 0-5-2-5-5v-5z"/></svg>`,
    q: `<svg viewBox="0 0 45 45"><path fill="#1a1a1a" stroke="#000" stroke-width="1.5" d="M22.5 5c-2 0-3.5 1.5-4 3.5 0 0-1 3 0 5 1 2 3 3.5 5 3.5s4-1.5 5-3.5c1-2 0-5 0-5-0.5-2-2-3.5-4-3.5zM12 25c0-3 2-5 5-5h11c3 0 5 2 5 5v5H12v-5z"/></svg>`,
    r: `<svg viewBox="0 0 45 45"><path fill="#1a1a1a" stroke="#000" stroke-width="1.5" d="M10 15h25v25H10v-25zm0 5v20h25v-20H10zm5 5h5v10H15v-10zm15 0h5v10H30v-10z"/></svg>`,
    b: `<svg viewBox="0 0 45 45"><path fill="#1a1a1a" stroke="#000" stroke-width="1.5" d="M22.5 5c-3 0-5 2-6 5 0 0 1 4 6 9 5-5 6-9 6-9 1-3 3-5 6-5h0zM15 30h15v5H15v-5z"/></svg>`,
    n: `<svg viewBox="0 0 45 45"><path fill="#1a1a1a" stroke="#000" stroke-width="1.5" d="M30 35H15c0-3 2-5 5-5h5c0-5 3-8 7-9l3-3c2-2 4-3 7-3h5c3 0 5 1 7 3l3 3c4 1 7 4 7 9h5c3 0 5 2 5 5z"/></svg>`,
    p: `<svg viewBox="0 0 45 45"><path fill="#1a1a1a" stroke="#000" stroke-width="1.5" d="M22.5 10c-2 0-3.5 1.5-4 3.5 0 1 2 2.5 4 2.5s4-1.5 4-3.5c0-2-1.5-3.5-4-3.5zM15 25c0-2 1.5-3.5 4-3.5s4 1.5 4 3.5v10H15v-10z"/></svg>`
  }
}

export class ArenaBoard {
  constructor(container, engine, options = {}) {
    this.container = container
    this.engine = engine
    this.orientacao = options.orientacao || 'w'
    this.tamanhoCasa = 56
    this.margem = 24
    
    // Estado interação
    this.casaSelecionada = null
    this.lancesLegais = []
    this.arrastando = false
    this.pecaArrastando = null
    this.posicaoArrastando = { x: 0, y: 0 }
    this.ultimoLance = null
    this.xequeMate = false
    this.empate = false
    this.modoArrastar = true
    
    // Callbacks
    this.onLance = options.onLance || (() => {})
    this.onPromocao = options.onPromocao || (() => {})
    
    this.criarSVG()
    this.ligarEventos()
    this.renderizar()
  }
  
  criarSVG() {
    const largura = this.tamanhoCasa * 8 + this.margem * 2
    const altura = largura
    
    this.svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
    this.svg.setAttribute('viewBox', `0 0 ${largura} ${altura}`)
    this.svg.setAttribute('class', 'board-svg')
    this.svg.style.width = '100%'
    this.svg.style.height = '100%'
    this.svg.style.display = 'block'
    
    // Defs
    this.defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs')
    this.svg.appendChild(this.defs)
    this.criarDefs()
    
    // Grupos (ordem z-index)
    this.grupoCasas = this.criarGrupo('casas')
    this.grupoCoordenadas = this.criarGrupo('coordenadas')
    this.grupoDestaques = this.criarGrupo('destaques')
    this.grupoPecas = this.criarGrupo('pecas')
    this.grupoArrastando = this.criarGrupo('arrastando')
    this.grupoUltimoLance = this.criarGrupo('ultimo-lance')
    this.grupoXeque = this.criarGrupo('xeque')
    
    this.svg.append(
      this.grupoCasas,
      this.grupoCoordenadas,
      this.grupoDestaques,
      this.grupoPecas,
      this.grupoUltimoLance,
      this.grupoXeque,
      this.grupoArrastando
    )
    
    this.container.appendChild(this.svg)
    this.desenharCasas()
    this.desenharCoordenadas()
  }
  
  criarGrupo(classe) {
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g')
    g.setAttribute('class', classe)
    return g
  }
  
  criarDefs() {
    // Gradiente casas claras
    const gradClara = document.createElementNS('http://www.w3.org/2000/svg', 'linearGradient')
    gradClara.setAttribute('id', 'grad-clara')
    gradClara.setAttribute('x1', '0%'); gradClara.setAttribute('y1', '0%')
    gradClara.setAttribute('x2', '0%'); gradClara.setAttribute('y2', '100%')
    gradClara.innerHTML = '<stop offset="0%" stop-color="var(--board-light)"/><stop offset="100%" stop-color="color-mix(in srgb, var(--board-light) 85%, var(--bg))"/>'
    this.defs.appendChild(gradClara)
    
    // Gradiente casas escuras
    const gradEscura = document.createElementNS('http://www.w3.org/2000/svg', 'linearGradient')
    gradEscura.setAttribute('id', 'grad-escura')
    gradEscura.setAttribute('x1', '0%'); gradEscura.setAttribute('y1', '0%')
    gradEscura.setAttribute('x2', '0%'); gradEscura.setAttribute('y2', '100%')
    gradEscura.innerHTML = '<stop offset="0%" stop-color="var(--board-dark)"/><stop offset="100%" stop-color="color-mix(in srgb, var(--board-dark) 85%, var(--bg))"/>'
    this.defs.appendChild(gradEscura)
    
    // Filtro sombra
    const filtro = document.createElementNS('http://www.w3.org/2000/svg', 'filter')
    filtro.setAttribute('id', 'sombra-arrastar')
    filtro.setAttribute('x', '-50%'); filtro.setAttribute('y', '-50%')
    filtro.setAttribute('width', '200%'); filtro.setAttribute('height', '200%')
    filtro.innerHTML = '<feDropShadow dx="2" dy="2" stdDeviation="3" flood-color="#000" flood-opacity="0.3"/>'
    this.defs.appendChild(filtro)
    
    // Filtro brilho xeque
    const brilho = document.createElementNS('http://www.w3.org/2000/svg', 'filter')
    brilho.setAttribute('id', 'brilho-xeque')
    brilho.innerHTML = '<feGaussianBlur stdDeviation="4" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>'
    this.defs.appendChild(brilho)
  }
  
  desenharCasas() {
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
        rect.setAttribute('fill', `url(#grad-${cor})`)
        rect.setAttribute('data-casa', casa)
        rect.setAttribute('class', `square ${cor}`)
        this.grupoCasas.appendChild(rect)
      }
    }
  }
  
  desenharCoordenadas() {
    this.grupoCoordenadas.innerHTML = ''
    const fonte = '11px "Plus Jakarta Sans", system-ui, sans-serif'
    const corTexto = 'var(--muted)'
    
    // Arquivos (a-h)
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
    
    // Ranks (1-8)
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
  
  ligarEventos() {
    // Click nas casas
    this.grupoCasas.addEventListener('click', (e) => {
      const rect = e.target.closest('.square')
      if (!rect) return
      const casa = rect.dataset.casa
      this.tratarClick(casa)
    })
    
    // Drag & Drop
    this.grupoPecas.addEventListener('mousedown', (e) => this.iniciarArrastar(e))
    window.addEventListener('mousemove', (e) => this.arrastar(e))
    window.addEventListener('mouseup', () => this.finalizarArrastar())
    
    // Touch
    this.grupoPecas.addEventListener('touchstart', (e) => this.iniciarArrastar(e), { passive: false })
    window.addEventListener('touchmove', (e) => this.arrastar(e), { passive: false })
    window.addEventListener('touchend', () => this.finalizarArrastar())
    
    this.svg.addEventListener('touchmove', (e) => {
      if (this.arrastando) e.preventDefault()
    }, { passive: false })
  }
  
  tratarClick(casa) {
    if (this.engine.fimDeJogo) return
    
    const peca = this.engine.pecaEm(casa)
    
    if (this.casaSelecionada) {
      if (casa === this.casaSelecionada) {
        this.limparSelecao()
        return
      }
      
      const lanceValido = this.lancesLegais.find(l => l.to === casa)
      if (lanceValido) {
        this.tentarLance(this.casaSelecionada, casa, lanceValido.promotion)
      } else {
        if (peca && peca.color === this.engine.turno) {
          this.selecionarCasa(casa)
        } else {
          this.limparSelecao()
        }
      }
    } else {
      if (peca && peca.color === this.engine.turno) {
        this.selecionarCasa(casa)
      }
    }
  }
  
  selecionarCasa(casa) {
    this.casaSelecionada = casa
    this.lancesLegais = this.engine.lancesLegaisDe(casa)
    this.renderizar()
  }
  
  limparSelecao() {
    this.casaSelecionada = null
    this.lancesLegais = []
    this.renderizar()
  }
  
  async tentarLance(origem, destino, promocao) {
    const peca = this.engine.pecaEm(origem)
    if (peca && peca.type === 'p') {
      const rankDestino = parseInt(destino[1], 10)
      if ((peca.color === 'w' && rankDestino === 8) || (peca.color === 'b' && rankDestino === 1)) {
        if (!promocao) {
          this.mostrarPromocao(origem, destino, peca.color)
          return
        }
      }
    }
    this.onLance(origem, destino, promocao || 'q')
  }
  
  mostrarPromocao(origem, destino, cor) {
    this.onPromocao(origem, destino, cor, (pecaPromocao) => {
      this.onLance(origem, destino, pecaPromocao)
    })
  }
  
  // --- Drag & Drop ---
  iniciarArrastar(e) {
    if (this.engine.fimDeJogo) return
    const alvo = e.target.closest('.peca')
    if (!alvo) return
    
    const casa = alvo.dataset.casa
    const peca = this.engine.pecaEm(casa)
    if (!peca || peca.color !== this.engine.turno) return
    
    e.preventDefault()
    this.arrastando = true
    this.pecaArrastando = { casa, peca, elemento: alvo }
    
    const rect = this.svg.getBoundingClientRect()
    const clientX = e.clientX || e.touches?.[0]?.clientX
    const clientY = e.clientY || e.touches?.[0]?.clientY
    this.posicaoArrastando = {
      x: clientX - rect.left - this.tamanhoCasa / 2,
      y: clientY - rect.top - this.tamanhoCasa / 2
    }
    
    alvo.style.display = 'none'
    this.renderizarPecaArrastando()
  }
  
  arrastar(e) {
    if (!this.arrastando) return
    e.preventDefault()
    
    const rect = this.svg.getBoundingClientRect()
    const clientX = e.clientX || e.touches?.[0]?.clientX
    const clientY = e.clientY || e.touches?.[0]?.clientY
    this.posicaoArrastando = {
      x: clientX - rect.left - this.tamanhoCasa / 2,
      y: clientY - rect.top - this.tamanhoCasa / 2
    }
    this.renderizarPecaArrastando()
  }
  
  finalizarArrastar() {
    if (!this.arrastando) return
    
    const { casa, peca } = this.pecaArrastando
    this.arrastando = false
    this.pecaArrastando = null
    
    const elOriginal = this.grupoPecas.querySelector(`[data-casa="${casa}"]`)
    if (elOriginal) elOriginal.style.display = ''
    this.grupoArrastando.innerHTML = ''
    
    const rect = this.svg.getBoundingClientRect()
    const clientX = this.posicaoArrastando.x + rect.left + this.tamanhoCasa / 2
    const clientY = this.posicaoArrastando.y + rect.top + this.tamanhoCasa / 2
    const elementoSobMouse = document.elementFromPoint(clientX, clientY)
    const casaDestino = elementoSobMouse?.closest('.square')?.dataset.casa
    
    if (casaDestino && casaDestino !== casa) {
      const lanceValido = this.engine.lancesLegaisDe(casa).find(l => l.to === casaDestino)
      if (lanceValido) {
        this.tentarLance(casa, casaDestino, lanceValido.promotion)
        return
      }
    }
    
    this.animarVolta(casa)
  }
  
  animarVolta(casa) {
    const el = this.grupoPecas.querySelector(`[data-casa="${casa}"]`)
    if (!el) return
    el.style.transition = 'transform 0.15s ease-out'
    el.style.transform = 'scale(1.2)'
    setTimeout(() => {
      el.style.transform = ''
      setTimeout(() => el.style.transition = '', 150)
    }, 150)
  }
  
  renderizarPecaArrastando() {
    if (!this.pecaArrastando) return
    const { peca, casa } = this.pecaArrastando
    const { x, y } = this.posicaoArrastando
    
    this.grupoArrastando.innerHTML = ''
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g')
    g.setAttribute('transform', `translate(${x}, ${y})`)
    g.setAttribute('filter', 'url(#sombra-arrastar)')
    g.style.pointerEvents = 'none'
    
    const svgPeca = this.criarElementoPeca(peca, casa, this.tamanhoCasa)
    svgPeca.style.width = `${this.tamanhoCasa}px`
    svgPeca.style.height = `${this.tamanhoCasa}px`
    g.appendChild(svgPeca)
    this.grupoArrastando.appendChild(g)
  }
  
  // --- Renderização principal ---
  renderizar() {
    this.renderizarPecas()
    this.renderizarDestaques()
    this.renderizarUltimoLance()
    this.renderizarXeque()
  }
  
  renderizarPecas() {
    this.grupoPecas.innerHTML = ''
    const tabuleiro = this.engine.getTabuleiro()
    
    for (let y = 0; y < 8; y++) {
      for (let x = 0; x < 8; x++) {
        const peca = tabuleiro[y][x]
        if (!peca) continue
        
        const casa = indicesParaCasa(x, y)
        if (this.pecaArrastando?.casa === casa) continue
        
        const el = this.criarElementoPeca(peca, casa, this.tamanhoCasa)
        this.grupoPecas.appendChild(el)
      }
    }
  }
  
  criarElementoPeca(peca, casa, tamanho) {
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g')
    g.setAttribute('class', 'peca')
    g.setAttribute('data-casa', casa)
    g.setAttribute('data-cor', peca.color)
    g.setAttribute('data-tipo', peca.type)
    
    const { x, y } = this.coordenadasSVG(casa)
    g.setAttribute('transform', `translate(${x}, ${y})`)
    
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
  
  coordenadasSVG(casa) {
    const { x, y } = casaParaIndices(casa)
    const xFinal = this.orientacao === 'w' ? x : 7 - x
    const yFinal = this.orientacao === 'w' ? y : 7 - y
    return {
      x: this.margem + xFinal * this.tamanhoCasa,
      y: this.margem + yFinal * this.tamanhoCasa
    }
  }
  
  renderizarDestaques() {
    this.grupoDestaques.innerHTML = ''
    
    if (this.casaSelecionada) {
      const { x, y } = this.coordenadasSVG(this.casaSelecionada)
      const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect')
      rect.setAttribute('x', x)
      rect.setAttribute('y', y)
      rect.setAttribute('width', this.tamanhoCasa)
      rect.setAttribute('height', this.tamanhoCasa)
      rect.setAttribute('fill', '#FEF3C7')
      rect.setAttribute('class', 'destaque-selecionada')
      this.grupoDestaques.appendChild(rect)
    }
    
    for (const lance of this.lancesLegais) {
      const { x, y } = this.coordenadasSVG(lance.to)
      const centroX = x + this.tamanhoCasa / 2
      const centroY = y + this.tamanhoCasa / 2
      
      const pecaAlvo = this.engine.pecaEm(lance.to)
      if (pecaAlvo) {
        const anel = document.createElementNS('http://www.w3.org/2000/svg', 'circle')
        anel.setAttribute('cx', centroX)
        anel.setAttribute('cy', centroY)
        anel.setAttribute('r', this.tamanhoCasa * 0.42)
        anel.setAttribute('fill', 'none')
        anel.setAttribute('stroke', 'var(--error)')
        anel.setAttribute('stroke-width', 3)
        anel.setAttribute('class', 'destaque-captura')
        this.grupoDestaques.appendChild(anel)
      } else {
        const ponto = document.createElementNS('http://www.w3.org/2000/svg', 'circle')
        ponto.setAttribute('cx', centroX)
        ponto.setAttribute('cy', centroY)
        ponto.setAttribute('r', this.tamanhoCasa * 0.15)
        ponto.setAttribute('fill', 'var(--success)')
        ponto.setAttribute('class', 'destaque-movimento')
        this.grupoDestaques.appendChild(ponto)
      }
    }
  }
  
  renderizarUltimoLance() {
    this.grupoUltimoLance.innerHTML = ''
    if (!this.ultimoLance) return
    
    for (const casa of [this.ultimoLance.from, this.ultimoLance.to]) {
      const { x, y } = this.coordenadasSVG(casa)
      const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect')
      rect.setAttribute('x', x + 2)
      rect.setAttribute('y', y + 2)
      rect.setAttribute('width', this.tamanhoCasa - 4)
      rect.setAttribute('height', this.tamanhoCasa - 4)
      rect.setAttribute('fill', '#FEF3C7')
      rect.setAttribute('class', 'ultimo-lance')
      rect.style.opacity = '0.6'
      this.grupoUltimoLance.appendChild(rect)
    }
  }
  
  renderizarXeque() {
    this.grupoXeque.innerHTML = ''
    if (!this.engine.emXeque) return
    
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
      rect.setAttribute('fill', 'var(--error)')
      rect.setAttribute('class', 'xeque-brilho')
      rect.style.opacity = '0.3'
      rect.style.animation = 'pulseCheck 1s infinite'
      this.grupoXeque.appendChild(rect)
    }
  }
  
  // --- API pública ---
  aoLanceFeito(lance, novoFen) {
    this.ultimoLance = { from: lance.from, to: lance.to }
    this.casaSelecionada = null
    this.lancesLegais = []
    this.renderizar()
  }
  
  setOrientacao(cor) {
    this.orientacao = cor
    this.desenharCoordenadas()
    this.renderizar()
  }
  
  virar() {
    this.setOrientacao(this.orientacao === 'w' ? 'b' : 'w')
  }
  
  setFimDeJogo(xequeMate, empate) {
    this.xequeMate = xequeMate
    this.empate = empate
  }
  
  setEngine(engine) {
    this.engine = engine
    this.renderizar()
  }
  
  destruir() {
    this.svg.remove()
    window.removeEventListener('mousemove', this.arrastar)
    window.removeEventListener('mouseup', this.finalizarArrastar)
    window.removeEventListener('touchmove', this.arrastar)
    window.removeEventListener('touchend', this.finalizarArrastar)
  }
}

export default ArenaBoard