// src/main.js
import './style.css';
import { ChessEngine, PECAS_UNICODE } from './core/chess-engine.js';
import { BoardRenderer } from './ui/board-renderer.js';
import { PromocaoModal } from './ui/promocao-modal.js';
import { TutorialEngine, LICOES, injetarEstilosTutorial } from './ui/tutorial.js';
import { sons } from './ui/sons.js';
import { ModoSolo } from './modos/solo.js';
import { ModoLocal } from './modos/local.js';
import { ModoRemoto } from './modos/remoto.js';
import { normalizarCodigo, gerarCodigo, formatarCodigo, linkDaSala, extrairCodigo, NIVEIS_IA, PIX } from './config.js';
import { montarPayloadPix, svgQrPix } from './pix.js';
import { gerarQrSvg } from './utils/qr.js';
import { i18n, t } from './i18n.js';
import { themeManager } from './theme.js';
import { AppLayout } from './ui/app-layout.jsx';

let motorJogo = null;
let arenaBoard = null;
let promocaoModal = null;
let tutorialEngine = null;
let linkSala = '';
let somOn = true;

async function init() {
  i18n.init();
  themeManager.init();
  await sons.carregarPreferencia();
  injetarEstilosTutorial();

  // Layout
  const layout = new AppLayout(document.getElementById('app'), {
    onStartSolo: iniciarSolo,
    onStartLocal: iniciarLocal,
    onCreateRoom: criarSala,
    onJoinRoom: entrarSala,
    onShareRoom: () => layout.openShareModal(linkSala),
    onLeaveGame: sairPartida,
    onTutLesson: l => tutorialEngine?.iniciarLicao(l),
    onTutPrev: () => tutorialEngine?.passoAnterior(),
    onTutNext: () => tutorialEngine?.proximoPasso(),
    onChatSend: msg => motorJogo?.enviarChat?.(msg)
  });

  // Board
  const boardEl = document.getElementById('board');
  if (boardEl) {
    arenaBoard = new BoardRenderer(boardEl, new ChessEngine(), {
      onLance: (o,d,p) => motorJogo?.tentarLanceHumano?.(o,d,p) || motorJogo?.tentarLance?.(o,d,p),
      onPromocao: (o,d,c,cb) => promocaoModal?.mostrar(o,d,c,cb)
    });
  }

  promocaoModal = new PromocaoModal(document.body, p => {});
  tutorialEngine = new TutorialEngine(null, new ChessEngine());
  tutorialEngine.on('onAtualizarUI', ui => { document.getElementById('tut-content').innerHTML = `<h3>${ui.passoTitulo}</h3><p>${ui.explicacao}</p><div class="text-sm text-muted">${t('passoDe',{atual:ui.numero,total:ui.total})}</div>`; document.getElementById('tut-prev').disabled=!ui.temAnterior; document.getElementById('tut-next').disabled=!ui.temProximo; document.getElementById('tut-next').textContent = ui.modoPratica?'Verificar':(ui.temProximo?'Próximo':'Concluir'); });
  tutorialEngine.on('onFeedback', (m,t)=>layout.toast(m,t));
  tutorialEngine.on('onObjetivo', o => { document.getElementById('tut-content').innerHTML = `<p class="text-muted">${o}</p>`; });

  if (PIX.chave) renderPix();
  restaurarUrlParams();

  i18n.subscribe(() => refreshAll());
  themeManager.subscribe(() => refreshAll());
  refreshAll();
}

function refreshAll() {
  i18n.applyLanguage();
  const range = document.getElementById('solo-range');
  const elo = document.getElementById('elo-label');
  if (range && elo) {
    const v = +range.value;
    elo.textContent = `Nível ${v} · Elo ~${800+v*80}`;
  }
}

// ===== Callbacks =====
async function iniciarSolo() {
  const n = +document.getElementById('solo-range').value;
  const cor = document.getElementById('solo-white').checked ? 'w' : 'b';
  motorJogo = new ModoSolo({ nivel: n, corHumano: cor });
  bindMotor();
  await motorJogo.iniciar();
  if (arenaBoard) arenaBoard.setOrientacao(cor);
}

async function iniciarLocal() {
  motorJogo = new ModoLocal();
  bindMotor();
  motorJogo.iniciar();
  if (arenaBoard) arenaBoard.setOrientacao('w');
}

