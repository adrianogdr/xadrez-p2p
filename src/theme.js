// Theme Manager — 3 temas: claro, marrom, escuro
import { i18n, t } from './i18n.js'

export const themes = {
  claro: { id: 'claro', label: 'temaClaro', icon: 'light_mode' },
  marrom: { id: 'marrom', label: 'temaMarrom', icon: 'coffee' },
  escuro: { id: 'escuro', label: 'temaEscuro', icon: 'dark_mode' }
}

export const themeManager = {
  currentTheme: 'marrom',
  listeners: new Set(),

  init() {
    const saved = localStorage.getItem('xadrez-p2p:theme')
    if (saved && themes[saved]) this.currentTheme = saved
    else {
      if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
        this.currentTheme = 'escuro'
      }
    }
    this.applyTheme()
    this.setupSelectors()
    this.watchSystemTheme()
  },

  getTheme() { return this.currentTheme },

  setTheme(themeId) {
    if (!themes[themeId]) return false
    this.currentTheme = themeId
    localStorage.setItem('xadrez-p2p:theme', themeId)
    this.applyTheme()
    this.updateSelectors()
    this.notify()
    return true
  },

  applyTheme() {
    document.documentElement.setAttribute('data-theme', this.currentTheme)
    // Meta theme-color
    let metaThemeColor = document.querySelector('meta[name="theme-color"]')
    if (!metaThemeColor) {
      metaThemeColor = document.createElement('meta')
      metaThemeColor.name = 'theme-color'
      document.head.appendChild(metaThemeColor)
    }
    const themeColors = {
      claro: '#FAF8FF',
      marrom: '#F3ECE1',
      escuro: '#0F1218'
    }
    metaThemeColor.content = themeColors[this.currentTheme] || themeColors.marrom
  },

  setupSelectors() {
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-set-theme]')
      if (btn) {
        e.stopPropagation()
        this.setTheme(btn.dataset.setTheme)
        return
      }
    })
  },

  updateSelectors() {
    document.querySelectorAll('[data-set-theme]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.setTheme === this.currentTheme)
      btn.setAttribute('aria-pressed', btn.dataset.setTheme === this.currentTheme)
    })
  },

  watchSystemTheme() {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    const handler = (e) => {
      if (!localStorage.getItem('xadrez-p2p:theme')) {
        this.setTheme(e.matches ? 'escuro' : 'claro')
      }
    }
    mediaQuery.addEventListener?.('change', handler)
  },

  subscribe(fn) { this.listeners.add(fn) },
  unsubscribe(fn) { this.listeners.delete(fn) },
  notify() { this.listeners.forEach(fn => fn(this.currentTheme)) }
}

// Inicializar
if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => themeManager.init())
  } else {
    themeManager.init()
  }
}