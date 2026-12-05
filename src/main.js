// Xadrez P2P — Ponto de entrada principal
import './style.css'
import { ChessEngine, PECAS_UNICODE } from './core/chess-engine.js'
import { BoardRenderer } from './ui/board-renderer.js'
import { PromocaoModal } from './ui/promocao-modal.js'
import { TutorialEngine, LICOES, injetarEstilosTutorial } from './ui/tutorial.js'
import { sons } from './ui/sons.js'
import { ModoSolo } from './modos/solo.js'
import { ModoLocal } from './modos/local.js'
import { ModoRemoto } from './modos/remoto.js'
import {
  normalizarCodigo, gerarCodigo, formatarCodigo, linkDaSala, extrairCodigo,
  NIVEIS_IA, PIX
} from './config.js'
import { montarPayloadPix, svgQrPix } from './pix.js'
import { gerarQrSvg } from './utils/qr.js'
import { i18n, t } from './i18n.js'
import { themeManager, themes } from './theme.js'

// Estado global
let modoAtual = null // 'solo' | 'local' | 'remoto'
let motorJogo = null // instância do modo ativo
let boardRenderer = null
let promocaoModal = null
let tutorialEngine = null
let somHabilitado = true
let linkSalaAtual = '' // para QR Code de compartilhamento

// Elementos DOM
const $ = (id) => document.getElementById(id)
const els = {
  // Telas
  telaEntrada: $('tela-entrada'),
  telaJogo: $('tela-jogo'),

  // Modos
  modosCards: document.querySelectorAll('.modo-card'),
  painelSolo: $('painel-solo'),
  painelLocal: $('painel-local'),
  painelRemoto: $('painel-remoto'),

  // Solo
  nivelIa: $('nivel-ia'),
  nivelIaValor: $('nivel-ia-valor'),
  dicaNivel: $('dica-nivel'),
  corBrancasSolo: $('cor-brancas'),
  btnIniciarSolo: $('btn-iniciar-solo'),

  // Local
  btnIniciarLocal: $('btn-iniciar-local'),

  // Remoto
  abasRemoto: document.querySelectorAll('.aba'),
  conteudoAbas: document.querySelectorAll('.conteudo-aba'),
  nomeRemoto: $('nome-remoto'),
  codigoSala: $('codigo-sala'),
  corBrancasRemoto: $('cor-brancas-remoto'),
  btnCriarSala: $('btn-criar-sala'),
  nomeEntrar: $('nome-entrar'),
  codigoEntrar: $('codigo-entrar'),
  btnEntrarSala: $('btn-entrar-sala'),
  statusConexao: $('status-conexao'),

  // PIX (entrada)
  btnApoiar: $('btn-apoiar'),
  cardApoio: $('card-apoio'),
  pixQrEntrada: $('pix-qr-entrada'),
  pixCodigoEntrada: $('pix-codigo-entrada'),
  btnCopiarPixEntrada: $('btn-copiar-pix-entrada'),
  btnFecharApoio: $('btn-fechar-apoio'),

  // Jogo
  modoAtual: $('modo-atual'),
  statusPartida: $('status-partida'),
  btnSom: $('btn-som'),
  btnAjuda: $('btn-ajuda'),
  btnCompartilhar: $('btn-compartilhar'),
  btnSair: $('btn-sair'),
  tabuleiroContainer: $('tabuleiro'),
  promocaoModal: $('promocao-modal'),
  jogadorBrancas: $('jogador-brancas'),
  jogadorPretas: $('jogador-pretas'),
  tempoBrancas: $('tempo-brancas'),
  tempoPretas: $('tempo-pretas'),
  historico: $('historico'),
  capturadasBrancas: $('capturadas-brancas'),
  capturadasPretas: $('capturadas-pretas'),
  controlesIa: $('controles-ia'),
  barraPensamento: $('barra-pensamento'),
  pensamentoDetalhe: $('pensamento-detalhe'),
  chatArea: $('chat-area'),
  chatMensagens: $('chat-mensagens'),
  chatForm: $('chat-form'),
  chatInput: $('chat-input'),

  // Tutorial
  btnTutorial: $('btn-tutorial'),
  tutorialOverlay: $('tutorial-overlay'),
  btnFecharTutorial: $('btn-fechar-tutorial'),
  tutorialListas: document.querySelectorAll('.tutorial-lista-btn'),
  tutorialConteudo: $('tutorial-conteudo'),
  tutorialAnterior: $('tutorial-anterior'),
  tutorialProximo: $('tutorial-proximo'),

  // Modal genérico
  modalGenerico: $('modal-generico'),
  modalTitulo: $('modal-titulo'),
  modalTexto: $('modal-texto'),
  modalConfirmar: $('modal-confirmar'),
  modalCancelar: $('modal-cancelar'),

  // Modal Compartilhar (QR Code)
  modalCompartilhar: $('modal-compartilhar'),
  compartilharQr: $('compartilhar-qr'),
  compartilharLink: $('compartilhar-link'),
  btnCopiarLink: $('btn-copiar-link'),
  btnFecharCompartilhar: $('btn-fechar-compartilhar'),

  // Toasts
  toasts: $('toasts')
}

