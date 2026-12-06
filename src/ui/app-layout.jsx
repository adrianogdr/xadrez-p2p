// src/ui/app-layout.jsx
import { i18n, t } from '../i18n.js';
import { themeManager } from '../theme.js';

export class AppLayout {
  constructor(container, callbacks = {}) {
    this.container = container;
    this.callbacks = callbacks;
    this.currentView = 'modes';
    this.currentMode = 'solo';
    this.modalResolve = null;
    this.render();
    this.bindEvents();
  }

  render() {
    this.container.innerHTML = `
      <div class="app" data-theme="wood">
        <!-- Header -->
        <header class="header">
          <div class="header-inner">
            <div class="brand">
              <div class="brand-icon"><span class="material-symbols-outlined">chess</span></div>
              <span class="brand-text" data-i18n="appTitle">Xadrez P2P</span>
            </div>
            <div class="selectors" id="header-selectors"></div>
          </div>
        </header>

        <!-- Main -->
        <main class="main" id="main-content">
          <!-- Tabs Navigation -->
          <nav class="tabs" id="tabs-nav" role="tablist" aria-label="Views">
            <button class="tab active" data-view="modes" role="tab" aria-selected="true"><span data-i18n="modesTab">Modos</span></button>
            <button class="tab" data-view="game" role="tab" aria-selected="false"><span data-i18n="gameTab">Partida</span></button>
            <button class="tab" data-view="tutorial" role="tab" aria-selected="false"><span data-i18n="tutorialTab">Tutorial</span></button>
            <button class="tab" data-view="share" role="tab" aria-selected="false"><span data-i18n="shareTab">Compartilhar</span></button>
          </nav>

          <!-- View: Modos -->
          <section id="view-modes" class="view-panel active" role="tabpanel" aria-labelledby="modes-tab">
            <div id="modes-content"></div>
          </section>

          <!-- View: Partida -->
          <section id="view-game" class="view-panel" hidden role="tabpanel" aria-labelledby="game-tab">
            <div id="game-content"></div>
          </section>

          <!-- View: Tutorial -->
          <section id="view-tutorial" class="view-panel" hidden role="tabpanel" aria-labelledby="tutorial-tab">
            <div id="tutorial-content"></div>
          </section>

          <!-- View: Compartilhar -->
          <section id="view-share" class="view-panel" hidden role="tabpanel" aria-labelledby="share-tab">
            <div id="share-content"></div>
          </section>
        </main>

        <!-- Toasts -->
        <div class="toasts" id="toasts" aria-live="polite"></div>

        <!-- Modals -->
        <div class="modal-overlay" id="modal-confirm" hidden>
          <div class="modal">
            <header class="modal-header"><h3 id="modal-title"></h3><button class="modal-close" id="modal-close" aria-label="Fechar"><span class="material-symbols-outlined">close</span></button></header>
            <div class="modal-body"><p id="modal-text"></p></div>
            <footer class="modal-footer"><button class="btn btn-secondary" id="modal-cancel" data-i18n="cancel">Cancelar</button><button class="btn btn-primary" id="modal-ok" data-i18n="confirm">Confirmar</button></footer>
          </div>
        </div>
        <div class="modal-overlay" id="modal-share" hidden>
          <div class="modal">
            <header class="modal-header"><h3 data-i18n="shareTitle">Compartilhar</h3><button class="modal-close" id="share-close" aria-label="Fechar"><span class="material-symbols-outlined">close</span></button></header>
            <div class="modal-body">
              <div id="share-qr" class="qr-placeholder"></div>
              <p class="text-center text-sm text-muted" data-i18n="shareHint">Escaneie ou copie o link</p>
              <div style="display:flex;gap:0.5rem"><input id="share-link" readonly class="input" aria-label="Link"><button class="btn btn-primary" id="copy-link" data-i18n="copyLink">Copiar</button></div>
            </div>
          </div>
        </div>
        <div class="modal-overlay" id="modal-pix" hidden>
          <div class="modal">
            <header class="modal-header"><h3 data-i18n="pixTitle">Apoiar via Pix</h3><button class="modal-close" id="pix-close" aria-label="Fechar"><span class="material-symbols-outlined">close</span></button></header>
            <div class="modal-body">
              <p class="text-sm text-muted" data-i18n="pixDesc">Se quiser apoiar, use o Pix:</p>
              <div style="display:flex;gap:0.5rem"><input id="pix-code" readonly class="input font-mono text-sm" value="00020126360014br.gov.bcb.pix0114apoio@xadrezp2p"><button class="btn btn-primary" id="copy-pix" data-i18n="copy">Copiar</button></div>
            </div>
          </div>
        </div>
      </div>
    `;

    this.renderViews();
    this.injectSelectors();
  }

