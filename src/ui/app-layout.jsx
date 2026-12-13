// src/ui/app-layout.jsx
// Layout único do app — fiel aos arquivos de referência:
// desktop (header em 1 linha, hero centralizado, 3 cartões, painel) e
// mobile (header em 2 linhas, cartões compactos, painel empilhado).
import { i18n, t } from '../i18n.js';
import { themeManager } from '../theme.js';
import { icon } from './icons.js';

const VIEWS = ['home', 'game', 'tutorial', 'join', 'solo-config', 'local-config', 'remote-config'];
const MODES = ['solo', 'local', 'remoto'];

export class AppLayout {
  constructor(container, callbacks = {}) {
    this.container = container;
    this.callbacks = callbacks;
    this.currentView = 'home';
    this.currentMode = 'solo';
    this.boardStyle = ['classico', '2.5d', '3d'].includes(callbacks.boardStyle)
      ? callbacks.boardStyle
      : 'classico';
    // Cor escolhida no seletor (brancas/pretas/sortear), salva no navegador.
    this.colorStyle = ['w', 'b', 'random'].includes(localStorage.getItem('xadrez-p2p:cor'))
      ? localStorage.getItem('xadrez-p2p:cor')
      : 'w';
    this.modalResolve = null;
    this.modalReject = null;
    this.pixPayload = '';
    this.pixQr = '';

    this.render();
    this.bindEvents();
    this.syncSelectors();
    this.applyI18n();
    this.restaurarSidebar();
    this.restaurarPaineis();

    i18n.subscribe(() => {
      this.applyI18n();
      this.syncSelectors();
      this.callbacks.onLanguageChange?.();
    });
    themeManager.subscribe(() => this.syncSelectors());
  }

  // ------------------------------------------------------------
  // Render
  // ------------------------------------------------------------
  render() {
    this.container.innerHTML = `
      <div class="app-shell">
        <!-- Sidebar esquerda (vertical) -->
        <aside class="sidebar" id="sidebar" aria-label="Menu principal">
          <div class="sidebar-inner">
            <div class="sidebar-top">
              <button type="button" class="brand" data-action="home" aria-label="Xadrez P2P">
                <span class="brand-logo">${icon('chess')}</span>
                <span class="brand-name">Xadrez P2P</span>
              </button>
              <button type="button" class="sidebar-toggle" id="sidebar-collapse" aria-label="Ocultar menu" title="Ocultar menu" aria-expanded="true" aria-controls="sidebar">
                ${icon('chevron_left')}
              </button>
            </div>

            <nav class="sidebar-nav" role="navigation" aria-label="Configurações">
              <div class="sidebar-section">
                <button type="button" class="sidebar-btn sidebar-tutorial" data-action="tutorial" data-i18n-aria="tutorial">
                  ${icon('school')}
                  <span data-i18n="tutorial">Tutorial</span>
                </button>
              </div>

              <div class="sidebar-section">
                <span class="sidebar-label" data-i18n="languageLabel">Idioma</span>
                <div class="sidebar-btn-stack" role="group" aria-label="Idioma">
                  <button type="button" class="sidebar-btn lang-btn" data-set-lang="pt" aria-pressed="false">
                    ${icon('translate')}
                    <span>PT</span>
                  </button>
                  <button type="button" class="sidebar-btn lang-btn" data-set-lang="en" aria-pressed="false">
                    ${icon('translate')}
                    <span>EN</span>
                  </button>
                </div>
              </div>

              <div class="sidebar-section">
                <span class="sidebar-label" data-i18n="themeLabel">Tema</span>
                <div class="sidebar-btn-stack" role="group" aria-label="Tema visual">
                  <button type="button" class="sidebar-btn theme-btn" data-set-theme="claro" aria-pressed="false">
                    ${icon('sunny')}
                    <span data-i18n="temaClaro">Claro</span>
                  </button>
                  <button type="button" class="sidebar-btn theme-btn" data-set-theme="marrom" aria-pressed="false">
                    ${icon('palette')}
                    <span data-i18n="temaMarrom">Marrom</span>
                  </button>
                  <button type="button" class="sidebar-btn theme-btn" data-set-theme="escuro" aria-pressed="false">
                    ${icon('moon')}
                    <span data-i18n="temaEscuro">Escuro</span>
                  </button>
                </div>
              </div>

              <div class="sidebar-section">
                <span class="sidebar-label" data-i18n="boardStyleLabel">Tabuleiro</span>
                <div class="board-options sidebar-board-options" role="radiogroup" aria-label="${t('boardStyleLabel')}" data-i18n-aria="boardStyleLabel">
                  <button type="button" class="board-opt" data-board-style="classico" role="radio" aria-checked="false">
                    <span class="board-opt-icon">${icon('chess')}</span>
                    <span class="board-opt-text">
                      <span class="board-opt-title" data-i18n="boardClassico">Clássico 2D</span>
                    </span>
                  </button>
                  <button type="button" class="board-opt" data-board-style="2.5d" role="radio" aria-checked="false">
                    <span class="board-opt-icon">${icon('layers')}</span>
                    <span class="board-opt-text">
                      <span class="board-opt-title" data-i18n="board25d">2.5D</span>
                    </span>
                  </button>
                  <button type="button" class="board-opt" data-board-style="3d" role="radio" aria-checked="false">
                    <span class="board-opt-icon">${icon('view_in_ar')}</span>
                    <span class="board-opt-text">
                      <span class="board-opt-title" data-i18n="board3d">3D realista</span>
                    </span>
                  </button>
                </div>
              </div>

              <div class="sidebar-section" id="zoom-section" hidden>
                <span class="sidebar-label" data-i18n="zoomLabel">Zoom</span>
                <div class="sidebar-btn-stack sidebar-zoom-stack" role="group" aria-label="${t('zoomLabel')}">
                  <button type="button" class="sidebar-btn zoom-menu-btn" id="zoom-menu-in" aria-label="Aproximar" title="Aproximar" data-i18n-aria="aproximar">
                    ${icon('add')}
                    <span data-i18n="aproximar">Aproximar</span>
                  </button>
                  <button type="button" class="sidebar-btn zoom-menu-btn" id="zoom-menu-out" aria-label="Afastar" title="Afastar" data-i18n-aria="afastar">
                    ${icon('remove')}
                    <span data-i18n="afastar">Afastar</span>
                  </button>
                </div>
              </div>
            </nav>

            <div class="sidebar-footer">
              <button type="button" class="sidebar-btn sidebar-pix" id="btn-pix">
                ${icon('local_cafe')}
                <span data-i18n="supportBtn">Apoiar o projeto (Pix)</span>
              </button>
            </div>
          </div>
        </aside>

        <!-- Área principal -->
        <main class="main-content">
          ${this.renderHome()}
          ${this.renderGame()}
          ${this.renderTutorial()}
          ${this.renderJoin()}
          ${this.renderSoloConfig()}
          ${this.renderLocalConfig()}
          ${this.renderRemoteConfig()}
        </main>

        ${this.renderPixModal()}
        ${this.renderShareModal()}
        ${this.renderConfirmModal()}

        <!-- Overlay: sorteio de quem começa (Jogo online) -->
        <div class="sorteio-overlay" id="sorteio-overlay" hidden role="dialog" aria-modal="true" aria-live="assertive">
          <div class="sorteio-card">
            <div class="sorteio-dice" id="sorteio-dice">${icon('casino')}</div>
            <h3 class="sorteio-title" id="sorteio-title" data-i18n="sorteandoInicio">Sorteando quem começa…</h3>
            <p class="sorteio-result" id="sorteio-result" hidden></p>
          </div>
        </div>

        <div class="toasts" id="toasts" aria-live="polite" aria-atomic="false"></div>

        <!-- Chat Flutuante (Mobile) -->
        <button type="button" class="chat-fab hidden" id="chat-fab" aria-label="${t('chat')}" aria-expanded="false">
          ${icon('chat')}
          <span class="chat-fab-badge" id="chat-fab-badge" aria-live="polite"></span>
        </button>
        <div class="chat-toast" id="chat-toast" role="status" aria-live="polite" hidden>
          <div class="chat-toast-head">
            <span id="chat-toast-name"></span>
            <button type="button" class="btn btn-ghost" id="chat-toast-close" aria-label="${t('close')}" style="padding:0;line-height:1;">${icon('close')}</button>
          </div>
          <div class="chat-toast-body" id="chat-toast-body"></div>
        </div>

      <!-- Hamburger mobile (≤767px) -->
      <button type="button" class="mobile-hamburger" id="mobile-hamburger" aria-label="Menu" aria-expanded="false" aria-controls="sidebar">
        ${icon('menu')}
      </button>

      <!-- Botão para reabrir o menu quando oculto (desktop) -->
      <button type="button" class="sidebar-open-btn" id="sidebar-open" aria-label="Mostrar menu" title="Mostrar menu" aria-expanded="false" aria-controls="sidebar" hidden>
        ${icon('menu')}
      </button>
      </div>
    `;

    document.querySelector('.brand-name').textContent = t('appTitle');
  }

