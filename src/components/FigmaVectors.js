import React from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, {
  Defs,
  LinearGradient,
  RadialGradient,
  Stop,
  Rect,
  Path,
  Circle,
  G,
} from 'react-native-svg';

/**
 * Fondo con degradado púrpura real idéntico al header del diseño E-Wallet Figma
 */
export function FigmaHeaderGradient({ width = 420, height = 240 }) {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Svg width="100%" height="100%" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none">
        <Defs>
          <LinearGradient id="heroGrad" x1="0%" y1="0%" x2="85%" y2="100%">
            <Stop offset="0%" stopColor="#1B034D" />
            <Stop offset="50%" stopColor="#3D099E" />
            <Stop offset="100%" stopColor="#6D1DF2" />
          </LinearGradient>
          <RadialGradient id="orbGlow" cx="85%" cy="15%" r="55%">
            <Stop offset="0%" stopColor="#8C3DFF" stopOpacity="0.45" />
            <Stop offset="100%" stopColor="#3D099E" stopOpacity="0" />
          </RadialGradient>
        </Defs>
        <Rect x="0" y="0" width={width} height={height} fill="url(#heroGrad)" />
        <Rect x="0" y="0" width={width} height={height} fill="url(#orbGlow)" />
      </Svg>
    </View>
  );
}

/**
 * Fondo con degradado para tarjetas de Estadística (Oscura Midnight o Púrpura Eléctrico)
 */
export function FigmaStatCardBackground({ variant = 'midnight' }) {
  const isMidnight = variant === 'midnight';
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Svg width="100%" height="100%" viewBox="0 0 180 180" preserveAspectRatio="none">
        <Defs>
          <LinearGradient id={`statGrad-${variant}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="0%" stopColor={isMidnight ? '#170636' : '#5E11E3'} />
            <Stop offset="100%" stopColor={isMidnight ? '#311263' : '#8A33FF'} />
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width="180" height="180" fill={`url(#statGrad-${variant})`} />
        {/* Círculos suaves decorativos idénticos a las tarjetas Income / Expense de Figma */}
        <Circle
          cx="135"
          cy="115"
          r="78"
          fill="#FFFFFF"
          fillOpacity={isMidnight ? '0.06' : '0.11'}
        />
        <Circle
          cx="28"
          cy="24"
          r="46"
          stroke="#FFFFFF"
          strokeOpacity="0.12"
          strokeWidth="1"
          fill="none"
        />
        {/* Flecha gigante de marca de agua (abajo para Día 1 / arriba para Día 15) */}
        {isMidnight ? (
          <Path
            d="M126 68 V126 M106 106 L126 126 L146 106"
            stroke="#12042B"
            strokeOpacity="0.45"
            strokeWidth="16"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        ) : (
          <Path
            d="M126 130 V72 M106 92 L126 72 L146 92"
            stroke="#520AC7"
            strokeOpacity="0.45"
            strokeWidth="16"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        )}
      </Svg>
    </View>
  );
}

/**
 * Iconos Duotone Púrpura para las acciones rápidas / quincenas (Estilo Top Up / Send / Request / History)
 */
export function WalletDuotoneIcon({ size = 26, color = '#701DF5', fillTint = '#EDE2FF', badgeBg = '#FFFFFF' }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x="3" y="6.5" width="17" height="13" rx="3.5" fill={fillTint} stroke={color} strokeWidth="1.7" />
      <Path d="M6 6.5V5.5C6 4.12 7.12 3 8.5 3H16.5C17.33 3 18 3.67 18 4.5V6.5" stroke={color} strokeWidth="1.7" strokeLinecap="round" />
      <Rect x="14.5" y="11" width="6.5" height="4" rx="1.5" fill={badgeBg} stroke={color} strokeWidth="1.6" />
      <Circle cx="17" cy="13" r="0.9" fill={color} />
    </Svg>
  );
}