  renderViews() {
    // Modos
    document.getElementById('modes-content').innerHTML = `
      <div style="display:grid;grid-template-columns:1fr;gap:1rem;margin-bottom:1.5rem">
      <div class="modes-grid" role="group" aria-label="${t('modesLabel')}">
        <button class="mode-card" data-mode="solo">
          <div class="card-header">
            <span class="mode-icon" style="background:var(--accent);color:white"><span class="material-symbols-outlined">smart_toy</span></span>
            <span class="card-badge" data-i18n="badgeOffline">Offline</span>
          </div>
          <h3 class="card-title" data-i18n="soloTitle">Solo vs IA</h3>
          <p class="text-muted" data-i18n="soloDesc">Stockfish no navegador • 20 níveis</p>
        </button>
        <button class="mode-card" data-mode="local">
          <div class="card-header">
            <span class="mode-icon" style="background:var(--surface-hover);border:1px solid var(--border)"><span class="material-symbols-outlined">group</span></span>
            <span class="card-badge" data-i18n="badgeOffline">Offline</span>
          </div>
          <h3 class="card-title" data-i18n="localTitle">PvP Local</h3>
          <p class="text-muted" data-i18n="localDesc">Dois jogadores no mesmo tabuleiro (hotseat)</p>
        </button>
        <button class="mode-card" data-mode="remote">
          <div class="card-header">
            <span class="mode-icon" style="background:var(--warning);color:white"><span class="material-symbols-outlined">hub</span></span>
            <span class="card-badge" style="background:var(--warning)">Online</span>
          </div>
          <h3 class="card-title" data-i18n="remoteTitle">PvP Remoto</h3>
          <p class="text-muted" data-i18n="remoteDesc">WebRTC P2P • Link de convite + chat</p>
        </button>
      </div>

      <!-- Config Solo -->
      <div class="card" id="cfg-solo">
        <div class="card-header"><h3 class="card-title" data-i18n="cfgSolo">Configurar Solo</h3><span class="text-muted font-mono" id="elo-label">Nível 10 · Elo ~1600</span></div>
        <input type="range" id="solo-range" min="1" max="20" value="10" class="range" aria-label="Nível">
        <label style="display:flex;align-items:center;gap:0.5rem;color:var(--text);cursor:pointer"><input type="checkbox" id="solo-white" checked><span data-i18n="playWhite">Jogar com brancas</span></label>
        <div style="margin-top:0.5rem"><button class="btn btn-primary" style="width:100%" id="btn-start-solo" data-i18n="startSolo">Iniciar</button></div>
      </div>
      <div class="card" id="cfg-local" hidden><h3 class="card-title" data-i18n="cfgLocal">PvP Local</h3><p class="text-sm text-muted" data-i18n="cfgLocalDesc">Alternem lances no mesmo tabuleiro</p><button class="btn btn-primary" style="width:100%" id="btn-start-local" data-i18n="startLocal">Começar</button></div>
      <div class="card" id="cfg-remote" hidden><h3 class="card-title" data-i18n="cfgRemote">PvP Remoto</h3><div style="display:grid;gap:0.5rem;grid-template-columns:1fr"><input id="remote-name" placeholder="Seu nome" class="input"><input id="room-code" placeholder="Código (opcional)" class="input font-mono"></div><button class="btn btn-primary" style="width:100%;margin-top:0.5rem" id="btn-create-room" data-i18n="createRoom">Criar Sala</button></div>
    `;

    // Game View
    document.getElementById('game-content').innerHTML = `
      <div style="display:grid;gap:1rem;grid-template-columns:1fr">
        @media(min-width:900px){.game-grid{grid-template-columns:1fr 300px}}
      <div class="game-grid">
        <div>
          <div class="card" style="padding:0.75rem;display:flex;justify-content:space-between;align-items:center;margin-bottom:0.5rem">
            <div style="display:flex;align-items:center;gap:0.5rem"><div class="board-avatar"><span class="material-symbols-outlined">person</span></div><div><div id="opp-name" class="font-medium">Aguardando...</div><div class="text-sm text-muted" id="opp-captured">Capturadas: —</div></div></div>
            <div class="font-mono text-lg" id="opp-timer">10:00</div>
          </div>
          <div class="board-wrap"><div id="board" class="board-svg" role="grid" aria-label="Tabuleiro"></div></div>
          <div class="card" style="padding:0.75rem;display:flex;justify-content:space-between;align-items:center">
            <div style="display:flex;align-items:center;gap:0.5rem"><div class="board-avatar"><span class="material-symbols-outlined">person</span></div><div><div id="my-name" class="font-medium">Você</div><div class="text-sm text-muted" id="my-captured">Capturadas: —</div></div></div>
            <div class="font-mono text-lg" id="my-timer">10:00</div>
          </div>
        </div>
        <aside>
          <div class="card"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.5rem"><h3 class="card-title" data-i18n="historyTitle">Lances</h3><span class="text-sm font-mono text-primary" id="latency">P2P · 0ms</span></div><div class="text-sm font-mono" id="history-list" style="background:var(--bg);border:1px solid var(--border);border-radius:0.5rem;padding:0.75rem;min-height:4rem"><span class="text-muted">—</span></div><div style="display:flex;gap:0.5rem;margin-top:0.5rem"><button class="btn btn-secondary flex-1" id="btn-share-game" data-i18n="shareBtn">Compartilhar</button><button class="btn btn-ghost" id="btn-leave-game" data-i18n="leaveBtn">Sair</button></div></div>
          <div class="card" style="margin-top:0.5rem"><div style="display:flex;justify-content:space-between;margin-bottom:0.5rem"><h3 class="card-title" data-i18n="chatTitle">Chat</h3></div><div id="chat-msgs" style="max-height:12rem;overflow-y:auto;display:flex;flex-direction:column;gap:0.5rem;padding:0.5rem 0"></div><form id="chat-form" style="display:flex;gap:0.5rem;margin-top:0.5rem"><input id="chat-input" class="input" placeholder="Mensagem..." aria-label="Mensagem" autocomplete="off"><button class="btn btn-primary" type="submit" data-i18n="chatSend">Enviar</button></form></div>
        </aside>
      </div>
    `;

    // Tutorial
    document.getElementById('tutorial-content').innerHTML = `
      <div style="display:grid;gap:1rem;grid-template-columns:1fr">
        @media(min-width:768px){.tut-grid{grid-template-columns:180px 1fr}}
      <div class="tut-grid">
        <nav style="background:var(--surface-hover);border-radius:0.5rem;padding:0.5rem;display:flex;flex-direction:column;gap:0.25rem;max-height:60vh;overflow:auto" aria-label="Lição">
          <button class="tut-btn active" data-lesson="basico"><span class="material-symbols-outlined">flag</span><span data-i18n="tutBasico">Básico</span></button>
          <button class="tut-btn" data-lesson="especiais"><span class="material-symbols-outlined">star</span><span data-i18n="tutEspeciais">Especiais</span></button>
          <button class="tut-btn" data-lesson="xeque"><span class="material-symbols-outlined">shield</span><span data-i18n="tutXeque">Xeque/Mate</span></button>
          <button class="tut-btn" data-lesson="estrategia"><span class="material-symbols-outlined">psychology</span><span data-i18n="tutEstrategia">Estratégia</span></button>
          <button class="tut-btn" data-lesson="pratica"><span class="material-symbols-outlined">sports_esports</span><span data-i18n="tutPratica">Prática</span></button>
        </nav>
        <div style="background:var(--surface);border:1px solid var(--border);border-radius:0.5rem;padding:1.5rem" id="tut-content"></div>
        <div style="display:flex;justify-content:space-between;margin-top:1rem"><button class="btn btn-secondary" id="tut-prev" disabled data-i18n="prev">Anterior</button><button class="btn btn-primary" id="tut-next" data-i18n="next">Próximo</button></div>
      </div>
    `;

    // Share
    document.getElementById('share-content').innerHTML = `
      <div style="display:grid;gap:1rem;grid-template-columns:1fr">
        @media(min-width:768px){.share-grid{grid-template-columns:1fr 1fr}}
      <div class="card"><h3 class="card-title" data-i18n="shareTitle">Compartilhar Sala</h3><p class="text-sm text-muted" data-i18n="shareDesc">Envie o link ou escaneie o QR</p><div class="text-sm font-mono text-primary" id="share-link">https://xadrez-p2p.local/sala/—</div><button class="btn btn-primary" style="width:100%;margin-top:0.5rem" id="copy-share" data-i18n="copyLink">Copiar Link</button></div>
      <div class="card"><h3 class="card-title" data-i18n="pixTitle">Apoiar via Pix</h3><p class="text-sm text-muted" data-i18n="pixDesc">Projeto open-source. Apoie com um café:</p><div class="text-xs font-mono" style="background:var(--bg);border:1px solid var(--border);border-radius:0.5rem;padding:0.75rem;word-break:break-all" id="pix-code">00020126360014br.gov.bcb.pix0114apoio@xadrezp2p</div><button class="btn btn-secondary" style="width:100%;margin-top:0.5rem" id="copy-pix" data-i18n="copy">Copiar Código</button></div>
    `;
  }

