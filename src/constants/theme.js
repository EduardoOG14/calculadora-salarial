export const LIGHT_COLORS = {
  isDark: false,

  // Fondos claros estilo E-Wallet Figma
  background: '#F6F7FB',
  surface: '#FFFFFF',
  surfaceCard: '#FFFFFF',
  surfaceLight: '#F1F2F8',
  border: '#E8E8F2',
  borderLight: '#DCDCE8',

  // Identidad Royal Indigo & Electric Purple (Figma E-Wallet)
  brandDeep: '#240B52',
  brandMid: '#4B16B8',
  brandMidnight: '#1E123A',

  primary: '#741CF5',
  primaryText: '#7028F5',
  primaryLight: '#8B3DFF',
  primaryDark: '#5417C8',
  primaryBg: '#F3EEFF',
  duotoneFill: '#EDE2FF',

  indigo: '#5417C8',
  indigoLight: '#7028F5',
  indigoBg: '#EEE9FE',

  // Colores de etiquetas y mosaicos
  guardia: '#1D54E8',
  guardiaDark: '#0369A1',
  guardiaBg: '#D6E6FF',

  guardiaCompleta: '#6D12EB',
  guardiaCompletaDark: '#5417C8',
  guardiaCompletaBg: '#E5D4FF',

  overtime: '#D97706',
  overtimeDark: '#B45309',
  overtimeBg: '#FDE8C4',

  weekend: '#D91FA6',
  weekendDark: '#BE185D',
  weekendBg: '#FAD4EE',

  special: '#E03125',
  specialDark: '#C2410C',
  specialBg: '#FFDAD6',

  // Celdas del calendario (Modo Claro)
  calDefaultBg: '#F6F6FB',
  calDefaultBorder: '#FFFFFF',
  calWeekendBg: '#FCECF6',
  calWeekendBorder: '#FFFFFF',
  calGuardBg: '#D6E6FF',
  calGuardBorder: '#2E66F5',
  calFullGuardBg: '#E5D4FF',
  calFullGuardBorder: '#7A1CF7',
  calSpecialBg: '#FFDAD6',
  calSpecialBorder: '#F04438',
  calWeekendMarkBg: '#FAD4EE',
  calWeekendMarkBorder: '#EC38BC',
  calOvertimeBg: '#FDE8C4',
  calOvertimeBorder: '#D97706',

  // Textos
  text: '#181826',
  textSecondary: '#6A6D7E',
  textMuted: '#8D90A0',
  textOnDark: '#FFFFFF',
  textOnDarkMuted: 'rgba(255, 255, 255, 0.76)',

  // Estados
  danger: '#EF4444',
  dangerBg: '#FEE2E2',
  success: '#18C97E',
  successBg: '#E7FAF2',
  successHalo: '#E3F9EF',
  whatsapp: '#16A34A',
};

export const DARK_COLORS = {
  isDark: true,

  // Fondos oscuros profundos acorde a la paleta índigo/púrpura de Figma
  background: '#0C0A18',
  surface: '#16132B',
  surfaceCard: '#16132B',
  surfaceLight: '#221D42',
  border: '#2D2754',
  borderLight: '#3D3570',

  brandDeep: '#1B034D',
  brandMid: '#3D099E',
  brandMidnight: '#170636',

  primary: '#741CF5',         // Botones sólidos con texto blanco
  primaryText: '#B28AFF',     // Texto, enlaces e íconos púrpuras con alto contraste sobre oscuro
  primaryLight: '#C5A6FF',
  primaryDark: '#5417C8',
  primaryBg: '#2A1F52',
  duotoneFill: '#2E2159',

  indigo: '#8B4DFF',
  indigoLight: '#B28AFF',
  indigoBg: '#271E4D',

  // Tonos de alta legibilidad sobre fondos oscuros
  guardia: '#7AA8FF',
  guardiaDark: '#3B82F6',
  guardiaBg: 'rgba(46, 102, 245, 0.28)',

  guardiaCompleta: '#C4A2FF',
  guardiaCompletaDark: '#8B4DFF',
  guardiaCompletaBg: 'rgba(139, 77, 255, 0.30)',

  overtime: '#FCD34D',
  overtimeDark: '#D97706',
  overtimeBg: 'rgba(253, 176, 34, 0.25)',

  weekend: '#FF8AE0',
  weekendDark: '#EC4899',
  weekendBg: 'rgba(236, 56, 188, 0.28)',

  special: '#FF857D',
  specialDark: '#EF4444',
  specialBg: 'rgba(240, 68, 56, 0.28)',

  // Celdas del calendario (Modo Oscuro)
  calDefaultBg: '#1E1A36',
  calDefaultBorder: '#2C264D',
  calWeekendBg: '#281834',
  calWeekendBorder: '#3C234E',
  calGuardBg: 'rgba(46, 102, 245, 0.28)',
  calGuardBorder: '#5B8DEF',
  calFullGuardBg: 'rgba(139, 77, 255, 0.32)',
  calFullGuardBorder: '#A97BFF',
  calSpecialBg: 'rgba(240, 68, 56, 0.28)',
  calSpecialBorder: '#FF6B61',
  calWeekendMarkBg: 'rgba(236, 56, 188, 0.28)',
  calWeekendMarkBorder: '#F472D0',
  calOvertimeBg: 'rgba(253, 176, 34, 0.26)',
  calOvertimeBorder: '#FBBF24',

  // Textos claros con alto contraste
  text: '#F8F8FC',
  textSecondary: '#B8B8D0',
  textMuted: '#8E8EA8',
  textOnDark: '#FFFFFF',
  textOnDarkMuted: 'rgba(255, 255, 255, 0.76)',

  // Estados
  danger: '#F87171',
  dangerBg: 'rgba(239, 68, 68, 0.22)',
  success: '#2AD189',
  successBg: 'rgba(42, 209, 137, 0.18)',
  successHalo: '#153A2F',
  whatsapp: '#16A34A',
};

export function getThemeColors(isDark) {
  return isDark ? DARK_COLORS : LIGHT_COLORS;
}

export const COLORS = LIGHT_COLORS;

export const SHADOWS = {
  card: {
    shadowColor: '#1E123A',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.06,
    shadowRadius: 14,
    elevation: 4,
  },
  floating: {
    shadowColor: '#240B52',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.12,
    shadowRadius: 18,
    elevation: 8,
  },
  purpleGlow: {
    shadowColor: '#7028F5',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.28,
    shadowRadius: 12,
    elevation: 6,
  },
};

export const DEFAULT_SETTINGS = {
  baseSalary: 1200,
  firstCutPercent: 50,
  overtimeRate: 15,
  guardDutyRate: 50,
  fullGuardDutyRate: 80,
  weekendRate: 40,
  specialPayRate: 'ask',
  guardDutyName: 'Guardia Regular',
  fullGuardDutyName: 'Guardia Completa',
  specialPayName: 'Guardia Especial',
  overtimeName: 'Horas Extras',
  weekendName: 'Fin de Semana',
  darkMode: false,
  githubRepo: 'EduardoOG14/calculadora-salarial',
};
