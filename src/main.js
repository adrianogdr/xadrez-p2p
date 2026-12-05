// Xadrez P2P — Ponto de entrada principal (Layout Híbrido Arena + Marrom)
import './style.css'
import { ChessEngine, PECAS_UNICODE } from './core/chess-engine.js'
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
import { ArenaLayout } from './ui/arena-layout.jsx'
import { ArenaBoard } from './ui/arena-board.jsx'

// Estado global
let modoAtual = null // 'solo' | 'local' | 'remoto'
let motorJogo = null
let arenaLayout = null
let arenaBoard = null
let promocaoModal = null
let tutorialEngine = null
let somHabilitado = true
let linkSalaAtual = ''

// Elementos DOM (serão populados pelo ArenaLayout)
const $ = (id) => document.getElementById(id)
const els = {}

// Inicialização
async function init() {
  // Inicializar i18n e theme primeiro
  i18n.init()
  themeManager.init()
  
  await sons.carregarPreferencia()
  injetarEstilosTutorial()
  
  // Criar ArenaLayout
  arenaLayout = new ArenaLayout(document.getElementById('app'), {
    onStartSolo: iniciarModoSolo,
    onStartLocal: iniciarModoLocal,
    onCreateRoom: iniciarModoRemotoCriar,
    onJoinRoom: iniciarModoRemotoEntrar,
    onStartRemote: iniciarModoRemoto,
    onShareRoom: abrirModalCompartilhar,
    onLeaveGame: sairDaPartida,
    onTutorialLesson: (lessonId) => tutorialEngine?.iniciarLicao(lessonId),
    onTutorialPrev: () => tutorialEngine?.passoAnterior(),
    onTutorialNext: () => tutorialEngine?.proximoPasso(),
    onCopyShare: () => copiarLinkSala(),
    onCopyPix: () => copiarCodigoPix(),
    onChatSend: (msg) => motorJogo?.enviarChat?.(msg)
  })
  
  // Criar tabuleiro (inicialmente escondido, será mostrado na partida)
  const boardContainer = document.getElementById('tabuleiro')
  if (boardContainer) {
    const engineBase = new ChessEngine()
    arenaBoard = new ArenaBoard(boardContainer, engineBase, {
      onLance: (origem, destino, promocao) => onLanceTabuleiro(origem, destino, promocao),
      onPromocao: (origem, destino, cor, callback) => {
        if (promocaoModal) {
          promocaoModal.mostrar(origem, destino, cor, callback)
        }
      }
    })
  }
  
  // PromocaoModal standalone (para fallback)
  promocaoModal = new PromocaoModal(document.body, onPromocaoEscolhida)
  
  // TutorialEngine
  tutorialEngine = new TutorialEngine(arenaBoard, motorJogo?.engine || new ChessEngine())
  tutorialEngine.on('onAtualizarUI', (ui) => atualizarTutorialUI(ui))
  tutorialEngine.on('onFeedback', (msg, tipo) => showToast(msg, tipo))
  tutorialEngine.on('onConcluido', () => {})
  tutorialEngine.on('onObjetivo', (obj) => {
    const contentEl = document.getElementById('tutorial-lesson-content')
    if (contentEl) contentEl.innerHTML = `<p class="objetivo-pratica">${obj}</p>`
  })
  
  // Renderizar PIX se configurado
  if (PIX.chave) {
    renderizarPixEntrada()
  }
  
  // Verificar se entrou via URL com código de sala
  const urlParams = new URLSearchParams(location.search)
  const codigoUrl = urlParams.get('sala')
  if (codigoUrl) {
    arenaLayout.switchView('modos')
    setTimeout(() => {
      document.querySelector('[data-aba="entrar"]')?.click()
      const input = document.getElementById('codigo-entrar')
      if (input) input.value = codigoUrl
    }, 100)
  }
  
  // Escutar mudanças de idioma/tema
  i18n.subscribe(() => refreshUITexts())
  themeManager.subscribe(() => refreshUITexts())
  
  // Aplicar textos iniciais
  refreshUITexts()
}