  renderHome() {
    return `
      <section class="view is-active" id="view-home" aria-label="Início">
        <div class="home">
          <div class="hero">
            <h1 class="hero-title" data-i18n="headline">Escolha como quer jogar</h1>
            <p class="hero-sub" data-i18n="subtitle">Jogue solo contra IA, local no mesmo aparelho ou online P2P sem servidor.</p>
          </div>

          <div class="modes-grid" role="group" aria-label="Modos de jogo">
            <button type="button" class="mode-card" data-mode="solo">
              <span class="mode-top">
                <span class="mode-icon">${icon('smart_toy')}</span>
                <span class="badge" data-i18n="badgeOffline">Offline</span>
              </span>
              <span class="mode-body">
                <span class="mode-title" data-i18n="soloTitle">Solo vs IA</span>
                <span class="mode-desc" data-i18n="soloDesc">Stockfish no navegador com 20 níveis de dificuldade.</span>
              </span>
            </button>

            <button type="button" class="mode-card" data-mode="local">
              <span class="mode-top">
                <span class="mode-icon">${icon('group')}</span>
                <span class="badge" data-i18n="badgeOffline">Offline</span>
              </span>
              <span class="mode-body">
                <span class="mode-title" data-i18n="localTitle">Jogo local</span>
                <span class="mode-desc" data-i18n="localDesc">Dois jogadores alternando lances no mesmo tabuleiro (hotseat).</span>
              </span>
            </button>

            <button type="button" class="mode-card" data-mode="remoto">
              <span class="mode-top">
                <span class="mode-icon">${icon('hub')}</span>
                <span class="badge" data-i18n="badgeOnline">Online P2P</span>
              </span>
              <span class="mode-body">
                <span class="mode-title" data-i18n="remoteTitle">Jogo online</span>
                <span class="mode-desc" data-i18n="remoteDesc">WebRTC P2P — link de convite e chat direto, sem servidor.</span>
              </span>
            </button>
          </div>
        </div>
      </section>
    `;
  }