  injectSelectors() {
    const el = document.getElementById('header-selectors');
    if (!el) return;
    const theme = themeManager.getTheme();
    const lang = i18n.getLanguage();
    el.innerHTML = `
      <div class="selector-group">
        <button class="selector-btn${theme==='light'?' active':''}" data-set-theme="light" aria-pressed="${theme==='light'}"><span class="material-symbols-outlined">light_mode</span><span data-i18n="themeLight">Claro</span></button>
        <button class="selector-btn${theme==='wood'?' active':''}" data-set-theme="wood" aria-pressed="${theme==='wood'}"><span class="material-symbols-outlined">park</span><span data-i18n="themeWood">Madeira</span></button>
        <button class="selector-btn${theme==='dark'?' active':''}" data-set-theme="dark" aria-pressed="${theme==='dark'}"><span class="material-symbols-outlined">dark_mode</span><span data-i18n="themeDark">Escuro</span></button>
      </div>
      <div class="selector-group" style="border-left:1px solid var(--border);padding-left:0.5rem;margin-left:0.5rem">
        <button class="selector-btn${i18n.getLanguage()==='pt'?' active':''}" data-set-lang="pt" aria-pressed="${i18n.getLanguage()==='pt'}" title="Português"><span>🇧🇷</span><span data-i18n="langPt">PT</span>${i18n.getLanguage()==='pt'?'<span class="material-symbols-outlined" style="font-size:1rem">check</span>':''}</button>
        <button class="selector-btn${i18n.getLanguage()==='en'?' active':''}" data-set-lang="en" aria-pressed="${i18n.getLanguage()==='en'}" title="English"><span>🇺🇸</span><span data-i18n="langEn">EN</span>${i18n.getLanguage()==='en'?'<span class="material-symbols-outlined" style="font-size:1rem">check</span>':''}</button>
      </div>
    `;
  }