// Inicialização
async function init() {
  // Inicializar i18n e theme primeiro
  i18n.init()
  themeManager.init()

  // Criar e inserir seletores de tema e idioma no header
  criarSeletoresTemaIdioma()

  // Escutar mudanças de idioma/tema para re-renderizar UI dinâmica
  i18n.subscribe(() => refreshUITexts())
  themeManager.subscribe(() => refreshUITexts())

  await sons.carregarPreferencia()
  atualizarBtnSom()
  injetarEstilosTutorial()
  ligarEventosEntrada()
  ligarEventosJogo()
  ligarEventosTutorial()
  ligarEventosModal()
  ligarEventosCompartilhar()
  ligarEventosApoio()
  promocaoModal = new PromocaoModal(els.tabuleiroContainer, onPromocaoEscolhida)

  // Renderizar PIX se configurado
  if (PIX.chave) {
    renderizarPixEntrada()
  }

  // Verificar se entrou via URL com código de sala
  const urlParams = new URLSearchParams(location.search)
  const codigoUrl = urlParams.get('sala')
  if (codigoUrl) {
    selecionarModo('remoto')
    setTimeout(() => {
      $('aba-entrar').click()
      els.codigoEntrar.value = codigoUrl
    }, 100)
  }

  // Aplicar textos iniciais
  refreshUITexts()
}

// Criar e inserir seletores de tema e idioma no header
function criarSeletoresTemaIdioma() {
  const container = document.getElementById('theme-language-selectors')
  if (!container) return

  // Seletor de Tema
  const themeBtn = themeManager.createSelectorButton()
  const themeDropdown = themeManager.createDropdown()
  themeBtn.setAttribute('aria-controls', 'theme-dropdown')
  themeDropdown.id = 'theme-dropdown'

  // Seletor de Idioma
  const langBtn = document.createElement('button')
  langBtn.className = 'selector-btn'
  langBtn.setAttribute('data-theme-selector', '')
  langBtn.setAttribute('aria-haspopup', 'listbox')
  langBtn.setAttribute('aria-label', t('idiomaLabel'))
  langBtn.setAttribute('aria-controls', 'lang-dropdown')
  const currentLang = i18n.getLanguage()
  langBtn.innerHTML = `<span aria-hidden="true">${currentLang === 'pt' ? '🇧🇷' : '🇺🇸'}</span> <span data-i18n="${currentLang === 'pt' ? 'idiomaPt' : 'idiomaEn'}">${t(currentLang === 'pt' ? 'idiomaPt' : 'idiomaEn')}</span>`

  const langDropdown = document.createElement('div')
  langDropdown.id = 'lang-dropdown'
  langDropdown.className = 'selector-dropdown oculto'
  langDropdown.setAttribute('role', 'listbox')
  langDropdown.setAttribute('aria-label', t('idiomaLabel'))
  langDropdown.innerHTML = `
    <button class="selector-item${currentLang === 'pt' ? ' active' : ''}" data-theme-item="pt" role="option" aria-selected="${currentLang === 'pt'}" aria-current="${currentLang === 'pt' ? 'true' : 'false'}">
      <span aria-hidden="true">🇧🇷</span>
      <span data-i18n="idiomaPt">${t('idiomaPt')}</span>
    </button>
    <button class="selector-item${currentLang === 'en' ? ' active' : ''}" data-theme-item="en" role="option" aria-selected="${currentLang === 'en'}" aria-current="${currentLang === 'en' ? 'true' : 'false'}">
      <span aria-hidden="true">🇺🇸</span>
      <span data-i18n="idiomaEn">${t('idiomaEn')}</span>
    </button>
  `

  langBtn.setAttribute('aria-controls', 'lang-dropdown')

  // Adicionar event listeners para o dropdown de idioma (usar delegation do themeManager)
  // O themeManager já trata cliques em [data-theme-item] e [data-theme-selector]

  // Inserir no container
  container.append(themeBtn, themeDropdown, langBtn, langDropdown)

  // Handler para seleção de idioma
  langDropdown.addEventListener('click', (e) => {
    const item = e.target.closest('[data-theme-item]')
    if (item) {
      const lang = item.getAttribute('data-theme-item')
      if (lang && i18n.setLanguage(lang)) {
        themeManager.closeAllDropdowns()
        // Atualizar botão de idioma
        langBtn.innerHTML = `<span aria-hidden="true">${lang === 'pt' ? '🇧🇷' : '🇺🇸'}</span> <span data-i18n="${lang === 'pt' ? 'idiomaPt' : 'idiomaEn'}">${t(lang === 'pt' ? 'idiomaPt' : 'idiomaEn')}</span>`
        // Atualizar itens ativos
        langDropdown.querySelectorAll('[data-theme-item]').forEach(i => {
          i.classList.toggle('active', i.getAttribute('data-theme-item') === lang)
          i.setAttribute('aria-selected', i.getAttribute('data-theme-item') === lang ? 'true' : 'false')
          i.setAttribute('aria-current', i.getAttribute('data-theme-item') === lang ? 'true' : 'false')
        })
      }
    }
  })
}
function refreshUITexts() {
  // Re-aplicar traduções em elementos dinâmicos
  i18n.applyLanguage()

  // Atualizar textos que são definidos via JS
  atualizarDicaNivel()
  atualizarStatusPartida()
  atualizarJogadores()
  atualizarControlesIA()
  atualizarTutorialUI()
  atualizarModais()

  // Atualizar dica do nível IA
  if (els.nivelIa && els.dicaNivel) {
    const v = parseInt(els.nivelIa.value, 10)
    const nivel = NIVEIS_IA[v - 1]
    if (nivel) {
      els.dicaNivel.textContent = t('eloEstimado', { elo: nivel.elo, nome: t(`licao${nivel.nome.replace(/\s+/g, '')}Titulo`) || nivel.nome })
    }
  }
}

