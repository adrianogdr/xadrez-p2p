// Theme Manager — 3 temas: claro, marrom, escuro
export const themes = {
  claro: { id: 'claro', label: 'temaClaro' },
  marrom: { id: 'marrom', label: 'temaMarrom' },
  escuro: { id: 'escuro', label: 'temaEscuro' }
};

const THEME_COLORS = {
  claro: '#FAF8FF',
  marrom: '#F3ECE1',
  escuro: '#0F1218'
};

export const themeManager = {
  currentTheme: 'marrom',
  listeners: new Set(),

  init() {
    const saved = localStorage.getItem('xadrez-p2p:theme');
    if (saved && themes[saved]) {
      this.currentTheme = saved;
    } else if (window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
      this.currentTheme = 'escuro';
    }
    this.applyTheme();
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

    let metaThemeColor = document.querySelector('meta[name="theme-color"]');
    if (!metaThemeColor) {
      metaThemeColor = document.createElement('meta');
      metaThemeColor.name = 'theme-color';
      document.head.appendChild(metaThemeColor);
    }
    metaThemeColor.content = THEME_COLORS[this.currentTheme] || THEME_COLORS.marrom;
  },

  updateSelectors() {
    document.querySelectorAll('[data-set-theme]').forEach((btn) => {
      const active = btn.dataset.setTheme === this.currentTheme;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
  },

  watchSystemTheme() {
    const mediaQuery = window.matchMedia?.('(prefers-color-scheme: dark)');
    if (!mediaQuery) return;
    mediaQuery.addEventListener?.('change', (event) => {
      if (!localStorage.getItem('xadrez-p2p:theme')) {
        this.setTheme(event.matches ? 'escuro' : 'claro');
      }
    });
  },

  subscribe(fn) { this.listeners.add(fn); },
  unsubscribe(fn) { this.listeners.delete(fn); },
  notify() { this.listeners.forEach((fn) => fn(this.currentTheme)); }
};