// ============================================================
// REFRESH UI TEXTS
// ============================================================
function refreshUITexts() {
  i18n.applyLanguage()
  themeManager.updateSelectors?.()
  
  // Atualizar textos dinâmicos
  atualizarDicaNivel()
  atualizarStatusPartida()
  atualizarJogadores()
  atualizarControlesIA()
  atualizarTutorialUI()
  atualizarModais()
}

function atualizarDicaNivel() {
  const range = document.getElementById('solo-range')
  const eloEl = document.getElementById('solo-elo')
  if (range && eloEl) {
    const v = parseInt(range.value, 10)
    const nivel = NIVEIS_IA[v - 1]
    if (nivel) {
      eloEl.textContent = `${t('eloEstimado', { elo: nivel.elo, nome: nivel.nome })}`
    }
  }
}

// ==================== MODO SOLO ====================
async function iniciarModoSolo() {
  const range = document.getElementById('solo-range')
  const nivel = range ? parseInt(range.value, 10) : 10
  const checkbox = document.getElementById('solo-white')
  const corBrancas = checkbox?.checked ?? true
  const corHumano = corBrancas ? 'w' : 'b'
  
  arenaLayout.switchView('partida')
  
  motorJogo = new ModoSolo({ nivel, corHumano })
  ligarMotorJogo()
  await motorJogo.iniciar()
  
  // Orientar tabuleiro
  if (arenaBoard) arenaBoard.setOrientacao(corHumano)
}

async function iniciarModoLocal() {
  arenaLayout.switchView('partida')
  
  motorJogo = new ModoLocal()
  ligarMotorJogo()
  motorJogo.iniciar()
  
  if (arenaBoard) arenaBoard.setOrientacao('w')
}

async function iniciarModoRemotoCriar() {
  const nome = document.getElementById('nome-remoto')?.value?.trim()
  if (!nome) { showToast(t('nomeObrigatorio'), 'aviso'); return }
  
  const codigo = normalizarCodigo(document.getElementById('codigo-sala')?.value) || gerarCodigo()
  const corBrancas = document.getElementById('cor-brancas-remoto')?.checked ?? true
  
  await iniciarModoRemotoComum(nome, codigo, corBrancas, true)
}

async function iniciarModoRemotoEntrar() {
  const nome = document.getElementById('nome-entrar')?.value?.trim()
  if (!nome) { showToast(t('nomeObrigatorio'), 'aviso'); return }
  
  const codigo = extrairCodigo(document.getElementById('codigo-entrar')?.value)
  if (!codigo || codigo.length < 4) {
    showToast(t('codigoOuLinkInvalido'), 'aviso')
    return
  }
  
  await iniciarModoRemotoComum(nome, codigo, true, false)
}

async function iniciarModoRemotoComum(nome, codigo, corPreferida, souCriador) {
  const statusEl = document.getElementById('status-conexao')
  if (statusEl) {
    statusEl.classList.remove('hidden', 'erro', 'sucesso')
    statusEl.textContent = souCriador ? t('criandoSala') : t('conectandoSala')
  }
  
  const btnCriar = document.getElementById('btn-criar-sala')
  const btnEntrar = document.getElementById('btn-entrar-sala')
  if (btnCriar) btnCriar.disabled = true
  if (btnEntrar) btnEntrar.disabled = true
  
  try {
    arenaLayout.switchView('partida')
    
    motorJogo = new ModoRemoto({
      nome,
      codigo,
      corPreferida: corPreferida ? 'w' : 'b',
      souCriador
    })
    ligarMotorJogo()
    
    const { link } = await motorJogo.iniciar()
    linkSalaAtual = link
    
    if (statusEl) {
      statusEl.classList.add('sucesso')
      statusEl.classList.remove('erro')
      statusEl.innerHTML = `${t('salaCriada')}<br><input type="text" value="${link}" readonly style="width:100%;margin-top:8px;padding:8px;" readonly><button class="btn btn-sm" onclick="copiarLinkSala()">${t('copiarLink')}</button>`
    }
    window.copiarLinkSala = copiarLinkSala
  } catch (err) {
    if (statusEl) {
      statusEl.classList.add('erro')
      statusEl.classList.remove('sucesso')
      statusEl.textContent = t('erroConectar', { msg: err.message })
    }
    showToast(t('erroConectar', { msg: err.message }), 'erro')
    arenaLayout.switchView('modos')
  } finally {
    const btnCriar = document.getElementById('btn-criar-sala')
    const btnEntrar = document.getElementById('btn-entrar-sala')
    if (btnCriar) btnCriar.disabled = false
    if (btnEntrar) btnEntrar.disabled = false
  }
}