function atualizarDicaNivel() {
  if (!els.nivelIa || !els.dicaNivel) return
  const v = parseInt(els.nivelIa.value, 10)
  const nivel = NIVEIS_IA[v - 1]
  if (nivel) {
    // Usar chave de tradução aproximada
    els.dicaNivel.textContent = `${t('eloEstimado', { elo: nivel.elo, nome: nivel.nome })}`
  }
}

// ==================== TELA DE ENTRADA ====================

function ligarEventosEntrada() {
  // Cards de modo
  els.modosCards.forEach(card => {
    card.addEventListener('click', () => selecionarModo(card.dataset.modo))
  })

  // Slider nível IA
  els.nivelIa.addEventListener('input', () => {
    const v = parseInt(els.nivelIa.value, 10)
    els.nivelIaValor.textContent = v
    atualizarDicaNivel()
  })

  // Botões iniciar
  els.btnIniciarSolo.addEventListener('click', () => iniciarModoSolo())
  els.btnIniciarLocal.addEventListener('click', () => iniciarModoLocal())

  // Abas remoto
  els.abasRemoto.forEach(aba => {
    aba.addEventListener('click', () => {
      els.abasRemoto.forEach(a => a.classList.remove('ativa'))
      els.conteudoAbas.forEach(c => c.classList.remove('ativa'))
      aba.classList.add('ativa')
      $(`aba-${aba.dataset.aba}`).classList.add('ativa')
    })
  })

  els.btnCriarSala.addEventListener('click', () => iniciarModoRemoto(true))
  els.btnEntrarSala.addEventListener('click', () => iniciarModoRemoto(false))

  // Tutorial
  els.btnTutorial.addEventListener('click', () => abrirTutorial())
}

function selecionarModo(modo) {
  modoAtual = modo

  // Esconder todos os painéis
  els.painelSolo.classList.add('oculto')
  els.painelLocal.classList.add('oculto')
  els.painelRemoto.classList.add('oculto')

  // Marcar card ativo
  els.modosCards.forEach(c => c.classList.toggle('ativo', c.dataset.modo === modo))

  // Mostrar painel correspondente
  if (modo === 'solo') els.painelSolo.classList.remove('oculto')
  else if (modo === 'local') els.painelLocal.classList.remove('oculto')
  else if (modo === 'remoto') els.painelRemoto.classList.remove('oculto')
}

async function iniciarModoSolo() {
  const nivel = parseInt(els.nivelIa.value, 10)
  const corBrancas = els.corBrancasSolo.checked
  const corHumano = corBrancas ? 'w' : 'b'

  await trocarTela('jogo')
  els.modoAtual.textContent = t('modoSolo')
  els.modoAtual.className = 'badge-modo modo-solo'

  motorJogo = new ModoSolo({ nivel, corHumano })
  ligarMotorJogo()
  await motorJogo.iniciar()
}

async function iniciarModoLocal() {
  await trocarTela('jogo')
  els.modoAtual.textContent = t('modoLocal')
  els.modoAtual.className = 'badge-modo modo-local'

  motorJogo = new ModoLocal()
  ligarMotorJogo()
  motorJogo.iniciar()
}

