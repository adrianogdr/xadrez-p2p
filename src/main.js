// src/main.js — orquestrador da aplicação
import './style.css';
import { ChessEngine, PECAS_UNICODE } from './core/chess-engine.js';
import { BoardRenderer } from './ui/board-renderer.js';
import { PromocaoModal } from './ui/promocao-modal.js';
import { TutorialEngine, injetarEstilosTutorial } from './ui/tutorial.js';
import { sons } from './ui/sons.js';
import { ModoSolo } from './modos/solo.js';
import { ModoLocal } from './modos/local.js';
import { ModoRemoto } from './modos/remoto.js';
import {
  CHAVE_NOME,
  CHAVE_TABULEIRO,
  CHAVE_NIVEL_IA,
  normalizarCodigo,
  gerarCodigo,
  extrairCodigo,
  NIVEIS_IA,
  PIX
} from './config.js';
import { montarPayloadPix, svgQrPix } from './pix.js';
import { gerarQrSvg } from './utils/qr.js';
import { i18n, t } from './i18n.js';
import { themeManager } from './theme.js';
import AppLayout from './ui/app-layout.jsx';

// Estado
let layout = null;
let motorJogo = null;
let modoAtual = null; // 'solo' | 'local' | 'remoto'
let tabuleiro = null;
let tabuleiroTutorial = null;
let promocaoModal = null;
let tutorialEngine = null;
let linkSala = '';
let rotuloModoKey = 'gameTitle';
let ultimaTutorialUI = null;
let ultimoFenRenderizado = '';
let fimDeJogoNotificado = false;
let tipoTabuleiro = 'classico'; // 'classico' | '2.5d' | '3d'
let versaoTabuleiro = 0;
let moduloBoard3D = null;
let sorteioInicioFeito = false; // controla o sorteio de quem começa (1x por partida)
let ultimoToastTurno = null; // turno do último aviso passageiro no tabuleiro
let timerToastTurno = null; // timer do aviso passageiro
let assinaturaParticipantes = ''; // nomes dos jogadores da sala (para log)
let textoFimDeJogo = ''; // motivo detalhado exibido no card de fim de jogo

// Registro detalhado da partida (diagnóstico de travamentos/desync).
const CHAVE_REGISTRO = 'xadrez-p2p:registro';
const MAX_REGISTRO = 400;
let registrosPartida = [];
// Respiro antes do "Sua vez" aparecer, no modo solo: depois de a CPU mover,
// a peça dela chega ao destino (550ms) e a mensagem só vem após esta pausa.
const ESPERA_MENSAGEM_MINHA_VEZ = 3000;

// Posição inicial do xadrez + turno (permite sortear qual cor começa)
const FEN_INICIO = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR';

// Atalhos de DOM
const $ = (id) => document.getElementById(id);