export function CalendarDuotoneIcon({ size = 26, color = '#701DF5', fillTint = '#EDE2FF' }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x="3.5" y="4.5" width="17" height="16" rx="4" fill={fillTint} stroke={color} strokeWidth="1.7" />
      <Path d="M3.5 9.5H20.5" stroke={color} strokeWidth="1.7" />
      <Path d="M8 2.5V5.5M16 2.5V5.5" stroke={color} strokeWidth="1.7" strokeLinecap="round" />
      <Path d="M9 14.5L11.2 16.5L15.5 12" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

/**
 * Vectores sólidos de colores vivos estilo "Payment List" de Figma
 */
export function ShieldVectorIcon({ size = 24, color = '#2E66F5' }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 2.5L4.5 5.6V11.2C4.5 16.05 7.7 20.53 12 21.8C16.3 20.53 19.5 16.05 19.5 11.2V5.6L12 2.5Z"
        fill={color}
      />
      <Path
        d="M9.3 12.1L11.2 14L15 10"
        stroke="#FFFFFF"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function StarBadgeVectorIcon({ size = 24, color = '#7A1CF7' }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x="4" y="3" width="16" height="18" rx="4" fill={color} />
      <Path
        d="M12 7L13.45 9.95L16.7 10.42L14.35 12.7L14.9 15.95L12 14.42L9.1 15.95L9.65 12.7L7.3 10.42L10.55 9.95L12 7Z"
        fill="#FFFFFF"
      />
    </Svg>
  );
}

export function SpecialSparkVectorIcon({ size = 24, color = '#F04438' }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="9.5" fill={color} />
      <Path
        d="M12 6.5L13.5 10.5L17.5 12L13.5 13.5L12 17.5L10.5 13.5L6.5 12L10.5 10.5L12 6.5Z"
        fill="#FFFFFF"
      />
    </Svg>
  );
}

export function WeekendSunVectorIcon({ size = 24, color = '#EC38BC' }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 4C7.03 4 3 7.58 3 12H21C21 7.58 16.97 4 12 4Z"
        fill={color}
      />
      <Path
        d="M12 12V19.5C12 20.33 12.67 21 13.5 21C14.33 21 15 20.33 15 19.5"
        stroke={color}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </Svg>
  );
}

export function OvertimeBoltVectorIcon({ size = 24, color = '#FDB022' }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M13.5 2.5L5.5 13.5H12L10.5 21.5L18.5 10.5H12L13.5 2.5Z"
        fill={color}
      />
    </Svg>
  );
}

export function EraserVectorIcon({ size = 24, color = '#52C41A' }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M15.2 3.8L20.2 8.8C20.9 9.5 20.9 10.6 20.2 11.3L11.5 20H5.5L3.8 18.3C3.1 17.6 3.1 16.5 3.8 15.8L12.7 3.8C13.4 3.1 14.5 3.1 15.2 3.8Z"
        fill={color}
      />
      <Path d="M8.5 11.5L13.5 16.5" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
    </Svg>
  );
}

/**
 * Icono de Checkmark Verde estilo pantalla Receipt de Figma
 */