async function iniciarModoRemoto(souCriador) {
  const nome = souCriador ? els.nomeRemoto.value.trim() : els.nomeEntrar.value.trim()
  if (!nome) { toast(t('nomeObrigatorio'), 'aviso'); return }

  const codigo = souCriador
    ? normalizarCodigo(els.codigoSala.value) || gerarCodigo()
    : extrairCodigo(els.codigoEntrar.value)

  if (!codigo || codigo.length < 4) {
    toast(souCriador ? t('codigoInvalido') : t('codigoOuLinkInvalido'), 'aviso')
    return
  }

  const corBrancas = souCriador ? els.corBrancasRemoto.checked : true

  els.statusConexao.classList.remove('oculto', 'erro', 'sucesso')
  els.statusConexao.textContent = souCriador ? t('criandoSala') : t('conectandoSala')
  els.btnCriarSala.disabled = true
  els.btnEntrarSala.disabled = true

  try {
    await trocarTela('jogo')
    els.modoAtual.textContent = t('modoRemoto')
    els.modoAtual.className = 'badge-modo modo-remoto'

    motorJogo = new ModoRemoto({
      nome,
      codigo,
      corPreferida: corBrancas ? 'w' : 'b',
      souCriador
    })
    ligarMotorJogo()

    const { link } = await motorJogo.iniciar()
    linkSalaAtual = link

    els.statusConexao.classList.add('sucesso')
    els.statusConexao.innerHTML = `
      ${t('salaCriada')}<br>
      <input type="text" value="${link}" readonly id="link-compartilhar" style="width:100%;margin-top:8px;padding:8px;">
      <button class="btn btn-pequeno" onclick="copiarLink()">${t('copiarLink')}</button>
    `
    window.copiarLink = () => {
      navigator.clipboard.writeText(link)
      toast(t('linkCopiado'), 'sucesso')
    }
  } catch (err) {
    els.statusConexao.classList.add('erro')
    els.statusConexao.textContent = t('erroConectar', { msg: err.message })
    toast(t('erroConectar', { msg: err.message }), 'erro')
    await trocarTela('entrada')
  } finally {
    els.btnCriarSala.disabled = false
    els.btnEntrarSala.disabled = false
  }
}

function ligarMotorJogo() {
  if (!motorJogo) return

  // Callbacks comuns
  motorJogo.on('onNovaPartida', (estado) => onNovaPartida(estado))
  motorJogo.on('onLanceFeito', (lance, estado) => onLanceFeito(lance, estado))
  motorJogo.on('onFimDeJogo', (info) => onFimDeJogo(info))

  // Callbacks específicos por modo
  if (motorJogo instanceof ModoSolo) {
    motorJogo.on('onIaComecou', () => onIaComecou())
    motorJogo.on('onIaPensando', (info) => onIaPensando(info))
    motorJogo.on('onIaErro', (msg) => onIaErro(msg))
    motorJogo.on('onTurnoHumano', () => onTurnoHumano())
  }

  if (motorJogo instanceof ModoRemoto) {
    motorJogo.on('onConectado', (info) => onRemotoConectado(info))
    motorJogo.on('onCorAtribuida', (cor, cores) => onCorAtribuida(cor, cores))
    motorJogo.on('onJogoIniciado', () => onJogoIniciado())
    motorJogo.on('onParticipantes', (lista) => onParticipantes(lista))
    motorJogo.on('onJogoAtualizado', (estado) => onJogoAtualizado(estado))
    motorJogo.on('onLanceAdversario', (lance) => onLanceAdversario(lance))
    motorJogo.on('onPedidoEmpate', () => onPedidoEmpate())
    motorJogo.on('onEmpateAceito', () => onEmpateAceito())
    motorJogo.on('onEmpateRecusado', () => onEmpateRecusado())
    motorJogo.on('onAdversarioDesistiu', () => onAdversarioDesistiu())
    motorJogo.on('onPedidoRematch', () => onPedidoRematch())
    motorJogo.on('onRematchAceito', () => onRematchAceito())
    motorJogo.on('onChat', (msg, de, proprio) => onChat(msg, de, proprio))
    motorJogo.on('onAdversarioSaiu', () => onAdversarioSaiu())
    motorJogo.on('onFalhaConexao', (detalhe) => onFalhaConexao(detalhe))
    motorJogo.on('onRelayFalhou', () => onRelayFalhou())
    motorJogo.on('onErro', (msg) => onErro(msg))
    motorJogo.on('onSaiu', () => onSaiu())
  }
}

// ==================== TELA DE JOGO ====================

async function trocarTela(tela) {
  if (tela === 'jogo') {
    els.telaEntrada.classList.add('oculto')
    els.telaEntrada.classList.remove('ativa')
    els.telaJogo.classList.remove('oculto')
    els.telaJogo.classList.add('ativa')
    if (!boardRenderer) {
      initBoard()
    }
  } else {
    els.telaJogo.classList.add('oculto')
    els.telaJogo.classList.remove('ativa')
    els.telaEntrada.classList.remove('oculto')
    els.telaEntrada.classList.add('ativa')
  }
}

function initBoard() {
  const engineBase = new ChessEngine()
  boardRenderer = new BoardRenderer(els.tabuleiroContainer, engineBase, {
    onLance: (origem, destino, promocao) => onLanceTabuleiro(origem, destino, promocao),
    onPromocao: (origem, destino, cor, callback) => promocaoModal.mostrar(origem, destino, cor, callback)
  })

  if (modoAtual === 'solo' && motorJogo) {
    boardRenderer.setOrientacao(motorJogo.corHumano)
  } else if (modoAtual === 'remoto' && motorJogo) {
    // Aguardar cor atribuída
  } else {
    boardRenderer.setOrientacao('w')
  }
}