async function iniciarModoRemoto(opcoes) {
  // Para compatibilidade com callbacks antigos
  return iniciarModoRemotoComum(opcoes.nome, opcoes.codigo, opcoes.corPreferida === 'w', opcoes.souCriador)
}

function ligarMotorJogo() {
  if (!motorJogo) return
  
  motorJogo.on('onNovaPartida', (estado) => onNovaPartida(estado))
  motorJogo.on('onLanceFeito', (lance, estado) => onLanceFeito(lance, estado))
  motorJogo.on('onFimDeJogo', (info) => onFimDeJogo(info))
  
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

// ==================== CALLBACKS DA PARTIDA ====================
function onNovaPartida(estado) {
  if (arenaBoard) {
    arenaBoard.setEngine(motorJogo.engine)
    arenaBoard.ultimoLance = null
    arenaBoard.setFimDeJogo(false, false)
    arenaBoard.renderizar()
  }
  atualizarUI(estado)
  atualizarHistorico()
  atualizarCapturadas()
  atualizarJogadores()
}

function onLanceFeito(lance, estado) {
  if (arenaBoard) {
    arenaBoard.setEngine(motorJogo.engine)
    if (lance) {
      arenaBoard.aoLanceFeito(lance, estado.fen)
    } else {
      arenaBoard.ultimoLance = null
      arenaBoard.renderizar()
    }
  }
  atualizarUI(estado)
  atualizarHistorico()
  atualizarCapturadas()
  atualizarJogadores()
  tocarSomLance(estado)
}

function onFimDeJogo(info) {
  if (arenaBoard) {
    arenaBoard.setFimDeJogo(info.tipo === 'xeque-mate', info.tipo === 'empate' || info.tipo === 'afogamento')
    arenaBoard.renderizar()
  }
  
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
  
  showToast(msg, tipoToast)
  atualizarStatusPartida()
}

function atualizarUI(estado) {
  if (!estado) return
  atualizarStatusPartida(estado)
}

function atualizarStatusPartida(estado = null) {
  const engine = motorJogo?.engine
  const currentEngine = estado || engine
  if (!currentEngine) return
  
  let status = ''
  
  if (modoAtual === 'solo' && motorJogo) {
    status = currentEngine.turno === motorJogo.corHumano ? t('statusSuaVez') : `${t('vezDasBrancas').replace('Vez das Brancas', currentEngine.turno === 'w' ? t('vezDasBrancas') : t('vezDasPretas'))}`
  } else if (modoAtual === 'remoto' && motorJogo) {
    status = currentEngine.turno === motorJogo.minhaCor ? t('statusSuaVez') : t('statusVezAdversario')
  } else {
    status = currentEngine.turno === 'w' ? t('vezDasBrancas') : t('vezDasPretas')
  }
  
  if (currentEngine.emXeque) status += ` — ${t('statusXeque')}`
  if (currentEngine.fimDeJogo) status = t('statusFimDeJogo')
  
  const statusEl = document.getElementById('status-partida')
  if (statusEl) {
    statusEl.textContent = status
    statusEl.className = 'status-partida' + (currentEngine.emXeque ? ' xeque' : '') + (currentEngine.fimDeJogo ? ' fim' : '')
  }
}

function atualizarHistorico() {
  if (!motorJogo || !motorJogo.engine) return
  const hist = motorJogo.engine.historico
  const container = document.getElementById('history-list')
  if (!container) return
  
  container.innerHTML = ''
  
  for (let i = 0; i < hist.length; i += 2) {
    const num = Math.floor(i / 2) + 1
    const lanceB = hist[i]
    const lanceP = hist[i + 1]
    
    const divNum = document.createElement('span')
    divNum.className = 'history-move-num'
    divNum.textContent = `${num}.`
    container.appendChild(divNum)
    
    const divB = document.createElement('span')
    divB.className = 'history-move-white'
    divB.textContent = lanceB?.san || ''
    container.appendChild(divB)
    
    const divP = document.createElement('span')
    divP.className = 'history-move-black'
    divP.textContent = lanceP?.san || ''
    container.appendChild(divP)
  }
  
  if (hist.length === 0) {
    container.innerHTML = '<span class="history-ellipsis">—</span>'
  }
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
  
  const elB = document.getElementById('opponent-captured')
  const elP = document.getElementById('my-captured')
  if (elB) elB.textContent = `Capturadas: ${capturadasB.join(' ') || '—'}`
  if (elP) elP.textContent = `Capturadas: ${capturadasP.join(' ') || '—'}`
}

function atualizarJogadores() {
  if (modoAtual === 'solo' && motorJogo) {
    const elB = document.getElementById('opponent-name')
    const elP = document.getElementById('my-name')
    if (elB) elB.textContent = motorJogo.corHumano === 'w' ? t('ia') : t('voce')
    if (elP) elP.textContent = motorJogo.corHumano === 'b' ? t('ia') : t('voce')
  } else if (modoAtual === 'remoto' && motorJogo) {
    const elB = document.getElementById('opponent-name')
    const elP = document.getElementById('my-name')
    if (motorJogo.minhaCor === 'w') {
      if (elP) elP.textContent = t('voce')
      if (elB) elB.textContent = motorJogo.adversario?.nome || t('adversario')
    } else {
      if (elB) elB.textContent = motorJogo.adversario?.nome || t('adversario')
      if (elP) elP.textContent = t('voce')
    }
  }
  
  // Atualizar timers ativos
  if (motorJogo?.engine) {
    const meuTurno = motorJogo.engine.turno === (motorJogo.minhaCor || motorJogo.corHumano || 'w')
    const barMeu = document.getElementById('my-timer')
    const barOp = document.getElementById('opponent-timer')
    const cardMeu = barMeu?.closest('.board-header')
    const cardOp = barOp?.closest('.board-header')
    if (cardMeu) cardMeu.classList.toggle('active', meuTurno)
    if (cardOp) cardOp.classList.toggle('active', !meuTurno)
  }
}

// ==================== CALLBACKS SOLO ====================
function onIaComecou() {
  const controles = document.getElementById('controles-ia')
  if (controles) controles.classList.remove('hidden')
  const barra = document.getElementById('barra-pensamento')
  if (barra) barra.style.width = '0%'
  atualizarControlesIA()
}

function onIaPensando(info) {
  atualizarControlesIA(info)
}

function onIaErro(msg) {
  const controles = document.getElementById('controles-ia')
  if (controles) controles.classList.add('hidden')
  showToast(t('iaErro', { msg }), 'erro')
}

function onTurnoHumano() {
  const controles = document.getElementById('controles-ia')
  if (controles) controles.classList.add('hidden')
}

function atualizarControlesIA(info = null) {
  const detalhe = document.getElementById('pensamento-detalhe')
  const barra = document.getElementById('barra-pensamento')
  if (!detalhe || !barra) return
  
  if (info) {
    const nivel = motorJogo?.nivelIA
    const cfg = NIVEIS_IA[nivel - 1]
    const progresso = Math.min(100, (info.depth / cfg.depth) * 100)
    barra.style.width = `${progresso}%`
    detalhe.textContent = t('profundidade', { 
      depth: info.depth, 
      score: info.score >= 0 ? '+' + info.score.toFixed(2) : info.score.toFixed(2) 
    })
  } else {
    detalhe.textContent = t('iaPensando')
  }
}

// ==================== CALLBACKS REMOTO ====================
function onRemotoConectado(info) {
  const statusEl = document.getElementById('status-conexao')
  if (statusEl) {
    statusEl.classList.add('sucesso')
    statusEl.classList.remove('erro')
    statusEl.innerHTML = `${t('salaCriada').replace('Sala criada! Compartilhe o link:', '')} <strong>${formatarCodigo(info.codigo)}</strong>`
  }
  linkSalaAtual = info.link
}

function onCorAtribuida(cor, cores) {
  motorJogo.minhaCor = cor
  if (arenaBoard) arenaBoard.setOrientacao(cor)
  atualizarJogadores()
  const statusEl = document.getElementById('status-partida')
  if (statusEl) statusEl.textContent = cor === 'w' ? t('suaVezBrancas') : t('aguardandoAdversario')
}

function onJogoIniciado() {
  const statusEl = document.getElementById('status-conexao')
  if (statusEl) statusEl.classList.add('hidden')
  
  if (motorJogo?.minhaCor === 'w') {
    atualizarStatusPartida({ turno: 'w' })
  } else {
    atualizarStatusPartida({ turno: 'b' })
  }
}

function onParticipantes(lista) {
  atualizarJogadores()
}

function onJogoAtualizado(estado) {
  if (motorJogo.engine.fen !== estado.fen) {
    motorJogo.engine.carregarFen(estado.fen)
    if (arenaBoard) {
      arenaBoard.setEngine(motorJogo.engine)
      arenaBoard.ultimoLance = null
      arenaBoard.renderizar()
    }
    atualizarUI(estado)
    atualizarHistorico()
    atualizarCapturadas()
    tocarSomLance(estado)
  }
}

function onLanceAdversario(lance) {
  showToast(`${motorJogo.adversario?.nome || t('adversario')}: ${lance.san}`, 'info')
}

function onPedidoEmpate() {
  arenaLayout.showConfirm(t('empateOferecido'), t('oponenteOfereceuEmpate')).then(async () => {
    await motorJogo.aceitarEmpate()
  }).catch(() => {
    motorJogo.recusarEmpate()
  })
}

function onEmpateAceito() {
  showToast(t('empateAceito'), 'sucesso')
}

function onEmpateRecusado() {
  showToast(t('empateRecusado'), 'aviso')
}

function onAdversarioDesistiu() {
  showToast(t('adversarioDesistiu'), 'sucesso')
}

function onPedidoRematch() {
  arenaLayout.showConfirm(t('revanche'), t('revancheOferecida')).then(async () => {
    await motorJogo.aceitarRematch()
  }).catch(() => {
    showToast(t('revancheRecusada'), 'aviso')
  })
}

function onRematchAceito() {
  motorJogo.engine = new ChessEngine()
  if (arenaBoard) {
    arenaBoard.setEngine(motorJogo.engine)
    arenaBoard.ultimoLance = null
    arenaBoard.setFimDeJogo(false, false)
    arenaBoard.renderizar()
  }
  atualizarUI(motorJogo.engine.serializar())
  atualizarHistorico()
  atualizarCapturadas()
  showToast(t('novaPartidaIniciada'), 'sucesso')
}

function onChat(msg, de, proprio) {
  const container = document.getElementById('chat-messages')
  if (!container) return
  
  const div = document.createElement('div')
  div.className = `chat-msg ${proprio ? 'own' : ''}`
  div.innerHTML = `<strong>${proprio ? t('voce') : (motorJogo.adversario?.nome || t('adversario'))}:</strong> ${escapeHtml(msg)}`
  container.appendChild(div)
  container.scrollTop = container.scrollHeight
}

function onAdversarioSaiu() {
  showToast(t('adversarioSaiu'), 'aviso')
  const statusEl = document.getElementById('status-partida')
  if (statusEl) statusEl.textContent = t('adversarioSaiu')
  motorJogo = null
  setTimeout(() => arenaLayout.switchView('modos'), 3000)
}

function onFalhaConexao(detalhe) {
  showToast(t('falhaConexao', { nome: detalhe.nome || t('adversario') }), 'erro')
}

function onRelayFalhou() {
  showToast(t('relayIndisponivel'), 'erro')
}

function onErro(msg) {
  showToast(t('erroGenerico', { msg }), 'erro')
}

function onSaiu() {
  motorJogo = null
  arenaLayout.switchView('modos')
}

// ==================== UI HELPERS ====================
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
      showToast(t('naoSuaVez'), 'aviso')
      if (arenaBoard) arenaBoard.aoLanceFeito({ from: origem, to: destino }, motorJogo.engine.fen)
    }
  }
}