async function criarSala() {
  const nome = document.getElementById('remote-name')?.value?.trim();
  if (!nome) return toast('Digite seu nome','warning');
  const codigo = normalizarCodigo(document.getElementById('room-code')?.value) || gerarCodigo();
  await conectarRemoto(nome, codigo, true);
}

async function entrarSala() {
  const nome = document.getElementById('remote-name')?.value?.trim();
  if (!nome) return toast('Digite seu nome','warning');
  const codigo = extrairCodigo(document.getElementById('room-code')?.value);
  if (!codigo || codigo.length<4) return toast('Código inválido','warning');
  await conectarRemoto(nome, codigo, false);
}

async function conectarRemoto(nome, codigo, souCriador) {
  const status = document.getElementById('status-remote');
  if (status) { status.textContent = 'Conectando...'; status.className = 'text-sm text-primary'; }
  try {
    motorJogo = new ModoRemoto({ nome, codigo, corPreferida: 'w', souCriador });
    bindMotor();
    const { link } = await motorJogo.iniciar();
    linkSala = link;
    if (status) { status.textContent = 'Sala criada! Link copiado.'; status.className = 'text-sm text-success'; }
    navigator.clipboard.writeText(link);
    toast('Link copiado!','success');
  } catch (e) {
    if (status) { status.textContent = e.message; status.className = 'text-sm text-error'; }
    toast('Erro: '+e.message,'error');
  }
}

function bindMotor() {
  if (!motorJogo) return;
  motorJogo.on('onNovaPartida', e => onNova(e));
  motorJogo.on('onLanceFeito', (l,e) => onLance(l,e));
  motorJogo.on('onFimDeJogo', i => onFim(i));
  if (motorJogo instanceof ModoSolo) {
    motorJogo.on('onIaComecou', () => uiIa(true));
    motorJogo.on('onIaPensando', i => uiIaPensando(i));
    motorJogo.on('onIaErro', m => toast('IA: '+m,'error'));
    motorJogo.on('onTurnoHumano', () => uiIa(false));
  }
  if (motorJogo instanceof ModoRemoto) {
    motorJogo.on('onConectado', i => { linkSala = i.link; const s=document.getElementById('status-remote'); if(s){s.textContent='Conectado!';s.className='text-sm text-success';} });
    motorJogo.on('onCorAtribuida', c => { if (arenaBoard) arenaBoard.setOrientacao(c); });
    motorJogo.on('onJogoIniciado', () => {});
    motorJogo.on('onChat', (m,d,p) => addChat(m,d,p));
    motorJogo.on('onAdversarioSaiu', () => { toast('Adversário saiu','warning'); setTimeout(()=>layout.switchView('modes'),3000); });
    motorJogo.on('onPedidoEmpate', () => layout.showConfirm('Empate?','Oponente ofereceu empate').then(()=>motorJogo.aceitarEmpate()).catch(()=>motorJogo.recusarEmpate()));
    motorJogo.on('onPedidoRematch', () => layout.showConfirm('Revanche?','Oponente quer jogar de novo').then(()=>motorJogo.aceitarRematch()));
    motorJogo.on('onErro', m => toast('Erro: '+m,'error'));
    motorJogo.on('onSaiu', () => layout.switchView('modes'));
  }
}

function onNova(e) {
  if (arenaBoard) { arenaBoard.setEngine(motorJogo.engine); arenaBoard.ultimoLance=null; arenaBoard.setFimDeJogo(false,false); arenaBoard.renderizar(); }
  atualizarTudo(e);
}

function onLance(l, e) {
  if (arenaBoard) { arenaBoard.setEngine(motorJogo.engine); if (l) arenaBoard.aoLanceFeito(l,e.fen); else { arenaBoard.ultimoLance=null; arenaBoard.renderizar(); } }
  atualizarTudo(e);
  somLance(e);
}

function onFim(info) {
  let msg='', type='info';
  if (info.tipo==='xeque-mate') { msg = `Xeque-mate! ${info.vencedor} venceu.`; type = info.vencedor==='Você'?'success':'error'; }
  else if (info.tipo==='afogamento') { msg='Afogamento! Empate.'; type='warning'; }
  else if (info.tipo==='empate') { msg='Empate!'; type='warning'; }
  else if (info.tipo==='desistencia') { msg = `${info.vencedor} venceu por desistência.`; type = info.vencedor==='Você'?'success':'error'; }
  toast(msg,type);
}

