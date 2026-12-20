export const LIGHT_COLORS = {
  isDark: false,

  // Rampa neutra grafito (tokens unslop)
  background: '#FAFAFA',
  surface: '#FFFFFF',
  surfaceCard: '#FFFFFF',
  surfaceLight: '#F4F4F5',
  border: 'rgba(23, 23, 23, 0.08)',
  borderLight: 'rgba(23, 23, 23, 0.14)',

  // Encabezado compacto sobrio
  headerBg: '#FFFFFF',
  headerText: '#171717',
  headerSubText: '#525252',
  headerBtnBg: '#F4F4F5',
  headerBtnBorder: 'rgba(23, 23, 23, 0.10)',

  // Acento único sobrio
  primary: '#3B28CC',
  primaryText: '#3120A8',
  primaryBg: '#EEF0FF',

  // Roles de texto (solo 3)
  text: '#171717',
  textSecondary: '#525252',
  textMuted: '#737373',

  // Categorías y semántica (reservadas para puntos, calendario y gráfico)
  guardia: '#2563EB',
  guardiaDark: '#1D4ED8',
  guardiaBg: '#EFF6FF',

  guardiaCompleta: '#4F46E5',
  guardiaCompletaDark: '#3730A3',
  guardiaCompletaBg: '#EEF2FF',

  overtime: '#B45309',
  overtimeDark: '#92400E',
  overtimeBg: '#FEF3C7',

  weekend: '#BE185D',
  weekendDark: '#9D174D',
  weekendBg: '#FDF2F8',

  special: '#DC2626',
  specialDark: '#B91C1C',
  specialBg: '#FEF2F2',

  success: '#16A34A',
  successBg: '#F0FDF4',
  successHalo: '#DCFCE7',

  danger: '#DC2626',
  dangerBg: '#FEF2F2',
  whatsapp: '#15803D',

  // Celdas del calendario
  calDefaultBg: '#FFFFFF',
  calDefaultBorder: 'rgba(23, 23, 23, 0.08)',
  calWeekendBg: '#F4F4F5',
  calWeekendBorder: 'rgba(23, 23, 23, 0.08)',
  calGuardBg: '#EFF6FF',
  calGuardBorder: 'rgba(37, 99, 235, 0.36)',
  calFullGuardBg: '#EEF2FF',
  calFullGuardBorder: 'rgba(79, 70, 229, 0.38)',
  calSpecialBg: '#FEF2F2',
  calSpecialBorder: 'rgba(220, 38, 38, 0.36)',
  calWeekendMarkBg: '#FDF2F8',
  calWeekendMarkBorder: 'rgba(190, 24, 93, 0.36)',
  calOvertimeBg: '#FFFBEB',
  calOvertimeBorder: 'rgba(180, 83, 9, 0.36)',
};

export const DARK_COLORS = {
  isDark: true,

  // Identidad índigo/púrpura Figma serena, sin brillos ni degradados
  background: '#0F0D1A',
  surface: '#161326',
  surfaceCard: '#1C1830',
  surfaceLight: '#252040',
  border: 'rgba(238, 240, 245, 0.09)',
  borderLight: 'rgba(238, 240, 245, 0.16)',

  // Encabezado compacto índigo
  headerBg: '#161326',
  headerText: '#EEF0F5',
  headerSubText: '#A8A4BE',
  headerBtnBg: '#252040',
  headerBtnBorder: 'rgba(238, 240, 245, 0.12)',

  // Acento único Figma sobrio
  primary: '#7C3AED',
  primaryText: '#C4B5FD',
  primaryBg: 'rgba(124, 58, 237, 0.16)',

  // Roles de texto (solo 3)
  text: '#EEF0F5',
  textSecondary: '#A8A4BE',
  textMuted: '#7E7999',

  // Categorías y semántica
  guardia: '#60A5FA',
  guardiaDark: '#3B82F6',
  guardiaBg: 'rgba(96, 165, 250, 0.14)',

  guardiaCompleta: '#A78BFA',
  guardiaCompletaDark: '#8B5CF6',
  guardiaCompletaBg: 'rgba(167, 139, 250, 0.16)',

  overtime: '#FBBF24',
  overtimeDark: '#D97706',
  overtimeBg: 'rgba(251, 191, 36, 0.14)',

  weekend: '#F472B6',
  weekendDark: '#EC4899',
  weekendBg: 'rgba(244, 114, 182, 0.14)',

  special: '#F87171',
  specialDark: '#EF4444',
  specialBg: 'rgba(248, 113, 113, 0.14)',

  success: '#4CC38A',
  successBg: 'rgba(76, 195, 138, 0.14)',
  successHalo: 'rgba(76, 195, 138, 0.22)',

  danger: '#E5484D',
  dangerBg: 'rgba(229, 72, 77, 0.14)',
  whatsapp: '#16A34A',

  // Celdas del calendario
  calDefaultBg: '#18142C',
  calDefaultBorder: 'rgba(238, 240, 245, 0.08)',
  calWeekendBg: '#131022',
  calWeekendBorder: 'rgba(238, 240, 245, 0.06)',
  calGuardBg: 'rgba(96, 165, 250, 0.16)',
  calGuardBorder: 'rgba(96, 165, 250, 0.45)',
  calFullGuardBg: 'rgba(167, 139, 250, 0.18)',
  calFullGuardBorder: 'rgba(167, 139, 250, 0.48)',
  calSpecialBg: 'rgba(248, 113, 113, 0.16)',
  calSpecialBorder: 'rgba(248, 113, 113, 0.45)',
  calWeekendMarkBg: 'rgba(244, 114, 182, 0.16)',
  calWeekendMarkBorder: 'rgba(244, 114, 182, 0.45)',
  calOvertimeBg: 'rgba(251, 191, 36, 0.14)',
  calOvertimeBorder: 'rgba(251, 191, 36, 0.45)',
};

export function getThemeColors(isDark) {
  return isDark ? DARK_COLORS : LIGHT_COLORS;
}

export const COLORS = LIGHT_COLORS;

export const TABULAR_NUMS = {
  fontVariant: ['tabular-nums'],
};

export const SHADOWS = {
  card: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  floating: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.07,
    shadowRadius: 12,
    elevation: 3,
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