  bindEvents() {
    this.container.addEventListener('click', e => {
      // Tabs
      const tab = e.target.closest('.tab');
      if (tab) { this.switchView(tab.dataset.view); return; }

      // Mode cards
      const card = e.target.closest('.mode-card');
      if (card) { this.selectMode(card.dataset.mode); return; }

      // Tutorial nav
      const tut = e.target.closest('.tut-btn');
      if (tut) { document.querySelectorAll('.tut-btn').forEach(b=>b.classList.remove('active')); tut.classList.add('active'); this.callbacks.onTutLesson?.(tut.dataset.lesson); return; }
      if (e.target.id==='tut-prev') { this.callbacks.onTutPrev?.(); return; }
      if (e.target.id==='tut-next') { this.callbacks.onTutNext?.(); return; }

      // Mode buttons
      if (e.target.id==='btn-start-solo') { this.callbacks.onStartSolo?.(); return; }
      if (e.target.id==='btn-start-local') { this.callbacks.onStartLocal?.(); return; }
      if (e.target.id==='btn-create-room') { this.callbacks.onCreateRoom?.(); return; }

      // Game actions
      if (e.target.id==='btn-share-game') { this.callbacks.onShareRoom?.(); return; }
      if (e.target.id==='btn-leave-game') { this.callbacks.onLeaveGame?.(); return; }
      if (e.target.id==='tut-prev') { this.callbacks.onTutPrev?.(); return; }
      if (e.target.id==='tut-next') { this.callbacks.onTutNext?.(); return; }
      if (e.target.id==='copy-share') { this.copyToClipboard(document.getElementById('share-link').value); return; }
      if (e.target.id==='copy-pix') { this.copyToClipboard(document.getElementById('pix-code').value); return; }

      // Modals
      if (e.target.closest('.modal-close') || e.target.id==='modal-cancel') { document.querySelectorAll('.modal-overlay').forEach(m=>m.hidden=true); return; }
      if (e.target.id==='modal-ok') { this.modalResolve?.(); document.getElementById('modal-confirm').hidden=true; return; }
      if (e.target.id==='share-close') { document.getElementById('modal-share').hidden=true; return; }
      if (e.target.id==='pix-close') { document.getElementById('modal-pix').hidden=true; return; }
      if (e.target.id==='copy-link') { this.copyToClipboard(document.getElementById('share-link').value); return; }
      if (e.target.id==='pix-close') { document.getElementById('modal-pix').hidden=true; return; }
      if (e.target.id==='copy-pix') { this.copyToClipboard(document.getElementById('pix-code').value); return; }

      // Theme/Lang
      const themeBtn = e.target.closest('[data-set-theme]');
      if (themeBtn) { themeManager.setTheme(themeBtn.dataset.setTheme); return; }
      const langBtn = e.target.closest('[data-set-lang]');
      if (langBtn) { i18n.setLanguage(langBtn.dataset.setLang); return; }
    });

    // Range solo
    const soloRange = document.getElementById('solo-range');
    if (soloRange) {
      soloRange.addEventListener('input', () => {
        const v = parseInt(soloRange.value, 10);
        const eloEl = document.getElementById('elo-label');
        if (eloEl) eloEl.textContent = `Nível ${v} · Elo ~${800 + v * 80}`;
      });
    }

    // Selectors
    document.addEventListener('click', e => {
      const tb = e.target.closest('[data-set-theme]');
      if (tb) { themeManager.setTheme(tb.dataset.setTheme); return; }
      const lb = e.target.closest('[data-set-lang]');
      if (lb) { i18n.setLanguage(lb.dataset.setLang); return; }
    });

    // Esc
    document.addEventListener('keydown', e => { if (e.key==='Escape') document.querySelectorAll('.modal-overlay:not([hidden])').forEach(m=>m.hidden=true); });

    // Subscriptions
    i18n.subscribe(() => this.refresh());
    themeManager.subscribe(() => this.refresh());
  }