export function ReceiptSuccessCheckVector({ size = 68, haloColor = '#E3F9EF' }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 72 72" fill="none">
      <Circle cx="36" cy="36" r="36" fill={haloColor} />
      <Circle cx="36" cy="36" r="26" fill="#2AD189" />
      <Path
        d="M25.5 36.5L32.5 43.5L46.5 29.5"
        stroke="#FFFFFF"
        strokeWidth="4.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

/**
 * Vector de flecha para botones circulares del Header
 */
export function HeaderChevronLeftVector({ size = 18, color = '#FFFFFF' }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M14.5 5.5L8 12L14.5 18.5"
        stroke={color}
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function HeaderChevronRightVector({ size = 18, color = '#181826' }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M9.5 5.5L16 12L9.5 18.5"
        stroke={color}
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function HeaderShareVector({ size = 18, color = '#FFFFFF' }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="17.5" cy="5.5" r="2.3" stroke={color} strokeWidth="1.8" />
      <Circle cx="6.5" cy="12" r="2.3" stroke={color} strokeWidth="1.8" />
      <Circle cx="17.5" cy="18.5" r="2.3" stroke={color} strokeWidth="1.8" />
      <Path d="M8.6 10.8L15.4 6.7M8.6 13.2L15.4 17.3" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
    </Svg>
  );
}

/**
 * Iconos vectoriales del Bottom Tab Bar estilo Figma (Home, Statistic, Receipt, Profile/Settings, Center Scan/Send)
 */
export function TabHomeVector({ active = false, size = 23, activeColor = '#731BF5', inactiveColor = '#9696A4' }) {
  const color = active ? activeColor : inactiveColor;
  if (active) {
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Path
          d="M4.2 10.3C4.2 9.4 4.6 8.55 5.3 8L10.7 3.7C11.45 3.1 12.55 3.1 13.3 3.7L18.7 8C19.4 8.55 19.8 9.4 19.8 10.3V18.2C19.8 19.75 18.55 21 17 21H14.5V15.5C14.5 14.4 13.6 13.5 12.5 13.5H11.5C10.4 13.5 9.5 14.4 9.5 15.5V21H7C5.45 21 4.2 19.75 4.2 18.2V10.3Z"
          fill={color}
        />
      </Svg>
    );
  }
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M4.2 10.3C4.2 9.4 4.6 8.55 5.3 8L10.7 3.7C11.45 3.1 12.55 3.1 13.3 3.7L18.7 8C19.4 8.55 19.8 9.4 19.8 10.3V18.2C19.8 19.75 18.55 21 17 21H14.5V15.8C14.5 14.7 13.6 13.8 12.5 13.8H11.5C10.4 13.8 9.5 14.7 9.5 15.8V21H7C5.45 21 4.2 19.75 4.2 18.2V10.3Z"
        stroke={color}
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function TabStatVector({ active = false, size = 23, activeColor = '#731BF5', inactiveColor = '#9696A4' }) {
  const color = active ? activeColor : inactiveColor;
  if (active) {
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Rect x="3.5" y="3.5" width="17" height="17" rx="5" fill={color} />
        <Path d="M8.5 16V12.5M12 16V8.5M15.5 16V11" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
      </Svg>
    );
  }
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x="3.5" y="3.5" width="17" height="17" rx="5" stroke={color} strokeWidth="1.7" />
      <Path d="M8.5 16V12.5M12 16V8.5M15.5 16V11" stroke={color} strokeWidth="1.7" strokeLinecap="round" />
    </Svg>
  );
}

export function TabListVector({ active = false, size = 23, activeColor = '#731BF5', inactiveColor = '#9696A4' }) {
  const color = active ? activeColor : inactiveColor;
  if (active) {
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Rect x="4.5" y="3.5" width="15" height="17" rx="4" fill={color} />
        <Path d="M8.5 9H15.5M8.5 12.5H15.5M8.5 16H12.5" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
      </Svg>
    );
  }
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x="4.5" y="3.5" width="15" height="17" rx="4" stroke={color} strokeWidth="1.7" />
      <Path d="M8.5 9H15.5M8.5 12.5H15.5M8.5 16H12.5" stroke={color} strokeWidth="1.7" strokeLinecap="round" />
    </Svg>
  );
}

export function TabProfileSettingsVector({ active = false, size = 23, activeColor = '#731BF5', inactiveColor = '#9696A4' }) {
  const color = active ? activeColor : inactiveColor;
  if (active) {
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Circle cx="12" cy="8.5" r="4" fill={color} />
        <Path d="M5.5 19.5C5.5 16.2 8.4 14 12 14C15.6 14 18.5 16.2 18.5 19.5" stroke={color} strokeWidth="2.4" strokeLinecap="round" fill={color} />
      </Svg>
    );
  }
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="8.2" r="3.6" stroke={color} strokeWidth="1.7" />
      <Path d="M5.5 19.5C5.5 16.5 8.4 14.5 12 14.5C15.6 14.5 18.5 16.5 18.5 19.5" stroke={color} strokeWidth="1.7" strokeLinecap="round" />
    </Svg>
  );
}

export function CenterReceiptShareVector({ size = 24, color = '#FFFFFF' }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M4 7V5.5C4 4.4 4.9 3.5 6 3.5H7.5" stroke={color} strokeWidth="1.9" strokeLinecap="round" />
      <Path d="M16.5 3.5H18C19.1 3.5 20 4.4 20 5.5V7" stroke={color} strokeWidth="1.9" strokeLinecap="round" />
      <Path d="M4 17V18.5C4 19.6 4.9 20.5 6 20.5H7.5" stroke={color} strokeWidth="1.9" strokeLinecap="round" />
      <Path d="M16.5 20.5H18C19.1 20.5 20 19.6 20 18.5V17" stroke={color} strokeWidth="1.9" strokeLinecap="round" />
      <Rect x="7.5" y="7.5" width="9" height="9" rx="2.5" stroke={color} strokeWidth="1.8" />
      <Path d="M10.2 12H13.8M12 10.2V13.8" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
    </Svg>
  );
}