function onLanceTabuleiro(origem, destino, promocao) {
  if (!motorJogo) return

  if (modoAtual === 'solo') {
    motorJogo.tentarLanceHumano(origem, destino, promocao)
  } else if (modoAtual === 'local') {
    motorJogo.tentarLance(origem, destino, promocao)
  } else if (modoAtual === 'remoto') {
    if (motorJogo.ehMinhaVez) {
      motorJogo.tentarLance(origem, destino, promocao)
    } else {
      toast(t('naoSuaVez'), 'aviso')
      boardRenderer.aoLanceFeito({ from: origem, to: destino }, motorJogo.engine.fen)
    }
  }
}

function onPromocaoEscolhida(peca) {
  // Callback tratado no boardRenderer
}

function onNovaPartida(estado) {
  boardRenderer.engine = motorJogo.engine
  boardRenderer.ultimoLance = null
  boardRenderer.setFimDeJogo(false, false)
  boardRenderer.renderizar()
  atualizarUI(estado)
  atualizarHistorico()
  atualizarCapturadas()
  atualizarJogadores()
}

function onLanceFeito(lance, estado) {
  boardRenderer.engine = motorJogo.engine
  if (lance) {
    boardRenderer.aoLanceFeito(lance, estado.fen)
  } else {
    boardRenderer.ultimoLance = null
    boardRenderer.renderizar()
  }
  atualizarUI(estado)
  atualizarHistorico()
  atualizarCapturadas()
  atualizarJogadores()
  tocarSomLance(estado)
}

function onFimDeJogo(info) {
  boardRenderer.setFimDeJogo(info.tipo === 'xeque-mate', info.tipo === 'empate' || info.tipo === 'afogamento')
  boardRenderer.renderizar()

  let msg = ''
  let tipoToast = 'info'
  if (info.tipo === 'xeque-mate') {
    msg = t('xequeMate', { vencedor: info.vencedor })
    tipoToast = info.vencedor === t('voce') ? 'sucesso' : 'erro'
    sons.tocar('gameEnd')
  } else if (info.tipo === 'afogamento') {
    msg = t('afogamento')
    tipoToast = 'aviso'
    sons.tocar('gameEnd')
  } else if (info.tipo === 'empate') {
    msg = t('empate')
    tipoToast = 'aviso'
    sons.tocar('gameEnd')
  } else if (info.tipo === 'desistencia') {
    msg = t('desistencia', { vencedor: info.vencedor })
    tipoToast = info.vencedor === t('voce') ? 'sucesso' : 'erro'
    sons.tocar('gameEnd')
  }

  toast(msg, tipoToast)
  els.statusPartida.textContent = msg
  els.statusPartida.className = 'status-partida fim'
}

function atualizarUI(estado) {
  if (!estado) return

  atualizarStatusPartida(estado)
}

function atualizarStatusPartida(estado = null) {
  const engine = motorJogo?.engine
  if (!engine && !estado) return

  const currentEngine = estado || engine
  const turno = currentEngine.turno === 'w' ? t('vezDasBrancas') : t('vezDasPretas')
  let status = `${t('statusAguardando').replace('Aguardando...', '')}${turno}` // fallback

  if (modoAtual === 'solo' && motorJogo) {
    status = engine.turno === motorJogo.corHumano ? t('statusSuaVez') : `${t('vezDasBrancas').replace('Vez das Brancas', engine.turno === 'w' ? 'Brancas' : 'Pretas')}`
  } else if (modoAtual === 'remoto' && motorJogo) {
    status = engine.turno === motorJogo.minhaCor ? t('statusSuaVez') : t('statusVezAdversario')
  } else {
    status = engine.turno === 'w' ? t('vezDasBrancas') : t('vezDasPretas')
  }

  if (currentEngine.emXeque) status += ` — ${t('statusXeque')}`
  if (currentEngine.fimDeJogo) status = t('statusFimDeJogo')

  els.statusPartida.textContent = status
  els.statusPartida.className = 'status-partida' + (currentEngine.emXeque ? ' xeque' : '') + (currentEngine.fimDeJogo ? ' fim' : '')
}

function atualizarHistorico() {
  if (!motorJogo || !motorJogo.engine) return
  const hist = motorJogo.engine.historico
  els.historico.innerHTML = ''

  for (let i = 0; i < hist.length; i += 2) {
    const num = Math.floor(i / 2) + 1
    const lanceB = hist[i]
    const lanceP = hist[i + 1]

    const div = document.createElement('div')
    div.className = 'lance-linha'
    div.innerHTML = `
      <span class="lance-num">${num}.</span>
      <span class="lance-san" data-cor="w">${lanceB?.san || ''}</span>
      <span class="lance-san" data-cor="b">${lanceP?.san || ''}</span>
    `
    els.historico.appendChild(div)
  }
  els.historico.scrollTop = els.historico.scrollHeight
}