// ============================================================
// Registro da partida (diagnóstico)
// ============================================================
function horaRegistro(ts) {
  const d = new Date(ts);
  const p = (n) => String(n).padStart(2, '0');
  return `${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
}

function carregarRegistro() {
  try {
    const bruto = sessionStorage.getItem(CHAVE_REGISTRO);
    const dados = bruto ? JSON.parse(bruto) : null;
    if (Array.isArray(dados)) registrosPartida = dados.slice(-MAX_REGISTRO);
  } catch {
    registrosPartida = [];
  }
  renderizarRegistro();
}

function salvarRegistro() {
  try {
    sessionStorage.setItem(CHAVE_REGISTRO, JSON.stringify(registrosPartida));
  } catch { /* storage indisponível: mantém só em memória */ }
}

function registrarLog(categoria, texto) {
  if (!texto) return;
  const item = { t: Date.now(), cat: categoria || 'sistema', texto: String(texto) };
  registrosPartida.push(item);
  if (registrosPartida.length > MAX_REGISTRO) {
    registrosPartida = registrosPartida.slice(-MAX_REGISTRO);
  }
  salvarRegistro();

  // Append incremental (evita redesenhar centenas de linhas a cada evento).
  const container = $('log-list');
  if (!container) return;
  const vazio = container.querySelector('.log-empty');
  if (vazio) vazio.remove();
  while (container.children.length >= MAX_REGISTRO) {
    container.firstElementChild?.remove();
  }
  container.append(criarLinhaRegistro(item));
  container.scrollTop = container.scrollHeight;
}

function criarLinhaRegistro(item) {
  const linha = document.createElement('div');
  linha.className = `log-item log-${item.cat || 'sistema'}`;

  const hora = document.createElement('span');
  hora.className = 'log-time';
  hora.textContent = horaRegistro(item.t);

  const cat = document.createElement('span');
  cat.className = 'log-cat';
  cat.textContent = item.cat || 'sistema';

  const texto = document.createElement('span');
  texto.className = 'log-text';
  texto.textContent = item.texto;

  linha.append(hora, cat, texto);
  return linha;
}

function renderizarRegistro() {
  const container = $('log-list');
  if (!container) return;
  container.innerHTML = '';

  if (!registrosPartida.length) {
    const vazio = document.createElement('span');
    vazio.className = 'log-empty';
    vazio.textContent = t('logEmpty');
    container.append(vazio);
    return;
  }

  for (const item of registrosPartida) {
    container.append(criarLinhaRegistro(item));
  }
  container.scrollTop = container.scrollHeight;
}

function textoDoRegistro() {
  return registrosPartida
    .map((item) => `${horaRegistro(item.t)} [${item.cat}] ${item.texto}`)
    .join('\n');
}

async function copiarRegistro() {
  const texto = textoDoRegistro();
  if (!texto) {
    layout?.toast(t('logEmpty'), 'info');
    return;
  }
  try {
    await navigator.clipboard.writeText(texto);
  } catch {
    // Fallback para navegadores sem Clipboard API (ou sem permissão).
    const area = document.createElement('textarea');
    area.value = texto;
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    try { document.execCommand('copy'); } catch { /* ignora */ }
    area.remove();
  }
  layout?.toast(t('logCopied'), 'success');
}

function limparRegistro() {
  registrosPartida = [];
  salvarRegistro();
  renderizarRegistro();
  layout?.toast(t('logCleared'), 'info');
}

// ============================================================
// Inicialização
// ============================================================
async function init() {
  i18n.init();
  themeManager.init();
  await sons.carregarPreferencia();
  injetarEstilosTutorial();

  const estiloSalvo = localStorage.getItem(CHAVE_TABULEIRO);
  if (['classico', '2.5d', '3d'].includes(estiloSalvo)) tipoTabuleiro = estiloSalvo;

  layout = new AppLayout(document.getElementById('app'), {
    boardStyle: tipoTabuleiro,
    onBoardStyleChange: trocarEstiloTabuleiro,
    onStartSolo: iniciarSolo,
    onStartLocal: iniciarLocal,
    onCreateRoom: criarSala,
    onJoinRoom: entrarSala,
    onJoinConfirm: entrarSalaViaConvite,
    onShareRoom: compartilharSala,
    onLeaveGame: sairDaPartida,
    onTutorialOpen: abrirPrimeiraLicao,
    onTutLesson: (id) => tutorialEngine?.iniciarLicao(id, 0),
    onTutPrev: () => tutorialEngine?.passoAnterior(),
    onTutNext: () => tutorialEngine?.proximoPasso(),
    onChatSend: (mensagem) => motorJogo?.enviarChat?.(mensagem),
    onLanguageChange: atualizarTextosDinamicos,
    onCopyLog: copiarRegistro,
    onClearLog: limparRegistro
  });

  promocaoModal = new PromocaoModal(document.body);
  ligarBotoesZoom();
  const btnRestart = $('btn-restart');
  if (btnRestart) btnRestart.addEventListener('click', reiniciarPartida);
  const btnUndo = $('btn-undo');
  if (btnUndo) btnUndo.addEventListener('click', desfazerJogada);
  criarTabuleiro();
  criarTutorial();
  configurarPix();
  restaurarNome();
  restaurarNivelSolo();
  tratarParametrosUrl();
  atualizarEloHint();
  carregarRegistro();
  registrarLog('sistema', 'Aplicação iniciada.');

  // Captura erros não tratados no Registro (ajuda a diagnosticar travamentos
  // silenciosos, por exemplo durante um lance).
  window.addEventListener('error', (evento) => {
    registrarLog('erro', `JS: ${evento.message || 'erro desconhecido'}`);
  });
  window.addEventListener('unhandledrejection', (evento) => {
    const motivo = evento.reason;
    registrarLog('erro', `Promise: ${motivo?.message || motivo || 'rejeição sem detalhe'}`);
  });

  themeManager.subscribe(() => {
    tabuleiro?.atualizarTema?.();
    tabuleiroTutorial?.atualizarTema?.();
  });
}

// ============================================================
// Tabuleiro principal
// ============================================================
// O Three.js só é baixado quando o usuário escolhe o tabuleiro 3D.
function carregarBoard3D() {
  if (!moduloBoard3D) {
    moduloBoard3D = import('./ui/board-3d.js')
      .then((modulo) => modulo.Board3D)
      .catch((erro) => {
        moduloBoard3D = null;
        throw erro;
      });
  }
  return moduloBoard3D;
}

function criarTabuleiro() {
  const container = $('board');
  if (!container) return;

  // Guarda o estado visual antes de descartar o tabuleiro atual, para que
  // trocar de estilo não vire o tabuleiro nem perca o último lance.
  const anterior = tabuleiro;
  const orientacao = anterior?.orientacao || 'w';
  const ultimoLance = anterior?.ultimoLance || null;
  const xequeMate = Boolean(anterior?.xequeMate);
  const empate = Boolean(anterior?.empate);
  const engine = motorJogo?.engine || anterior?.engine || new ChessEngine();

  const versao = ++versaoTabuleiro;
  if (anterior) anterior.destruir?.();
  tabuleiro = null;
  container.innerHTML = '';

  const opcoes = {
    estilo: tipoTabuleiro,
    orientacao,
    onLance: (origem, destino, promocao) => tentarLanceNoTabuleiro(origem, destino, promocao),
    onBloqueado: (motivo) => {
      if (motivo !== 'fimDeJogo') return;
      registrarLog('bloqueio', `Jogada bloqueada no tabuleiro: partida encerrada (${motivoFimDeJogo()}).`);
      // Rede de segurança: se o estado já é de fim mas o card não apareceu,
      // mostra o card com o motivo (ex.: empate por material insuficiente).
      if (!fimDeJogoNotificado && motorJogo?.engine?.fimDeJogo) {
        const engine = motorJogo.engine;
        const tipo = engine.xequeMate ? 'xeque-mate' : (engine.afogamento ? 'afogamento' : 'empate');
        const vencedor = tipo === 'xeque-mate'
          ? (engine.turno === 'w' ? t('pretas') : t('brancas'))
          : t('empate');
        exibirFimDeJogo({ tipo, vencedor, resultado: engine.resultado });
      }
    },
    onPromocao: (origem, destino, cor, callback) => {
      promocaoModal?.mostrar(origem, destino, cor, callback);
    }
  };

  const aplicarEstado = (board, estado = {}) => {
    const dados = {
      engine,
      orientacao,
      ultimoLance,
      xequeMate,
      empate,
      ...estado
    };
    board.engine = dados.engine;
    board.ultimoLance = dados.ultimoLance;
    board.setFimDeJogo?.(dados.xequeMate, dados.empate);
    if (board.orientacao !== dados.orientacao) board.setOrientacao?.(dados.orientacao);
    board.renderizar();
    return board;
  };

  if (tipoTabuleiro !== '3d') {
    tabuleiro = aplicarEstado(new BoardRenderer(container, engine, {
      ...opcoes,
      estilo: tipoTabuleiro === '2.5d' ? '2.5d' : 'classico'
    }));
    return;
  }

  // Mostra o 2.5D imediatamente e troca pelo 3D assim que o módulo carregar.
  tabuleiro = aplicarEstado(new BoardRenderer(container, engine, { ...opcoes, estilo: '2.5d' }));

  carregarBoard3D()
    .then((Board3D) => {
      if (versao !== versaoTabuleiro || tipoTabuleiro !== '3d') return;

      // O tabuleiro 2.5D provisório pode já ter recebido a partida, a cor do
      // jogador e o último lance durante o carregamento do módulo.
      const base = tabuleiro;
      const estadoAtual = {
        engine: motorJogo?.engine || base?.engine || engine,
        orientacao: base?.orientacao || orientacao,
        ultimoLance: base?.ultimoLance ?? ultimoLance,
        xequeMate: base?.xequeMate ?? xequeMate,
        empate: base?.empate ?? empate
      };

      base?.destruir?.();
      container.innerHTML = '';

      try {
        tabuleiro = aplicarEstado(
          new Board3D(container, estadoAtual.engine, { ...opcoes, orientacao: estadoAtual.orientacao }),
          estadoAtual
        );
      } catch (erro) {
        console.warn('Tabuleiro 3D indisponível, usando 2.5D:', erro);
        layout?.toast(t('webglIndisponivel'), 'warning');
        tabuleiro = aplicarEstado(
          new BoardRenderer(container, estadoAtual.engine, { ...opcoes, estilo: '2.5d' }),
          estadoAtual
        );
      }
    })
    .catch((erro) => {
      console.warn('Falha ao carregar o tabuleiro 3D:', erro);
      if (versao === versaoTabuleiro) layout?.toast(t('webglIndisponivel'), 'warning');
    });
}

function trocarEstiloTabuleiro(estilo) {
  if (!['classico', '2.5d', '3d'].includes(estilo)) return;
  tipoTabuleiro = estilo;
  localStorage.setItem(CHAVE_TABULEIRO, estilo);
  criarTabuleiro();
}

function prepararTabuleiro(orientacao = 'w') {
  if (!tabuleiro || !motorJogo) return;
  tabuleiro.engine = motorJogo.engine;
  tabuleiro.ultimoLance = null;
  tabuleiro.setFimDeJogo(false, false);
  tabuleiro.setOrientacao(orientacao);
  tabuleiro.renderizar();
  ultimoFenRenderizado = motorJogo.engine.fen;
  fimDeJogoNotificado = false;
  textoFimDeJogo = '';
  ultimoToastTurno = null; // permite o aviso de quem começa na nova partida
  clearTimeout(timerToastTurno);
  const toast = $('turn-toast');
  toast?.classList.remove('is-visible');
  const btnRestart = $('btn-restart');
  if (btnRestart) btnRestart.hidden = true;
  $('turn-banner')?.classList.remove('is-fim'); // card de fim volta a ficar oculto
  // Zoom só faz sentido no tabuleiro 3D.
  atualizarBotoesZoom();
}

// Liga os botões de zoom do menu (uma vez) e mostra/oculta a seção conforme
// o tipo de tabuleiro (só faz sentido no 3D).
function ligarBotoesZoom() {
  const zoomIn = $('zoom-menu-in');
  const zoomOut = $('zoom-menu-out');
  if (zoomIn) zoomIn.addEventListener('click', () => tabuleiro?.aproximar?.());
  if (zoomOut) zoomOut.addEventListener('click', () => tabuleiro?.afastar?.());
}

function atualizarBotoesZoom() {
  const secao = $('zoom-section');
  if (!secao) return;
  secao.hidden = tipoTabuleiro !== '3d';
}

function tentarLanceNoTabuleiro(origem, destino, promocao) {
  if (!motorJogo) return;
  const uci = `${origem}${destino}${promocao || ''}`;

  if (modoAtual === 'solo') {
    const ok = motorJogo.tentarLanceHumano(origem, destino, promocao);
    if (!ok) {
      registrarLog('bloqueio', `Lance ${uci} recusado (solo): ${motivoLanceRecusado(motorJogo, motorJogo.corHumano)}.`);
    }
    return;
  }

  if (modoAtual === 'local') {
    const ok = motorJogo.tentarLance(origem, destino, promocao);
    if (!ok) {
      registrarLog('bloqueio', `Lance ${uci} recusado (local): ${motivoLanceRecusado(motorJogo, motorJogo.engine.turno)}.`);
    }
    return;
  }

  if (modoAtual === 'remoto') {
    if (motorJogo.engine.fimDeJogo) {
      registrarLog('bloqueio', `Lance ${uci} recusado: partida encerrada (${motivoFimDeJogo()}).`);
      layout.toast(t('fimDeJogo'), 'warning');
      return;
    }
    if (!motorJogo.ehMinhaVez) {
      registrarLog(
        'bloqueio',
        `Lance ${uci} recusado: não é sua vez (turno=${motorJogo.engine.turno}, ` +
        `sua cor=${motorJogo.minhaCor || '?'}, iniciado=${motorJogo.jogoIniciado ? 'sim' : 'não'}).`
      );
      layout.toast(t('naoSuaVez'), 'warning');
      tabuleiro.aoLanceFeito({ from: origem, to: destino }, motorJogo.engine.fen);
      return;
    }
    const motor = motorJogo;
    motor.tentarLance(origem, destino, promocao)
      .then((ok) => {
        if (!ok) {
          registrarLog('bloqueio', `Lance ${uci} recusado (remoto): ${motivoLanceRecusado(motor, motor.minhaCor)}.`);
        }
      })
      .catch((erro) => {
        registrarLog('erro', `Falha ao enviar o lance ${uci}: ${erro?.message || erro}`);
      });
  }
}

// Explica por que um lance foi recusado — vai para o Registro.
function motivoLanceRecusado(motor, corEsperada) {
  if (!motor?.engine) return 'motor indisponível';
  if (motor.engine.fimDeJogo) return `partida encerrada (${motivoFimDeJogo()})`;
  if (motor.iaPensando) return 'IA ainda pensando';
  if (motor.engine.turno !== corEsperada) {
    return `não é a vez (turno=${motor.engine.turno}, esperado=${corEsperada || '?'})`;
  }
  return 'lance ilegal para a posição atual';
}

// Motivo detalhado do fim (ajuda a distinguir xeque-mate de empates).
function motivoFimDeJogo() {
  const e = motorJogo?.engine;
  if (!e) return 'sem motor';
  if (e.xequeMate) return 'xeque-mate';
  if (e.afogamento) return 'afogamento';
  try {
    if (e.chess?.isDrawByFiftyMoves?.()) return 'empate por 50 lances';
    if (e.chess?.isThreefoldRepetition?.()) return 'empate por repetição';
    if (e.chess?.isInsufficientMaterial?.()) return 'empate por material insuficiente';
  } catch { /* versão sem os helpers: cai no genérico */ }
  if (e.empate) return 'empate';
  return 'em andamento';
}

// ============================================================
// Tutorial
// ============================================================
function criarTutorial() {
  const container = $('tut-board');
  if (!container) return;

  tabuleiroTutorial = new BoardRenderer(container, new ChessEngine(), {
    estilo: '2.5d',
    onLance: () => {}
  });

  tutorialEngine = new TutorialEngine(tabuleiroTutorial, tabuleiroTutorial.engine);
  tabuleiroTutorial.engine = tutorialEngine.engine;

  tutorialEngine.on('onAtualizarUI', (ui) => {
    ultimaTutorialUI = ui;
    renderizarTutorial(ui);
  });

  tutorialEngine.on('onFeedback', (mensagem, tipo) => {
    const mapa = { sucesso: 'success', erro: 'error', aviso: 'warning' };
    layout.toast(mensagem, mapa[tipo] || 'info');
  });

  tutorialEngine.iniciarLicao('basico', 0);
}

function renderizarTutorial(ui) {
  layout.setTutorialText(`
    <h3>${ui.passoTitulo}</h3>
    <p>${ui.explicacao}</p>
    <div class="tut-progress">${t('passoDe', { atual: ui.numero, total: ui.total })}</div>
  `);
  layout.setTutorialButtons({
    canPrev: ui.temAnterior,
    nextLabel: ui.temProximo ? t('next') : t('finish')
  });
}

function abrirPrimeiraLicao() {
  if (!tutorialEngine?.licaoAtual) {
    tutorialEngine?.iniciarLicao('basico', 0);
  }
}

// ============================================================
// Modos de jogo
// ============================================================
async function iniciarSolo() {
  encerrarPartidaAtual();

  const nivel = Number($('solo-range')?.value || 10);
  // Cor escolhida no seletor (padrão brancas; "Sortear" tira na sorte).
  let corHumano = layout?.colorStyle || 'w';
  if (corHumano === 'random') corHumano = Math.random() < 0.5 ? 'w' : 'b';
  if (corHumano !== 'w' && corHumano !== 'b') corHumano = 'w';

  modoAtual = 'solo';
  rotuloModoKey = 'soloTitle';

  motorJogo = new ModoSolo({ nivel, corHumano });
  ligarMotorJogo();
  configurarPainelLateral();
  layout.setGameModeLabel(t(rotuloModoKey));
  layout.switchView('game');
  // Tabuleiro em posição fixa (brancas embaixo), igual aos outros modos.
  prepararTabuleiro('w');

  atualizarStatus(motorJogo.engine.serializar());
  atualizarJogadores();

  try {
    await motorJogo.iniciar();
  } catch (erro) {
    console.error('Falha ao iniciar o Stockfish:', erro);
    layout.toast(t('erroGenerico', { msg: erro.message }), 'error');
    encerrarPartidaAtual();
    layout.switchView('home');
  }
}

function iniciarLocal() {
  // Salva nomes dos jogadores locais ANTES de iniciar
  const nomeBrancas = $('local-name-white')?.value?.trim() || '';
  const nomePretas = $('local-name-black')?.value?.trim() || '';
  if (nomeBrancas) localStorage.setItem('xadrez-p2p:local-nome-brancas', nomeBrancas);
  if (nomePretas) localStorage.setItem('xadrez-p2p:local-nome-pretas', nomePretas);

  encerrarPartidaAtual();

  modoAtual = 'local';
  rotuloModoKey = 'localTitle';

  motorJogo = new ModoLocal();
  ligarMotorJogo();
  configurarPainelLateral();
  layout.setGameModeLabel(t(rotuloModoKey));
  layout.switchView('game');
  prepararTabuleiro('w');

  atualizarStatus(motorJogo.engine.serializar());
  atualizarJogadores();

  motorJogo.iniciar();
}

async function criarSala() {
  const btn = $('btn-create-room-config') || $('btn-create-room');
  const inputName = $('remote-name-config') || $('remote-name');
  const nome = inputName?.value?.trim() || '';
  if (!nome) {
    layout.setRemoteStatus(t('nomeObrigatorio'), 'error');
    return;
  }

  // Lê a cor selecionada do AppLayout (padrão: brancas).
  // "Sortear" → cara ou coroa define a cor do criador ao criar a sala.
  let corSelecionada = layout?.colorStyle || 'w';
  if (corSelecionada === 'random') {
    corSelecionada = Math.random() < 0.5 ? 'w' : 'b';
  }

  salvarNome(nome);
  const codigo = normalizarCodigo($('room-code-config')?.value || $('room-code')?.value) || gerarCodigo();

  // Loading no botão
  const originalText = btn?.textContent;
  if (btn) { btn.disabled = true; btn.textContent = t('criandoSala'); }

  try {
    await conectarRemoto(nome, codigo, true, corSelecionada);
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = originalText || t('createRoom'); }
  }
}

async function entrarSala() {
  const btn = $('btn-join-room-config') || $('btn-join-room');
  const inputName = $('remote-name-config') || $('remote-name');
  const nome = inputName?.value?.trim() || '';
  if (!nome) {
    layout.setRemoteStatus(t('nomeObrigatorio'), 'error');
    return;
  }

  const codigo = extrairCodigo($('room-code-config')?.value || $('room-code')?.value);
  if (!codigo || codigo.length < 4) {
    layout.setRemoteStatus(t('codigoInvalido'), 'error');
    return;
  }

  salvarNome(nome);

  const originalText = btn?.textContent;
  if (btn) { btn.disabled = true; btn.textContent = t('conectandoSala'); }

  try {
    await conectarRemoto(nome, codigo, false);
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = originalText || t('joinRoom'); }
  }
}

// Entrar via tela de convite (join view)
async function entrarSalaViaConvite() {
  const nome = $('join-name')?.value?.trim();
  const codigoEl = $('join-room-code');
  const codigo = codigoEl ? extrairCodigo(codigoEl.textContent) : '';

  if (!nome) {
    layout.toast(t('nomeObrigatorio'), 'error');
    return;
  }

  if (!codigo || codigo.length < 4) {
    layout.toast(t('codigoInvalido'), 'error');
    return;
  }

  salvarNome(nome);
  await conectarRemoto(nome, codigo, false);
}

async function conectarRemoto(nome, codigo, souCriador, corPreferida = 'w') {
  encerrarPartidaAtual();

  modoAtual = 'remoto';
  rotuloModoKey = 'remoteTitle';
  sorteioInicioFeito = false; // permite sortear de novo em cada partida
  assinaturaParticipantes = '';

  registrarLog(
    'sala',
    `${souCriador ? 'Criando' : 'Entrando na'} sala ${codigo}` +
    (souCriador ? ` · cor escolhida: ${corPreferida === 'w' ? 'brancas' : 'pretas'}` : '') +
    ` · nome: ${nome}.`
  );

  layout.setRemoteStatus(souCriador ? t('criandoSala') : t('conectandoSala'));

  try {
    motorJogo = new ModoRemoto({ nome, codigo, corPreferida, souCriador });
    // Define minhaCor imediatamente para o criador usar a cor escolhida.
    // Para o cliente, a cor real vem do estado da sala (onCorAtribuida).
    if (souCriador) motorJogo.minhaCor = corPreferida;
    ligarMotorJogo();
    configurarPainelLateral();
    layout.setGameModeLabel(t(rotuloModoKey));

    console.log('[main] Iniciando motorJogo...')
    const iniciarPromise = motorJogo.iniciar()
    const timeoutPromise = new Promise((_, reject) => 
      setTimeout(() => reject(new Error('Timeout: motorJogo.iniciar() > 40s')), 40000)
    )
    const { link } = await Promise.race([iniciarPromise, timeoutPromise])
    console.log('[main] motorJogo.iniciar() concluído:', link)
    linkSala = link;

    layout.setRemoteStatus(t('conectado'), 'success');
    layout.switchView('game');
    // Tabuleiro em posição FIXA (brancas embaixo, pretas em cima) para
    // host e cliente verem o mesmo layout. A cor escolhida só define de
    // quem é a vez.
    if (souCriador) motorJogo.minhaCor = corPreferida;
    // Se o estado do jogo já chegou durante a conexão (ex.: entrar numa sala
    // com partida em andamento), NÃO recomeça do zero.
    const estadoJaRecebido = Boolean(motorJogo.engine?.historico?.length) || Boolean(motorJogo.engine?.fimDeJogo);
    if (!estadoJaRecebido) {
      prepararTabuleiro('w');
    } else {
      tabuleiro.engine = motorJogo.engine;
      tabuleiro.renderizar();
      ultimoToastTurno = null;
      registrarLog('sala', `Estado existente recebido ao entrar (${motorJogo.engine.historico?.length || 0} meias-jogadas).`);
    }
    atualizarStatus(motorJogo.engine.serializar());
    atualizarJogadores();
    atualizarHistorico();
    atualizarCapturadas();

    if (souCriador) {
      layout.toast(t('salaCriada'), 'success');
      registrarLog('sala', 'Sala criada. Aguardando o adversário entrar.');
    } else {
      layout.toast(t('aguardando'), 'info');
      registrarLog('sala', 'Conectado à sala. Aguardando o estado do jogo.');
    }
  } catch (erro) {
    console.error('[criarSala/entrarSala] Erro:', erro);
    registrarLog('erro', `Falha ao conectar na sala ${codigo}: ${erro.message}`);
    layout.setRemoteStatus(t('erroConectar', { msg: erro.message }), 'error');
    layout.toast(t('erroConectar', { msg: erro.message }), 'error');
    limparMotores();
    layout.switchView('home');
  }
}

// ============================================================
// Eventos do motor
// ============================================================
function ligarMotorJogo() {
  if (!motorJogo) return;

  motorJogo.on('onNovaPartida', (estado) => {
    registrarLog('sistema', `Nova partida (${modoAtual || '?'}).`);
    prepararTabuleiro(tabuleiro?.orientacao || 'w');
    atualizarStatus(estado);
    atualizarHistorico();
    atualizarCapturadas();
    atualizarJogadores();
  });

  motorJogo.on('onLanceFeito', (lance, estado) => {
    if (!tabuleiro || !motorJogo) return;

    // Se um estado mais novo já chegou (ex.: o adversário respondeu antes de
    // este callback rodar), não redesenha um lance antigo por cima.
    if (estado?.fen && motorJogo.engine?.fen && estado.fen !== motorJogo.engine.fen) {
      registrarLog('estado', `Lance local ${lance?.san || ''} não redesenhado: já existe estado mais novo.`);
      return;
    }

    tabuleiro.engine = motorJogo.engine;
    if (lance) tabuleiro.aoLanceFeito(lance, estado?.fen);
    else {
      tabuleiro.ultimoLance = null;
      tabuleiro.renderizar();
    }

    if (estado?.fen) ultimoFenRenderizado = estado.fen;

    // Registra o lance (com captura, promoção, xeque etc.) no Registro.
    if (lance) {
      const cor = lance.color === 'w' ? t('brancas') : t('pretas');
      const numero = Math.ceil((motorJogo.engine?.historico?.length || 1) / 2);
      const extras = [
        lance.captured ? 'captura' : '',
        lance.promotion ? `promoção=${lance.promotion}` : '',
        estado?.emXeque ? 'xeque' : '',
        estado?.xequeMate ? 'xeque-mate' : '',
        estado?.empate ? 'empate' : ''
      ].filter(Boolean).join(' · ');
      registrarLog(
        'lance',
        `${numero}. ${lance.san} (${lance.from}${lance.to}) · ${cor}${extras ? ' · ' + extras : ''}`
      );
    } else {
      registrarLog('estado', `Tabuleiro redesenhado sem lance (${estado?.historico?.length || 0} meias-jogadas, turno ${estado?.turno || '?'}).`);
    }

    atualizarStatus(estado);
    atualizarHistorico();
    atualizarCapturadas();
    atualizarJogadores();
    tocarSomDoLance(estado);
    // O botão "Desfazer" passa a valer (ou deixar de valer) depois do lance.
    atualizarBotaoDesfazer();
  });

  motorJogo.on('onFimDeJogo', exibirFimDeJogo);

  if (motorJogo instanceof ModoSolo) {
    motorJogo.on('onIaComecou', () => {
      // Indicador de "IA pensando" desativado: a IA age sem mostrar o painel.
      const painel = $('ia-panel');
      if (painel) painel.hidden = true;
      const barra = $('ia-bar');
      if (barra) barra.style.width = '0%';
      const detalhe = $('ia-detail');
      if (detalhe) detalhe.textContent = t('iaPensando');
    });

    motorJogo.on('onIaPensando', (info) => {
      const barra = $('ia-bar');
      const detalhe = $('ia-detail');
      const config = NIVEIS_IA[(motorJogo?.nivelIA || 1) - 1];
      if (barra && info && config) {
        barra.style.width = `${Math.min(100, (info.depth / config.depth) * 100)}%`;
      }
      if (detalhe && info) {
        const score = typeof info.score === 'number' ? info.score.toFixed(2) : '—';
        detalhe.textContent = t('profundidade', { depth: info.depth, score });
      }
    });

    motorJogo.on('onTurnoHumano', () => {
      const painel = $('ia-panel');
      if (painel) painel.hidden = true;
    });

    motorJogo.on('onIaErro', (mensagem) => {
      const painel = $('ia-panel');
      if (painel) painel.hidden = true;
      registrarLog('erro', `IA: ${mensagem}`);
      layout.toast(t('erroGenerico', { msg: mensagem }), 'error');
    });
  }

  if (motorJogo instanceof ModoRemoto) {
    motorJogo.on('onConectado', (info) => {
      linkSala = info.link;
      layout.setRemoteStatus(t('conectado'), 'success');
      registrarLog('sala', `Conectado à sala ${info.codigo || '?'} (${motorJogo?.souCriador ? 'criador' : 'convite'}).`);
    });

    motorJogo.on('onCorAtribuida', (cor) => {
      if (cor) {
        motorJogo.minhaCor = cor;
        registrarLog('sala', `Sua cor: ${cor === 'w' ? 'brancas' : 'pretas'}.`);
        // Tabuleiro permanece em posição fixa (brancas embaixo).
        // A cor só define de quem é a vez.
        atualizarJogadores();
        atualizarStatus(motorJogo.engine.serializar());
      }
    });

    motorJogo.on('onJogoIniciado', () => {
      registrarLog('sala', 'Partida iniciada: dois jogadores na sala.');
      atualizarStatus(motorJogo.engine.serializar());
      atualizarJogadores();
    });

    // Sorteio de quem começa: mostra overlay 2s, revela e inicia com a
    // cor sorteada a mover primeiro.
    motorJogo.on('onComecaDefinido', (corComeca) => {
      if (sorteioInicioFeito) return
      sorteioInicioFeito = true

      // Proteção: se a partida já tem lances (ex.: reconexão/estado
      // reaplicado), NÃO recomeça do zero. Antes isso podia “teleportar”
      // o jogo para a posição inicial no meio da partida.
      const lances = motorJogo?.engine?.historico?.length || 0;
      if (lances > 0) {
        registrarLog('sala', `Sorteio de início ignorado: a partida já tem ${lances} meias-jogadas.`);
        atualizarStatus(motorJogo?.engine?.serializar?.());
        return;
      }

      registrarLog('sala', `Sorteio de início: ${corComeca === 'w' ? 'brancas' : 'pretas'} começam.`);
      layout.mostrarSorteio()
      setTimeout(() => {
        layout.revelarSorteio(corComeca)
        // Inicia o motor com a cor sorteada a mover primeiro.
        const fenInicio = FEN_INICIO + ' ' + corComeca + ' KQkq - 0 1'
        motorJogo?.engine?.carregarFen?.(fenInicio)
        prepararTabuleiro('w')
        atualizarStatus(motorJogo?.engine?.serializar?.())
        atualizarJogadores()
        setTimeout(() => layout.ocultarSorteio(), 1600)
      }, 2000)
    });

    motorJogo.on('onParticipantes', (lista) => {
      const assinatura = (lista || [])
        .map((p) => `${p.nome || p.id}${p.eu ? ' (eu)' : ''}${p.cor ? ' [' + (p.cor === 'w' ? 'brancas' : 'pretas') + ']' : ''}`)
        .join(' | ');
      if (assinatura && assinatura !== assinaturaParticipantes) {
        assinaturaParticipantes = assinatura;
        registrarLog('sala', `Participantes: ${assinatura}.`);
      }
      atualizarJogadores();
    });

    motorJogo.on('onJogoAtualizado', (estado) => {
      if (!motorJogo || !tabuleiro || !estado) return;
      // Aplica o estado recebido se ele realmente mudou. Antes o filtro era
      // pelo último FEN renderizado; agora comparamos com o motor atual
      // (FEN + histórico), para não perder atualizações legítimas.
      const atual = motorJogo.engine;
      const mesmoFen = atual?.fen === estado.fen;
      const mesmoHistorico =
        (atual?.historico?.length || 0) === (estado.historico?.length || 0);
      if (mesmoFen && mesmoHistorico) return;

      motorJogo.engine = ChessEngine.desserializar(estado);
      tabuleiro.engine = motorJogo.engine;
      ultimoFenRenderizado = estado.fen;

      const historico = motorJogo.engine.historico || [];
      const ultimoLance = historico[historico.length - 1] || null;
      if (ultimoLance) {
        const cor = ultimoLance.color === 'w' ? t('brancas') : t('pretas');
        registrarLog(
          'lance',
          `Recebido ${Math.ceil(historico.length / 2)}. ${ultimoLance.san} ` +
          `(${ultimoLance.from}${ultimoLance.to}) · ${cor} · turno agora: ${estado.turno}.`
        );
        tabuleiro.aoLanceFeito(ultimoLance, estado.fen);
      } else {
        tabuleiro.ultimoLance = null;
        tabuleiro.renderizar();
      }

      if (estado.fimDeJogo) {
        registrarLog('fim', `Estado final recebido · motivo=${motivoFimDeJogo()} · resultado=${estado.resultado || '—'}.`);
      }

      atualizarStatus(estado);
      atualizarHistorico();
      atualizarCapturadas();
      atualizarJogadores();
      tocarSomDoLance(estado);
    });

    motorJogo.on('onLanceAdversario', (lance) => {
      registrarLog('sala', `Notificação de lance do adversário: ${lance.san} (${lance.from}${lance.to}).`);
      layout.toast(`${motorJogo?.adversario?.nome || t('adversario')}: ${lance.san}`, 'info');
    });

    motorJogo.on('onPedidoEmpate', () => {
      registrarLog('sala', 'Adversário ofereceu empate.');
      layout.showConfirm(t('empateOferecido'), t('oponenteOfereceuEmpate'))
        .then(() => motorJogo?.aceitarEmpate())
        .catch(() => motorJogo?.recusarEmpate());
    });

    motorJogo.on('onEmpateAceito', () => {
      registrarLog('fim', 'Empate aceito.');
      layout.toast(t('empateAceito'), 'success');
    });
    motorJogo.on('onEmpateRecusado', () => {
      registrarLog('sala', 'Empate recusado.');
      layout.toast(t('empateRecusado'), 'warning');
    });
    motorJogo.on('onAdversarioDesistiu', () => {
      registrarLog('fim', 'Adversário desistiu.');
      layout.toast(t('adversarioDesistiu'), 'success');
    });

    motorJogo.on('onPedidoRematch', () => {
      registrarLog('sala', 'Adversário pediu revanche.');
      layout.showConfirm(t('revanche'), t('revancheOferecida'))
        .then(() => motorJogo?.aceitarRematch())
        .catch(() => layout.toast(t('revancheRecusada'), 'warning'));
    });

    motorJogo.on('onRematchAceito', () => {
      if (!motorJogo) return;
      motorJogo.engine = new ChessEngine();
      prepararTabuleiro(motorJogo.minhaCor || 'w');
      atualizarStatus(motorJogo.engine.serializar());
      atualizarHistorico();
      atualizarCapturadas();
      registrarLog('sala', 'Revanche iniciada.');
      layout.toast(t('novaPartidaIniciada'), 'success');
    });

    motorJogo.on('onChat', (mensagem, de, proprio) => adicionarMensagemChat(mensagem, de, proprio));

    motorJogo.on('onAdversarioSaiu', () => {
      registrarLog('sala', 'Adversário saiu da sala.');
      layout.toast(t('adversarioSaiu'), 'warning');
      layout.setStatus(t('adversarioSaiu'));
      setTimeout(() => {
        limparMotores();
        layout.switchView('home');
      }, 2500);
    });

    motorJogo.on('onFalhaConexao', (detalhe) => {
      registrarLog('erro', `Falha de conexão com ${detalhe?.nome || detalhe?.codigo || 'o adversário'}.`);
      layout.toast(t('falhaConexao', { nome: detalhe?.nome || t('adversario') }), 'error');
    });

    motorJogo.on('onRelayFalhou', () => {
      registrarLog('erro', 'Servidor de sinalização indisponível; tentando reconectar.');
      layout.toast(t('relayIndisponivel'), 'error');
    });
    motorJogo.on('onErro', (mensagem) => {
      registrarLog('erro', `Sala: ${mensagem}`);
      layout.toast(t('erroGenerico', { msg: mensagem }), 'error');
    });

    motorJogo.on('onSaiu', () => {
      registrarLog('sala', 'Você saiu da sala.');
      limparMotores();
      layout.switchView('home');
    });
  }
}

function exibirFimDeJogo(info) {
  if (fimDeJogoNotificado) return;
  fimDeJogoNotificado = true;

  if (tabuleiro) {
    const empate = info.tipo === 'empate' || info.tipo === 'afogamento';
    tabuleiro.setFimDeJogo(info.tipo === 'xeque-mate', empate);
    tabuleiro.renderizar();
  }

  const vencedor = nomeDoVencedor(info.vencedor);
  const empate = info.tipo === 'empate' || info.tipo === 'afogamento';

  const mensagens = {
    'xeque-mate': () => t('xequeMate', { vencedor }),
    afogamento: () => t('afogamento'),
    empate: () => t('empate'),
    desistencia: () => t('desistencia', { vencedor })
  };

  let mensagem = mensagens[info.tipo]?.() || t('fimDeJogo');
  registrarLog(
    'fim',
    `${mensagem} · tipo=${info.tipo || '?'} · motivo=${motivoFimDeJogo()} · resultado=${info.resultado || '—'}.`
  );
  // Explica o motivo exato no card de fim (inclusive empates que não são
  // xeque-mate: repetição, 50 lances, material insuficiente).
  const motivo = motivoFimDeJogo();
  if (motivo === 'empate por repetição') mensagem = t('empateRepeticao');
  else if (motivo === 'empate por 50 lances') mensagem = t('empateCinquentaLances');
  else if (motivo === 'empate por material insuficiente') mensagem = t('empateMaterial');
  textoFimDeJogo = mensagem;
  const ganhou = String(info.vencedor || '').toLowerCase().startsWith('voc');
  const tipo = empate
    ? 'warning'
    : (modoAtual === 'local' || ganhou ? 'success' : 'error');

  layout.toast(mensagem, tipo);
  // Mostra o card de fim de jogo (com o botão "Jogar novamente") e o texto.
  $('turn-banner')?.classList.add('is-fim');
  layout.setStatus(mensagem);
  sons.tocar('gameEnd');
  // Oferece jogar novamente (solo/local). No remoto usa o fluxo de revanche.
  const btnRestart = $('btn-restart');
  if (btnRestart) btnRestart.hidden = modoAtual === 'remoto';
}

/**
 * Volta uma jogada contra a CPU (só existe no modo solo). Volta os dois lances
 * — o da CPU e o seu — para a vez ser sua de novo. Sem limite de lances.
 */
function desfazerJogada() {
  if (modoAtual !== 'solo' || !motorJogo?.desfazerLanceHumano) return;

  // Se o jogo tinha acabado (xeque-mate etc.), o desfazer reabre a partida:
  // some o card de fim e o botão "Jogar novamente".
  if (fimDeJogoNotificado) {
    fimDeJogoNotificado = false;
    textoFimDeJogo = '';
    $('turn-banner')?.classList.remove('is-fim');
    const btnRestart = $('btn-restart');
    if (btnRestart) btnRestart.hidden = true;
    layout.setStatus('');
    ultimoToastTurno = null; // o aviso de "sua vez" pode aparecer de novo
  }

  const voltou = motorJogo.desfazerLanceHumano();
  if (!voltou) {
    layout.toast(t('nadaParaDesfazer'), 'aviso');
    return;
  }
  atualizarBotaoDesfazer();
}

// Reinicia a partida atual (solo/local) ou pede revanche (remoto).
function reiniciarPartida() {
  if (modoAtual === 'solo') iniciarSolo();
  else if (modoAtual === 'local') iniciarLocal();
  else if (modoAtual === 'remoto') motorJogo?.pedirRematch?.();
}

// Os módulos de jogo retornam "Você", "IA", "Adversário", "Brancas", "Pretas"
// ou "Empate". Aqui viram o idioma atual da interface.
function nomeDoVencedor(vencedor) {
  const valor = String(vencedor || '').toLowerCase();
  if (valor.startsWith('voc')) return t('voce');
  if (valor === 'ia' || valor === 'ai') return t('ia');
  if (valor.startsWith('advers')) return t('adversario');
  if (valor.startsWith('branc') || valor === 'white') return t('brancas');
  if (valor.startsWith('pret') || valor === 'black') return t('pretas');
  if (valor.startsWith('empate') || valor === 'draw') return t('empate');
  return vencedor || t('adversario');
}

// ============================================================
// Atualizações de UI
// ============================================================
function atualizarEloHint() {
  const nivel = Number($('solo-range')?.value || 10);
  const hint = $('solo-elo');
  if (hint) hint.textContent = t('eloLabel', { nivel, elo: 800 + nivel * 80 });
}

function atualizarStatus(estado = null) {
  const engine = estado || motorJogo?.engine;
  if (!engine || !layout) return;

  let texto;
  if (modoAtual === 'solo' && motorJogo) {
    // Modo solo: adversário é a CPU/IA
    texto = engine.turno === motorJogo.corHumano ? t('suaVez') : t('vezCpu');
  } else if (modoAtual === 'remoto' && motorJogo) {
    // PvP remoto: só anuncia a vez depois que os dois jogadores estão na
    // sala e a partida realmente começou (evita mostrar "Vez do adversário"
    // enquanto você ainda está sozinho aguardando alguém entrar).
    const nomeOponente = motorJogo.adversario?.nome || t('adversario');
    if (!motorJogo.jogoIniciado || !motorJogo.minhaCor) texto = t('aguardando');
    else texto = engine.turno === motorJogo.minhaCor ? t('suaVez') : t('vezDe', { nome: nomeOponente });
  } else if (modoAtual === 'local') {
    // PvP local: mostra o nome do jogador da vez
    const nomeBrancas = localStorage.getItem('xadrez-p2p:local-nome-brancas') || t('jogador1');
    const nomePretas = localStorage.getItem('xadrez-p2p:local-nome-pretas') || t('jogador2');
    const nomeDaVez = engine.turno === 'w' ? nomeBrancas : nomePretas;
    texto = t('vezDe', { nome: nomeDaVez });
  } else {
    texto = engine.turno === 'w' ? t('vezBrancas') : t('vezPretas');
  }

  // Texto-base do turno (sem o sufixo de xeque) — usado no aviso passageiro.
  const fim = Boolean(engine.fimDeJogo);
  const textoBase = fim ? t('fimDeJogo') : texto;

  // O card fixo abaixo do tabuleiro só aparece no FIM de jogo (com o botão
  // "Jogar novamente"). Durante a partida, a vez é indicada apenas pelo aviso
  // passageiro no centro do tabuleiro e pelo destaque colorido das barras.
  $('turn-banner')?.classList.toggle('is-fim', fim);
  if (fim) layout.setStatus(textoFimDeJogo || t('fimDeJogo'));
  else layout.setStatus('');

  // Destaque da barra ativa — em TODOS os modos as barras ficam organizadas
  // por cor (embaixo = brancas, em cima = pretas), então o destaque segue
  // a cor da vez, não "você vs adversário".
  const emJogo = !fim;
  const vezBrancas = engine.turno === 'w';
  $('my-bar')?.classList.toggle('is-active', Boolean(emJogo && vezBrancas));
  $('opp-bar')?.classList.toggle('is-active', Boolean(emJogo && !vezBrancas));
  // (Re)aplica as cores de cada jogador e colore o destaque do turno.
  aplicarCoresTurno();

  // Aviso passageiro no centro do tabuleiro a cada troca de vez.
  // No remoto, nada de aviso antes de os dois estarem na sala/partida iniciada.
  const aguardandoRemoto = modoAtual === 'remoto' && motorJogo && !motorJogo.jogoIniciado;
  if (fim || aguardandoRemoto) {
    ultimoToastTurno = null
  } else if (textoBase && engine.turno !== ultimoToastTurno) {
    ultimoToastTurno = engine.turno
    mostrarAvisoTurno(textoBase, esperaExtraDoAviso(engine))
  }
}

/**
 * Pausa EXTRA antes do aviso aparecer, além da animação da peça (550ms).
 *
 * Só no modo solo e só quando a vez voltou para você depois de a CPU mover:
 * a intenção é um respiro de 3s entre a peça dela chegar ao destino e o
 * "Sua vez" aparecer. No início da partida (histórico vazio) e quando é a vez
 * da CPU, não há pausa extra — aí a mensagem vem logo após a animação.
 */
function esperaExtraDoAviso(engine) {
  if (modoAtual !== 'solo') return 0;
  if (!motorJogo?.corHumano) return 0;
  if (engine.turno !== motorJogo.corHumano) return 0;
  if (!engine.historico?.length) return 0;
  return ESPERA_MENSAGEM_MINHA_VEZ;
}

// Mostra por ~1s, sobreposto ao tabuleiro, de quem é a vez.
// Mostra por ~1s, sobreposto ao tabuleiro, de quem é a vez.
// `extra` é a pausa adicional depois da animação da peça (ver
// esperaExtraDoAviso): usada para o respiro antes do "Sua vez" no modo solo.
function mostrarAvisoTurno(texto, extra = 0) {
  const toast = $('turn-toast');
  const el = $('turn-toast-text');
  if (!toast || !el) return;
  el.textContent = texto;
  // Usa a cor do jogador da vez (mesma do destaque).
  const classes = ['turn-voce', 'turn-ia', 'turn-adv', 'turn-p2'];
  classes.forEach((c) => toast.classList.remove(c));
  const banner = $('turn-banner');
  const classe = classes.find((c) => banner?.classList.contains(c));
  if (classe) toast.classList.add(classe);
  // A mensagem só aparece DEPOIS da animação da peça chegar ao destino
  // (mesma duração do movimento nos renderizadores: 550ms).
  const DURACAO_MOVIMENTO = 550;
  clearTimeout(timerToastTurno);
  // Com pausa extra, o aviso anterior sai da tela na hora: ninguém deve ficar
  // lendo "Vez do computador" durante os 3s em que ela já acabou de mover.
  if (extra > 0) toast.classList.remove('is-visible');
  timerToastTurno = setTimeout(() => {
    toast.classList.add('is-visible');
    timerToastTurno = setTimeout(() => toast.classList.remove('is-visible'), 1100);
  }, DURACAO_MOVIMENTO + extra);
}

function atualizarHistorico() {
  const container = $('history-list');
  if (!container) return;

  const historico = motorJogo?.engine?.historico || [];
  container.innerHTML = '';

  if (!historico.length) {
    container.innerHTML = '<span class="move-empty">—</span>';
    return;
  }

  for (let i = 0; i < historico.length; i += 2) {
    const numero = document.createElement('span');
    numero.className = 'move-num';
    numero.textContent = `${i / 2 + 1}.`;

    const branca = document.createElement('span');
    branca.className = 'move-w';
    branca.textContent = historico[i]?.san || '…';

    const preta = document.createElement('span');
    preta.className = 'move-b';
    preta.textContent = historico[i + 1]?.san || '';

    container.append(numero, branca, preta);
  }

  container.scrollTop = container.scrollHeight;
}

function atualizarCapturadas() {
  const brancasCapturadas = []; // peças brancas que foram capturadas (pelas pretas)
  const pretasCapturadas = [];  // peças pretas que foram capturadas (pelas brancas)
  const historico = motorJogo?.engine?.historico || [];

  for (const lance of historico) {
    if (!lance.captured) continue;
    const corCapturada = lance.color === 'w' ? 'b' : 'w'; // cor da peça que foi capturada
    const simbolo = PECAS_UNICODE[corCapturada]?.[lance.captured];
    if (!simbolo) continue;
    if (corCapturada === 'w') brancasCapturadas.push(simbolo);
    else pretasCapturadas.push(simbolo);
  }

  const minhaEl = $('my-captured');
  const oppEl = $('opp-captured');

  if (modoAtual === 'local') {
    // PvP Local: my-bar (baixo) = brancas, opp-bar (topo) = pretas.
    const nomeBrancas = localStorage.getItem('xadrez-p2p:local-nome-brancas') || t('jogador1');
    const nomePretas = localStorage.getItem('xadrez-p2p:local-nome-pretas') || t('jogador2');
    const rotuloBrancas = t('brancas');
    const rotuloPretas = t('pretas');

    // A barra de baixo (brancas) mostra as peças PRETAS que ela capturou.
    if (minhaEl) minhaEl.textContent = `${nomeBrancas} (${rotuloPretas} capturadas: ${pretasCapturadas.join(' ') || '—'})`;
    // A barra de cima (pretas) mostra as peças BRANCAS que ela capturou.
    if (oppEl) oppEl.textContent = `${nomePretas} (${rotuloBrancas} capturadas: ${brancasCapturadas.join(' ') || '—'})`;
  } else {
    const rotulo = t('capturadasLabel');
    const minhaCor = modoAtual === 'solo'
      ? motorJogo?.corHumano
      : modoAtual === 'remoto'
        ? (motorJogo?.minhaCor || 'w')
        : 'w';

    const minhas = [];
    const doAdversario = [];
    for (const lance of historico) {
      if (!lance.captured) continue;
      const corCapturada = lance.color === 'w' ? 'b' : 'w';
      const simbolo = PECAS_UNICODE[corCapturada]?.[lance.captured];
      if (!simbolo) continue;
      if (lance.color === minhaCor) minhas.push(simbolo);
      else doAdversario.push(simbolo);
    }
    if (minhaEl) minhaEl.textContent = `${rotulo} ${minhas.join(' ') || '—'}`;
    if (oppEl) oppEl.textContent = `${rotulo} ${doAdversario.join(' ') || '—'}`;
  }
}

function atualizarJogadores() {
  if (!layout) return;

  const rotuloBrancas = t('brancas');
  const rotuloPretas = t('pretas');

  if (modoAtual === 'solo' && motorJogo) {
    // Barras organizadas por cor (tabuleiro fixo):
    // baixo = brancas, em cima = pretas — igual aos outros modos.
    const nomeJogador = localStorage.getItem(CHAVE_NOME) || t('voce');
    const ia = `${t('ia')} · ${t('nivelCurto', { nivel: motorJogo.nivelIA })}`;
    const ehBrancas = motorJogo.corHumano === 'w';
    const barraBaixo = ehBrancas ? `${nomeJogador} (${rotuloBrancas})` : `${ia} (${rotuloBrancas})`;
    const barraCima = ehBrancas ? `${ia} (${rotuloPretas})` : `${nomeJogador} (${rotuloPretas})`;
    layout.setPlayerNames(barraBaixo, barraCima);
  } else if (modoAtual === 'local') {
    // Permite nomes personalizados via localStorage ou usa padrão
    const nomeBrancas = localStorage.getItem('xadrez-p2p:local-nome-brancas') || t('jogador1');
    const nomePretas = localStorage.getItem('xadrez-p2p:local-nome-pretas') || t('jogador2');
    // my-bar (baixo) = brancas, opp-bar (topo) = pretas
    layout.setPlayerNames(nomeBrancas + ' (' + rotuloBrancas + ')', nomePretas + ' (' + rotuloPretas + ')');
  } else if (modoAtual === 'remoto' && motorJogo) {
    // Barras organizadas por cor (tabuleiro fixo):
    // barra de baixo = brancas, barra de cima = pretas
    const minhaCor = motorJogo.minhaCor || 'w';
    const meuNome = motorJogo.nome || t('voce');
    const nomeAdversario = motorJogo.adversario?.nome || t('adversario');
    // Quem tem brancas fica embaixo; quem tem pretas fica em cima
    const barraBaixo = minhaCor === 'w'
      ? `${meuNome} (${rotuloBrancas})`
      : `${nomeAdversario} (${rotuloBrancas})`;
    const barraCima = minhaCor === 'b'
      ? `${meuNome} (${rotuloPretas})`
      : `${nomeAdversario} (${rotuloPretas})`;
    layout.setPlayerNames(barraBaixo, barraCima);
  }
  aplicarCoresTurno();
}

// Aplica a cor de destaque de cada jogador nas barras, conforme o modo:
//   • solo:    você = verde, IA = azul
//   • remoto:  você = verde, adversário = vermelho
//   • local:   1º jogador = verde, 2º jogador = amarelo
// As barras ficam organizadas por cor (embaixo = brancas, em cima = pretas),
// então a cor de cada jogador é associada à sua posição no tabuleiro fixo.
function aplicarCoresTurno() {
  const my = $('my-bar');
  const opp = $('opp-bar');
  const banner = $('turn-banner');
  const classes = ['turn-voce', 'turn-ia', 'turn-adv', 'turn-p2'];
  const limpar = (el) => el && classes.forEach((c) => el.classList.remove(c));
  limpar(my);
  limpar(opp);
  limpar(banner);
  if (!motorJogo) return;

  if (modoAtual === 'solo') {
    // my-bar (embaixo) = brancas; opp-bar (em cima) = pretas
    const humanoBrancas = motorJogo.corHumano === 'w';
    my?.classList.add(humanoBrancas ? 'turn-voce' : 'turn-ia');
    opp?.classList.add(humanoBrancas ? 'turn-ia' : 'turn-voce');
  } else if (modoAtual === 'remoto') {
    const euBrancas = (motorJogo.minhaCor || 'w') === 'w';
    my?.classList.add(euBrancas ? 'turn-voce' : 'turn-adv');
    opp?.classList.add(euBrancas ? 'turn-adv' : 'turn-voce');
  } else if (modoAtual === 'local') {
    my?.classList.add('turn-voce'); // 1º jogador (brancas) — verde
    opp?.classList.add('turn-p2'); // 2º jogador (pretas) — amarelo
  }

  // Cor do banner segue a barra do jogador que é a vez (a que está ativa).
  const barraAtiva = [my, opp].find((el) => el?.classList.contains('is-active'));
  const classeAtiva = barraAtiva && classes.find((c) => barraAtiva.classList.contains(c));
  if (classeAtiva) banner?.classList.add(classeAtiva);
}

function configurarPainelLateral() {
  const remoto = modoAtual === 'remoto';
  const painelChat = $('chat-panel');
  const latencia = $('latency');
  const botaoCompartilhar = $('btn-share-game');
  if (painelChat) painelChat.hidden = !remoto;
  if (latencia) latencia.hidden = !remoto;
  if (botaoCompartilhar) botaoCompartilhar.hidden = !remoto;

  // "Desfazer" só no modo solo (contra a CPU): nos outros modos não existe
  // lance seu isolado para voltar, e no remoto daria briga com o adversário.
  const botaoDesfazer = $('btn-undo');
  if (botaoDesfazer) botaoDesfazer.hidden = modoAtual !== 'solo';
  atualizarBotaoDesfazer();

  const chat = $('chat-msgs');
  if (chat) chat.innerHTML = '';

  const ia = $('ia-panel');
  if (ia) ia.hidden = true;
}

// Habilita "Desfazer" quando existe lance seu para voltar. Chamado depois de
// cada lance e depois de cada desfazer.
function atualizarBotaoDesfazer() {
  const botao = $('btn-undo');
  if (!botao || botao.hidden) return;
  botao.disabled = !motorJogo?.podeDesfazer;
}

function tocarSomDoLance(estado) {
  if (!estado) return;
  if (estado.xequeMate || estado.afogamento || estado.empate) {
    sons.tocar('gameEnd');
    return;
  }
  if (estado.emXeque) {
    sons.tocar('check');
    return;
  }

  const historico = motorJogo?.engine?.historico || [];
  const ultimo = historico[historico.length - 1];
  if (ultimo?.captured) sons.tocar('capture');
  else if (ultimo?.flags?.includes('k') || ultimo?.flags?.includes('q')) sons.tocar('castle');
  else if (ultimo?.promotion) sons.tocar('promote');
  else sons.tocar('move');
}

function adicionarMensagemChat(mensagem, de, proprio) {
  const container = $('chat-msgs');
  if (!container) return;

  const item = document.createElement('div');
  item.className = `chat-msg${proprio ? ' is-own' : ''}`;

  const autor = document.createElement('strong');
  autor.textContent = proprio ? t('voce') : (motorJogo?.adversario?.nome || de || t('adversario'));

  const texto = document.createElement('span');
  texto.textContent = mensagem;

  item.append(autor, texto);
  container.append(item);
  container.scrollTop = container.scrollHeight;
}

function atualizarTextosDinamicos() {
  atualizarEloHint();
  renderizarRegistro();
  if (rotuloModoKey) layout?.setGameModeLabel(t(rotuloModoKey));
  if (motorJogo) {
    atualizarStatus(motorJogo.engine.serializar());
    atualizarJogadores();
    atualizarCapturadas();
  }
  if (ultimaTutorialUI) renderizarTutorial(ultimaTutorialUI);
}

// ============================================================
// Compartilhar / Pix
// ============================================================
function compartilharSala() {
  if (!linkSala) {
    layout.toast(t('shareTitle'), 'warning');
    return;
  }
  layout.openShareModal(linkSala, gerarQrSvg(linkSala));
}

function configurarPix() {
  if (!PIX.chave) return;
  try {
    const payload = montarPayloadPix({
      chave: PIX.chave,
      nome: PIX.nome,
      cidade: PIX.cidade,
      descricao: PIX.descricao
    });
    layout.setPixData(payload, svgQrPix(payload));
  } catch (erro) {
    console.warn('Pix indisponível:', erro);
  }
}

// ============================================================
// Ciclo de vida da partida
// ============================================================
function sairDaPartida() {
  if (motorJogo instanceof ModoRemoto) {
    motorJogo.sair().catch(() => {});
  }
  encerrarPartidaAtual();
  layout.setStatus('');
}

function encerrarPartidaAtual() {
  if (motorJogo instanceof ModoSolo) motorJogo.destruir?.();
  motorJogo = null;
  modoAtual = null;
  linkSala = '';
  limparMotores();
}

function limparMotores() {
  motorJogo = null;
  modoAtual = null;
  ultimoFenRenderizado = '';
  fimDeJogoNotificado = false;
  textoFimDeJogo = '';
  assinaturaParticipantes = '';

  if (tabuleiro) {
    tabuleiro.engine = new ChessEngine();
    tabuleiro.ultimoLance = null;
    tabuleiro.setFimDeJogo(false, false);
    tabuleiro.renderizar();
  }

  const historico = $('history-list');
  if (historico) historico.innerHTML = '<span class="move-empty">—</span>';

  const chat = $('chat-msgs');
  if (chat) chat.innerHTML = '';

  const ia = $('ia-panel');
  if (ia) ia.hidden = true;

  const rotulo = t('capturadasLabel');
  const minhaEl = $('my-captured');
  const oppEl = $('opp-captured');
  if (minhaEl) minhaEl.textContent = `${rotulo} —`;
  if (oppEl) oppEl.textContent = `${rotulo} —`;

  layout?.setPlayerNames('—', '—');
}

// ============================================================
// Nome salvo / URL
// ============================================================
// Restaura o nível da IA do Solo salvo no navegador e passa a salvar quando muda.
function restaurarNivelSolo() {
  const salvo = parseInt(localStorage.getItem(CHAVE_NIVEL_IA) || '', 10)
  const slider = $('solo-range-config')
  const nivel = Number.isFinite(salvo) && salvo >= 1 && salvo <= 20 ? salvo : 10
  if (slider) slider.value = nivel
  if (slider) slider.addEventListener('input', () => {
    try { localStorage.setItem(CHAVE_NIVEL_IA, String(slider.value)) } catch { /* ignora */ }
    layout?.atualizarEloHintConfig?.()
  })
  layout?.atualizarEloHintConfig?.()
}

function restaurarNome() {
  const nome = localStorage.getItem(CHAVE_NOME);
  if (!nome) return;
  // Preenche todos os campos de nome disponíveis
  const inputIds = ['remote-name-config', 'remote-name', 'join-name']
  for (const id of inputIds) {
    const input = $(id)
    if (input && !input.value) input.value = nome
  }
  // Nomes do PvP Local
  const nomeBrancas = localStorage.getItem('xadrez-p2p:local-nome-brancas')
  const nomePretas = localStorage.getItem('xadrez-p2p:local-nome-pretas')
  const inputBrancas = $('local-name-white')
  const inputPretas = $('local-name-black')
  if (nomeBrancas && inputBrancas) inputBrancas.value = nomeBrancas
  if (nomePretas && inputPretas) inputPretas.value = nomePretas
}

function salvarNome(nome) {
  localStorage.setItem(CHAVE_NOME, nome);
}

function tratarParametrosUrl() {
  const codigo = extrairCodigo(new URLSearchParams(location.search).get('sala') || '');
  if (!codigo) return;

  // Abre a tela dedicada de "Entrar na Sala" com o código pré-preenchido
  layout.openJoinRoom(codigo);
  // Também preenche o campo no painel remoto (fallback se voltar para home)
  const input = $('room-code');
  if (input) input.value = codigo;
  restaurarNome();
}

if (import.meta.env.DEV) {
  window.__xadrez = {
    get tabuleiro() { return tabuleiro; },
    get motorJogo() { return motorJogo; },
    get tipo() { return tipoTabuleiro; }
  };
}

init();
