// Arena Layout — Sidebar + 4 Views + Navigation
// Baseado no design "Arena Noturna" do Stitch
import { i18n, t } from '../i18n.js'
import { themeManager } from '../theme.js'

export class ArenaLayout {
  constructor(container, callbacks = {}) {
    this.container = container
    this.callbacks = callbacks
    this.currentView = 'modos'
    this.selectedMode = null
    this.sidebarCollapsed = false
    this.modalResolve = null
    
    this.views = {
      modos: 'view-modos',
      partida: 'view-partida',
      tutorial: 'view-tutorial',
      compartilhar: 'view-compartilhar'
    }
    
    this.navItems = [
      { id: 'modos', icon: 'sports_esports', label: 'modosNav' },
      { id: 'partida', icon: 'grid_on', label: 'partidaNav' },
      { id: 'tutorial', icon: 'school', label: 'tutorialNav' },
      { id: 'compartilhar', icon: 'qr_code_2', label: 'compartilharNav' }
    ]
    
    this.render()
    this.bindEvents()
    this.setupThemeLangSelectors()
  }
  
  render() {
    this.container.innerHTML = `
      <div class="app-shell" data-theme="marrom">
        <!-- Sidebar -->
        <aside class="sidebar" role="navigation" aria-label="Navegação principal">
          <div class="flex flex-col flex-1">
            <div class="sidebar-brand">
              <div class="brand-icon">
                <span class="material-symbols-outlined" aria-hidden="true">chess</span>
              </div>
              <div class="brand-text">
                <span class="brand-name" data-i18n="appTitle">Xadrez P2P</span>
                <span class="brand-subtitle" data-i18n="appSubtitle">Arena Noturna</span>
              </div>
            </div>
            
            <nav class="sidebar-nav" aria-label="Telas do aplicativo">
              ${this.navItems.map(item => `
                <button type="button" class="nav-btn${item.id === 'modos' ? ' active' : ''}" 
                        data-view="${item.id}" aria-label="${t(item.label)}">
                  <span class="material-symbols-outlined" aria-hidden="true">${item.icon}</span>
                  <span data-i18n="${item.label}">${t(item.label)}</span>
                </button>
              `).join('')}
            </nav>
            
            <div class="sidebar-footer">
              <div class="network-status">
                <span data-i18n="networkLabel">Rede WebRTC</span>
                <span class="network-indicator">
                  <span class="dot" aria-hidden="true"></span>
                  <span data-i18n="networkReady">Pronta</span>
                </span>
              </div>
              <button type="button" class="btn-ghost" id="toggle-som" aria-label="Efeitos sonoros">
                <span data-i18n="soundLabel">Efeitos sonoros</span>
                <span class="material-symbols-outlined" aria-hidden="true">volume_up</span>
              </button>
            </div>
          </div>
        </aside>
        
        <!-- Main Content -->
        <main class="main-content" role="main">
          <!-- Header com seletores -->
          <header class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div class="view-header" id="view-header">
              <h1 class="view-title" id="view-title" data-i18n="modosTitle">Escolha o modo de partida</h1>
              <p class="view-subtitle" id="view-subtitle" data-i18n="modosSubtitle">Jogue offline contra Stockfish, local no mesmo aparelho ou P2P direto no navegador.</p>
            </div>
            
            <div class="header-selectors" id="header-selectors"></div>
          </header>
          
          <!-- Views -->
          <section id="view-modos" class="view active" aria-labelledby="modos-title">
            <div id="modos-content"></div>
          </section>
          
          <section id="view-partida" class="view" aria-labelledby="partida-title" hidden>
            <div id="partida-content"></div>
          </section>
          
          <section id="view-tutorial" class="view" aria-labelledby="tutorial-title" hidden>
            <div id="tutorial-content"></div>
          </section>
          
          <section id="view-compartilhar" class="view" aria-labelledby="compartilhar-title" hidden>
            <div id="compartilhar-content"></div>
          </section>
        </main>
      </div>
      
      <!-- Toasts -->
      <div class="toasts" id="toasts" aria-live="polite"></div>
      
      <!-- Modal Genérico -->
      <div class="modal-overlay" id="modal-generico" hidden role="dialog" aria-modal="true" aria-labelledby="modal-titulo">
        <div class="modal">
          <header class="modal-header">
            <h3 id="modal-titulo"></h3>
            <button type="button" class="modal-close" id="modal-fechar" aria-label="Fechar">
              <span class="material-symbols-outlined" aria-hidden="true">close</span>
            </button>
          </header>
          <div class="modal-body">
            <p id="modal-texto"></p>
          </div>
          <footer class="modal-footer">
            <button type="button" class="btn btn-secondary" id="modal-cancelar" data-i18n="cancelar">Cancelar</button>
            <button type="button" class="btn btn-primary" id="modal-confirmar" data-i18n="confirmar">Confirmar</button>
          </footer>
        </div>
      </div>
      
      <!-- Modal Compartilhar -->
      <div class="modal-overlay" id="modal-compartilhar" hidden role="dialog" aria-modal="true" aria-labelledby="compartilhar-titulo">
        <div class="modal">
          <header class="modal-header">
            <h3 id="compartilhar-titulo" data-i18n="compartilharTitulo">Compartilhar Sala</h3>
            <button type="button" class="modal-close" id="compartilhar-fechar" aria-label="Fechar">
              <span class="material-symbols-outlined" aria-hidden="true">close</span>
            </button>
          </header>
          <div class="modal-body">
            <div id="compartilhar-qr" class="flex justify-center mb-4"></div>
            <p class="text-center text-sm text-muted" data-i18n="compartilharDica">Escaneie o QR Code ou copie o link:</p>
            <div class="flex gap-2">
              <input type="text" id="compartilhar-link" readonly class="input" aria-label="Link da sala">
              <button type="button" class="btn btn-primary" id="copiar-link" data-i18n="copiarLink">Copiar Link</button>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Modal Pix -->
      <div class="modal-overlay" id="modal-pix" hidden role="dialog" aria-modal="true" aria-labelledby="pix-titulo">
        <div class="modal">
          <header class="modal-header">
            <h3 id="pix-titulo" data-i18n="pixTitulo">Apoie o Xadrez P2P</h3>
            <button type="button" class="modal-close" id="pix-fechar" aria-label="Fechar">
              <span class="material-symbols-outlined" aria-hidden="true">close</span>
            </button>
          </header>
          <div class="modal-body">
            <p class="text-sm text-muted" data-i18n="pixDesc">Se você gosta do projeto, considere um café via Pix Copia e Cola:</p>
            <div class="flex gap-2">
              <input type="text" id="pix-codigo" readonly class="input font-mono text-xs" value="00020126360014br.gov.bcb.pix0114apoio@xadrezp2p" aria-label="Código Pix">
              <button type="button" class="btn btn-primary" id="copiar-pix" data-i18n="copiar">Copiar</button>
            </div>
          </div>
        </div>
      </div>
    `
    
    // Injetar seletores de tema/idioma no header
    this.injectSelectors()
    
    // Renderizar conteúdo das views
    this.renderModosView()
    this.renderPartidaView()
    this.renderTutorialView()
    this.renderCompartilharView()
  }
  