  switchView(view) {
    document.querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t.dataset.view===view));
    document.querySelectorAll('.view-panel').forEach(p => p.hidden = p.id!==`view-${view}`);
    this.currentView = view;
  }

  selectMode(mode) {
    this.currentMode = mode;
    document.querySelectorAll('.mode-card').forEach(c => { const on = c.dataset.mode===mode; c.classList.toggle('selected',on); c.style.borderColor = on?'var(--primary)':'var(--border)'; c.style.borderWidth = on?'2px':'1px'; });
    document.querySelectorAll('[id^="cfg-"]').forEach(p => p.hidden = p.id!==`cfg-${mode}`);
  }

  showConfirm(title, text) {
    document.getElementById('modal-title').textContent = title;
    document.getElementById('modal-text').textContent = text;
    document.getElementById('modal-confirm').hidden = false;
    return new Promise(r => { this.modalResolve = r; });
  }

  openShareModal(link) {
    document.getElementById('share-link').value = link;
    document.getElementById('modal-share').hidden = false;
  }

  copyToClipboard(text) { navigator.clipboard.writeText(text); this.toast('Copiado!', 'success'); }
  toast(msg, type='info') { const c=document.getElementById('toasts'); const t=document.createElement('div'); t.className=`toast toast-${type}`; t.textContent=msg; c.append(t); setTimeout(()=>{t.style.animation='slideIn 0.3s reverse';setTimeout(()=>t.remove(),200)},3000); }

  refresh() { i18n.applyLanguage(); this.injectSelectors(); document.querySelectorAll('[data-elo-label]').forEach(el=>{const p=JSON.parse(el.dataset.eloLabel||'{}'); el.textContent=t('eloLabel',p);}); }
}

export default AppLayout;