function atualizarCapturadas() {
  if (!motorJogo || !motorJogo.engine) return
  const hist = motorJogo.engine.historico
  const capturadasB = []
  const capturadasP = []

  for (const lance of hist) {
    if (lance.captured) {
      const simbolo = PECAS_UNICODE[lance.captured === 'w' ? 'w' : 'b'][lance.captured.toLowerCase()]
      if (lance.captured === 'w') capturadasP.push(simbolo)
      else capturadasB.push(simbolo)
    }
  }

  els.capturadasBrancas.textContent = capturadasB.join(' ')
  els.capturadasPretas.textContent = capturadasP.join(' ')
}

function atualizarJogadores() {
  if (modoAtual === 'solo' && motorJogo) {
    els.jogadorBrancas.querySelector('.jogador-nome').textContent = motorJogo.corHumano === 'w' ? t('voce') : t('ia')
    els.jogadorPretas.querySelector('.jogador-nome').textContent = motorJogo.corHumano === 'b' ? t('voce') : t('ia')

    els.jogadorBrancas.classList.toggle('vez', motorJogo.engine.turno === 'w')
    els.jogadorPretas.classList.toggle('vez', motorJogo.engine.turno === 'b')
  } else if (modoAtual === 'remoto' && motorJogo) {
    if (motorJogo.minhaCor === 'w') {
      els.jogadorBrancas.querySelector('.jogador-nome').textContent = t('voce')
      els.jogadorPretas.querySelector('.jogador-nome').textContent = motorJogo.adversario?.nome || t('adversario')
    } else {
      els.jogadorBrancas.querySelector('.jogador-nome').textContent = motorJogo.adversario?.nome || t('adversario')
      els.jogadorPretas.querySelector('.jogador-nome').textContent = t('voce')
    }
    els.jogadorBrancas.classList.toggle('vez', motorJogo.engine.turno === 'w')
    els.jogadorPretas.classList.toggle('vez', motorJogo.engine.turno === 'b')
  } else {
    els.jogadorBrancas.querySelector('.jogador-nome').textContent = 'Brancas'
    els.jogadorPretas.querySelector('.jogador-nome').textContent = 'Pretas'
    els.jogadorBrancas.classList.toggle('vez', motorJogo?.engine?.turno === 'w')
    els.jogadorPretas.classList.toggle('vez', motorJogo?.engine?.turno === 'b')
  }
}

// ==================== CALLBACKS SOLO ====================

function onIaComecou() {
  els.controlesIa.classList.remove('oculto')
  els.barraPensamento.style.width = '0%'
  atualizarControlesIA()
}

function onIaPensando(info) {
  const nivel = motorJogo.nivelIA
  const cfg = NIVEIS_IA[nivel - 1]
  const progresso = Math.min(100, (info.depth / cfg.depth) * 100)
  els.barraPensamento.style.width = `${progresso}%`
  atualizarControlesIA(info)
}

function onIaErro(msg) {
  els.controlesIa.classList.add('oculto')
  toast(t('iaErro', { msg }), 'erro')
}

function onTurnoHumano() {
  els.controlesIa.classList.add('oculto')
}

function atualizarControlesIA(info = null) {
  if (!els.pensamentoDetalhe) return
  if (info) {
    const nivel = motorJogo.nivelIA
    const cfg = NIVEIS_IA[nivel - 1]
    const progresso = Math.min(100, (info.depth / cfg.depth) * 100)
    els.barraPensamento.style.width = `${progresso}%`
    els.pensamentoDetalhe.textContent = t('profundidade', { depth: info.depth, score: info.score >= 0 ? '+' + info.score.toFixed(2) : info.score.toFixed(2) })
  } else {
    els.pensamentoDetalhe.textContent = t('iaPensando')
  }
}

// ==================== CALLBACKS REMOTO ====================

function onRemotoConectado(info) {
  els.statusConexao.classList.add('sucesso')
  els.statusConexao.innerHTML = `${t('salaCriada').replace('Sala criada! Compartilhe o link:', '')} ${t('statusAguardando').replace('Aguardando...', '')} <strong>${formatarCodigo(info.codigo)}</strong>`
  linkSalaAtual = info.link
}

function onCorAtribuida(cor, cores) {
  motorJogo.minhaCor = cor
  boardRenderer.setOrientacao(cor)
  atualizarJogadores()
  els.statusPartida.textContent = cor === 'w' ? t('suaVezBrancas') : t('aguardandoAdversario')
}

function onJogoIniciado() {
  els.statusConexao.classList.add('oculto')
  if (motorJogo.minhaCor === 'w') {
    els.statusPartida.textContent = t('statusSuaVez')
  } else {
    els.statusPartida.textContent = t('statusVezAdversario')
  }
}

function onParticipantes(lista) {
  atualizarJogadores()
}

function onJogoAtualizado(estado) {
  if (motorJogo.engine.fen !== estado.fen) {
    motorJogo.engine.carregarFen(estado.fen)
    boardRenderer.engine = motorJogo.engine
    boardRenderer.ultimoLance = null
    boardRenderer.renderizar()
    atualizarUI(estado)
    atualizarHistorico()
    atualizarCapturadas()
    tocarSomLance(estado)
  }
}

