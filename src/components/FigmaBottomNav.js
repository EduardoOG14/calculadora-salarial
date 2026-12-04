import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  useWindowDimensions,
  Platform,
} from 'react-native';
import Svg, { Path, Defs, LinearGradient, Stop, Circle } from 'react-native-svg';
import {
  TabHomeVector,
  TabStatVector,
  TabListVector,
  TabProfileSettingsVector,
  CenterReceiptShareVector,
} from './FigmaVectors';
import { COLORS, SHADOWS } from '../constants/theme';

export default function FigmaBottomNav({
  activeTab,
  onSwitchTab,
  onOpenReceipt,
  topBgColor = COLORS.background,
}) {
  const { width } = useWindowDimensions();
  const W = Math.max(width, 320);
  const TOP_OFFSET = 18;
  const BAR_HEIGHT = 64;
  const TOTAL_HEIGHT = TOP_OFFSET + BAR_HEIGHT;
  const cx = W / 2;

  // Curva SVG con escote central sin usar elevación sobre View transparente (evita fondo negro en Android)
  const notchPath = `M 0,${TOP_OFFSET + 22} Q 0,${TOP_OFFSET} 22,${TOP_OFFSET} L ${cx - 46},${TOP_OFFSET} C ${cx - 32},${TOP_OFFSET} ${cx - 28},${TOP_OFFSET + 34} ${cx},${TOP_OFFSET + 34} C ${cx + 28},${TOP_OFFSET + 34} ${cx + 32},${TOP_OFFSET} ${cx + 46},${TOP_OFFSET} L ${W - 22},${TOP_OFFSET} Q ${W},${TOP_OFFSET} ${W},${TOP_OFFSET + 22} L ${W},${TOTAL_HEIGHT} L 0,${TOTAL_HEIGHT} Z`;

  // Línea superior sutil para resaltar la silueta curva sobre el fondo claro
  const topBorderPath = `M 0,${TOP_OFFSET + 22} Q 0,${TOP_OFFSET} 22,${TOP_OFFSET} L ${cx - 46},${TOP_OFFSET} C ${cx - 32},${TOP_OFFSET} ${cx - 28},${TOP_OFFSET + 34} ${cx},${TOP_OFFSET + 34} C ${cx + 28},${TOP_OFFSET + 34} ${cx + 32},${TOP_OFFSET} ${cx + 46},${TOP_OFFSET} L ${W - 22},${TOP_OFFSET} Q ${W},${TOP_OFFSET} ${W},${TOP_OFFSET + 22}`;

  return (
    <View style={[styles.wrapper, { height: TOTAL_HEIGHT }]}>
      {/* Fondo superior igual al lienzo de la pantalla para que la curva se funda limpiamente */}
      <View
        style={[styles.topBackdrop, { height: TOP_OFFSET + 24, backgroundColor: topBgColor }]}
        pointerEvents="none"
      />

      {/* Forma SVG blanca del dock (sin elevation en contenedor transparente) */}
      <View style={[styles.svgContainer, { width: W, height: TOTAL_HEIGHT }]} pointerEvents="none">
        <Svg width={W} height={TOTAL_HEIGHT} viewBox={`0 0 ${W} ${TOTAL_HEIGHT}`}>
          <Path d={notchPath} fill="#FFFFFF" />
          <Path d={topBorderPath} fill="none" stroke="#E5E5F0" strokeWidth="1.2" />
        </Svg>
      </View>

      {/* Botón Flotante Circular Púrpura Central (completamente dentro del contenedor para 100% toque en Android) */}
      <TouchableOpacity
        style={[styles.centerFabBtn, { left: cx - 28 }]}
        onPress={onOpenReceipt}
        activeOpacity={0.85}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      >
        <Svg width={56} height={56} viewBox="0 0 56 56" style={StyleSheet.absoluteFill} pointerEvents="none">
          <Defs>
            <LinearGradient id="fabGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <Stop offset="0%" stopColor="#6514EA" />
              <Stop offset="100%" stopColor="#8E38FF" />
            </LinearGradient>
          </Defs>
          <Circle cx="28" cy="28" r="28" fill="url(#fabGrad)" />
        </Svg>
        <CenterReceiptShareVector size={24} color="#FFFFFF" />
      </TouchableOpacity>

      {/* 4 Pestañas vectoriales simétricas */}
      <View style={[styles.tabsRow, { top: TOP_OFFSET, height: BAR_HEIGHT }]}>
        <TouchableOpacity
          style={styles.tabSlot}
          onPress={() => onSwitchTab('calculator')}
          activeOpacity={0.7}
        >
          <TabHomeVector active={activeTab === 'calculator'} size={22} />
          <Text style={[styles.tabLabel, activeTab === 'calculator' && styles.tabLabelActive]}>
            Inicio
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.tabSlot}
          onPress={() => onSwitchTab('stats')}
          activeOpacity={0.7}
        >
          <TabStatVector active={activeTab === 'stats'} size={22} />
          <Text style={[styles.tabLabel, activeTab === 'stats' && styles.tabLabelActive]}>
            Resumen
          </Text>
        </TouchableOpacity>

        <View style={styles.centerSpacer} pointerEvents="none" />

        <TouchableOpacity
          style={styles.tabSlot}
          onPress={() => onSwitchTab('records')}
          activeOpacity={0.7}
        >
          <TabListVector active={activeTab === 'records'} size={22} />
          <Text style={[styles.tabLabel, activeTab === 'records' && styles.tabLabelActive]}>
            Días
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.tabSlot}
          onPress={() => onSwitchTab('settings')}
          activeOpacity={0.7}
        >
          <TabProfileSettingsVector active={activeTab === 'settings'} size={22} />
          <Text style={[styles.tabLabel, activeTab === 'settings' && styles.tabLabelActive]}>
            Ajustes
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'relative',
    backgroundColor: '#FFFFFF',
    paddingBottom: Platform.OS === 'ios' ? 12 : 0,
  },
  topBackdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: COLORS.background,
  },
  svgContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
  centerFabBtn: {
    position: 'absolute',
    top: 0,
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 30,
    elevation: 8,
    ...SHADOWS.purpleGlow,
  },
  tabsRow: {
    position: 'absolute',
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
    zIndex: 20,
  },
  tabSlot: {
    flex: 1,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerSpacer: {
    width: 76,
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#9696A4',
    marginTop: 3,
  },
  tabLabelActive: {
    color: COLORS.primary,
    fontWeight: '900',
  },
});