function onPromocaoEscolhida(peca) {
  // Callback já tratado no boardRenderer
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

// ==================== MODAIS E TOASTS ====================
function showToast(message, type = 'info') {
  const container = document.getElementById('toasts')
  if (!container) return
  
  const toast = document.createElement('div')
  toast.className = `toast toast-${type}`
  toast.textContent = message
  container.appendChild(toast)
  
  setTimeout(() => {
    toast.style.animation = 'slideOutRight 0.2s ease forwards'
    setTimeout(() => toast.remove(), 200)
  }, 3500)
}

function escapeHtml(str) {
  return str.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
}

function abrirModalCompartilhar() {
  if (!linkSalaAtual) {
    showToast(t('modoRemoto') + ' ' + t('aviso'), 'aviso')
    return
  }
  
  const input = document.getElementById('compartilhar-link')
  const qr = document.getElementById('compartilhar-qr')
  if (input) input.value = linkSalaAtual
  if (qr) qr.innerHTML = gerarQrSvg(linkSalaAtual)
  
  const modal = document.getElementById('modal-compartilhar')
  if (modal) modal.hidden = false
}

function copiarLinkSala() {
  if (linkSalaAtual) {
    navigator.clipboard.writeText(linkSalaAtual)
    showToast(t('linkCopiado'), 'sucesso')
  }
}

function copiarCodigoPix() {
  const input = document.getElementById('pix-codigo') || document.getElementById('pix-codigo-entrada')
  if (input) {
    navigator.clipboard.writeText(input.value)
    showToast(t('pixCopiado'), 'sucesso')
  }
}

function sairDaPartida() {
  if (motorJogo && motorJogo instanceof ModoRemoto) {
    motorJogo.sair()
  } else {
    motorJogo = null
    arenaLayout.switchView('modos')
  }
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
    
    const qrEl = document.getElementById('pix-qr-entrada')
    const inputEl = document.getElementById('pix-codigo-entrada')
    const cardEl = document.getElementById('card-apoio')
    const btnEl = document.getElementById('btn-apoiar')
    
    if (qrEl) qrEl.innerHTML = svgQrPix(payload)
    if (inputEl) inputEl.value = payload
    if (cardEl) cardEl.classList.remove('hidden')
    if (btnEl) btnEl.classList.add('hidden')
  } catch (e) {
    console.warn('Erro ao gerar Pix:', e)
  }
}