function onLanceAdversario(lance) {
  toast(`${motorJogo.adversario?.nome || t('adversario')}: ${lance.san}`, 'info')
}

function onPedidoEmpate() {
  mostrarModal(t('empateOferecido'), t('oponenteOfereceuEmpate'), async () => {
    await motorJogo.aceitarEmpate()
  }, () => {
    motorJogo.recusarEmpate()
  })
}

function onEmpateAceito() {
  toast(t('empateAceito'), 'sucesso')
}

function onEmpateRecusado() {
  toast(t('empateRecusado'), 'aviso')
}

function onAdversarioDesistiu() {
  toast(t('adversarioDesistiu'), 'sucesso')
}

function onPedidoRematch() {
  mostrarModal(t('revanche'), t('revancheOferecida'), async () => {
    await motorJogo.aceitarRematch()
  }, () => {
    toast(t('revancheRecusada'), 'aviso')
  })
}

function onRematchAceito() {
  motorJogo.engine = new ChessEngine()
  boardRenderer.engine = motorJogo.engine
  boardRenderer.ultimoLance = null
  boardRenderer.setFimDeJogo(false, false)
  boardRenderer.renderizar()
  atualizarUI(motorJogo.engine.serializar())
  atualizarHistorico()
  atualizarCapturadas()
  toast(t('novaPartidaIniciada'), 'sucesso')
}

function onChat(msg, de, proprio) {
  if (!els.chatArea.classList.contains('oculto')) {
    const div = document.createElement('div')
    div.className = `chat-msg ${proprio ? 'proprio' : ''}`
    div.innerHTML = `<strong>${proprio ? t('voce') : (motorJogo.adversario?.nome || t('adversario'))}:</strong> ${escapeHtml(msg)}`
    els.chatMensagens.appendChild(div)
    els.chatMensagens.scrollTop = els.chatMensagens.scrollHeight
  }
}

function onAdversarioSaiu() {
  toast(t('adversarioSaiu'), 'aviso')
  els.statusPartida.textContent = t('adversarioSaiu')
  motorJogo = null
  setTimeout(() => trocarTela('entrada'), 3000)
}

function onFalhaConexao(detalhe) {
  toast(t('falhaConexao', { nome: detalhe.nome || t('adversario') }), 'erro')
}

function onRelayFalhou() {
  toast(t('relayIndisponivel'), 'erro')
}

function onErro(msg) {
  toast(t('erroGenerico', { msg }), 'erro')
}

function onSaiu() {
  motorJogo = null
  trocarTela('entrada')
}

// ==================== UI JOGO ====================

function ligarEventosJogo() {
  els.btnSair.addEventListener('click', async () => {
    if (motorJogo && motorJogo instanceof ModoRemoto) {
      await motorJogo.sair()
    } else {
      motorJogo = null
      await trocarTela('entrada')
    }
  })

  els.btnSom.addEventListener('click', () => {
    somHabilitado = !somHabilitado
    sons.setHabilitado(somHabilitado)
    atualizarBtnSom()
  })

  els.btnAjuda.addEventListener('click', () => abrirTutorial())

  // Botão Compartilhar (QR Code da sala)
  els.btnCompartilhar.addEventListener('click', () => abrirModalCompartilhar())

  // Chat
  els.chatForm.addEventListener('submit', async (e) => {
    e.preventDefault()
    const msg = els.chatInput.value.trim()
    if (msg && motorJogo instanceof ModoRemoto) {
      await motorJogo.enviarChat(msg)
      els.chatInput.value = ''
    }
  })
}

function atualizarBtnSom() {
  els.btnSom.textContent = somHabilitado ? '🔊' : '🔇'
  els.btnSom.title = somHabilitado ? t('som') : t('som')
}

function tocarSomLance(estado) {
  if (!somHabilitado) return
  if (estado.xequeMate || estado.afogamento || estado.empate) {
    sons.tocar('gameEnd')
  } else if (estado.emXeque) {
    sons.tocar('check')
  } else {
    const hist = motorJogo.engine.historico
    const ultimo = hist[hist.length - 1]
    if (ultimo?.captured) sons.tocar('capture')
    else if (ultimo?.flags?.includes('k') || ultimo?.flags?.includes('q')) sons.tocar('castle')
    else if (ultimo?.promotion) sons.tocar('promote')
    else sons.tocar('move')
  }
}

// ==================== MODAL COMPARTILHAR (QR CODE) ====================

function ligarEventosCompartilhar() {
  els.btnFecharCompartilhar.addEventListener('click', fecharModalCompartilhar)
  els.btnCopiarLink.addEventListener('click', () => {
    navigator.clipboard.writeText(els.compartilharLink.value)
    toast(t('linkCopiado'), 'sucesso')
  })
  els.modalCompartilhar.addEventListener('click', (e) => {
    if (e.target === els.modalCompartilhar) fecharModalCompartilhar()
  })
}