  injectSelectors() {
    const container = document.getElementById('header-selectors')
    if (!container) return
    
    const currentTheme = themeManager.getTheme()
    const currentLang = i18n.getLanguage()
    
    container.innerHTML = `
      <!-- Seletor de Tema (3 opções) -->
      <div class="selector-group" role="group" aria-label="${t('themeLabel')}">
        <button type="button" class="selector-btn${currentTheme === 'claro' ? ' active' : ''}" 
                data-set-theme="claro" aria-pressed="${currentTheme === 'claro'}">
          <span class="material-symbols-outlined" aria-hidden="true">light_mode</span>
          <span data-i18n="temaClaro">${t('temaClaro')}</span>
        </button>
        <button type="button" class="selector-btn${currentTheme === 'marrom' ? ' active' : ''}" 
                data-set-theme="marrom" aria-pressed="${currentTheme === 'marrom'}">
          <span class="material-symbols-outlined" aria-hidden="true">coffee</span>
          <span data-i18n="temaMarrom">${t('temaMarrom')}</span>
        </button>
        <button type="button" class="selector-btn${currentTheme === 'escuro' ? ' active' : ''}" 
                data-set-theme="escuro" aria-pressed="${currentTheme === 'escuro'}">
          <span class="material-symbols-outlined" aria-hidden="true">dark_mode</span>
          <span data-i18n="temaEscuro">${t('temaEscuro')}</span>
        </button>
      </div>
      
      <!-- Seletor de Idioma (Toggle PT/EN) -->
      <div class="selector-group selector-lang" role="group" aria-label="${t('languageLabel')}">
        <button type="button" class="selector-btn selector-lang-btn${currentLang === 'pt' ? ' active' : ''}" 
                data-set-lang="pt" aria-pressed="${currentLang === 'pt'}"
                title="${t('langPtTitle')}">
          <span aria-hidden="true" class="lang-flag">🇧🇷</span>
          <span class="lang-code" data-i18n="idiomaPt">${t('idiomaPt')}</span>
          ${currentLang === 'pt' ? '<span class="lang-check material-symbols-outlined" aria-hidden="true">check</span>' : ''}
        </button>
        <button type="button" class="selector-btn selector-lang-btn${currentLang === 'en' ? ' active' : ''}" 
                data-set-lang="en" aria-pressed="${currentLang === 'en'}"
                title="${t('langEnTitle')}">
          <span aria-hidden="true" class="lang-flag">🇺🇸</span>
          <span class="lang-code" data-i18n="idiomaEn">${t('idiomaEn')}</span>
          ${currentLang === 'en' ? '<span class="lang-check material-symbols-outlined" aria-hidden="true">check</span>' : ''}
        </button>
      </div>
    `
  }
  
