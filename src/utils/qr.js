// Geração de QR Code para compartilhamento de link da sala
import qrcode from 'qrcode-generator'

/**
 * Gera QR Code SVG para uma URL
 * @param {string} url - URL para codificar
 * @param {Object} opcoes - Opções do QR Code
 * @param {number} opcoes.celula - Tamanho de cada célula (padrão: 4)
 * @param {number} opcoes.margem - Margem em células (padrão: 2)
 * @returns {string} SVG do QR Code
 */
export function gerarQrSvg(url, { celula = 4, margem = 2 } = {}) {
  const qr = qrcode(0, 'M')
  qr.addData(url, 'Byte')
  qr.make()
  return qr.createSvgTag({ cellSize: celula, margin: margem, scalable: true })
}

/**
 * Gera QR Code como Data URL (base64 PNG)
 * Útil para usar em <img>
 */
export async function gerarQrDataUrl(url, { tamanho = 256 } = {}) {
  const qr = qrcode(0, 'M')
  qr.addData(url, 'Byte')
  qr.make()

  // Criar canvas
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  const cellSize = Math.floor(tamanho / qr.getModuleCount())
  canvas.width = canvas.height = qr.getModuleCount() * cellSize

  for (let r = 0; r < qr.getModuleCount(); r++) {
    for (let c = 0; c < qr.getModuleCount(); c++) {
      ctx.fillStyle = qr.isDark(r, c) ? '#000' : '#fff'
      ctx.fillRect(c * cellSize, r * cellSize, cellSize, cellSize)
    }
  }

  return canvas.toDataURL('image/png')
}