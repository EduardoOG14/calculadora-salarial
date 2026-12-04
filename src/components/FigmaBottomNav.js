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

export default function FigmaBottomNav({ activeTab, onSwitchTab, onOpenReceipt }) {
  const { width } = useWindowDimensions();
  const W = Math.max(width, 320);
  const H = 68;
  const cx = W / 2;

  // Curva SVG idéntica al dock curvo de la app E-Wallet de Figma
  const notchPath = `
    M 0,24
    Q 0,0 24,0
    L ${cx - 46},0
    C ${cx - 32},0 ${cx - 30},34 ${cx},34
    C ${cx + 30},34 ${cx + 32},0 ${cx + 46},0
    L ${W - 24},0
    Q ${W},0 ${W},24
    L ${W},${H}
    L 0,${H}
    Z
  `;

  return (
    <View style={styles.wrapper}>
      {/* Sombra sutil y forma SVG con escote curvo central */}
      <View style={[styles.svgContainer, { width: W, height: H }]}>
        <Svg width={W} height={H} style={styles.svgBar}>
          <Path d={notchPath} fill="#FFFFFF" stroke="#ECECF4" strokeWidth="1" />
        </Svg>
      </View>

      {/* Botón Flotante Circular Púrpura Central (FAB estilo Figma) */}
      <TouchableOpacity
        style={[styles.centerFabBtn, { left: cx - 28 }]}
        onPress={onOpenReceipt}
        activeOpacity={0.85}
      >
        <Svg width={56} height={56} viewBox="0 0 56 56" style={StyleSheet.absoluteFill}>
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

      {/* 4 Pestañas vectoriales simétricas (2 izquierda, 2 derecha) */}
      <View style={[styles.tabsRow, { height: H }]}>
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

        {/* Espacio reservado para el botón flotante central */}
        <View style={styles.centerSpacer} />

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
    backgroundColor: 'transparent',
    paddingBottom: Platform.OS === 'ios' ? 14 : 0,
  },
  svgContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    shadowColor: '#1E123A',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.07,
    shadowRadius: 12,
    elevation: 10,
  },
  svgBar: {
    marginTop: -1,
  },
  centerFabBtn: {
    position: 'absolute',
    top: -24,
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 20,
    ...SHADOWS.purpleGlow,
  },
  tabsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
    paddingTop: 6,
  },
  tabSlot: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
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