  renderModosView() {
    const container = document.getElementById('modos-content')
    if (!container) return
    
    container.innerHTML = `
      <div class="modes-grid" role="group" aria-label="${t('modesLabel')}">
        <button type="button" class="mode-card" data-mode="solo" aria-label="${t('soloTitle')}">
          <div class="mode-card-header">
            <div class="flex items-center justify-between">
              <span class="mode-icon" style="background: var(--success); color: var(--on-primary);">
                <span class="material-symbols-outlined" aria-hidden="true">smart_toy</span>
              </span>
              <span class="badge badge-primary" data-i18n="badgeOffline">${t('badgeOffline')}</span>
            </div>
            <h2 class="mode-title" data-i18n="soloTitle">${t('soloTitle')}</h2>
            <p class="mode-desc" data-i18n="soloDesc">${t('soloDesc')}</p>
          </div>
        </button>
        
        <button type="button" class="mode-card" data-mode="local" aria-label="${t('localTitle')}">
          <div class="mode-card-header">
            <div class="flex items-center justify-between">
              <span class="mode-icon" style="background: var(--surface-2); color: var(--text); border: 1px solid var(--border);">
                <span class="material-symbols-outlined" aria-hidden="true">group</span>
              </span>
              <span class="badge" data-i18n="badgeOffline">${t('badgeOffline')}</span>
            </div>
            <h2 class="mode-title" data-i18n="localTitle">${t('localTitle')}</h2>
            <p class="mode-desc" data-i18n="localDesc">${t('localDesc')}</p>
          </div>
        </button>
        
        <button type="button" class="mode-card" data-mode="remoto" aria-label="${t('remoteTitle')}">
          <div class="mode-card-header">
            <div class="flex items-center justify-between">
              <span class="mode-icon" style="background: var(--warning); color: var(--on-primary);">
                <span class="material-symbols-outlined" aria-hidden="true">hub</span>
              </span>
              <span class="badge badge-warning" data-i18n="badgeOnline">${t('badgeOnline')}</span>
            </div>
            <h2 class="mode-title" data-i18n="remoteTitle">${t('remoteTitle')}</h2>
            <p class="mode-desc" data-i18n="remoteDesc">${t('remoteDesc')}</p>
          </div>
        </button>
      </div>
      
      <!-- Painel de configuração do modo selecionado -->
      <div class="config-panel" id="cfg-solo" role="region" aria-label="${t('cfgSolo')}">
        <div class="config-header">
          <h3 class="config-title" data-i18n="cfgSolo">${t('cfgSolo')}</h3>
          <span class="config-elo font-mono" id="solo-elo" data-i18n="eloLabel" data-i18n-params='{"nivel":"10","elo":"1600"}'></span>
        </div>
        <input type="range" id="solo-range" min="1" max="20" value="10" class="config-range" aria-label="${t('nivelIA')}">
        <label class="config-checkbox">
          <input type="checkbox" id="solo-white" checked>
          <span data-i18n="playWhite">${t('playWhite')}</span>
        </label>
        <div class="config-actions">
          <button type="button" class="btn btn-primary btn-lg w-full" id="btn-iniciar-solo" data-i18n="startSolo">${t('startSolo')}</button>
        </div>
      </div>
      
      <div class="config-panel" id="cfg-local" hidden role="region" aria-label="${t('cfgLocal')}">
        <h3 class="config-title" data-i18n="cfgLocal">${t('cfgLocal')}</h3>
        <p class="text-sm text-muted" data-i18n="cfgLocalDesc">${t('cfgLocalDesc')}</p>
        <button type="button" class="btn btn-primary btn-lg w-full" id="btn-iniciar-local" data-i18n="startLocal">${t('startLocal')}</button>
      </div>
      
      <div class="config-panel" id="cfg-remoto" hidden role="region" aria-label="${t('cfgRemote')}">
        <h3 class="config-title" data-i18n="cfgRemote">${t('cfgRemote')}</h3>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input type="text" id="nome-remoto" placeholder="${t('seuNome')}" class="input" aria-label="${t('seuNome')}">
          <input type="text" id="codigo-sala" placeholder="${t('codigoSalaPlaceholder')}" class="input font-mono" aria-label="${t('codigoSala')}">
        </div>
        <button type="button" class="btn btn-primary btn-lg w-full" id="btn-criar-sala" data-i18n="createRoom">${t('createRoom')}</button>
      </div>
    `
  }
  
