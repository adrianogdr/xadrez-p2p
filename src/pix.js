// Pix "copia e cola" (BR Code estático) + QR Code, 100% no navegador.
// Nada é enviado para servidor: o payload é montado aqui e vira um SVG local.

import qrcode from 'qrcode-generator'

const ID_PIX = 'br.gov.bcb.pix'
const MOEDA_BR = '986'
const PAIS = 'BR'

/** Monta um campo EMV: id + tamanho (2 dígitos) + valor. */
function campo(id, valor) {
  const texto = String(valor ?? '')
  return `${id}${String(texto.length).padStart(2, '0')}${texto}`
}

/** CRC16-CCITT (FALSE), o mesmo exigido pelo padrão do Banco Central. */
function crc16(texto) {
  let crc = 0xffff
  for (let i = 0; i < texto.length; i += 1) {
    crc ^= texto.charCodeAt(i) << 8
    for (let bit = 0; bit < 8; bit += 1) {
      crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0')
}

/** Nome e cidade do recebedor: sem acento, maiúsculo, só A-Z 0-9 e espaço. */
function textoEmv(valor, limite) {
  const limpo = String(valor ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .replace(/[^A-Z0-9 ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

  if (limpo.length <= limite) return limpo

  const corte = limpo.slice(0, limite)
  const ultimoEspaco = corte.lastIndexOf(' ')
  return (ultimoEspaco > 0 ? corte.slice(0, ultimoEspaco) : corte).trim()
}

/**
 * Chave Pix colada com máscara (CPF, CNPJ, telefone) vira só dígitos.
 * Chave aleatória (UUID) e e-mail ficam como estão.
 */
export function normalizarChave(chave) {
  const texto = String(chave ?? '').trim()
  if (!texto) return ''
  const pareceNumerica = /^[+\d][\d.\-/\s()]*$/.test(texto)
  if (!pareceNumerica) return texto
  const temMais = texto.startsWith('+')
  const digitos = texto.replace(/\D/g, '')
  return temMais ? `+${digitos}` : digitos
}

/**
 * Gera o payload Pix estático (reutilizável, sem valor fixo).
 * `txid` vazio vira "***", que é o padrão para QR estático.
 */
export function montarPayloadPix({ chave, nome, cidade, descricao = '', txid = '' }) {
  const chaveLimpa = normalizarChave(chave)
  if (!chaveLimpa) throw new Error('Chave Pix vazia')

  const conta =
    campo('00', ID_PIX) +
    campo('01', chaveLimpa) +
    (descricao ? campo('02', textoEmv(descricao, 72)) : '')

  const corpo =
    campo('00', '01') + // versão do payload
    campo('26', conta) + // conta do recebedor
    campo('52', '0000') + // categoria do estabelecimento
    campo('53', MOEDA_BR) + // moeda: BRL
    campo('58', PAIS) +
    campo('59', textoEmv(nome, 25)) +
    campo('60', textoEmv(cidade, 15)) +
    campo('62', campo('05', textoEmv(txid, 25) || '***')) +
    '6304'

  return corpo + crc16(corpo)
}

/** Converte o payload em um SVG pronto para injetar na página. */
export function svgQrPix(payload, { celula = 4, margem = 2 } = {}) {
  const qr = qrcode(0, 'M')
  qr.addData(payload, 'Byte')
  qr.make()
  return qr.createSvgTag({ cellSize: celula, margin: margem, scalable: true })
}