  renderGame() {
    return `
      <section class="view" id="view-game" aria-label="Partida">
        <div class="view-bar">
          <button type="button" class="btn btn-ghost" data-action="home">
            ${icon('arrow_back')}
            <span data-i18n="back">Voltar</span>
          </button>
          <span class="view-bar-title" id="game-mode-label" data-i18n="gameTitle">Partida</span>
          <div class="view-bar-actions">
            <button type="button" class="btn btn-primary" id="btn-restart" hidden>
              <span id="btn-restart-label" data-i18n="jogarNovamente">Jogar novamente</span>
            </button>
          </div>
        </div>

        <div class="game-layout">
          <div class="board-area">
            <div class="player-bar" id="opp-bar">
              <div class="player-main">
                <span class="player-avatar">${icon('person')}</span>
                <span class="player-info">
                  <span class="player-name" id="opp-name">—</span>
                  <span class="player-captured" id="opp-captured"></span>
                </span>
              </div>
              <span class="player-timer" id="opp-timer">--:--</span>
            </div>

            <div class="board-container">
              <div id="board"></div>
              <!-- Aviso passageiro de quem é a vez (aparece ~1s sobre o tabuleiro) -->
              <div class="turn-toast" id="turn-toast" aria-hidden="true">
                <span class="turn-toast-pill" id="turn-toast-text"></span>
              </div>
              <!-- Resultado final: aparece no centro do tabuleiro por ~5s,
                   sem empurrar as barras nem redimensionar o tabuleiro. -->
              <div class="fim-toast" id="fim-toast" aria-live="assertive" aria-hidden="true">
                <div class="fim-toast-pill" id="fim-toast-text"></div>
              </div>
            </div>

            <div class="turn-banner" id="turn-banner" role="status" aria-live="polite">
              <div class="turn-banner-text"><span id="turn-text"></span></div>
            </div>

            <div class="player-bar is-active" id="my-bar">
              <div class="player-main">
                <span class="player-avatar">${icon('person')}</span>
                <span class="player-info">
                  <span class="player-name" id="my-name">—</span>
                  <span class="player-captured" id="my-captured"></span>
                </span>
              </div>
              <span class="player-timer" id="my-timer">--:--</span>
            </div>

            <div class="think-panel" id="ia-panel" hidden>
              <div class="think-head">
                <span>${icon('psychology')} <span data-i18n="iaPensando">IA pensando...</span></span>
                <span id="ia-detail"></span>
              </div>
              <div class="think-track"><div class="think-bar" id="ia-bar"></div></div>
            </div>
          </div>

          <aside class="game-sidebar">
            <div class="panel" data-collapsible="lances">
              <div class="panel-head">
                <span class="panel-title" data-i18n="historyTitle">Lances</span>
                <span class="panel-head-right">
                  <button type="button" class="panel-action" id="btn-flip-board" data-i18n-title="inverterVisao" data-i18n-aria="inverterVisao">
                    ${icon('flip')}
                    <span data-i18n="inverterVisaoCurto">Inverter</span>
                  </button>
                  <span class="panel-meta" id="latency">Ping · — ms</span>
                  <button type="button" class="panel-toggle" aria-expanded="true" aria-label="Minimizar/expandir" data-i18n-aria="minimizar">
                    ${icon('expand_less')}
                  </button>
                </span>
              </div>
              <div class="moves-list" id="history-list"><span class="move-empty">—</span></div>
              <div class="btn-row">
                <button type="button" class="btn btn-secondary" id="btn-undo" data-i18n="desfazer" hidden>Desfazer</button>
                <button type="button" class="btn btn-secondary" id="btn-share-game" data-i18n="shareBtn">Compartilhar</button>
                <button type="button" class="btn btn-secondary" id="btn-leave-game" data-i18n="leaveBtn">Sair</button>
              </div>
            </div>

            <div class="panel" id="chat-panel" data-collapsible="chat">
              <div class="panel-head">
                <span class="panel-title" data-i18n="chatTitle">Chat</span>
                <span class="panel-head-right">
                  <button type="button" class="panel-toggle" aria-expanded="true" aria-label="Minimizar/expandir" data-i18n-aria="minimizar">
                    ${icon('expand_less')}
                  </button>
                </span>
              </div>
              <div class="chat-list" id="chat-msgs"></div>
              <form class="chat-form" id="chat-form" autocomplete="off">
                <input type="text" class="input" id="chat-input" data-i18n-placeholder="chatPlaceholder" placeholder="Mensagem..." aria-label="Mensagem">
                <button type="submit" class="btn btn-primary" data-i18n="chatSend">Enviar</button>
              </form>
            </div>

            <!-- Registro detalhado da partida (ajuda a diagnosticar travamentos
                 e dessincronizações). Recolhido por padrão. -->
            <div class="panel" id="log-panel" data-collapsible="registro">
              <div class="panel-head">
                <span class="panel-title" data-i18n="logTitle">Registro</span>
                <span class="panel-head-right">
                  <button type="button" class="panel-toggle" aria-expanded="true" aria-label="Minimizar/expandir" data-i18n-aria="minimizar">
                    ${icon('expand_less')}
                  </button>
                </span>
              </div>
              <div class="log-list" id="log-list"></div>
              <div class="btn-row">
                <button type="button" class="btn btn-secondary" id="btn-copy-log" data-i18n="copyLog">Copiar</button>
                <button type="button" class="btn btn-secondary" id="btn-clear-log" data-i18n="clearLog">Limpar</button>
              </div>
            </div>
          </aside>
        </div>
      </section>
    `;
  }

