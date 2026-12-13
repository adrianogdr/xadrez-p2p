// Tabuleiro 3D realista com Three.js.
// Expõe a mesma interface pública do BoardRenderer (SVG) usada pelo restante do app:
// engine, orientacao, ultimoLance, renderizar(), aoLanceFeito(), setOrientacao(),
// setFimDeJogo(), atualizarTema() e destruir().
import {
  Scene,
  Color,
  PerspectiveCamera,
  WebGLRenderer,
  Group,
  Mesh,
  BoxGeometry,
  PlaneGeometry,
  CircleGeometry,
  RingGeometry,
  MeshStandardMaterial,
  MeshBasicMaterial,
  DirectionalLight,
  HemisphereLight,
  LatheGeometry,
  SphereGeometry,
  CylinderGeometry,
  TorusGeometry,
  ExtrudeGeometry,
  Shape,
  Vector2,
  Vector3,
  Raycaster,
  Plane,
  PCFSoftShadowMap,
  ACESFilmicToneMapping,
  CanvasTexture,
  DoubleSide,
  SRGBColorSpace
} from 'three'
import { ARQUIVOS, casaParaIndices, indicesParaCasa } from '../core/chess-engine.js'

// Perfis de revolução (raio, altura) — peças clássicas em unidades de casa.
const PERFIS = {
  p: [[0, 0], [0.3, 0], [0.315, 0.04], [0.24, 0.1], [0.15, 0.16], [0.13, 0.22], [0.18, 0.28], [0.12, 0.38], [0.13, 0.44], [0.2, 0.52], [0.2, 0.56], [0, 0.57]],
  r: [[0, 0], [0.34, 0], [0.36, 0.05], [0.29, 0.11], [0.24, 0.17], [0.22, 0.58], [0.26, 0.64], [0.23, 0.68], [0.3, 0.72], [0.31, 0.8], [0, 0.8]],
  b: [[0, 0], [0.31, 0], [0.33, 0.05], [0.25, 0.12], [0.16, 0.2], [0.14, 0.27], [0.2, 0.36], [0.13, 0.48], [0.15, 0.54], [0.11, 0.62], [0.17, 0.7], [0.12, 0.8], [0.07, 0.88], [0, 0.9]],
  q: [[0, 0], [0.35, 0], [0.37, 0.05], [0.3, 0.12], [0.19, 0.21], [0.15, 0.3], [0.2, 0.4], [0.13, 0.52], [0.14, 0.6], [0.18, 0.66], [0.12, 0.76], [0.16, 0.84], [0.22, 0.92], [0.24, 0.98], [0, 0.98]],
  k: [[0, 0], [0.36, 0], [0.38, 0.05], [0.31, 0.12], [0.2, 0.22], [0.16, 0.32], [0.21, 0.42], [0.14, 0.55], [0.15, 0.63], [0.19, 0.7], [0.13, 0.8], [0.17, 0.88], [0.23, 0.98], [0.25, 1.06], [0, 1.06]]
}

function lerCss(nome, fallback) {
  const valor = getComputedStyle(document.documentElement).getPropertyValue(nome).trim()
  return valor || fallback
}

function alturaDosMerlons() {
  return 0.15
}

export class Board3D {
  constructor(container, engine, opcoes = {}) {
    this.container = container
    this.engine = engine
    this.orientacao = opcoes.orientacao || 'w'
    this.estilo = '3d'
    this.ultimoLance = null
    this.xequeMate = false
    this.empate = false
    this.somHabilitado = true
    // Zoom da câmera: 1 = enquadramento automático; <1 aproxima, >1 afasta.
    // Fica salvo no navegador para não reconfigurar a cada abertura.
    this.chaveZoom = 'xadrez-p2p:zoom-3d'
    this.zoomMin = 0.55
    this.zoomMax = 2.6
    this.zoom = this.#lerZoomSalvo()
    this.casaSelecionada = null
    this.lancesLegais = []

    this.onLance = opcoes.onLance || (() => {})
    this.onBloqueado = opcoes.onBloqueado || (() => {})
    this.onDestinoIlegal = opcoes.onDestinoIlegal || (() => {})
    this.onPromocao = opcoes.onPromocao || (() => {})

    this.#lerCores()
    this.#criarCena()
    this.#criarMateriais()
    this.#criarGeometrias()
    this.#criarTabuleiro()
    this.#criarDestaques()
    this.#ligarEventos()
    this.#ajustarTamanho()
    this.renderizar()
  }

  // ------------------------------------------------------------
  // Cena, câmera, luz
  // ------------------------------------------------------------
  #criarCena() {
    this.scene = new Scene()