  renderPartidaView() {
    const container = document.getElementById('partida-content')
    if (!container) return
    
    container.innerHTML = `
      <div class="game-layout">
        <!-- Lado do Tabuleiro -->
        <div class="board-area">
          <div class="board-header">
            <div class="board-header-left">
              <div class="board-avatar">
                <span class="material-symbols-outlined" aria-hidden="true">person</span>
              </div>
              <div class="board-info">
                <div class="board-name" id="opponent-name" data-i18n="aguardando">${t('aguardando')}</div>
                <div class="board-captured" id="opponent-captured"><span data-i18n="capturadasLabel">${t('capturadasLabel')}</span> <span id="opponent-captured-count">—</span></div>
              </div>
            </div>
            <div class="board-timer font-mono" id="opponent-timer">10:00</div>
          </div>
          
          <div class="board-container">
            <div id="tabuleiro" class="board-svg" role="grid" aria-label="Tabuleiro de xadrez"></div>
            
            <!-- Modal Promoção -->
            <div class="promotion-modal" id="promocao-modal" hidden role="dialog" aria-modal="true" aria-labelledby="promocao-titulo">
              <div class="promotion-content">
                <h3 class="promotion-title" id="promocao-titulo" data-i18n="promocaoTitulo">${t('promocaoTitulo')}</h3>
                <div class="promotion-options" id="promocao-opcoes"></div>
              </div>
            </div>
          </div>
          
          <div class="board-header">
            <div class="board-header-left">
              <div class="board-avatar">
                <span class="material-symbols-outlined" aria-hidden="true">person</span>
              </div>
              <div class="board-info">
                <div class="board-name" id="my-name"><span data-i18n="voceLabel">${t('voceLabel')}</span> (<span id="my-color" data-i18n="turnBrancas">${t('turnBrancas')}</span>)</div>
                <div class="board-captured" id="my-captured"><span data-i18n="capturadasLabel">${t('capturadasLabel')}</span> <span id="my-captured-count">—</span></div>
              </div>
            </div>
            <div class="board-timer font-mono" id="my-timer">10:00</div>
          </div>
        </div>
        
        <!-- Sidebar da Partida -->
        <aside class="game-sidebar">
          <!-- Painel de Lances -->
          <div class="history-panel">
            <div class="history-header">
              <h3 class="history-title" data-i18n="historyTitle">${t('historyTitle')}</h3>
              <span class="history-latency font-mono" id="latency"><span data-i18n="latencyLabel">${t('latencyLabel')}</span> · <span id="latency-value">0ms</span></span>
            </div>
            <div class="history-list" id="history-list">
              <span class="history-ellipsis">${t('nenhumLance')}</span>
            </div>
            <div class="flex gap-2 mt-2">
              <button type="button" class="btn btn-secondary btn-sm flex-1" id="btn-compartilhar-partida" data-i18n="shareBtn">${t('shareBtn')}</button>
              <button type="button" class="btn btn-ghost btn-sm" id="btn-sair-partida" data-i18n="leaveBtn">${t('leaveBtn')}</button>
            </div>
          </div>
          
          <!-- Chat -->
          <div class="chat-panel">
            <header class="chat-header">
              <h3 class="chat-title" data-i18n="chatTitle">${t('chatTitle')}</h3>
            </header>
            <div class="chat-messages" id="chat-messages"></div>
            <form class="chat-form" id="chat-form">
              <input type="text" id="chat-input" placeholder="${t('chatPlaceholder')}" class="chat-input input" aria-label="${t('chatPlaceholder')}" autocomplete="off">
              <button type="submit" class="btn btn-primary chat-send" data-i18n="chatSend">${t('chatSend')}</button>
            </form>
          </div>
        </aside>
      </div>
    `
  }
  
