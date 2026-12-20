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
  const TOP_OFFSET = 20;
  const BAR_HEIGHT = 72;
  const TOTAL_HEIGHT = TOP_OFFSET + BAR_HEIGHT;
  const cx = W / 2;

  const resolvedTopBg = topBgColor || theme.background;

  const notchPath = `M 0,${TOP_OFFSET + 20} Q 0,${TOP_OFFSET} 20,${TOP_OFFSET} L ${cx - 48},${TOP_OFFSET} C ${cx - 34},${TOP_OFFSET} ${cx - 30},${TOP_OFFSET + 36} ${cx},${TOP_OFFSET + 36} C ${cx + 30},${TOP_OFFSET + 36} ${cx + 34},${TOP_OFFSET} ${cx + 48},${TOP_OFFSET} L ${W - 20},${TOP_OFFSET} Q ${W},${TOP_OFFSET} ${W},${TOP_OFFSET + 20} L ${W},${TOTAL_HEIGHT} L 0,${TOTAL_HEIGHT} Z`;

  const topBorderPath = `M 0,${TOP_OFFSET + 20} Q 0,${TOP_OFFSET} 20,${TOP_OFFSET} L ${cx - 48},${TOP_OFFSET} C ${cx - 34},${TOP_OFFSET} ${cx - 30},${TOP_OFFSET + 36} ${cx},${TOP_OFFSET + 36} C ${cx + 30},${TOP_OFFSET + 36} ${cx + 34},${TOP_OFFSET} ${cx + 48},${TOP_OFFSET} L ${W - 20},${TOP_OFFSET} Q ${W},${TOP_OFFSET} ${W},${TOP_OFFSET + 20}`;

  const activeColor = theme.primaryText;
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
        style={[styles.topBackdrop, { height: TOP_OFFSET + 24, backgroundColor: resolvedTopBg }]}
        pointerEvents="none"
      />

      <View style={[styles.svgContainer, { width: W, height: TOTAL_HEIGHT }]} pointerEvents="none">
        <Svg width={W} height={TOTAL_HEIGHT} viewBox={`0 0 ${W} ${TOTAL_HEIGHT}`}>
          <Path d={notchPath} fill={theme.surface} />
          <Path d={topBorderPath} fill="none" stroke={theme.border} strokeWidth="1" />
        </Svg>
      </View>

      {/* Botón Central Flotante con Gradiente y Overglow Figma */}
      <TouchableOpacity
        style={[
          styles.centerFabBtn,
          { left: cx - 28 },
          SHADOWS.purpleGlow,
        ]}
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
        <MaterialCommunityIcons name="whatsapp" size={24} color="#FFFFFF" />
      </TouchableOpacity>

      {/* 4 Pestañas con iconografía unificada */}
      <View style={[styles.tabsRow, { top: TOP_OFFSET, height: BAR_HEIGHT }]}>
        <TouchableOpacity
          style={styles.tabSlot}
          onPress={() => onSwitchTab('calculator')}
          activeOpacity={0.7}
        >
          <MaterialCommunityIcons
            name={activeTab === 'calculator' ? 'home-variant' : 'home-variant-outline'}
            size={20}
            color={activeTab === 'calculator' ? activeColor : inactiveColor}
          />
          <Text
            style={[
              styles.tabLabel,
              { color: inactiveColor },
              activeTab === 'calculator' && { color: activeColor, fontWeight: '600' },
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
          <MaterialCommunityIcons
            name={activeTab === 'stats' ? 'chart-arc' : 'chart-donut'}
            size={20}
            color={activeTab === 'stats' ? activeColor : inactiveColor}
          />
          <Text
            style={[
              styles.tabLabel,
              { color: inactiveColor },
              activeTab === 'stats' && { color: activeColor, fontWeight: '600' },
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
          <MaterialCommunityIcons
            name={activeTab === 'records' ? 'calendar-check' : 'calendar-check-outline'}
            size={20}
            color={activeTab === 'records' ? activeColor : inactiveColor}
          />
          <Text
            style={[
              styles.tabLabel,
              { color: inactiveColor },
              activeTab === 'records' && { color: activeColor, fontWeight: '600' },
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
          <MaterialCommunityIcons
            name={activeTab === 'settings' ? 'cog' : 'cog-outline'}
            size={20}
            color={activeTab === 'settings' ? activeColor : inactiveColor}
          />
          <Text
            style={[
              styles.tabLabel,
              { color: inactiveColor },
              activeTab === 'settings' && { color: activeColor, fontWeight: '600' },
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
    width: '100%',
    position: 'relative',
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
    top: 4,
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  tabsRow: {
    position: 'absolute',
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  tabSlot: {
    flex: 1,
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 4,
  },
  centerSpacer: {
    width: 68,
  },
  tabLabel: {
    fontSize: 12,
    fontWeight: '500',
    marginTop: 4,
  },
});
