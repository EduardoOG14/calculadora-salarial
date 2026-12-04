export const COLORS = {
  // Fondos claros estilo E-Wallet Figma
  background: '#F6F7FB',
  surface: '#FFFFFF',
  surfaceCard: '#FFFFFF',
  surfaceLight: '#F1F2F8',
  border: '#EEF0F5',
  borderLight: '#E2E5EF',

  // Identidad Royal Indigo & Electric Purple (Figma E-Wallet)
  brandDeep: '#240B52',       // Encabezado oscuro principal
  brandMid: '#4B16B8',        // Degradado medio
  brandMidnight: '#1E123A',   // Tarjeta oscura secundaria (Income / Día 15)

  primary: '#7028F5',         // Púrpura eléctrico (Botones principales y activo)
  primaryLight: '#8B3DFF',
  primaryDark: '#5417C8',
  primaryBg: '#F3EEFF',       // Pastel violeta suave

  indigo: '#5417C8',
  indigoLight: '#7028F5',
  indigoBg: '#EEE9FE',

  // Tonos pastel suaves para mosaicos de guardias (estilo Payment List de Figma)
  guardia: '#0284C7',
  guardiaDark: '#0369A1',
  guardiaBg: '#E6F4FE',

  guardiaCompleta: '#7028F5',
  guardiaCompletaDark: '#5417C8',
  guardiaCompletaBg: '#F3EEFF',

  overtime: '#D97706',
  overtimeDark: '#B45309',
  overtimeBg: '#FEF5E0',

  weekend: '#DB2777',
  weekendDark: '#BE185D',
  weekendBg: '#FCE7F3',

  special: '#EA580C',
  specialDark: '#C2410C',
  specialBg: '#FFF0E5',

  // Textos
  text: '#181826',            // Navy carbón profundo
  textSecondary: '#7A7D8C',   // Gris pizarra elegante
  textMuted: '#9CA0B0',
  textOnDark: '#FFFFFF',
  textOnDarkMuted: 'rgba(255, 255, 255, 0.72)',

  // Estados
  danger: '#EF4444',
  dangerBg: '#FEE2E2',
  success: '#18C97E',         // Verde menta Figma Receipt
  successBg: '#E7FAF2',
  whatsapp: '#16A34A',
};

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
  baseSalary: 1200,          // Salario base mensual en USD
  firstCutPercent: 50,       // % del salario base a pagar el día 1 (el resto va al día 15)
  overtimeRate: 15,          // USD por hora extra
  guardDutyRate: 50,         // USD por día de guardia regular
  fullGuardDutyRate: 80,     // USD por día de guardia completa
  weekendRate: 40,           // USD por fin de semana trabajado
  specialPayRate: 50,        // USD por guardia especial
  guardDutyName: 'Guardia Regular',     // Nombre personalizable para guardia regular
  fullGuardDutyName: 'Guardia Completa', // Nombre personalizable para guardia completa
  specialPayName: 'Guardia Especial',    // Nombre personalizable para guardia especial
  overtimeName: 'Horas Extras',          // Nombre personalizable para horas extras
  weekendName: 'Fin de Semana',          // Nombre personalizable para fin de semana
  githubRepo: 'EduardoOG14/calculadora-salarial', // Repositorio GitHub para buscar actualizaciones
};