  renderTutorialView() {
    const container = document.getElementById('tutorial-content')
    if (!container) return
    
    const lessons = [
      { id: 'basico', label: 'tutorialBasico', icon: '🎯' },
      { id: 'especiais', label: 'tutorialEspeciais', icon: '⭐' },
      { id: 'xeque', label: 'tutorialXeque', icon: '🛡️' },
      { id: 'estrategia', label: 'tutorialEstrategia', icon: '🧠' },
      { id: 'pratica', label: 'tutorialPratica', icon: '🎮' }
    ]
    
    container.innerHTML = `
      <div class="tutorial-layout">
        <nav class="tutorial-nav" aria-label="${t('tutorialNavLabel')}">
          ${lessons.map((lesson, i) => `
            <button type="button" class="tutorial-nav-btn${i === 0 ? ' active' : ''}" 
                    data-lesson="${lesson.id}" aria-selected="${i === 0}">
              ${lesson.icon} <span data-i18n="${lesson.label}">${t(lesson.label)}</span>
            </button>
          `).join('')}
        </nav>
        
        <div class="tutorial-content" id="tutorial-lesson-content">
          <!-- Conteúdo dinâmico injetado pelo TutorialEngine -->
        </div>
        
        <footer class="tutorial-footer">
          <button type="button" class="btn btn-secondary" id="tutorial-prev" disabled data-i18n="anterior">${t('anterior')}</button>
          <button type="button" class="btn btn-primary" id="tutorial-next" data-i18n="proximo">${t('proximo')}</button>
        </footer>
      </div>
    `
  }
  