  renderTutorial() {
    return `
      <section class="view" id="view-tutorial" aria-label="Tutorial">
        <div class="view-bar">
          <button type="button" class="btn btn-ghost" data-action="home">
            ${icon('arrow_back')}
            <span data-i18n="back">Voltar</span>
          </button>
          <span class="view-bar-title" data-i18n="tutorial">Tutorial</span>
        </div>

        <div class="tutorial-layout">
          <nav class="tutorial-nav" aria-label="Lições">
            <button type="button" class="tut-btn is-active" data-lesson="basico">
              ${icon('flag')}<span data-i18n="tutBasico">Básico</span>
            </button>
            <button type="button" class="tut-btn" data-lesson="especiais">
              ${icon('star')}<span data-i18n="tutEspeciais">Especiais</span>
            </button>
            <button type="button" class="tut-btn" data-lesson="xeque">
              ${icon('shield')}<span data-i18n="tutXeque">Xeque/Mate</span>
            </button>
            <button type="button" class="tut-btn" data-lesson="estrategia">
              ${icon('psychology')}<span data-i18n="tutEstrategia">Estratégia</span>
            </button>
            <button type="button" class="tut-btn" data-lesson="pratica">
              ${icon('sports_esports')}<span data-i18n="tutPratica">Prática</span>
            </button>
          </nav>

          <div class="tutorial-main">
            <div class="board-container board-static"><div id="tut-board"></div></div>

            <div class="tutorial-content">
              <div class="tut-text" id="tut-content"></div>
              <div class="tut-footer">
                <button type="button" class="btn btn-secondary" id="tut-prev" disabled data-i18n="prev">Anterior</button>
                <button type="button" class="btn btn-primary" id="tut-next" data-i18n="next">Próximo</button>
              </div>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  renderJoin() {
    return `
      <section class="view" id="view-join" aria-label="${t('joinRoom')}">
        <div class="view-bar">
          <button type="button" class="btn btn-ghost" data-action="home">
            ${icon('arrow_back')}
            <span data-i18n="back">Voltar</span>
          </button>
          <span class="view-bar-title" data-i18n="joinRoom">Entrar na Sala</span>
        </div>

        <div class="join-layout">
          <div class="join-card">
            <div class="join-icon">${icon('hub')}</div>
            <h2 class="join-title" data-i18n="joinTitle">Entrar na Partida</h2>
            <p class="join-subtitle" data-i18n="joinSubtitle">Você foi convidado para uma partida. Digite seu nome para entrar.</p>

            <div class="join-info">
              <span class="join-label" data-i18n="roomCodeLabel">Código da sala</span>
              <span class="join-code font-mono" id="join-room-code">—</span>
            </div>

            <div class="join-form">
              <input type="text" class="input" id="join-name" data-i18n-placeholder="seuNome" placeholder="Seu nome" autocomplete="nickname" aria-label="Seu nome" autocapitalize="words">
              <button type="button" class="btn btn-primary btn-block" id="btn-join-confirm" data-i18n="joinBtn">Entrar na Sala</button>
            </div>

            <p class="join-hint" data-i18n="joinHint">Sem cadastro · Conexão direta P2P</p>
          </div>
        </div>
      </section>
    `;
  }

  // ---- Config views para cada modo ----
  renderSoloConfig() {
    return `
      <section class="view" id="view-solo-config" aria-label="${t('cfgSolo')}">
        <div class="view-bar">
          <button type="button" class="btn btn-ghost" data-action="home">
            ${icon('arrow_back')}
            <span data-i18n="back">Voltar</span>
          </button>
          <span class="view-bar-title" data-i18n="cfgSolo">Configurar Partida Solo</span>
        </div>

        <div class="config-layout">
          <div class="config-card">
            <div class="cfg-head">
              <span class="cfg-title" data-i18n="cfgSolo">Configurar Partida Solo</span>
              <span class="cfg-hint" id="solo-elo-config">Nível 10 · Elo ~1600</span>
            </div>
            <input id="solo-range-config" type="range" min="1" max="20" value="10" aria-label="Nível da IA">
            ${this.renderColorSelector()}
            <button type="button" class="btn btn-primary btn-block" id="btn-start-solo-config" data-i18n="startSolo">Iniciar Partida</button>
          </div>

          ${this.renderBoardStyleSection()}
        </div>
      </section>
    `;
  }

  renderLocalConfig() {
    return `
      <section class="view" id="view-local-config" aria-label="${t('cfgLocal')}">
        <div class="view-bar">
          <button type="button" class="btn btn-ghost" data-action="home">
            ${icon('arrow_back')}
            <span data-i18n="back">Voltar</span>
          </button>
          <span class="view-bar-title" data-i18n="cfgLocal">Jogo local (Hotseat)</span>
        </div>

        <div class="config-layout">
          <div class="config-card">
            <div class="cfg-head">
              <span class="cfg-title" data-i18n="cfgLocal">Jogo local (Hotseat)</span>
            </div>
            <p class="cfg-text" data-i18n="cfgLocalDesc">Vocês alternam lances no mesmo tabuleiro. Defina os nomes e clique para começar.</p>
            <div class="cfg-grid">
              <input type="text" class="input" id="local-name-white" data-i18n-placeholder="nomeBrancas" placeholder="Nome (Brancas)" autocomplete="nickname">
              <input type="text" class="input" id="local-name-black" data-i18n-placeholder="nomePretas" placeholder="Nome (Pretas)" autocomplete="nickname">
            </div>
            <button type="button" class="btn btn-primary btn-block" id="btn-start-local-config" data-i18n="startLocal">Começar Partida</button>
          </div>

          ${this.renderBoardStyleSection()}
        </div>
      </section>
    `;
  }

  renderRemoteConfig() {
    return `
      <section class="view" id="view-remote-config" aria-label="${t('cfgRemote')}">
        <div class="view-bar">
          <button type="button" class="btn btn-ghost" data-action="home">
            ${icon('arrow_back')}
            <span data-i18n="back">Voltar</span>
          </button>
          <span class="view-bar-title" data-i18n="cfgRemote">Jogo online — WebRTC P2P</span>
        </div>

        <div class="config-layout">
          <div class="config-card">
            <div class="cfg-head">
              <span class="cfg-title" data-i18n="cfgRemote">Jogo online — WebRTC P2P</span>
            </div>
            <div class="cfg-grid">
              <input type="text" id="remote-name-config" class="input" data-i18n-placeholder="seuNome" placeholder="Seu nome" autocomplete="nickname">
              <input type="text" id="room-code-config" class="input font-mono" data-i18n-placeholder="codigoSalaPlaceholder" placeholder="Código da sala (opcional)" autocomplete="off" autocapitalize="characters">
            </div>

            ${this.renderColorSelector()}

            <button type="button" class="btn btn-primary btn-block" id="btn-create-room-config" data-i18n="createRoom">Criar Partida</button>
            <button type="button" class="btn btn-secondary btn-block" id="btn-join-room-config" data-i18n="joinRoom">Entrar em uma Sala</button>
            <p class="cfg-text" id="status-remote-config" role="status" aria-live="polite"></p>
          </div>
        </div>
      </section>
    `;
  }

  // Seletor de cor (reutilizável) — Brancas / Pretas / Sortear
  renderColorSelector() {
    return `
      <div class="color-selector">
        <span class="sidebar-label" data-i18n="colorLabel">Cores</span>
        <div class="color-options" role="radiogroup" aria-label="${t('colorLabel')}" data-i18n-aria="colorLabel">
          <button type="button" class="color-opt" data-color="w" role="radio" aria-checked="true">
            <span class="color-opt-icon">${icon('chess')}</span>
            <span class="color-opt-text">
              <span class="color-opt-title" data-i18n="colorWhite">Brancas</span>
              <span class="color-opt-desc" data-i18n="colorWhiteDesc">Você fica com as brancas</span>
            </span>
          </button>
          <button type="button" class="color-opt" data-color="b" role="radio" aria-checked="false">
            <span class="color-opt-icon">${icon('chess')}</span>
            <span class="color-opt-text">
              <span class="color-opt-title" data-i18n="colorBlack">Pretas</span>
              <span class="color-opt-desc" data-i18n="colorBlackDesc">Você fica com as pretas</span>
            </span>
          </button>
          <button type="button" class="color-opt color-opt-random" data-color="random" role="radio" aria-checked="false">
            <span class="color-opt-icon">${icon('casino')}</span>
            <span class="color-opt-text">
              <span class="color-opt-title" data-i18n="colorRandom">Sortear</span>
              <span class="color-opt-desc" data-i18n="colorRandomDesc">Cor definida ao criar</span>
            </span>
          </button>
        </div>
      </div>
    `;
  }

  // Seção de estilo do tabuleiro (reutilizável)
  renderBoardStyleSection() {
    return `
      <div class="board-style">
        <div class="cfg-head">
          <span class="cfg-title" data-i18n="boardStyleLabel">Tipo de tabuleiro</span>
          <span class="cfg-hint" id="board-style-hint"></span>
        </div>
        <div class="board-options" role="radiogroup" aria-label="${t('boardStyleLabel')}" data-i18n-aria="boardStyleLabel">
          <button type="button" class="board-opt" data-board-style="classico" role="radio" aria-checked="false">
            <span class="board-opt-icon">${icon('chess')}</span>
            <span class="board-opt-text">
              <span class="board-opt-title" data-i18n="boardClassico">Clássico 2D</span>
              <span class="board-opt-desc" data-i18n="boardClassicoDesc">Peças nítidas</span>
            </span>
          </button>
          <button type="button" class="board-opt" data-board-style="2.5d" role="radio" aria-checked="false">
            <span class="board-opt-icon">${icon('layers')}</span>
            <span class="board-opt-text">
              <span class="board-opt-title" data-i18n="board25d">2.5D</span>
              <span class="board-opt-desc" data-i18n="board25dDesc">Relevo e sombra</span>
            </span>
          </button>
          <button type="button" class="board-opt" data-board-style="3d" role="radio" aria-checked="false">
            <span class="board-opt-icon">${icon('view_in_ar')}</span>
            <span class="board-opt-text">
              <span class="board-opt-title" data-i18n="board3d">3D realista</span>
              <span class="board-opt-desc" data-i18n="board3dDesc">WebGL</span>
            </span>
          </button>
        </div>
        <p class="cfg-text board-note" id="board-style-note"></p>
      </div>
    `;
  }

  renderPixModal() {
    return `
      <div class="modal-overlay" id="pix-modal" hidden role="dialog" aria-modal="true" aria-labelledby="pix-modal-title">
        <div class="modal">
          <div class="modal-head">
            <h3 class="modal-title" id="pix-modal-title" data-i18n="supportTitle">Apoie o Xadrez P2P</h3>
            <button type="button" class="modal-close" data-close-modal="pix-modal" data-i18n-aria="close" aria-label="Fechar">
              ${icon('close')}
            </button>
          </div>
          <p class="modal-text" data-i18n="supportDesc">Se você gosta do projeto, considere um café via Pix Copia e Cola:</p>
          <div class="modal-qr" id="pix-qr" hidden></div>
          <div class="copy-row">
            <input type="text" class="input font-mono" id="pix-code" readonly aria-label="Código Pix">
            <button type="button" class="btn btn-primary" id="copy-pix" data-i18n="copy">Copiar</button>
          </div>
        </div>
      </div>
    `;
  }

  renderShareModal() {
    return `
      <div class="modal-overlay" id="share-modal" hidden role="dialog" aria-modal="true" aria-labelledby="share-modal-title">
        <div class="modal">
          <div class="modal-head">
            <h3 class="modal-title" id="share-modal-title" data-i18n="shareTitle">Compartilhar Sala</h3>
            <button type="button" class="modal-close" data-close-modal="share-modal" data-i18n-aria="close" aria-label="Fechar">
              ${icon('close')}
            </button>
          </div>
          <p class="modal-text" data-i18n="shareDesc">Envie o link ou escaneie o QR Code para conectar outro jogador diretamente.</p>
          <div class="modal-qr" id="share-qr"></div>
          <div class="copy-row">
            <input type="text" class="input font-mono" id="share-link" readonly aria-label="Link da sala">
            <button type="button" class="btn btn-primary" id="copy-link" data-i18n="copy">Copiar</button>
          </div>
        </div>
      </div>
    `;
  }

  renderConfirmModal() {
    return `
      <div class="modal-overlay" id="confirm-modal" hidden role="dialog" aria-modal="true" aria-labelledby="confirm-title">
        <div class="modal">
          <div class="modal-head">
            <h3 class="modal-title" id="confirm-title"></h3>
            <button type="button" class="modal-close" data-close-modal="confirm-modal" data-i18n-aria="close" aria-label="Fechar">
              ${icon('close')}
            </button>
          </div>
          <p class="modal-text" id="confirm-text"></p>
          <div class="modal-actions">
            <button type="button" class="btn btn-secondary" id="confirm-cancel" data-i18n="cancel">Cancelar</button>
            <button type="button" class="btn btn-primary" id="confirm-ok" data-i18n="confirm">Confirmar</button>
          </div>
        </div>
      </div>
    `;
  }

  // ------------------------------------------------------------
  // Eventos
  // ------------------------------------------------------------
  bindEvents() {
    this.container.addEventListener('click', (event) => {
      const target = event.target;

      const closeBtn = target.closest('[data-close-modal]');
      if (closeBtn) {
        this.closeModal(closeBtn.dataset.closeModal);
        return;
      }

      const mobileHamburger = target.closest('#mobile-hamburger');
      if (mobileHamburger) {
        this.toggleMobileSidebar();
        return;
      }

      const collapseBtn = target.closest('#sidebar-collapse');
      if (collapseBtn) {
        this.toggleSidebar();
        return;
      }

      const openBtn = target.closest('#sidebar-open');
      if (openBtn) {
        this.toggleSidebar(false);
        return;
      }

      const actionBtn = target.closest('[data-action]');
      if (actionBtn) {
        const action = actionBtn.dataset.action;
        if (action === 'home') this.goHome();
        else if (action === 'tutorial') this.openTutorial();
        return;
      }

      const modeCard = target.closest('.mode-card');
      if (modeCard) {
        const mode = modeCard.dataset.mode;
        if (mode === 'solo') this.switchView('solo-config');
        else if (mode === 'local') this.switchView('local-config');
        else if (mode === 'remoto') this.switchView('remote-config');
        return;
      }

      const lessonBtn = target.closest('.tut-btn');
      if (lessonBtn) {
        this.container.querySelectorAll('.tut-btn').forEach((btn) => {
          btn.classList.toggle('is-active', btn === lessonBtn);
        });
        this.callbacks.onTutLesson?.(lessonBtn.dataset.lesson);
        return;
      }

      const languageBtn = target.closest('[data-set-lang]');
      if (languageBtn) {
        i18n.setLanguage(languageBtn.dataset.setLang);
        return;
      }

      const themeBtn = target.closest('[data-set-theme]');
      if (themeBtn) {
        themeManager.setTheme(themeBtn.dataset.setTheme);
        return;
      }

      const boardBtn = target.closest('[data-board-style]');
      if (boardBtn) {
        this.setBoardStyle(boardBtn.dataset.boardStyle);
        this.callbacks.onBoardStyleChange?.(boardBtn.dataset.boardStyle);
        return;
      }

      const colorBtn = target.closest('[data-color]');
      if (colorBtn) {
        this.setColorStyle(colorBtn.dataset.color);
        return;
      }

      const panelToggle = target.closest('.panel-toggle');
      if (panelToggle) {
        const painel = panelToggle.closest('[data-collapsible]');
        this.togglePainel(painel);
        return;
      }

      const id = target.closest('button, input')?.id || target.id;

      switch (id) {
        case 'btn-start-solo':
        case 'btn-start-solo-config':
          this.callbacks.onStartSolo?.();
          break;
        case 'btn-start-local':
        case 'btn-start-local-config':
          this.callbacks.onStartLocal?.();
          break;
        case 'btn-create-room':
        case 'btn-create-room-config':
          this.callbacks.onCreateRoom?.();
          break;
        case 'btn-join-room':
        case 'btn-join-room-config':
          this.callbacks.onJoinRoom?.();
          break;
        case 'btn-share-game':
          this.callbacks.onShareRoom?.();
          break;
        case 'btn-leave-game':
          this.callbacks.onLeaveGame?.();
          this.switchView('home');
          this.exitFocusMode();
          break;
        case 'btn-pix':
          this.openPixModal();
          break;
        case 'tut-prev':
          this.callbacks.onTutPrev?.();
          break;
        case 'tut-next':
          this.callbacks.onTutNext?.();
          break;
        case 'copy-pix':
          this.copyFrom('#pix-code');
          break;
        case 'copy-link':
          this.copyFrom('#share-link');
          break;
        case 'confirm-ok':
          this.closeConfirm(true);
          break;
        case 'confirm-cancel':
          this.closeConfirm(false);
          break;
        case 'btn-focus-mode':
          this.toggleFocusMode();
          break;
        case 'chat-fab':
          this.toggleChatFab();
          break;
        case 'chat-toast-close':
          this.hideChatToast();
          break;
        case 'btn-join-confirm':
          this.callbacks.onJoinConfirm?.();
          break;
        case 'btn-copy-log':
          this.callbacks.onCopyLog?.();
          break;
        case 'btn-clear-log':
          this.callbacks.onClearLog?.();
          break;
        default:
          break;
      }
    });

    this.container.addEventListener('keydown', (event) => {
      const opt = event.target.closest?.('[data-board-style]');
      if (!opt) return;
      const navegacao = ['ArrowLeft', 'ArrowUp', 'ArrowRight', 'ArrowDown'];
      if (!navegacao.includes(event.key)) return;

      event.preventDefault();
      const opcoes = [...this.container.querySelectorAll('[data-board-style]')];
      const passo = event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1 : -1;
      const indice = (opcoes.indexOf(opt) + passo + opcoes.length) % opcoes.length;
      const proxima = opcoes[indice];
      proxima.focus();
      this.setBoardStyle(proxima.dataset.boardStyle);
      this.callbacks.onBoardStyleChange?.(proxima.dataset.boardStyle);
    });

    // Navegação por teclado no seletor de cor
    this.container.addEventListener('keydown', (event) => {
      const opt = event.target.closest?.('[data-color]');
      if (!opt) return;
      const navegacao = ['ArrowLeft', 'ArrowUp', 'ArrowRight', 'ArrowDown'];
      if (!navegacao.includes(event.key)) return;

      event.preventDefault();
      const opcoes = [...this.container.querySelectorAll('[data-color]')];
      const passo = event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1 : -1;
      const indice = (opcoes.indexOf(opt) + passo + opcoes.length) % opcoes.length;
      const proxima = opcoes[indice];
      proxima.focus();
      this.setColorStyle(proxima.dataset.color);
    });

    this.container.addEventListener('submit', (event) => {
      if (event.target.id === 'chat-form') {
        event.preventDefault();
        const input = this.container.querySelector('#chat-input');
        const message = input?.value?.trim();
        if (message) {
          this.callbacks.onChatSend?.(message);
          input.value = '';
        }
      }
    });

    const range = this.container.querySelector('#solo-range');
    if (range) {
      range.addEventListener('input', () => this.updateEloHint());
    }
    const rangeConfig = this.container.querySelector('#solo-range-config');
    if (rangeConfig) {
      rangeConfig.addEventListener('input', () => this.updateEloHintConfig());
    }

    this.container.querySelectorAll('.modal-overlay').forEach((overlay) => {
      overlay.addEventListener('click', (event) => {
        if (event.target === overlay) this.closeModal(overlay.id);
      });
    });

    // Fechar sidebar mobile ao clicar no conteúdo principal
    const mainContent = this.container.querySelector('.main-content');
    if (mainContent) {
      mainContent.addEventListener('click', () => {
        const sidebar = this.container.querySelector('#sidebar');
        const hamburger = this.container.querySelector('#mobile-hamburger');
        if (sidebar?.classList.contains('is-open') && hamburger) {
          sidebar.classList.remove('is-open');
          hamburger.setAttribute('aria-expanded', 'false');
          hamburger.innerHTML = icon('menu');
        }
      });
    }

    document.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape') return;
      this.container.querySelectorAll('.modal-overlay:not([hidden])').forEach((overlay) => {
        this.closeModal(overlay.id);
      });
    });
  }

  // ------------------------------------------------------------
  // Navegação e modo
  // ------------------------------------------------------------
  switchView(view) {
    if (!VIEWS.includes(view)) return;
    this.currentView = view;
    this.container.querySelectorAll('.view').forEach((section) => {
      section.classList.toggle('is-active', section.id === `view-${view}`);
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  goHome() {
    this.callbacks.onLeaveGame?.();
    this.switchView('home');
  }

  openTutorial() {
    this.callbacks.onLeaveGame?.();
    this.switchView('tutorial');
    this.callbacks.onTutorialOpen?.();
  }

  openJoinRoom(codigo) {
    const codeEl = this.container.querySelector('#join-room-code');
    const nameInput = this.container.querySelector('#join-name');
    if (codeEl) codeEl.textContent = codigo;
    if (nameInput) {
      nameInput.value = '';
      nameInput.focus();
    }
    this.switchView('join');
  }

  selectMode(mode) {
    if (!MODES.includes(mode)) return;
    this.currentMode = mode;

    this.container.querySelectorAll('.mode-card').forEach((card) => {
      card.classList.toggle('is-selected', card.dataset.mode === mode);
    });

    this.container.querySelectorAll('.cfg-panel').forEach((panel) => {
      panel.hidden = panel.id !== `cfg-${mode}`;
    });
  }

  // ------------------------------------------------------------
  // Modais
  // ------------------------------------------------------------
  openPixModal() {
    const modal = this.container.querySelector('#pix-modal');
    if (!modal) return;
    const qr = this.container.querySelector('#pix-qr');
    const code = this.container.querySelector('#pix-code');
    if (qr) qr.hidden = !this.pixQr;
    if (code) code.value = this.pixPayload || '';
    modal.hidden = false;
  }

  setPixData(payload, qrSvg) {
    this.pixPayload = payload || '';
    this.pixQr = qrSvg || '';
    const qr = this.container.querySelector('#pix-qr');
    const code = this.container.querySelector('#pix-code');
    if (qr) {
      qr.innerHTML = this.pixQr;
      qr.hidden = !this.pixQr;
    }
    if (code) code.value = this.pixPayload;
  }

  openShareModal(link, qrSvg) {
    const modal = this.container.querySelector('#share-modal');
    const input = this.container.querySelector('#share-link');
    const qr = this.container.querySelector('#share-qr');
    if (!modal) return;
    if (input) input.value = link || '';
    if (qr) qr.innerHTML = qrSvg || '';
    modal.hidden = false;
  }

  closeModal(id) {
    const modal = this.container.querySelector(`#${id}`);
    if (modal) modal.hidden = true;
    if (id === 'confirm-modal') this.closeConfirm(false);
  }