function abrirModalCompartilhar() {
  if (!linkSalaAtual) {
    toast(t('modoRemoto') + ' ' + t('aviso'), 'aviso')
    return
  }

  els.compartilharLink.value = linkSalaAtual
  els.compartilharQr.innerHTML = gerarQrSvg(linkSalaAtual)
  els.modalCompartilhar.classList.remove('oculto')
}

function fecharModalCompartilhar() {
  els.modalCompartilhar.classList.add('oculto')
}

// ==================== APOIO PIX ====================

function ligarEventosApoio() {
  if (!els.btnApoiar || !els.btnFecharApoio) return

  els.btnApoiar.addEventListener('click', () => {
    els.cardApoio.classList.remove('oculto')
    els.btnApoiar.classList.add('oculto')
  })

  els.btnFecharApoio.addEventListener('click', () => {
    els.cardApoio.classList.add('oculto')
    els.btnApoiar.classList.remove('oculto')
  })

  els.btnCopiarPixEntrada.addEventListener('click', () => {
    navigator.clipboard.writeText(els.pixCodigoEntrada.value)
    toast(t('pixCopiado'), 'sucesso')
  })
}

function renderizarPixEntrada() {
  if (!PIX.chave) return

  try {
    const payload = montarPayloadPix({
      chave: PIX.chave,
      nome: PIX.nome,
      cidade: PIX.cidade,
      descricao: PIX.descricao
    })

    els.pixQrEntrada.innerHTML = svgQrPix(payload)
    els.pixCodigoEntrada.value = payload
    els.cardApoio.classList.remove('oculto')
    els.btnApoiar.classList.add('oculto')
  } catch (e) {
    console.warn('Erro ao gerar Pix:', e)
  }
}

// ==================== TUTORIAL ====================

function ligarEventosTutorial() {
  els.btnFecharTutorial.addEventListener('click', fecharTutorial)
  els.tutorialAnterior.addEventListener('click', () => tutorialEngine?.passoAnterior())
  els.tutorialProximo.addEventListener('click', () => tutorialEngine?.proximoPasso())

  els.tutorialListas.forEach(btn => {
    btn.addEventListener('click', () => {
      els.tutorialListas.forEach(b => b.classList.remove('ativa'))
      btn.classList.add('ativa')
      tutorialEngine?.iniciarLicao(btn.dataset.licao)
    })
  })
}

function abrirTutorial() {
  if (!tutorialEngine && boardRenderer) {
    tutorialEngine = new TutorialEngine(boardRenderer, motorJogo?.engine || new ChessEngine())
    tutorialEngine.on('onAtualizarUI', (ui) => atualizarTutorialUI(ui))
    tutorialEngine.on('onFeedback', (msg, tipo) => toast(msg, tipo))
    tutorialEngine.on('onConcluido', () => {})
    tutorialEngine.on('onObjetivo', (obj) => {
      els.tutorialConteudo.innerHTML = `<p class="objetivo-pratica">${obj}</p>`
    })
  }
  els.tutorialOverlay.classList.remove('oculto')
  tutorialEngine?.iniciarLicao('basico')
}

function fecharTutorial() {
  els.tutorialOverlay.classList.add('oculto')
  tutorialEngine?.limpar()
}

function atualizarTutorialUI(ui) {
  const titleEl = document.querySelector('.tutorial-cabecalho h2')
  if (titleEl) titleEl.textContent = t('tutorialTitulo')

  els.tutorialConteudo.innerHTML = `
    <h3>${ui.passoTitulo}</h3>
    <p>${ui.explicacao}</p>
    <div class="tutorial-progresso">${t('passoDe', { atual: ui.numero, total: ui.total })}</div>
  `
  els.tutorialAnterior.disabled = !ui.temAnterior
  els.tutorialProximo.disabled = !ui.temProximo
  els.tutorialProximo.textContent = ui.modoPratica ? t('verificar') : (ui.temProximo ? t('proximo') : t('concluir'))
}

// ==================== MODAL GENÉRICO ====================

let modalResolver = null

function mostrarModal(titulo, texto, onConfirmar, onCancelar) {
  els.modalTitulo.textContent = titulo
  els.modalTexto.textContent = texto
  els.modalGenerico.classList.remove('oculto')

  modalResolver = { onConfirmar, onCancelar }
}

function ligarEventosModal() {
  els.modalConfirmar.addEventListener('click', () => {
    els.modalGenerico.classList.add('oculto')
    modalResolver?.onConfirmar?.()
    modalResolver = null
  })
  els.modalCancelar.addEventListener('click', () => {
    els.modalGenerico.classList.add('oculto')
    modalResolver?.onCancelar?.()
    modalResolver = null
  })
}

// ==================== UTILITÁRIOS ====================

function toast(mensagem, tipo = 'info', duracao = 3500) {
  const el = document.createElement('div')
  el.className = `toast toast-${tipo}`
  el.textContent = mensagem
  els.toasts.appendChild(el)
  setTimeout(() => {
    el.classList.add('saindo')
    setTimeout(() => el.remove(), 200)
  }, duracao)
}

function escapeHtml(str) {
  return str.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
}

// Inicializar
init()