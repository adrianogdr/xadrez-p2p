// Ícones SVG inline — sem depender de fonte externa (funciona offline).
// Traço único, 24×24, herda a cor do texto via currentColor.

const ICONES = {
  chess: `
    <circle cx="12" cy="5.5" r="2.5" />
    <path d="M12 8c-2.4 2.6-3.4 5-2.6 7.4l.6 1.6h4l.6-1.6C15.4 13 14.4 10.6 12 8Z" />
    <path d="M9.5 17h5" />
    <path d="M8 20h8" />`,

  check: `<path d="M4.5 12.5 9 17 19.5 6.5" />`,

  school: `
    <path d="M3 9.5 12 5l9 4.5-9 4.5-9-4.5Z" />
    <path d="M7 11.5V16c0 1.4 2.2 2.5 5 2.5s5-1.1 5-2.5v-4.5" />
    <path d="M21 9.5V15" />`,

  local_cafe: `
    <path d="M4 8h12v5.5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V8Z" />
    <path d="M16 9.5h2a2.5 2.5 0 0 1 0 5h-2" />
    <path d="M7 4.5c0 .9.8 1.1.8 2M11 4.5c0 .9.8 1.1.8 2" />`,

  smart_toy: `
    <rect x="4" y="7.5" width="16" height="11.5" rx="3" />
    <path d="M12 7.5V4.5" />
    <circle cx="12" cy="3.5" r="1" />
    <circle cx="9" cy="12.5" r="1" />
    <circle cx="15" cy="12.5" r="1" />
    <path d="M9.5 16h5" />`,

  group: `
    <circle cx="9" cy="9" r="3" />
    <path d="M3.5 19c0-3 2.5-5 5.5-5s5.5 2 5.5 5" />
    <path d="M16 6.6a3 3 0 0 1 0 5.8" />
    <path d="M17.6 14.4c1.7.7 2.9 2.3 2.9 4.6" />`,

  hub: `
    <circle cx="12" cy="12" r="2.5" />
    <circle cx="12" cy="4" r="1.6" />
    <circle cx="12" cy="20" r="1.6" />
    <circle cx="4" cy="12" r="1.6" />
    <circle cx="20" cy="12" r="1.6" />
    <path d="M12 5.6v3.9M12 14.5v3.9M5.6 12h3.9M14.5 12h3.9" />`,

  arrow_back: `
    <path d="M19 12H5" />
    <path d="m11 6-6 6 6 6" />`,

  person: `
    <circle cx="12" cy="8" r="3.2" />
    <path d="M5.5 19.5c0-3.3 2.9-5.5 6.5-5.5s6.5 2.2 6.5 5.5" />`,

  psychology: `
    <path d="M12 5a3 3 0 0 0-3 3 3 3 0 0 0-2 5.2A3 3 0 0 0 10 19h2V5Z" />
    <path d="M12 5a3 3 0 0 1 3 3 3 3 0 0 1 2 5.2A3 3 0 0 1 14 19h-2" />`,

  flag: `
    <path d="M6 21V4" />
    <path d="M6 4h8.5l-1.4 3.4L14.5 11H6" />`,

  star: `
    <path d="m12 4.5 2.3 4.7 5.2.7-3.8 3.6.9 5.2-4.6-2.5-4.6 2.5.9-5.2L4.5 9.9l5.2-.7L12 4.5Z" />`,

  shield: `
    <path d="M12 3.5 18.5 6v5.2c0 4.2-2.8 7.3-6.5 9.3-3.7-2-6.5-5.1-6.5-9.3V6L12 3.5Z" />
    <path d="m9 12 2 2 4-4" />`,

  sports_esports: `
    <path d="M7 8.5h10a4 4 0 0 1 3.9 3.1l.8 3.8a2.6 2.6 0 0 1-4.5 2.3L15.5 16h-7l-1.7 1.7a2.6 2.6 0 0 1-4.5-2.3l.8-3.8A4 4 0 0 1 7 8.5Z" />
    <path d="M8 11.5v3M6.5 13h3" />
    <circle cx="16" cy="12" r=".8" />
    <circle cx="18" cy="14" r=".8" />`,

  close: `<path d="M6 6l12 12M18 6 6 18" />`,

  layers: `
    <path d="m12 4 8 4-8 4-8-4 8-4Z" />
    <path d="m4 12 8 4 8-4" />
    <path d="m4 16 8 4 8-4" />`,

  view_in_ar: `
    <path d="m12 3.5 7.5 4.2v8.6L12 20.5 4.5 16.3V7.7L12 3.5Z" />
    <path d="M4.5 7.7 12 12l7.5-4.3M12 12v8.5" />`,

  fullscreen: `
    <path d="M8 4H4a2 2 0 0 0-2 2v4M16 4h4a2 2 0 0 1 2 2v4M4 16v4a2 2 0 0 0 2 2h4M16 16h4a2 2 0 0 0 2-2v-4" />`,

  fullscreen_exit: `
    <path d="M4 8V4a2 2 0 0 1 2-2h4M16 4h4a2 2 0 0 1 2 2v4M4 16h4a2 2 0 0 0 2 2v4M16 16v4a2 2 0 0 0-2 2h-4" />`,

  menu: `
    <path d="M4 7h16M4 12h16M4 17h16" />`,

  chat: `
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />`,

  chevron_left: `<path d="m14 6-6 6 6 6" />`,
  chevron_right: `<path d="m10 6 6 6-6 6" />`,
  translate: `
    <path d="M3 5h12M9 3v2c0 5-2.5 8-6 9" />
    <path d="M5 9c0 2.5 2.5 5 5 6" />
    <path d="M13.5 20.5 17 12l3.5 8.5" />
    <path d="M15 17h5" />`,
  sunny: `
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />`,
  moon: `<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />`,
  palette: `
    <path d="M12 3a9 9 0 0 0 0 18c1.1 0 1.6-.9 1.6-1.8 0-1.4-1.3-1.7-1.3-2.7 0-.9.8-1.5 1.8-1.5H16a5 5 0 0 0 5-5c0-3.9-4-7-9-7Z" />
    <circle cx="7.5" cy="11" r="1" />
    <circle cx="12" cy="7.5" r="1" />
    <circle cx="16" cy="10" r="1" />`,

  casino: `
    <rect x="3" y="3" width="18" height="18" rx="3" />
    <circle cx="8" cy="8" r="1.1" fill="currentColor" stroke="none" />
    <circle cx="16" cy="8" r="1.1" fill="currentColor" stroke="none" />
    <circle cx="12" cy="12" r="1.1" fill="currentColor" stroke="none" />
    <circle cx="8" cy="16" r="1.1" fill="currentColor" stroke="none" />
    <circle cx="16" cy="16" r="1.1" fill="currentColor" stroke="none" />`,

  add: `<path d="M12 5v14M5 12h14" />`,
  remove: `<path d="M5 12h14" />`,
  center_focus: `
    <path d="M12 3v3M12 18v3M3 12h3M18 12h3" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="12" cy="12" r="1" fill="currentColor" stroke="none" />`,

  expand_less: `<path d="m6 14 6-6 6 6" />`,
  expand_more: `<path d="m6 10 6 6 6-6" />`,

  flip: `
    <path d="M7 20V5M7 5 4 8M7 5l3 3" />
    <path d="M17 4v15M17 19l-3-3M17 19l3-3" />`,
};

export function icon(nome, classe = '') {
  const conteudo = ICONES[nome] || ICONES.chess;
  return `<svg class="icon${classe ? ` ${classe}` : ''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${conteudo}</svg>`;
}

export default icon;
