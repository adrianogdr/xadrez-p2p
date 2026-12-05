// Stockfish Web Worker - usa stockfish-lite.js (versão single-threaded para navegador)
// Carrega o Stockfish WASM via importScripts

// Importar o stockfish-lite.js que está na pasta public/vendor
// Como estamos em um worker, usamos importScripts com caminho relativo à raiz
importScripts('/vendor/stockfish-lite.js')

// O stockfish-lite.js cria uma função global `createStockfish` ou similar
// Vamos usar a API padrão do stockfish.js

let stockfish = null
let resolvers = new Map()
let pronto = false
let nivelAtual = 10

// Inicializa Stockfish
async function initStockfish() {
  if (pronto) return

  // O stockfish-lite.js expõe uma função global `Stockfish` ou similar
  // Vamos tentar várias formas de acessar
  if (typeof Stockfish === 'function') {
    stockfish = Stockfish()
  } else if (typeof createStockfish === 'function') {
    stockfish = createStockfish()
  } else if (typeof Module !== 'undefined' && Module.cwrap) {
    // Emscripten Module direto
    stockfish = Module
  } else {
    // Fallback: tentar acessar via self
    stockfish = self.Stockfish ? self.Stockfish() : null
  }

  if (!stockfish) {
    throw new Error('Não foi possível inicializar Stockfish')
  }

  // Configurar listener de mensagens
  stockfish.onmessage = (event) => {
    const msg = event.data
    if (typeof msg === 'string') {
      handleMessage(msg)
    }
  }

  // Aguardar "uciok"
  await sendCommand('uci')
  await sendCommand('isready')
  pronto = true
  postMessage({ type: 'pronto' })
}

function handleMessage(msg) {
  // bestmove
  const bestmoveMatch = msg.match(/^bestmove\s+(\w+)(?:\s+ponder\s+\w+)?/)
  if (bestmoveMatch) {
    const resolver = resolvers.get('bestmove')
    if (resolver) {
      resolvers.delete('bestmove')
      resolver(bestmoveMatch[1])
    }
    return
  }

  // info depth N score cp X ...
  const infoMatch = msg.match(/^info\s+depth\s+(\d+)\s+score\s+(cp|mate)\s+(-?\d+)/)
  if (infoMatch) {
    const depth = parseInt(infoMatch[1], 10)
    const scoreType = infoMatch[2]
    const scoreValue = parseInt(infoMatch[3], 10)
    const score = scoreType === 'cp' ? scoreValue / 100 : (scoreValue > 0 ? 999 : -999)
    postMessage({ type: 'info', depth, score, raw: msg })
    return
  }

  // Outros logs de debug
  if (msg.startsWith('info ')) {
    postMessage({ type: 'log', msg })
  }
}

function sendCommand(cmd) {
  return new Promise((resolve) => {
    if (cmd.startsWith('go ')) {
      resolvers.set('bestmove', resolve)
    } else {
      // Para comandos simples, resolver na próxima linha que não seja info
      const originalHandler = stockfish.onmessage
      stockfish.onmessage = (e) => {
        const m = e.data
        if (m === 'readyok' || m === 'uciok') {
          stockfish.onmessage = originalHandler
          resolve()
        } else {
          handleMessage(m)
        }
      }
    }
    stockfish.postMessage(cmd)
  })
}

async function definirNivel(nivel) {
  if (!pronto) await initStockfish()
  nivelAtual = Math.max(1, Math.min(20, nivel))
  // Skill Level 0-20
  const skillLevel = Math.min(20, Math.max(0, Math.floor((nivelAtual - 1) * 20 / 19)))
  await sendCommand(`setoption name Skill Level value ${skillLevel}`)
}

async function melhorLance(fen, nivel = nivelAtual) {
  if (!pronto) await initStockfish()
  await definirNivel(nivel)
  const cfg = NIVEIS_IA[nivel - 1]

  await sendCommand(`position fen ${fen}`)
  // Usar movetime para controle mais preciso
  await sendCommand(`go movetime ${cfg.movetime}`)

  const uci = await new Promise((resolve) => {
    resolvers.set('bestmove', resolve)
  })

  return uci
}

// Tabela de níveis
const NIVEIS_IA = [
  { nivel: 1,  depth: 1,  movetime: 50 },
  { nivel: 2,  depth: 1,  movetime: 50 },
  { nivel: 3,  depth: 2,  movetime: 80 },
  { nivel: 4,  depth: 3,  movetime: 100 },
  { nivel: 5,  depth: 4,  movetime: 150 },
  { nivel: 6,  depth: 5,  movetime: 200 },
  { nivel: 7,  depth: 6,  movetime: 300 },
  { nivel: 8,  depth: 7,  movetime: 400 },
  { nivel: 9,  depth: 8,  movetime: 500 },
  { nivel: 10, depth: 9,  movetime: 700 },
  { nivel: 11, depth: 10, movetime: 1000 },
  { nivel: 12, depth: 11, movetime: 1500 },
  { nivel: 13, depth: 12, movetime: 2000 },
  { nivel: 14, depth: 13, movetime: 3000 },
  { nivel: 15, depth: 14, movetime: 4000 },
  { nivel: 16, depth: 15, movetime: 5000 },
  { nivel: 17, depth: 16, movetime: 7000 },
  { nivel: 18, depth: 17, movetime: 10000 },
  { nivel: 19, depth: 18, movetime: 15000 },
  { nivel: 20, depth: 20, movetime: 20000 }
]

// Interface do Worker
self.onmessage = async (e) => {
  const { type, payload } = e.data

  switch (type) {
    case 'init':
      await initStockfish()
      break
    case 'melhorLance':
      try {
        const uci = await melhorLance(payload.fen, payload.nivel)
        self.postMessage({ type: 'melhorLance', payload: { uci, requestId: payload.requestId } })
      } catch (err) {
        self.postMessage({ type: 'erro', payload: { message: err.message, requestId: payload.requestId } })
      }
      break
    case 'definirNivel':
      await definirNivel(payload.nivel)
      break
    case 'parar':
      if (stockfish) stockfish.postMessage('stop')
      break
  }
}

// Exportar para o bundle principal saber que é um worker
export {}