import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  useWindowDimensions,
  Platform,
} from 'react-native';
import Svg, { Path, Defs, LinearGradient, Stop, Circle } from 'react-native-svg';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import {
  TabHomeVector,
  TabStatVector,
  TabListVector,
  TabProfileSettingsVector,
} from './FigmaVectors';
import { COLORS, SHADOWS } from '../constants/theme';

export default function FigmaBottomNav({
  activeTab,
  onSwitchTab,
  onOpenReceipt,
  topBgColor,
  theme = COLORS,
}) {
  const { width } = useWindowDimensions();
  const [measuredWidth, setMeasuredWidth] = useState(0);
  const fallbackWidth = Platform.OS === 'web' ? Math.min(width, 460) : width;
  const W = Math.max(measuredWidth > 0 ? measuredWidth : fallbackWidth, 320);
  const TOP_OFFSET = 22;
  const BAR_HEIGHT = 78;
  const TOTAL_HEIGHT = TOP_OFFSET + BAR_HEIGHT;
  const cx = W / 2;

  const resolvedTopBg = topBgColor || theme.background;

  const notchPath = `M 0,${TOP_OFFSET + 24} Q 0,${TOP_OFFSET} 24,${TOP_OFFSET} L ${cx - 52},${TOP_OFFSET} C ${cx - 36},${TOP_OFFSET} ${cx - 32},${TOP_OFFSET + 38} ${cx},${TOP_OFFSET + 38} C ${cx + 32},${TOP_OFFSET + 38} ${cx + 36},${TOP_OFFSET} ${cx + 52},${TOP_OFFSET} L ${W - 24},${TOP_OFFSET} Q ${W},${TOP_OFFSET} ${W},${TOP_OFFSET + 24} L ${W},${TOTAL_HEIGHT} L 0,${TOTAL_HEIGHT} Z`;

  const topBorderPath = `M 0,${TOP_OFFSET + 24} Q 0,${TOP_OFFSET} 24,${TOP_OFFSET} L ${cx - 52},${TOP_OFFSET} C ${cx - 36},${TOP_OFFSET} ${cx - 32},${TOP_OFFSET + 38} ${cx},${TOP_OFFSET + 38} C ${cx + 32},${TOP_OFFSET + 38} ${cx + 36},${TOP_OFFSET} ${cx + 52},${TOP_OFFSET} L ${W - 24},${TOP_OFFSET} Q ${W},${TOP_OFFSET} ${W},${TOP_OFFSET + 24}`;

  const activeColor = theme.primaryText || theme.primary;
  const inactiveColor = theme.textMuted;

  return (
    <View
      style={[styles.wrapper, { height: TOTAL_HEIGHT, backgroundColor: theme.surface }]}
      onLayout={(e) => {
        const w = e.nativeEvent?.layout?.width || 0;
        if (w > 0 && Math.abs(w - measuredWidth) > 1) {
          setMeasuredWidth(w);
        }
      }}
    >
      <View
        style={[styles.topBackdrop, { height: TOP_OFFSET + 26, backgroundColor: resolvedTopBg }]}
        pointerEvents="none"
      />

      <View style={[styles.svgContainer, { width: W, height: TOTAL_HEIGHT }]} pointerEvents="none">
        <Svg width={W} height={TOTAL_HEIGHT} viewBox={`0 0 ${W} ${TOTAL_HEIGHT}`}>
          <Path d={notchPath} fill={theme.surface} />
          <Path d={topBorderPath} fill="none" stroke={theme.border} strokeWidth="1.2" />
        </Svg>
      </View>

      {/* Botón Flotante Circular Púrpura Central */}
      <TouchableOpacity
        style={[styles.centerFabBtn, { left: cx - 31 }]}
        onPress={onOpenReceipt}
        activeOpacity={0.85}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      >
        <Svg width={62} height={62} viewBox="0 0 62 62" style={StyleSheet.absoluteFill} pointerEvents="none">
          <Defs>
            <LinearGradient id="fabGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <Stop offset="0%" stopColor="#6514EA" />
              <Stop offset="100%" stopColor="#8E38FF" />
            </LinearGradient>
          </Defs>
          <Circle cx="31" cy="31" r="31" fill="url(#fabGrad)" />
        </Svg>
        <MaterialCommunityIcons name="whatsapp" size={30} color="#FFFFFF" />
      </TouchableOpacity>

      {/* 4 Pestañas vectoriales */}
      <View style={[styles.tabsRow, { top: TOP_OFFSET, height: BAR_HEIGHT }]}>
        <TouchableOpacity
          style={styles.tabSlot}
          onPress={() => onSwitchTab('calculator')}
          activeOpacity={0.7}
        >
          <TabHomeVector
            active={activeTab === 'calculator'}
            size={26}
            activeColor={activeColor}
            inactiveColor={inactiveColor}
          />
          <Text
            style={[
              styles.tabLabel,
              { color: inactiveColor },
              activeTab === 'calculator' && { color: activeColor, fontWeight: '800' },
            ]}
          >
            Inicio
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.tabSlot}
          onPress={() => onSwitchTab('stats')}
          activeOpacity={0.7}
        >
          <TabStatVector
            active={activeTab === 'stats'}
            size={26}
            activeColor={activeColor}
            inactiveColor={inactiveColor}
          />
          <Text
            style={[
              styles.tabLabel,
              { color: inactiveColor },
              activeTab === 'stats' && { color: activeColor, fontWeight: '800' },
            ]}
          >
            Resumen
          </Text>
        </TouchableOpacity>

        <View style={styles.centerSpacer} pointerEvents="none" />

        <TouchableOpacity
          style={styles.tabSlot}
          onPress={() => onSwitchTab('records')}
          activeOpacity={0.7}
        >
          <TabListVector
            active={activeTab === 'records'}
            size={26}
            activeColor={activeColor}
            inactiveColor={inactiveColor}
          />
          <Text
            style={[
              styles.tabLabel,
              { color: inactiveColor },
              activeTab === 'records' && { color: activeColor, fontWeight: '800' },
            ]}
          >
            Días
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.tabSlot}
          onPress={() => onSwitchTab('settings')}
          activeOpacity={0.7}
        >
          <TabProfileSettingsVector
            active={activeTab === 'settings'}
            size={26}
            activeColor={activeColor}
            inactiveColor={inactiveColor}
          />
          <Text
            style={[
              styles.tabLabel,
              { color: inactiveColor },
              activeTab === 'settings' && { color: activeColor, fontWeight: '800' },
            ]}
          >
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
    paddingBottom: Platform.OS === 'ios' ? 14 : 0,
  },
  topBackdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
  svgContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
  centerFabBtn: {
    position: 'absolute',
    top: 0,
    width: 62,
    height: 62,
    borderRadius: 31,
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
    paddingHorizontal: 8,
    paddingBottom: 6,
    zIndex: 20,
  },
  tabSlot: {
    flex: 1,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerSpacer: {
    width: 82,
  },
  tabLabel: {
    fontSize: 11.5,
    fontWeight: '700',
    marginTop: 4,
  },
});