  showConfirm(title, text) {
    const modal = this.container.querySelector('#confirm-modal');
    if (!modal) return Promise.resolve();
    this.container.querySelector('#confirm-title').textContent = title;
    this.container.querySelector('#confirm-text').textContent = text;
    modal.hidden = false;
    return new Promise((resolve, reject) => {
      this.modalResolve = resolve;
      this.modalReject = reject;
    });
  }

  closeConfirm(accepted) {
    const modal = this.container.querySelector('#confirm-modal');
    if (modal) modal.hidden = true;
    const resolve = this.modalResolve;
    const reject = this.modalReject;
    this.modalResolve = null;
    this.modalReject = null;
    if (accepted) resolve?.();
    else if (reject) reject(new Error('cancelled'));
  }

  // ------------------------------------------------------------
  // Utilitários de UI
  // ------------------------------------------------------------
  async copyFrom(selector) {
    const input = this.container.querySelector(selector);
    const value = input?.value;
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      this.toast(t('copiado'), 'success');
    } catch {
      input.select?.();
      this.toast(t('copiado'), 'info');
    }
  }

  toast(message, type = 'info') {
    const container = this.container.querySelector('#toasts');
    if (!container || !message) return;
    const toast = document.createElement('div');
    toast.className = `toast is-${type}`;
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => {
      toast.classList.add('is-leaving');
      setTimeout(() => toast.remove(), 220);
    }, 3200);
  }

  // ---- Modo Foco / Tela Cheia ----
  toggleFocusMode() {
    const shell = this.container.querySelector('.app-shell');
    const btn = this.container.querySelector('#btn-focus-mode');
    if (!shell || !btn) return;
    const isFocus = shell.classList.toggle('is-focus-mode');
    btn.classList.toggle('is-active', isFocus);
    btn.setAttribute('aria-pressed', String(isFocus));
    btn.title = isFocus ? t('exitFocusMode') : t('focusMode');
    btn.setAttribute('aria-label', isFocus ? t('exitFocusMode') : t('focusMode'));
    btn.innerHTML = isFocus ? icon('fullscreen_exit') : icon('fullscreen');
    // Notificar callback se existir
    this.callbacks.onFocusModeChange?.(isFocus);
  }

  exitFocusMode() {
    const shell = this.container.querySelector('.app-shell');
    const btn = this.container.querySelector('#btn-focus-mode');
    if (!shell || !btn) return;
    if (shell.classList.contains('is-focus-mode')) {
      shell.classList.remove('is-focus-mode');
      btn.classList.remove('is-active');
      btn.setAttribute('aria-pressed', 'false');
      btn.title = t('focusMode');
      btn.setAttribute('aria-label', t('focusMode'));
      btn.innerHTML = icon('fullscreen');
      this.callbacks.onFocusModeChange?.(false);
    }
  }

  // ---- Sidebar Mobile (Hamburger) ----
  toggleMobileSidebar() {
    const sidebar = this.container.querySelector('#sidebar');
    const hamburger = this.container.querySelector('#mobile-hamburger');
    if (!sidebar || !hamburger) return;
    const isOpen = sidebar.classList.toggle('is-open');
    hamburger.setAttribute('aria-expanded', String(isOpen));
    hamburger.innerHTML = isOpen ? icon('close') : icon('menu');
  }

  // ---- Ocultar/Mostrar menu lateral (desktop) ----
  toggleSidebar(forcar) {
    const shell = this.container.querySelector('.app-shell');
    if (!shell) return;
    const vaiOcultar = forcar === undefined
      ? !shell.classList.contains('sidebar-hidden')
      : Boolean(forcar);
    shell.classList.toggle('sidebar-hidden', vaiOcultar);

    // Atualiza estado dos botões (ocultar / reabrir)
    const collapseBtn = this.container.querySelector('#sidebar-collapse');
    const openBtn = this.container.querySelector('#sidebar-open');
    const sidebar = this.container.querySelector('#sidebar');

    if (vaiOcultar) {
      collapseBtn?.setAttribute('aria-expanded', 'false');
      if (openBtn) openBtn.hidden = false;
      sidebar?.classList.remove('is-open');
      try { localStorage.setItem('xadrez-p2p:menu-oculto', '1') } catch { /* ignora */ }
    } else {
      collapseBtn?.setAttribute('aria-expanded', 'true');
      if (openBtn) openBtn.hidden = true;
      sidebar?.classList.add('is-open');
      try { localStorage.setItem('xadrez-p2p:menu-oculto', '0') } catch { /* ignora */ }
    }

    // Atualiza ícone do botão de reabrir
    if (openBtn) {
      openBtn.setAttribute('aria-expanded', String(!vaiOcultar));
    }
  }

  // Restaura estado salvo do menu (oculto/visível) ao iniciar
  restaurarSidebar() {
    let oculto = false;
    try { oculto = localStorage.getItem('xadrez-p2p:menu-oculto') === '1'; } catch { /* ignora */ }
    if (oculto) this.toggleSidebar(true);
  }

  // ---- Chat Flutuante (Mobile) ----
  toggleChatFab() {
    const fab = this.container.querySelector('#chat-fab');
    const panel = this.container.querySelector('#chat-panel');
    if (!fab || !panel) return;
    const isOpen = !fab.classList.contains('hidden') && panel.style.display !== 'none';
    // No mobile, alternar visibilidade do painel inline
    if (window.matchMedia('(max-width: 767px)').matches) {
      panel.style.display = isOpen ? 'none' : 'flex';
      fab.setAttribute('aria-expanded', String(!isOpen));
    }
  }

  showChatToast(fromName, message) {
    const toast = this.container.querySelector('#chat-toast');
    const nameEl = this.container.querySelector('#chat-toast-name');
    const bodyEl = this.container.querySelector('#chat-toast-body');
    if (!toast || !nameEl || !bodyEl) return;
    nameEl.textContent = fromName;
    bodyEl.textContent = message;
    toast.hidden = false;
    // Forçar reflow para animação
    toast.offsetHeight;
    toast.classList.add('visible');
    // Auto-esconder após 5s
    clearTimeout(this._chatToastTimer);
    this._chatToastTimer = setTimeout(() => this.hideChatToast(), 5000);
  }

  hideChatToast() {
    const toast = this.container.querySelector('#chat-toast');
    if (!toast) return;
    toast.classList.remove('visible');
    setTimeout(() => { toast.hidden = true; }, 250);
    clearTimeout(this._chatToastTimer);
  }

  // Atualiza badge de mensagens não lidas no FAB
  setChatUnreadCount(count) {
    const badge = this.container.querySelector('#chat-fab-badge');
    const fab = this.container.querySelector('#chat-fab');
    if (!badge || !fab) return;
    if (count > 0) {
      badge.textContent = count > 99 ? '99+' : String(count);
      badge.classList.add('visible');
      fab.classList.remove('hidden');
    } else {
      badge.classList.remove('visible');
    }
  }

  setStatus(text, isCheck = false) {
    const el = this.container.querySelector('#turn-text');
    const banner = this.container.querySelector('#turn-banner');
    if (!el) return;
    el.textContent = text || '';
    banner?.classList.toggle('is-check', Boolean(isCheck));
  }

  setGameModeLabel(text) {
    const label = this.container.querySelector('#game-mode-label');
    if (label) label.textContent = text || '';
  }

  // ---- Overlay de sorteio de quem começa ----
  mostrarSorteio() {
    const overlay = this.container.querySelector('#sorteio-overlay');
    const titulo = this.container.querySelector('#sorteio-title');
    const resultado = this.container.querySelector('#sorteio-result');
    const dado = this.container.querySelector('#sorteio-dice');
    if (titulo) titulo.textContent = t('sorteandoInicio');
    if (resultado) { resultado.hidden = true; resultado.textContent = ''; }
    if (dado) dado.classList.add('girando');
    if (overlay) overlay.hidden = false;
  }

  revelarSorteio(cor, texto = '') {
    const dado = this.container.querySelector('#sorteio-dice');
    const titulo = this.container.querySelector('#sorteio-title');
    const resultado = this.container.querySelector('#sorteio-result');
    if (dado) dado.classList.remove('girando');
    if (titulo && cor) titulo.textContent = t('quemComeca');
    if (resultado && cor) {
      resultado.textContent = texto || (cor === 'w' ? t('comecaBrancas') : t('comecaPretas'));
      resultado.hidden = false;
    }
  }

  ocultarSorteio() {
    const overlay = this.container.querySelector('#sorteio-overlay');
    if (overlay) overlay.hidden = true;
  }

  setTutorialText(html) {
    const content = this.container.querySelector('#tut-content');
    if (content) content.innerHTML = html;
  }

  setTutorialButtons({ canPrev, canNext, nextLabel, nextDisabled }) {
    const prev = this.container.querySelector('#tut-prev');
    const next = this.container.querySelector('#tut-next');
    if (prev) prev.disabled = !canPrev;
    if (next) {
      next.disabled = Boolean(nextDisabled);
      if (nextLabel) next.textContent = nextLabel;
    }
  }

  updateEloHint() {
    const range = this.container.querySelector('#solo-range');
    const hint = this.container.querySelector('#solo-elo');
    if (!range || !hint) return;
    const level = Number(range.value);
    hint.textContent = t('eloLabel', { nivel: level, elo: 800 + level * 80 });
  }

  updateEloHintConfig() {
    const range = this.container.querySelector('#solo-range-config');
    const hint = this.container.querySelector('#solo-elo-config');
    if (!range || !hint) return;
    const level = Number(range.value);
    hint.textContent = t('eloLabel', { nivel: level, elo: 800 + level * 80 });
  }

  setRemoteStatus(message, type = 'info') {
    const status = this.container.querySelector('#status-remote-config') || this.container.querySelector('#status-remote');
    if (!status) return;
    status.textContent = message || '';
    status.style.color = type === 'error' ? 'var(--error)' : type === 'success' ? 'var(--success)' : 'var(--muted)';
  }

  setPlayerNames(myName, opponentName) {
    const me = this.container.querySelector('#my-name');
    const op = this.container.querySelector('#opp-name');
    if (me) me.textContent = myName;
    if (op) op.textContent = opponentName;
  }

  // Minimiza/expande um painel (Lances, Chat) para aproveitar espaço.
  togglePainel(painel, forcar) {
    if (!painel) return;
    const recolher = forcar === undefined
      ? !painel.classList.contains('is-collapsed')
      : Boolean(forcar);
    painel.classList.toggle('is-collapsed', recolher);
    const btn = painel.querySelector('.panel-toggle');
    if (btn) {
      btn.setAttribute('aria-expanded', String(!recolher));
      btn.innerHTML = recolher ? icon('expand_more') : icon('expand_less');
    }
    // Salva o estado no navegador para reabrir como estava.
    const chave = painel.dataset?.collapsible;
    if (chave) {
      try { localStorage.setItem('xadrez-p2p:painel-' + chave, recolher ? '1' : '0') } catch { /* ignora */ }
    }
  }

  // Restaura o estado (recolhido/expandido) dos painéis salvo no navegador.
  restaurarPaineis() {
    this.container.querySelectorAll('[data-collapsible]').forEach((painel) => {
      const chave = painel.dataset?.collapsible;
      if (!chave) return;
      let salvo = null;
      try { salvo = localStorage.getItem('xadrez-p2p:painel-' + chave) } catch { /* ignora */ }
      // O "Registro" começa recolhido por padrão (só abre quando o usuário
      // quiser acompanhar/depurar), mas respeita a escolha salva.
      if (salvo === '1' || (salvo === null && chave === 'registro')) this.togglePainel(painel, true);
    });
  }

  setBoardStyle(style) {
    if (!['classico', '2.5d', '3d'].includes(style)) return;
    this.boardStyle = style;
    this.updateBoardStyleUI();
  }

  updateBoardStyleUI() {
    this.container.querySelectorAll('[data-board-style]').forEach((btn) => {
      const active = btn.dataset.boardStyle === this.boardStyle;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-checked', String(active));
      btn.tabIndex = active ? 0 : -1;
    });
    this.updateBoardHint();
  }

  updateBoardHint() {
    const chaves = {
      classico: ['boardHintClassico', 'boardNoteClassico'],
      '2.5d': ['boardHint25d', 'boardNote25d'],
      '3d': ['boardHint3d', 'boardNote3d']
    };
    const [hintKey, noteKey] = chaves[this.boardStyle] || chaves.classico;
    const hint = this.container.querySelector('#board-style-hint');
    const note = this.container.querySelector('#board-style-note');
    if (hint) hint.textContent = t(hintKey);
    if (note) note.textContent = t(noteKey);
  }

  setColorStyle(color) {
    if (!['w', 'b', 'random'].includes(color)) return;
    this.colorStyle = color;
    try { localStorage.setItem('xadrez-p2p:cor', color) } catch { /* ignora */ }
    this.updateColorStyleUI();
  }

  updateColorStyleUI() {
    this.container.querySelectorAll('[data-color]').forEach((btn) => {
      const active = btn.dataset.color === this.colorStyle;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-checked', String(active));
      btn.tabIndex = active ? 0 : -1;
    });
  }

  syncSelectors() {
    const language = i18n.getLanguage();
    const theme = themeManager.getTheme();

    this.updateBoardStyleUI();
    this.updateColorStyleUI();

    this.container.querySelectorAll('[data-set-lang]').forEach((btn) => {
      const active = btn.dataset.setLang === language;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    this.container.querySelectorAll('[data-set-theme]').forEach((btn) => {
      const active = btn.dataset.setTheme === theme;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
  }

  applyI18n() {
    i18n.applyLanguage();
    this.container.querySelectorAll('[data-i18n-aria]').forEach((el) => {
      el.setAttribute('aria-label', t(el.dataset.i18nAria));
    });
    const brand = this.container.querySelector('.brand-name');
    if (brand) brand.textContent = t('appTitle');
    this.updateEloHint();
    this.updateBoardHint();
  }
}

export default AppLayout;