function atualizarTudo(e) {
  if (!e) return;
  const t = e.turno==='w'?'Brancas':'Pretas';
  const s = e.emXeque?' — XEQUE!': e.fimDeJogo?'Fim de jogo':`Vez das ${t}`;
  const el = document.getElementById('status-text');
  if (el) el.textContent = s;

  atualizarHistorico();
  atualizarCapturadas();
  atualizarJogadores();
}

function atualizarHistorico() {
  if (!motorJogo?.engine) return;
  const h = motorJogo.engine.historico;
  const c = document.getElementById('history-list');
  if (!c) return;
  c.innerHTML = '';
  for (let i=0;i<h.length;i+=2) {
    const n = i/2+1;
    const b = h[i], p = h[i+1];
    c.insertAdjacentHTML('beforeend', `<span class="text-muted">${n}.</span><span>${b?.san||''}</span><span>${p?.san||''}</span>`);
  }
  if (!h.length) c.innerHTML = '<span class="text-muted">—</span>';
}

function atualizarCapturadas() {
  if (!motorJogo?.engine) return;
  const b=[], p=[];
  for (const l of motorJogo.engine.historico) {
    if (!l.captured) continue;
    const cor = l.captured==='w' ? 'w' : 'b';
    const s = PECAS_UNICODE[cor][l.captured.toLowerCase()];
    if (l.captured === 'w') p.push(s); else b.push(s);
  }
  document.getElementById('opp-captured').textContent = `Capturadas: ${b.join(' ') || '—'}`;
  document.getElementById('my-captured').textContent = `Capturadas: ${p.join(' ') || '—'}`;
}

function atualizarJogadores() {
  if (!motorJogo) return;
  const me = document.getElementById('my-name');
  const op = document.getElementById('opp-name');
  if (motorJogo instanceof ModoSolo) {
    if (me) me.textContent = motorJogo.corHumano==='w'?'Você (Brancas)':'Você (Pretas)';
    if (op) op.textContent = motorJogo.corHumano==='w'?'IA (Pretas)':'IA (Brancas)';
  } else if (motorJogo instanceof ModoRemoto) {
    if (me) me.textContent = `Você (${motorJogo.minhaCor==='w'?'Brancas':'Pretas'})`;
    if (op) op.textContent = motorJogo.adversario?.nome||'Adversário';
  }
}

function uiIa(on) { document.getElementById('ia-panel')?.classList.toggle('hidden',!on); }
function uiIaPensando(i) {
  const b = document.getElementById('ia-bar'), d = document.getElementById('ia-detail');
  if (b && i) { const c = NIVEIS_IA[motorJogo.nivelIA-1]; b.style.width = `${Math.min(100,(i.depth/c.depth)*100)}%`; d.textContent = `Prof. ${i.depth} · Aval: ${i.score>=0?'+':''}${i.score.toFixed(2)}`; }
}

function somLance(e) {
  if (!somOn) return;
  if (e.xequeMate||e.afogamento||e.empate) sons.tocar('gameEnd');
  else if (e.emXeque) sons.tocar('check');
  else { const u=motorJogo.engine.historico[motorJogo.engine.historico.length-1]; if (u?.captured) sons.tocar('capture'); else if (u?.flags?.includes('k')||u?.flags?.includes('q')) sons.tocar('castle'); else if (u?.promotion) sons.tocar('promote'); else sons.tocar('move'); }
}

function addChat(msg, de, own) {
  const c = document.getElementById('chat-msgs');
  if (!c) return;
  const d = document.createElement('div');
  d.className = 'chat-msg'+(own?' own':'');
  d.innerHTML = `<strong>${own?'Você':de}:</strong> ${escapeHtml(msg)}`;
  c.append(d); c.scrollTop = c.scrollHeight;
}

function toast(m,t='info') { layout.toast(m,t); }
function escapeHtml(s) { return s.replace(/[&<>"']/g,c=>({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }

function renderPix() {
  try {
    const p = montarPayloadPix({chave:PIX.chave,nome:PIX.nome,cidade:PIX.cidade,descricao:PIX.descricao});
    const qrEl = document.getElementById('pix-qr');
    const codeEl = document.getElementById('pix-code');
    if (qrEl) qrEl.innerHTML = svgQrPix(p);
    if (codeEl) codeEl.value = p;
  } catch(e){}
}

function restaurarUrl() {
  const url = new URLSearchParams(location.search);
  const c = url.get('sala');
  if (c) { layout.switchView('modes'); setTimeout(()=>{ const btn = document.querySelector('[data-mode="remote"]'); if (btn) btn.click(); document.getElementById('room-code').value = c; },100); }
}

init();