    // Câmera recuada e um pouco mais alta: o tabuleiro inteiro cabe no
    // quadrado, incluindo a moldura e as peças da borda inferior.
    this.camera = new PerspectiveCamera(34, 1, 0.1, 100)
    // Raio da esfera que envolve o tabuleiro + moldura + peças + margem.
    this.raioEnquadramento = 6.9
    // Alvo e direção base da câmera (dependem da orientação).
    this.alvoCamera = new Vector3()
    this.dirCamera = new Vector3()
    this.#definirCameraBase()
    this.camera.position.copy(this.alvoCamera).add(this.dirCamera.clone().multiplyScalar(18))
    this.camera.lookAt(this.alvoCamera)

    this.renderer = new WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    })
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    this.renderer.shadowMap.enabled = true
    this.renderer.shadowMap.type = PCFSoftShadowMap
    this.renderer.toneMapping = ACESFilmicToneMapping
    this.renderer.toneMappingExposure = 1.08
    this.renderer.setClearColor(0x000000, 0)

    this.canvas = this.renderer.domElement
    this.canvas.className = 'tabuleiro-3d-canvas'
    this.canvas.style.width = '100%'
    this.canvas.style.height = '100%'
    this.canvas.style.display = 'block'
    this.canvas.style.touchAction = 'none'
    this.container.appendChild(this.canvas)

    this.scene.add(new HemisphereLight(0xffffff, 0x3a3f4b, 1.25))

    const principal = new DirectionalLight(0xfff2df, 2.6)
    principal.position.set(5, 11, 7)
    principal.castShadow = true
    const sombra = window.innerWidth < 768 ? 1024 : 2048
    principal.shadow.mapSize.set(sombra, sombra)
    principal.shadow.camera.left = -6.5
    principal.shadow.camera.right = 6.5
    principal.shadow.camera.top = 6.5
    principal.shadow.camera.bottom = -6.5
    principal.shadow.camera.near = 0.5
    principal.shadow.camera.far = 40
    principal.shadow.bias = -0.0005
    principal.shadow.normalBias = 0.02
    this.scene.add(principal)
    this.luzPrincipal = principal

    const preenchimento = new DirectionalLight(0xbfd4ff, 0.75)
    preenchimento.position.set(-6, 6, -5)
    this.scene.add(preenchimento)

    this.grupoTabuleiro = new Group()
    this.grupoPecas = new Group()
    this.grupoDestaques = new Group()
    this.grupoCoordenadas = new Group()
    this.scene.add(this.grupoTabuleiro, this.grupoPecas, this.grupoDestaques, this.grupoCoordenadas)

    this.raycaster = new Raycaster()
    this.ndc = new Vector2()
    this.planoArraste = new Plane(new Vector3(0, 1, 0), -0.18)
    this.pontoArraste = new Vector3()
  }

  #lerCores() {
    const escura = lerCss('--board-dark', '#A9835B')
    this.cores = {
      clara: lerCss('--board-light', '#EBDCC2'),
      escura,
      selecionada: lerCss('--board-selected', '#F6D365'),
      ultimo: lerCss('--board-last', '#EFC75E'),
      xeque: lerCss('--board-check', '#DC2626'),
      dica: lerCss('--board-hint', '#15803D'),
      moldura: new Color(escura).multiplyScalar(0.62).getStyle()
    }
  }

  #criarMateriais() {
    this.materiaisPeca = {
      w: new MeshStandardMaterial({ color: 0xf1e7d3, roughness: 0.32, metalness: 0.06 }),
      b: new MeshStandardMaterial({ color: 0x2a2a33, roughness: 0.38, metalness: 0.14 })
    }

    this.materiaisCasa = {
      clara: new MeshStandardMaterial({ color: this.cores.clara, roughness: 0.82, metalness: 0.02 }),
      escura: new MeshStandardMaterial({ color: this.cores.escura, roughness: 0.78, metalness: 0.03 })
    }

    this.materialMoldura = new MeshStandardMaterial({ color: this.cores.moldura, roughness: 0.62, metalness: 0.05 })
    this.materialBase = new MeshStandardMaterial({ color: 0x1b1b20, roughness: 0.7, metalness: 0.1 })

    this.materiaisDestaque = {
      selecionada: new MeshBasicMaterial({ transparent: true, opacity: 0.55, depthWrite: false, side: DoubleSide }),
      ultimo: new MeshBasicMaterial({ transparent: true, opacity: 0.38, depthWrite: false, side: DoubleSide }),
      xeque: new MeshBasicMaterial({ transparent: true, opacity: 0.5, depthWrite: false, side: DoubleSide }),
      movimento: new MeshBasicMaterial({ transparent: true, opacity: 0.9, depthWrite: false, side: DoubleSide }),
      captura: new MeshBasicMaterial({ transparent: true, opacity: 0.95, depthWrite: false, side: DoubleSide })
    }
    this.#aplicarCoresDestaque()
  }

  #aplicarCoresDestaque() {
    this.materiaisCasa.clara.color.set(this.cores.clara)
    this.materiaisCasa.escura.color.set(this.cores.escura)
    this.materialMoldura.color.set(this.cores.moldura)
    this.materiaisDestaque.selecionada.color.set(this.cores.selecionada)
    this.materiaisDestaque.ultimo.color.set(this.cores.ultimo)
    this.materiaisDestaque.xeque.color.set(this.cores.xeque)
    this.materiaisDestaque.movimento.color.set(this.cores.dica)
    this.materiaisDestaque.captura.color.set(this.cores.xeque)
  }

  #criarGeometrias() {
    this.geometrias = {}
    for (const [tipo, pontos] of Object.entries(PERFIS)) {
      this.geometrias[tipo] = new LatheGeometry(
        pontos.map(([raio, altura]) => new Vector2(raio, altura)),
        48
      )
    }
    this.geometrias.nBase = new CylinderGeometry(0.3, 0.34, 0.16, 32)
    this.geometrias.nCabeca = this.#geometriaCavalo()

    // Detalhes compartilhados entre peças do mesmo tipo (evita alocar a cada lance).
    this.geometrias.pCabeca = new SphereGeometry(0.14, 24, 16)
    this.geometrias.rTopo = new CylinderGeometry(0.27, 0.27, 0.05, 32)
    this.geometrias.merlon = new BoxGeometry(0.11, alturaDosMerlons(), 0.11)
    this.geometrias.bTopo = new SphereGeometry(0.06, 20, 14)
    this.geometrias.qAnel = new TorusGeometry(0.215, 0.035, 12, 40)
    this.geometrias.qConta = new SphereGeometry(0.047, 16, 12)
    this.geometrias.qTopo = new SphereGeometry(0.09, 20, 14)
    this.geometrias.kAnel = new TorusGeometry(0.23, 0.038, 12, 40)
    this.geometrias.kHaste = new BoxGeometry(0.07, 0.3, 0.07)
    this.geometrias.kTravessa = new BoxGeometry(0.24, 0.07, 0.07)
  }

  #geometriaCavalo() {
    const forma = new Shape()
    forma.moveTo(-0.28, 0)
    forma.lineTo(0.26, 0)
    forma.quadraticCurveTo(0.24, 0.12, 0.3, 0.22)
    forma.quadraticCurveTo(0.42, 0.32, 0.42, 0.44)
    forma.quadraticCurveTo(0.5, 0.54, 0.44, 0.62)
    forma.lineTo(0.3, 0.66)
    forma.quadraticCurveTo(0.24, 0.74, 0.22, 0.86)
    forma.lineTo(0.14, 0.72)
    forma.quadraticCurveTo(0.02, 0.66, -0.06, 0.54)
    forma.quadraticCurveTo(-0.16, 0.38, -0.2, 0.22)
    forma.lineTo(-0.28, 0)

    const geometria = new ExtrudeGeometry(forma, {
      depth: 0.34,
      bevelEnabled: true,
      bevelSize: 0.035,
      bevelThickness: 0.035,
      bevelSegments: 3,
      steps: 1,
      curveSegments: 14
    })
    geometria.translate(0, 0, -0.17)
    geometria.computeVertexNormals()
    return geometria
  }

  // ------------------------------------------------------------
  // Tabuleiro
  // ------------------------------------------------------------
  #criarTabuleiro() {
    const base = new Mesh(new BoxGeometry(8.95, 0.5, 8.95), this.materialBase)
    base.position.y = -0.25
    base.receiveShadow = true
    this.grupoTabuleiro.add(base)

    const molduraH = new BoxGeometry(8.95, 0.14, 0.48)
    const molduraV = new BoxGeometry(0.48, 0.14, 8.0)
    for (const z of [-4.235, 4.235]) {
      const peca = new Mesh(molduraH, this.materialMoldura)
      peca.position.set(0, 0.07, z)
      peca.receiveShadow = true
      this.grupoTabuleiro.add(peca)
    }
    for (const x of [-4.235, 4.235]) {
      const peca = new Mesh(molduraV, this.materialMoldura)
      peca.position.set(x, 0.07, 0)
      peca.receiveShadow = true
      this.grupoTabuleiro.add(peca)
    }

    this.casas = []
    const geometriaCasa = new PlaneGeometry(1, 1)
    for (let y = 0; y < 8; y++) {
      for (let x = 0; x < 8; x++) {
        const casa = indicesParaCasa(x, y)
        const clara = (x + y) % 2 === 0
        const malha = new Mesh(geometriaCasa, clara ? this.materiaisCasa.clara : this.materiaisCasa.escura)
        malha.rotation.x = -Math.PI / 2
        const pos = this.#posicaoDaCasa(casa)
        malha.position.set(pos.x, 0.012, pos.z)
        malha.receiveShadow = true
        malha.userData.casa = casa
        this.grupoTabuleiro.add(malha)
        this.casas.push(malha)
      }
    }

    this.texturasTexto = new Map()
    this.geometriaLabel = new PlaneGeometry(0.36, 0.36)
    this.#criarCoordenadas()
  }

  #posicaoDaCasa(casa) {
    // Coordenadas do MUNDO 3D são fixas (a1 no lado +Z, a8 no lado -Z).
    // Quem inverte a perspectiva é só a câmera em setOrientacao(): espelhar
    // as malhas E a câmera ao mesmo tempo anulava a inversão e as brancas
    // continuavam aparecendo embaixo para quem joga de pretas.
    const { x, y } = casaParaIndices(casa)
    return {
      x: -3.5 + x,
      z: -3.5 + y
    }
  }

  #texturaDoTexto(texto) {
    if (this.texturasTexto.has(texto)) return this.texturasTexto.get(texto)
    const canvas = document.createElement('canvas')
    canvas.width = 64
    canvas.height = 64
    const ctx = canvas.getContext('2d')
    ctx.clearRect(0, 0, 64, 64)
    ctx.fillStyle = 'rgba(245, 238, 226, 0.92)'
    ctx.font = '700 40px "Plus Jakarta Sans", system-ui, sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(texto, 32, 34)
    const textura = new CanvasTexture(canvas)
    textura.colorSpace = SRGBColorSpace
    this.texturasTexto.set(texto, textura)
    return textura
  }

  #criarLabel(texto) {
    const material = new MeshBasicMaterial({
      map: this.#texturaDoTexto(texto),
      transparent: true,
      depthWrite: false,
      side: DoubleSide
    })
    const malha = new Mesh(this.geometriaLabel, material)
    malha.rotation.x = -Math.PI / 2
    malha.position.y = 0.145
    malha.userData.texto = texto
    return malha
  }

  #criarCoordenadas() {
    for (const malha of this.grupoCoordenadas.children) malha.material?.dispose()
    this.grupoCoordenadas.clear()

    // Posições e textos são FIXOS no mundo (o tabuleiro é o mesmo objeto).
    // Quando a câmera passa para o lado das pretas, cada rótulo ganha uma
    // rotação de 180° no próprio plano para continuar legível — assim a
    // borda de baixo lê h..a e as fileiras 8..1, como num tabuleiro real
    // visto de lados opostos.
    const invertido = this.orientacao === 'b'
    for (let i = 0; i < 8; i++) {
      const x = -3.5 + i
      for (const z of [-4.235, 4.235]) {
        const label = this.#criarLabel(ARQUIVOS[i])
        label.position.set(x, 0.145, z)
        if (invertido) label.rotation.z = Math.PI
        this.grupoCoordenadas.add(label)
      }

      // Fileira 8 no fundo do mundo (z negativo), fileira 1 na frente.
      const z = -3.5 + i
      const rank = 8 - i
      for (const xLado of [-4.235, 4.235]) {
        const label = this.#criarLabel(String(rank))
        label.position.set(xLado, 0.145, z)
        if (invertido) label.rotation.z = Math.PI
        this.grupoCoordenadas.add(label)
      }
    }
  }

  // ------------------------------------------------------------
  // Peças
  // ------------------------------------------------------------
  #criarPeca(peca, casa) {
    const grupo = new Group()
    const material = this.materiaisPeca[peca.color]

    const adicionar = (malha) => {
      malha.castShadow = true
      malha.receiveShadow = true
      grupo.add(malha)
      return malha
    }

    if (peca.type === 'n') {
      const base = adicionar(new Mesh(this.geometrias.nBase, material))
      base.position.y = 0.08
      const cabeca = adicionar(new Mesh(this.geometrias.nCabeca, material))
      cabeca.position.y = 0.12
      // Perfil do cavalo sempre visível para a câmera; vira para o centro do tabuleiro.
      const arquivo = casa ? casa[0] : 'b'
      cabeca.rotation.y = arquivo <= 'd' ? 0 : Math.PI
      return grupo
    }

    const corpo = adicionar(new Mesh(this.geometrias[peca.type], material))

    if (peca.type === 'p') {
      const cabeca = adicionar(new Mesh(this.geometrias.pCabeca, material))
      cabeca.position.y = 0.64
    }

    if (peca.type === 'r') {
      const topo = adicionar(new Mesh(this.geometrias.rTopo, material))
      topo.position.y = 0.81
      for (let i = 0; i < 6; i++) {
        const angulo = (i / 6) * Math.PI * 2
        const bloco = adicionar(new Mesh(this.geometrias.merlon, material))
        bloco.position.set(Math.cos(angulo) * 0.22, 0.88, Math.sin(angulo) * 0.22)
        bloco.rotation.y = -angulo
      }
    }

    if (peca.type === 'b') {
      const topo = adicionar(new Mesh(this.geometrias.bTopo, material))
      topo.position.y = 0.95
    }

    if (peca.type === 'q') {
      const anel = adicionar(new Mesh(this.geometrias.qAnel, material))
      anel.rotation.x = Math.PI / 2
      anel.position.y = 1.0
      for (let i = 0; i < 9; i++) {
        const angulo = (i / 9) * Math.PI * 2
        const conta = adicionar(new Mesh(this.geometrias.qConta, material))
        conta.position.set(Math.cos(angulo) * 0.19, 1.07, Math.sin(angulo) * 0.19)
      }
      const topo = adicionar(new Mesh(this.geometrias.qTopo, material))
      topo.position.y = 1.14
    }

    if (peca.type === 'k') {
      const anel = adicionar(new Mesh(this.geometrias.kAnel, material))
      anel.rotation.x = Math.PI / 2
      anel.position.y = 1.08
      const haste = adicionar(new Mesh(this.geometrias.kHaste, material))
      haste.position.y = 1.24
      const travessa = adicionar(new Mesh(this.geometrias.kTravessa, material))
      travessa.position.y = 1.28
    }

    return grupo
  }

  #renderizarPecas() {
    this.grupoPecas.clear()
    this.pecasPorCasa = new Map()

    const tabuleiro = this.engine.getTabuleiro()
    for (let y = 0; y < 8; y++) {
      for (let x = 0; x < 8; x++) {
        const peca = tabuleiro[y][x]
        if (!peca) continue
        const casa = indicesParaCasa(x, y)
        if (this.arrastando && this.casaArrastando === casa) continue

        const grupo = this.#criarPeca(peca, casa)
        const pos = this.#posicaoDaCasa(casa)
        grupo.position.set(pos.x, 0.02, pos.z)
        grupo.userData.casa = casa
        grupo.userData.peca = peca
        this.grupoPecas.add(grupo)
        this.pecasPorCasa.set(casa, grupo)
      }
    }
  }

  // ------------------------------------------------------------
  // Destaques
  // ------------------------------------------------------------
  #criarDestaques() {
    this.geometriaCasaDestaque = new PlaneGeometry(0.98, 0.98)
    this.geometriaPonto = new CircleGeometry(0.145, 28)
    this.geometriaAnel = new RingGeometry(0.36, 0.445, 32)
  }

  #adicionarDestaque(geometria, material, casa) {
    const malha = new Mesh(geometria, material)
    malha.rotation.x = -Math.PI / 2
    const pos = this.#posicaoDaCasa(casa)
    malha.position.set(pos.x, 0.035, pos.z)
    malha.renderOrder = 2
    this.grupoDestaques.add(malha)
  }

  #renderizarDestaques() {
    this.grupoDestaques.clear()

    if (this.casaSelecionada) {
      this.#adicionarDestaque(this.geometriaCasaDestaque, this.materiaisDestaque.selecionada, this.casaSelecionada)
    }

    for (const lance of this.lancesLegais) {
      const pecaAlvo = this.engine.pecaEm(lance.to)
      if (pecaAlvo) {
        this.#adicionarDestaque(this.geometriaAnel, this.materiaisDestaque.captura, lance.to)
      } else {
        this.#adicionarDestaque(this.geometriaPonto, this.materiaisDestaque.movimento, lance.to)
      }
    }

    if (this.ultimoLance) {
      for (const casa of [this.ultimoLance.from, this.ultimoLance.to]) {
        this.#adicionarDestaque(this.geometriaCasaDestaque, this.materiaisDestaque.ultimo, casa)
      }
    }

    if (this.engine.emXeque) {
      const tabuleiro = this.engine.getTabuleiro()
      for (let y = 0; y < 8; y++) {
        for (let x = 0; x < 8; x++) {
          const p = tabuleiro[y][x]
          if (p && p.type === 'k' && p.color === this.engine.turno) {
            this.#adicionarDestaque(this.geometriaCasaDestaque, this.materiaisDestaque.xeque, indicesParaCasa(x, y))
          }
        }
      }
    }
  }

  // ------------------------------------------------------------
  // Interação
  // ------------------------------------------------------------
  #ligarEventos() {
    this.canvas.addEventListener('pointerdown', (e) => this.#aoPonteiroBaixo(e))
    this.canvas.addEventListener('pointermove', (e) => this.#aoPonteiroMover(e))
    this.canvas.addEventListener('pointerup', (e) => this.#aoPonteiroCima(e))
    this.canvas.addEventListener('pointercancel', () => this.#cancelarPonteiro())
    this.canvas.addEventListener('contextmenu', (e) => e.preventDefault())

    this.observer = new ResizeObserver(() => this.#ajustarTamanho())
    this.observer.observe(this.container)
  }

  #ajustarTamanho() {
    const largura = this.container.clientWidth
    const altura = this.container.clientHeight
    if (!largura || !altura) return
    this.renderer.setSize(largura, altura, false)
    this.camera.aspect = largura / altura
    this.camera.updateProjectionMatrix()
    this.#enquadrarTabuleiro()
    this.canvas.style.width = '100%'
    this.canvas.style.height = '100%'
    this.#desenhar()
  }

  // Enquadra o tabuleiro inteiro qualquer que seja a proporção do container,
  // recuando a câmera o bastante para o conteúdo caber na vertical e na
  // horizontal (evita cortes em monitores ultrawide/vertical).
  #enquadrarTabuleiro() {
    const fov = (this.camera.fov * Math.PI) / 180
    const aspecto = Math.max(this.camera.aspect || 1, 0.05)
    const raio = this.raioEnquadramento || 6.9
    // Meio-ângulo vertical e horizontal do frustum.
    const meioV = fov / 2
    const meioH = Math.atan(Math.tan(meioV) * aspecto)
    // Distância para a esfera de raio "raio" caber em cada eixo (usa seno,
    // conservador, para não cortar as peças).
    const distV = raio / Math.sin(meioV)
    const distH = raio / Math.sin(meioH)
    // Zoom do usuário multiplica a distância de enquadramento.
    const dist = Math.max(distV, distH) * this.zoom
    this.camera.position
      .copy(this.alvoCamera)
      .add(this.dirCamera.clone().multiplyScalar(dist))
    this.camera.lookAt(this.alvoCamera)
    this.camera.updateProjectionMatrix()
  }

  // Aproximar a câmera (diminui a distância).
  aproximar(passo = 0.9) {
    this.zoom = Math.max(this.zoomMin, this.zoom * passo)
    this.#salvarZoom()
    this.#enquadrarTabuleiro()
    this.#desenhar()
  }

  // Afastar a câmera (aumenta a distância).
  afastar(passo = 1 / 0.9) {
    this.zoom = Math.min(this.zoomMax, this.zoom * passo)
    this.#salvarZoom()
    this.#enquadrarTabuleiro()
    this.#desenhar()
  }

  // Voltar ao enquadramento automático.
  resetarZoom() {
    this.zoom = 1
    this.#salvarZoom()
    this.#enquadrarTabuleiro()
    this.#desenhar()
  }

  // Lê o zoom salvo no navegador (fallback: 1).
  #lerZoomSalvo() {
    try {
      const salvo = parseFloat(localStorage.getItem('xadrez-p2p:zoom-3d'))
      return Number.isFinite(salvo) ? salvo : 1
    } catch {
      return 1
    }
  }

  // Grava o zoom atual no navegador.
  #salvarZoom() {
    try {
      localStorage.setItem('xadrez-p2p:zoom-3d', String(this.zoom))
    } catch { /* ignora */ }
  }

  #ndcDoEvento(e) {
    const rect = this.canvas.getBoundingClientRect()
    if (!rect.width || !rect.height) return null
    this.ndc.set(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      -((e.clientY - rect.top) / rect.height) * 2 + 1
    )
    return this.ndc
  }

  #casaNoPonteiro(e) {
    const ndc = this.#ndcDoEvento(e)
    if (!ndc) return null
    this.raycaster.setFromCamera(ndc, this.camera)
    const acertos = this.raycaster.intersectObjects(this.casas, false)
    return acertos[0]?.object?.userData?.casa || null
  }

  #aoPonteiroBaixo(e) {
    if (this.engine.fimDeJogo) {
      this.onBloqueado('fimDeJogo')
      return
    }
    if (e.pointerType === 'mouse' && e.button !== 0) return
    e.preventDefault()
    try { this.canvas.setPointerCapture(e.pointerId) } catch { /* ignora */ }

    this.ponteiroAtivo = true
    this.inicioPonteiro = { x: e.clientX, y: e.clientY }
    this.candidatoArrastar = null

    const casa = this.#casaNoPonteiro(e)
    const peca = casa ? this.engine.pecaEm(casa) : null
    if (casa && peca && peca.color === this.engine.turno) {
      this.candidatoArrastar = { casa, peca }
    }
  }

  #aoPonteiroMover(e) {
    if (!this.ponteiroAtivo) return
    const dx = e.clientX - this.inicioPonteiro.x
    const dy = e.clientY - this.inicioPonteiro.y
    const distancia = Math.hypot(dx, dy)

    if (!this.arrastando && this.candidatoArrastar && distancia >= 5) {
      this.#iniciarArraste(e)
    }

    if (this.arrastando) {
      e.preventDefault()
      this.#moverArraste(e)
    }
  }

  #iniciarArraste(e) {
    const { casa } = this.candidatoArrastar
    const grupo = this.pecasPorCasa?.get(casa)
    if (!grupo) return
    this.arrastando = true
    this.casaArrastando = casa
    this.grupoArrastando = grupo
    grupo.position.y = 0.22
    grupo.scale.setScalar(1.08)
    this.canvas.style.cursor = 'grabbing'
    this.#moverArraste(e)
  }

  #moverArraste(e) {
    const ndc = this.#ndcDoEvento(e)
    if (!ndc) return
    this.raycaster.setFromCamera(ndc, this.camera)
    if (this.raycaster.ray.intersectPlane(this.planoArraste, this.pontoArraste)) {
      const grupo = this.grupoArrastando
      if (!grupo) return
      grupo.position.x = Math.max(-4.4, Math.min(4.4, this.pontoArraste.x))
      grupo.position.z = Math.max(-4.4, Math.min(4.4, this.pontoArraste.z))
      this.#desenhar()
    }
  }

  #aoPonteiroCima(e) {
    if (!this.ponteiroAtivo) return
    this.ponteiroAtivo = false
    try { this.canvas.releasePointerCapture(e.pointerId) } catch { /* ignora */ }

    const dx = e.clientX - this.inicioPonteiro.x
    const dy = e.clientY - this.inicioPonteiro.y
    const distancia = Math.hypot(dx, dy)

    if (this.arrastando) {
      const origem = this.casaArrastando
      const destino = this.#casaNoPonteiro(e)
      this.#limparArraste()
      this.renderizar()

      if (destino && destino !== origem) {
        const lanceValido = this.engine.lancesLegaisDe(origem).find((l) => l.to === destino)
        if (lanceValido) {
          this.#tentarLance(origem, destino)
        } else if (this.engine.pecaEm(destino)) {
          this.onDestinoIlegal(origem, destino)
        }
      }
      return
    }

    if (distancia < 5) {
      const casa = this.#casaNoPonteiro(e)
      if (casa) this.#tratarClick(casa)
    }
    this.candidatoArrastar = null
  }

  #cancelarPonteiro() {
    this.ponteiroAtivo = false
    if (this.arrastando) {
      this.#limparArraste()
      this.renderizar()
    }
    this.candidatoArrastar = null
  }

  #limparArraste() {
    this.arrastando = false
    this.casaArrastando = null
    this.grupoArrastando = null
    this.canvas.style.cursor = ''
  }

  #tratarClick(casa) {
    if (this.engine.fimDeJogo) {
      this.onBloqueado('fimDeJogo')
      return
    }
    const peca = this.engine.pecaEm(casa)

    if (this.casaSelecionada) {
      if (casa === this.casaSelecionada) {
        this.#limparSelecao()
        return
      }

      const lanceValido = this.lancesLegais.find((l) => l.to === casa)
      if (lanceValido) {
        this.#tentarLance(this.casaSelecionada, casa)
      } else if (peca && peca.color === this.engine.turno) {
        this.#selecionarCasa(casa)
      } else {
        if (peca && peca.color !== this.engine.turno) {
          this.onDestinoIlegal(this.casaSelecionada, casa)
        }
        this.#limparSelecao()
      }
    } else if (peca && peca.color === this.engine.turno) {
      this.#selecionarCasa(casa)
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

  #tentarLance(origem, destino, promocao) {
    const peca = this.engine.pecaEm(origem)
    if (peca && peca.type === 'p') {
      const rankDestino = parseInt(destino[1], 10)
      if ((peca.color === 'w' && rankDestino === 8) || (peca.color === 'b' && rankDestino === 1)) {
        if (!promocao) {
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

  // ------------------------------------------------------------
  // API pública (compatível com BoardRenderer)
  // ------------------------------------------------------------
  renderizar() {
    this.#renderizarPecas()
    this.#renderizarDestaques()
    this.#desenhar()
  }

  #desenhar() {
    this.renderer.render(this.scene, this.camera)
  }

  aoLanceFeito(lance) {
    this.ultimoLance = lance ? { from: lance.from, to: lance.to } : null
    this.casaSelecionada = null
    this.lancesLegais = []
    this.renderizar()
    this.#animarMovimento(lance)
  }

  // Desliza a peça que acabou de se mover da origem ao destino.
  #animarMovimento(lance) {
    if (!lance) return
    const grupo = this.pecasPorCasa?.get(lance.to)
    if (!grupo) return
    const de = this.#posicaoDaCasa(lance.from)
    const para = this.#posicaoDaCasa(lance.to)
    const inicio = performance.now()
    const duracao = 550
    const tick = () => {
      const t = Math.min(1, (performance.now() - inicio) / duracao)
      // ease in/out (suavização)
      const k = t * t * (3 - 2 * t)
      grupo.position.x = de.x + (para.x - de.x) * k
      grupo.position.z = de.z + (para.z - de.z) * k
      this.#desenhar()
      if (t < 1) requestAnimationFrame(tick)
    }
    tick()
  }

  // Posiciona a câmera do lado de quem está jogando. Como o tabuleiro é um
  // objeto 3D fixo, quem gira é o observador: brancas olham do lado +Z,
  // pretas do lado -Z (visão de 180° em torno do eixo vertical).
  #definirCameraBase() {
    const lado = this.orientacao === 'w' ? 1 : -1
    this.alvoCamera.set(0, -0.4, 0.3 * lado)
    this.dirCamera.set(0, 15, 10.5 * lado).sub(this.alvoCamera).normalize()
  }

  setOrientacao(cor) {
    this.orientacao = cor === 'b' ? 'b' : 'w'
    // As malhas do tabuleiro ficam nas posições fixas do mundo; a inversão é
    // feita pela câmera (brancas olham do lado +Z, pretas do lado -Z).
    this.#definirCameraBase()
    this.#enquadrarTabuleiro()
    this.#criarCoordenadas()
    this.renderizar()
  }

  virar() {
    this.setOrientacao(this.orientacao === 'w' ? 'b' : 'w')
  }

  setFimDeJogo(xequeMate, empate) {
    this.xequeMate = Boolean(xequeMate)
    this.empate = Boolean(empate)
  }

  setSom(habilitado) {
    this.somHabilitado = habilitado
  }

  atualizarTema() {
    this.#lerCores()
    this.#aplicarCoresDestaque()
    this.renderizar()
  }

  // Usado por testes automatizados e por integrações que precisam da posição em tela.
  telaDaCasa(casa) {
    const pos = this.#posicaoDaCasa(casa)
    const vetor = new Vector3(pos.x, 0.1, pos.z).project(this.camera)
    const rect = this.canvas.getBoundingClientRect()
    return {
      x: rect.left + (vetor.x * 0.5 + 0.5) * rect.width,
      y: rect.top + (-vetor.y * 0.5 + 0.5) * rect.height
    }
  }

  destruir() {
    this.observer?.disconnect()
    this.canvas?.remove()

    for (const textura of this.texturasTexto?.values() || []) textura.dispose()
    this.texturasTexto?.clear()
    for (const geometria of Object.values(this.geometrias || {})) geometria?.dispose?.()
    for (const material of Object.values(this.materiaisPeca || {})) material?.dispose?.()
    for (const material of Object.values(this.materiaisCasa || {})) material?.dispose?.()
    for (const material of Object.values(this.materiaisDestaque || {})) material?.dispose?.()
    this.materialMoldura?.dispose?.()
    this.materialBase?.dispose?.()

    // Libera o contexto WebGL; sem isso, trocar de estilo várias vezes pode
    // esgotar o limite de contextos do navegador.
    this.renderer?.forceContextLoss?.()
    this.renderer?.dispose()
  }
}

export default Board3D
