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
} from 'react-native-svg';

/**
 * Fondo con degradado púrpura real y orbGlow del diseño E-Wallet Figma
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
 * Fondo con degradado y círculos suaves para tarjetas de quincena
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
