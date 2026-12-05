// Theme Manager - Light / Arena Noturna / Madeira & Bege
import { t } from './i18n.js'

export const themes = {
  claro: { id: 'claro', label: 'temaClaro', icon: '☀️' },
  arena: { id: 'arena', label: 'temaArena', icon: '🌙' },
  madeira: { id: 'madeira', label: 'temaMadeira', icon: '🪵' }
};

export const themeManager = {
  currentTheme: 'claro',
  listeners: new Set(),

  init() {
    const saved = localStorage.getItem('xadrez-p2p:theme');
    if (saved && themes[saved]) this.currentTheme = saved;
    else {
      // Respeitar prefers-color-scheme se não houver preferência salva
      if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
        this.currentTheme = 'arena';
      }
    }
    this.applyTheme();
    this.setupSelectors();
    this.watchSystemTheme();
  },

  getTheme() { return this.currentTheme; },

  setTheme(themeId) {
    if (!themes[themeId]) return false;
    this.currentTheme = themeId;
    localStorage.setItem('xadrez-p2p:theme', themeId);
    this.applyTheme();
    this.updateSelectors();
    this.notify();
    return true;
  },

  applyTheme() {
    document.documentElement.setAttribute('data-theme', this.currentTheme);
    // Atualizar meta theme-color para mobile
    let metaThemeColor = document.querySelector('meta[name="theme-color"]');
    if (!metaThemeColor) {
      metaThemeColor = document.createElement('meta');
      metaThemeColor.name = 'theme-color';
      document.head.appendChild(metaThemeColor);
    }
    const themeColors = {
      claro: '#f5f0e8',
      arena: '#0d1117',
      madeira: '#f5e6d3'
    };
    metaThemeColor.content = themeColors[this.currentTheme] || themeColors.claro;
  },

  setupSelectors() {
    // Delegation para dropdowns
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-theme-selector]');
      if (btn) {
        e.stopPropagation();
        const dropdown = document.getElementById(btn.getAttribute('aria-controls'));
        if (dropdown) this.toggleDropdown(dropdown);
        return;
      }

      const item = e.target.closest('[data-theme-item]');
      if (item) {
        const themeId = item.getAttribute('data-theme-item');
        this.setTheme(themeId);
        this.closeAllDropdowns();
        return;
      }

      // Fechar dropdowns clicando fora
      if (!e.target.closest('.selector-dropdown') && !e.target.closest('[data-theme-selector]')) {
        this.closeAllDropdowns();
      }
    });

    // Teclado: Escape fecha dropdowns
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') this.closeAllDropdowns();
    });
  },

  toggleDropdown(dropdown) {
    const isOpen = !dropdown.classList.contains('oculto');
    this.closeAllDropdowns();
    if (!isOpen) {
      dropdown.classList.remove('oculto');
      // Focar primeiro item
      setTimeout(() => dropdown.querySelector('[data-theme-item]')?.focus(), 0);
    }
  },

  closeAllDropdowns() {
    document.querySelectorAll('.selector-dropdown:not(.oculto)').forEach(d => d.classList.add('oculto'));
  },

  updateSelectors() {
    document.querySelectorAll('[data-theme-selector]').forEach(btn => {
      const theme = themes[this.currentTheme];
      btn.innerHTML = `<span aria-hidden="true">${theme.icon}</span> <span data-i18n="${theme.label}">${theme.label}</span>`;
    });
    document.querySelectorAll('[data-theme-item]').forEach(item => {
      item.classList.toggle('active', item.getAttribute('data-theme-item') === this.currentTheme);
      item.setAttribute('aria-current', item.getAttribute('data-theme-item') === this.currentTheme ? 'true' : 'false');
    });
  },

  watchSystemTheme() {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e) => {
      // Só auto-mudar se o usuário NÃO tiver preferência salva
      if (!localStorage.getItem('xadrez-p2p:theme')) {
        this.setTheme(e.matches ? 'arena' : 'claro');
      }
    };
    mediaQuery.addEventListener?.('change', handler);
  },

  subscribe(fn) { this.listeners.add(fn); },
  unsubscribe(fn) { this.listeners.delete(fn); },
  notify() { this.listeners.forEach(fn => fn(this.currentTheme)); },

  // Criar botão seletor de tema (para inserir no header)
  createSelectorButton() {
    const theme = themes[this.currentTheme];
    const btn = document.createElement('button');
    btn.className = 'selector-btn';
    btn.setAttribute('data-theme-selector', '');
    btn.setAttribute('aria-haspopup', 'listbox');
    btn.setAttribute('aria-label', 'Tema');
    btn.setAttribute('aria-controls', 'theme-dropdown');
    btn.innerHTML = `<span aria-hidden="true">${theme.icon}</span> <span data-i18n="${theme.label}">${t(theme.label)}</span>`;
    return btn;
  },

  // Criar dropdown de temas
  createDropdown() {
    const dropdown = document.createElement('div');
    dropdown.id = 'theme-dropdown';
    dropdown.className = 'selector-dropdown oculto';
    dropdown.setAttribute('role', 'listbox');
    dropdown.setAttribute('aria-label', 'Selecionar tema');
    dropdown.innerHTML = Object.entries(themes).map(([id, theme]) => `
      <button class="selector-item${id === this.currentTheme ? ' active' : ''}" 
              data-theme-item="${id}" 
              role="option" 
              aria-selected="${id === this.currentTheme}"
              aria-current="${id === this.currentTheme ? 'true' : 'false'}">
        <span aria-hidden="true">${theme.icon}</span>
        <span data-i18n="${theme.label}">${t(theme.label)}</span>
      </button>
    `).join('');
    return dropdown;
  }
};

// Inicializar
if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => themeManager.init());
  } else {
    themeManager.init();
  }
}