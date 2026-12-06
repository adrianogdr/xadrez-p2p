// Configuração do Xadrez P2P

export const APP_ID = 'xadrez-p2p-br/v1'

export const MAX_PARTICIPANTES = 2
export const CODIGO_TAMANHO = 8
export const ALFABETO_CODIGO = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
export const CHAVE_NOME = 'xadrez-p2p:nome'
export const CHAVE_NIVEL_IA = 'xadrez-p2p:nivel-ia'
export const CHAVE_COR = 'xadrez-p2p:cor'
export const CHAVE_TUTORIAL = 'xadrez-p2p:tutorial'
export const CHAVE_SOM = 'xadrez-p2p:som'
export const CHAVE_TABULEIRO = 'xadrez-p2p:tabuleiro'

// ==================== PIX (Apoio) ====================
// Pode ser sobrescrito por variáveis de ambiente VITE_PIX_*
// Chave: CPF/CNPJ (só números), celular (+5511...), e-mail ou aleatória
export const PIX = {
  chave: (import.meta.env.VITE_PIX_CHAVE || '').trim(),
  nome: (import.meta.env.VITE_PIX_NOME || 'Seu Nome').trim(),
  cidade: (import.meta.env.VITE_PIX_CIDADE || 'Sao Paulo').trim(),
  descricao: (import.meta.env.VITE_PIX_DESCRICAO || 'Apoio ao Xadrez P2P').trim()
}

// Níveis de dificuldade da IA (mapeamento para Stockfish)
export const NIVEIS_IA = [
  { nivel: 1,  nome: 'Iniciante Absoluto', elo: 400,  depth: 1,  movetime: 50 },
  { nivel: 2,  nome: 'Iniciante',          elo: 500,  depth: 1,  movetime: 50 },
  { nivel: 3,  nome: 'Novato',             elo: 600,  depth: 2,  movetime: 80 },
  { nivel: 4,  nome: 'Amador Baixo',       elo: 800,  depth: 3,  movetime: 100 },
  { nivel: 5,  nome: 'Amador',             elo: 1000, depth: 4,  movetime: 150 },
  { nivel: 6,  nome: 'Clube Iniciante',    elo: 1100, depth: 5,  movetime: 200 },
  { nivel: 7,  nome: 'Clube',              elo: 1200, depth: 6,  movetime: 300 },
  { nivel: 8,  nome: 'Clube Forte',        elo: 1350, depth: 7,  movetime: 400 },
  { nivel: 9,  nome: 'Intermediário Baixo',elo: 1500, depth: 8,  movetime: 500 },
  { nivel: 10, nome: 'Intermediário',      elo: 1600, depth: 9,  movetime: 700 },
  { nivel: 11, nome: 'Intermediário Alto', elo: 1750, depth: 10, movetime: 1000 },
  { nivel: 12, nome: 'Avançado Baixo',     elo: 1900, depth: 11, movetime: 1500 },
  { nivel: 13, nome: 'Avançado',           elo: 2050, depth: 12, movetime: 2000 },
  { nivel: 14, nome: 'Experto Baixo',      elo: 2200, depth: 13, movetime: 3000 },
  { nivel: 15, nome: 'Experto',            elo: 2350, depth: 14, movetime: 4000 },
  { nivel: 16, nome: 'Mestre Baixo',       elo: 2450, depth: 15, movetime: 5000 },
  { nivel: 17, nome: 'Mestre',             elo: 2550, depth: 16, movetime: 7000 },
  { nivel: 18, nome: 'Grande Mestre Baixo',elo: 2650, depth: 17, movetime: 10000 },
  { nivel: 19, nome: 'Grande Mestre',      elo: 2750, depth: 18, movetime: 15000 },
  { nivel: 20, nome: 'Campeão Mundial',    elo: 2850, depth: 20, movetime: 20000 }
]

export function normalizarCodigo(valor) {
  return String(valor || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 16)
}

export function formatarCodigo(codigo) {
  const limpo = normalizarCodigo(codigo)
  if (limpo.length === 8) return `${limpo.slice(0, 4)}-${limpo.slice(4)}`
  return limpo.replace(/(.{4})(?=.)/g, '$1-')
}

export function gerarCodigo() {
  const bytes = new Uint8Array(CODIGO_TAMANHO)
  crypto.getRandomValues(bytes)
  let codigo = ''
  for (const byte of bytes) codigo += ALFABETO_CODIGO[byte % ALFABETO_CODIGO.length]
  return codigo
}

export function extrairCodigo(texto) {
  let valor = String(texto || '').trim()
  if (!valor) return ''

  const pareceUrl = /^https?:\/\//i.test(valor) || /[?&]sala=/i.test(valor)
  if (pareceUrl) {
    try {
      const url = new URL(valor, location.href)
      let parametro = url.searchParams.get('sala')
      if (!parametro) {
        for (const [chave, valorParam] of url.searchParams) {
          if (chave.toLowerCase() === 'sala') { parametro = valorParam; break }
        }
      }
      if (!parametro) return ''
      valor = parametro
    } catch { return '' }
  }
  return normalizarCodigo(valor)
}

export function linkDaSala(codigo) {
  const url = new URL(location.href)
  url.search = ''
  url.hash = ''
  url.searchParams.set('sala', codigo)
  return url.toString()
}

// ICE Servers (STUN + TURN grátis)
const turnUrls = (import.meta.env.VITE_TURN_URLS || '').split(',').map(u => u.trim()).filter(Boolean)
const turnServer = turnUrls.length ? { urls: turnUrls } : null
if (turnServer) {
  if (import.meta.env.VITE_TURN_USERNAME) turnServer.username = import.meta.env.VITE_TURN_USERNAME
  if (import.meta.env.VITE_TURN_CREDENTIAL) turnServer.credential = import.meta.env.VITE_TURN_CREDENTIAL
}

const ICE_SERVERS = [
  { urls: 'stun:stun.l.google.com:19302' },
  { urls: 'stun:stun1.l.google.com:19302' },
  { urls: 'stun:stun.cloudflare.com:3478' },
  { urls: 'turn:openrelay.metered.ca:80', username: 'openrelayproject', credential: 'openrelayproject' },
  { urls: 'turn:openrelay.metered.ca:443', username: 'openrelayproject', credential: 'openrelayproject' },
  { urls: 'turn:openrelay.metered.ca:443?transport=tcp', username: 'openrelayproject', credential: 'openrelayproject' },
  { urls: 'turns:openrelay.metered.ca:443?transport=tcp', username: 'openrelayproject', credential: 'openrelayproject' }
]

export const TURN_CONFIG = turnServer ? [turnServer] : ICE_SERVERS