function atualizarTutorialUI(ui) {
  const titleEl = document.querySelector('.tutorial-content h2') || document.querySelector('#tutorial-lesson-content h2')
  const contentEl = document.getElementById('tutorial-lesson-content')
  const prevBtn = document.getElementById('tutorial-prev')
  const nextBtn = document.getElementById('tutorial-next')
  
  if (titleEl) titleEl.textContent = ui.passoTitulo
  if (contentEl) {
    contentEl.innerHTML = `
      <p>${ui.explicacao}</p>
      <div class="tutorial-progresso">${t('passoDe', { atual: ui.numero, total: ui.total })}</div>
    `
  }
  if (prevBtn) prevBtn.disabled = !ui.temAnterior
  if (nextBtn) {
    nextBtn.disabled = !ui.temProximo
    nextBtn.textContent = ui.modoPratica ? t('verificar') : (ui.temProximo ? t('proximo') : t('concluir'))
  }
}

function atualizarModais() {
  i18n.applyLanguage()
}

function abrirTutorial() {
  const modal = document.getElementById('tutorial-overlay')
  if (modal) modal.classList.remove('hidden')
  tutorialEngine?.iniciarLicao('basico')
}

function fecharTutorial() {
  const modal = document.getElementById('tutorial-overlay')
  if (modal) modal.classList.add('hidden')
  tutorialEngine?.limpar()
}

// Inicializar
init()