  renderCompartilharView() {
    const container = document.getElementById('compartilhar-content')
    if (!container) return
    
    container.innerHTML = `
      <div class="share-layout">
        <div class="share-card">
          <h2 class="share-title" data-i18n="shareTitle">${t('shareTitle')}</h2>
          <p class="share-desc" data-i18n="shareDesc">${t('shareDesc')}</p>
          <div class="share-link-box font-mono text-sm" id="share-link">https://xadrez-p2p.local/sala/—</div>
          <button type="button" class="btn btn-primary w-full" id="btn-copy-share" data-i18n="copyLink">${t('copyLink')}</button>
        </div>
        
        <div class="pix-card">
          <h2 class="pix-title" data-i18n="pixTitle">${t('pixTitle')}</h2>
          <p class="pix-desc" data-i18n="pixDesc">${t('pixDesc')}</p>
          <div class="pix-code-box font-mono text-xs" id="pix-code">00020126360014br.gov.bcb.pix0114apoio@xadrezp2p</div>
          <button type="button" class="btn btn-secondary w-full" id="btn-copy-pix" data-i18n="copy">${t('copy')}</button>
        </div>
      </div>
    `
  }
  
  bindEvents() {
    // Navegação sidebar
    this.container.addEventListener('click', (e) => {
      const navBtn = e.target.closest('.nav-btn')
      if (navBtn) {
        this.switchView(navBtn.dataset.view)
        return
      }
      
      // Mode cards
      const modeCard = e.target.closest('.mode-card')
      if (modeCard) {
        this.selectMode(modeCard.dataset.mode)
        return
      }
      
      // Config buttons
      if (e.target.id === 'btn-iniciar-solo') this.callbacks.onStartSolo?.()
      if (e.target.id === 'btn-iniciar-local') this.callbacks.onStartLocal?.()
      if (e.target.id === 'btn-criar-sala') this.callbacks.onCreateRoom?.()
      if (e.target.id === 'btn-iniciar-remoto') this.callbacks.onJoinRoom?.()
      
      // Partida actions
      if (e.target.id === 'btn-compartilhar-partida') this.callbacks.onShareRoom?.()
      if (e.target.id === 'btn-sair-partida') this.callbacks.onLeaveGame?.()
      
      // Tutorial nav
      const tutNav = e.target.closest('.tutorial-nav-btn')
      if (tutNav) {
        document.querySelectorAll('.tutorial-nav-btn').forEach(b => b.classList.remove('active'))
        tutNav.classList.add('active')
        this.callbacks.onTutorialLesson?.(tutNav.dataset.lesson)
      }
      if (e.target.id === 'tutorial-prev') this.callbacks.onTutorialPrev?.()
      if (e.target.id === 'tutorial-next') this.callbacks.onTutorialNext?.()
      
      // Share/Pix
      if (e.target.id === 'btn-copy-share') this.callbacks.onCopyShare?.()
      if (e.target.id === 'btn-copy-pix') this.callbacks.onCopyPix?.()
      
      // Modals
      if (e.target.id === 'modal-fechar' || e.target.id === 'modal-cancelar') this.closeModal('modal-generico')
      if (e.target.id === 'modal-confirmar') {
        this.modalResolve?.()
        this.closeModal('modal-generico')
      }
      if (e.target.id === 'compartilhar-fechar') this.closeModal('modal-compartilhar')
      if (e.target.id === 'copiar-link') this.copyToClipboard(document.getElementById('compartilhar-link').value, 'linkCopiado')
      if (e.target.id === 'pix-fechar') this.closeModal('modal-pix')
      if (e.target.id === 'copiar-pix') this.copyToClipboard(document.getElementById('pix-codigo').value, 'pixCopiado')
      if (e.target.id === 'btn-pix') this.openModal('modal-pix')
    })
    
    // Range solo
    const soloRange = document.getElementById('solo-range')
    if (soloRange) {
      soloRange.addEventListener('input', () => {
        const v = Number(soloRange.value)
        const elo = 800 + v * 80
        const eloEl = document.getElementById('solo-elo')
        if (eloEl) eloEl.textContent = `Nível ${v} · Elo ~${elo}`
      })
    }
    
    // Theme/Lang selectors (delegation)
    this.container.addEventListener('click', (e) => {
      const themeBtn = e.target.closest('[data-set-theme]')
      if (themeBtn) {
        themeManager.setTheme(themeBtn.dataset.setTheme)
        return
      }
      
      const langBtn = e.target.closest('[data-set-lang]')
      if (langBtn) {
        i18n.setLanguage(langBtn.dataset.setLang)
        return
      }
    })
    
    // Close modals on overlay click
    this.container.addEventListener('click', (e) => {
      if (e.target.classList.contains('modal-overlay')) {
        e.target.hidden = true
      }
    })
    
    // Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        document.querySelectorAll('.modal-overlay:not([hidden])').forEach(m => m.hidden = true)
      }
    })
    
    // Chat form
    const chatForm = this.container.querySelector('#chat-form')
    if (chatForm) {
      chatForm.addEventListener('submit', (e) => {
        e.preventDefault()
        const input = document.getElementById('chat-input')
        if (input?.value.trim()) {
          this.callbacks.onChatSend?.(input.value.trim())
          input.value = ''
        }
      })
    }
    
    // Escuta mudanças de idioma/tema
    i18n.subscribe(() => this.refreshTexts())
    themeManager.subscribe(() => this.refreshTexts())
  }
  
  switchView(viewId) {
    if (!this.views[viewId]) return
    
    // Atualizar nav buttons
    document.querySelectorAll('.nav-btn').forEach(btn => {
      const active = btn.dataset.view === viewId
      btn.classList.toggle('active', active)
      btn.setAttribute('aria-selected', active)
    })
    
    // Atualizar views
    Object.values(this.views).forEach(v => {
      const el = document.getElementById(v)
      if (el) el.hidden = v !== `view-${viewId}`
    })
    
    // Atualizar header
    this.updateViewHeader(viewId)
    this.currentView = viewId
  }
  
  updateViewHeader(viewId) {
    const titles = {
      modos: { title: 'modosTitle', subtitle: 'modosSubtitle' },
      partida: { title: 'partidaTitle', subtitle: 'partidaSubtitle' },
      tutorial: { title: 'tutorialTitle', subtitle: 'tutorialSubtitle' },
      compartilhar: { title: 'compartilharTitle', subtitle: 'compartilharSubtitle' }
    }
    
    const t = titles[viewId] || titles.modos
    const titleEl = document.getElementById('view-title')
    const subEl = document.getElementById('view-subtitle')
    if (titleEl) { titleEl.setAttribute('data-i18n', t.title); titleEl.textContent = this.t(t.title) }
    if (subEl) { subEl.setAttribute('data-i18n', t.subtitle); subEl.textContent = this.t(t.subtitle) }
  }
  
  selectMode(mode) {
    this.selectedMode = mode
    
    // Atualizar cards
    document.querySelectorAll('.mode-card').forEach(card => {
      const isSelected = card.dataset.mode === mode
      card.classList.toggle('selected', isSelected)
      card.style.borderColor = isSelected ? 'var(--primary)' : 'var(--border)'
      card.style.borderWidth = isSelected ? '2px' : '1px'
    })
    
    // Mostrar painel correspondente
    document.querySelectorAll('.config-panel').forEach(panel => {
      panel.hidden = panel.id !== `cfg-${mode}`
    })
  }
  
  // Modal handling
  
  openModal(id) {
    const modal = document.getElementById(id)
    if (modal) modal.hidden = false
    return new Promise(resolve => { this.modalResolve = resolve })
  }
  
  closeModal(id) {
    const modal = document.getElementById(id)
    if (modal) modal.hidden = true
  }
  
  showConfirm(title, text) {
    document.getElementById('modal-titulo').textContent = title
    document.getElementById('modal-texto').textContent = text
    return this.openModal('modal-generico')
  }
  
  copyToClipboard(text, toastKey) {
    navigator.clipboard.writeText(text)
    this.showToast(this.t(toastKey), 'success')
  }
  
  showToast(message, type = 'info') {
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
  
  t(key, params = {}) {
    return i18n.t(key, params)
  }
  
  refreshTexts() {
    i18n.applyLanguage()
    // Atualizar textos dinâmicos
    this.updateViewHeader(this.currentView)
    // Re-renderizar seletores
    this.injectSelectors()
  }
  
  // Métodos para o main.js usar
  setGameState(state) {
    // Atualizar UI da partida baseado no estado
  }
  
  updateBoard(boardRenderer) {
    // Integrar tabuleiro
  }
}

export default ArenaLayout