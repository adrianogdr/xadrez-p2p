// Gerenciador de sons usando AudioContext (baixa latência)
export class SoundManager {
  constructor() {
    this.ctx = null
    this.buffers = {}
    this.habilitado = true
    this.carregado = false
  }

  async init() {
    if (this.carregado) return
    try {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)()
      await this.#carregarSons()
      this.carregado = true
    } catch (e) {
      console.warn('AudioContext não disponível:', e)
    }
  }

  async #carregarSons() {
    // Gerar sons sinteticamente (sem arquivos externos)
    this.buffers = {
      move: this.#gerarTom(440, 0.08, 'sine', 0.3),
      capture: this.#gerarTom(220, 0.15, 'square', 0.4),
      check: this.#gerarTom(660, 0.2, 'triangle', 0.5),
      gameEnd: this.#gerarTom(330, 0.5, 'sawtooth', 0.4),
      castle: this.#gerarSequencia([523, 659, 784], 0.1),
      promote: this.#gerarSequencia([523, 659, 784, 1047], 0.08),
      illegal: this.#gerarTom(150, 0.1, 'sawtooth', 0.3),
      notify: this.#gerarTom(880, 0.1, 'sine', 0.2)
    }
  }

  #gerarTom(freq, duracao, tipo = 'sine', volume = 0.3) {
    const sampleRate = this.ctx.sampleRate
    const length = sampleRate * duracao
    const buffer = this.ctx.createBuffer(1, length, sampleRate)
    const data = buffer.getChannelData(0)

    for (let i = 0; i < length; i++) {
      const t = i / sampleRate
      let sample = 0
      switch (tipo) {
        case 'sine': sample = Math.sin(2 * Math.PI * freq * t); break
        case 'square': sample = Math.sin(2 * Math.PI * freq * t) > 0 ? 1 : -1; break
        case 'triangle': sample = 2 * Math.abs(2 * (t * freq - Math.floor(t * freq + 0.5))) - 1; break
        case 'sawtooth': sample = 2 * (t * freq - Math.floor(t * freq + 0.5)); break
      }
      // Envelope ADSR simples
      const attack = 0.01
      const release = 0.05
      let env = 1
      if (t < attack) env = t / attack
      else if (t > duracao - release) env = (duracao - t) / release
      data[i] = sample * env * volume
    }
    return buffer
  }

  #gerarSequencia(freqs, duracaoCada) {
    const totalDuracao = freqs.length * duracaoCada
    const sampleRate = this.ctx.sampleRate
    const length = sampleRate * totalDuracao
    const buffer = this.ctx.createBuffer(1, length, sampleRate)
    const data = buffer.getChannelData(0)

    for (let i = 0; i < length; i++) {
      const t = i / sampleRate
      const idx = Math.floor(t / duracaoCada)
      if (idx >= freqs.length) break
      const freq = freqs[idx]
      const tLocal = t - idx * duracaoCada
      const sample = Math.sin(2 * Math.PI * freq * tLocal)
      const attack = 0.005
      const release = 0.02
      let env = 1
      if (tLocal < attack) env = tLocal / attack
      else if (tLocal > duracaoCada - release) env = (duracaoCada - tLocal) / release
      data[i] = sample * env * 0.25
    }
    return buffer
  }

  tocar(nome) {
    if (!this.habilitado || !this.ctx || !this.buffers[nome]) return
    if (this.ctx.state === 'suspended') this.ctx.resume()

    const source = this.ctx.createBufferSource()
    source.buffer = this.buffers[nome]
    source.connect(this.ctx.destination)
    source.start(0)
  }

  setHabilitado(on) {
    this.habilitado = on
    localStorage.setItem('xadrez-p2p:som', on ? '1' : '0')
  }

  async carregarPreferencia() {
    const salvo = localStorage.getItem('xadrez-p2p:som')
    this.habilitado = salvo !== '0' // default true
    await this.init()
  }
}

// Instância singleton
export const sons = new SoundManager()