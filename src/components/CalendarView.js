import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Vibration,
} from 'react-native';
import { COLORS, SHADOWS } from '../constants/theme';
import {
  MONTH_NAMES,
  getDaysInMonth,
  isWeekendDay,
} from '../utils/calculator';
import { MaterialCommunityIcons } from '@expo/vector-icons';

// Días de la semana en formato claro
const WEEKDAYS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

export default function CalendarView({
  year,
  month,
  records,
  settings,
  onPrevMonth,
  onNextMonth,
  onSelectDay,
  onQuickApplyBrush,
  onBatchApply,
  onClearMonth,
}) {
  // Pincel activo seleccionado:
  // 'guardia' | 'guardiaCompleta' | 'special' | 'weekend' | 'overtime' | 'eraser'
  const [activeBrush, setActiveBrush] = useState('guardia');

  const totalDays = getDaysInMonth(year, month);
  const firstDayDate = new Date(year, month, 1);
  const firstDayOfWeek = (firstDayDate.getDay() + 6) % 7;

  // Celdas del calendario
  const cells = [];
  for (let i = 0; i < firstDayOfWeek; i++) {
    cells.push({ type: 'empty', key: `empty-${i}` });
  }

  for (let d = 1; d <= totalDays; d++) {
    const rec = records[d] || null;
    const isWk = isWeekendDay(year, month, d);
    const hasActivity =
      rec &&
      (rec.isGuardia ||
        rec.isGuardiaCompleta ||
        rec.isSpecialPay ||
        rec.overtimeHours > 0 ||
        (rec.isWeekend && isWk));

    cells.push({
      type: 'day',
      day: d,
      key: `day-${d}`,
      isWeekend: isWk,
      record: rec,
      hasActivity,
    });
  }

  const today = new Date();
  const isCurrentMonth = today.getFullYear() === year && today.getMonth() === month;
  const currentDay = isCurrentMonth ? today.getDate() : -1;

  const handleDayPress = (day) => {
    try {
      Vibration.vibrate(25);
    } catch (e) {}

    if (onQuickApplyBrush) {
      onQuickApplyBrush(day, activeBrush);
    }
  };

  const handleDayLongPress = (day) => {
    try {
      Vibration.vibrate(40);
    } catch (e) {}
    onSelectDay(day);
  };

  // Atajo: Fines de semana
  const handleBatchWeekends = () => {
    try { Vibration.vibrate(30); } catch (e) {}
    const weekends = [];
    for (let d = 1; d <= totalDays; d++) {
      if (isWeekendDay(year, month, d)) weekends.push(d);
    }
    const allMarked = weekends.every((d) => records[d] && records[d].isWeekend);
    if (onBatchApply) {
      onBatchApply(weekends, { isWeekend: !allMarked });
    }
  };

  // Atajo: Lunes a Viernes
  const handleBatchWorkDays = () => {
    try { Vibration.vibrate(30); } catch (e) {}
    const refDate = isCurrentMonth ? today : new Date(year, month, 1);
    const dayOfWeek = (refDate.getDay() + 6) % 7;
    const monday = new Date(refDate.getFullYear(), refDate.getMonth(), refDate.getDate() - dayOfWeek);

    const workDays = [];
    for (let i = 0; i < 5; i++) {
      const d = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i);
      if (d.getFullYear() === year && d.getMonth() === month) {
        workDays.push(d.getDate());
      }
    }

    if (workDays.length === 0) {
      for (let d = 1; d <= totalDays; d++) {
        if (!isWeekendDay(year, month, d)) {
          workDays.push(d);
          if (workDays.length === 5) break;
        }
      }
    }

    if (onBatchApply && workDays.length > 0) {
      onBatchApply(workDays, { isGuardia: true });
    }
  };

  const brushTools = [
    {
      id: 'guardia',
      emoji: '🛡️',
      label: settings?.guardDutyName || 'Regular',
      bg: COLORS.guardiaBg,
      accent: COLORS.guardia,
    },
    {
      id: 'guardiaCompleta',
      emoji: '⭐',
      label: settings?.fullGuardDutyName || 'Completa',
      bg: COLORS.guardiaCompletaBg,
      accent: COLORS.guardiaCompleta,
    },
    {
      id: 'special',
      emoji: '✨',
      label: settings?.specialPayName || 'Especial',
      bg: COLORS.specialBg,
      accent: COLORS.special,
    },
    {
      id: 'weekend',
      emoji: '🏖️',
      label: settings?.weekendName || 'Finde',
      bg: COLORS.weekendBg,
      accent: COLORS.weekend,
    },
    {
      id: 'overtime',
      emoji: '⏱️',
      label: '+1h Extra',
      bg: COLORS.overtimeBg,
      accent: COLORS.overtime,
    },
    {
      id: 'eraser',
      emoji: '🧹',
      label: 'Borrar',
      bg: COLORS.dangerBg,
      accent: COLORS.danger,
    },
  ];

  return (
    <View style={styles.container}>
      {/* 1. Selector de Mes */}
      <View style={styles.headerRow}>
        <TouchableOpacity style={styles.arrowBtn} onPress={onPrevMonth} activeOpacity={0.7}>
          <MaterialCommunityIcons name="chevron-left" size={24} color={COLORS.text} />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>
          {MONTH_NAMES[month]} {year}
        </Text>

        <TouchableOpacity style={styles.arrowBtn} onPress={onNextMonth} activeOpacity={0.7}>
          <MaterialCommunityIcons name="chevron-right" size={24} color={COLORS.text} />
        </TouchableOpacity>
      </View>

      {/* 2. Atajos rápidos en píldoras pastel */}
      <View style={styles.presetRow}>
        <TouchableOpacity
          style={[styles.presetBtn, styles.presetWeekend]}
          onPress={handleBatchWeekends}
          activeOpacity={0.75}
        >
          <Text style={styles.presetEmoji}>🏖️</Text>
          <Text style={[styles.presetText, { color: COLORS.weekend }]}>Fines de semana</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.presetBtn, styles.presetWorkweek]}
          onPress={handleBatchWorkDays}
          activeOpacity={0.75}
        >
          <Text style={styles.presetEmoji}>💼</Text>
          <Text style={[styles.presetText, { color: COLORS.primary }]}>Lunes a Viernes</Text>
        </TouchableOpacity>
      </View>

      {/* 3. Días de la semana */}
      <View style={styles.weekdaysRow}>
        {WEEKDAYS.map((w, idx) => (
          <View key={idx} style={styles.weekdayCell}>
            <Text style={[styles.weekdayText, (idx === 5 || idx === 6) && styles.weekendHeader]}>
              {w}
            </Text>
          </View>
        ))}
      </View>

      {/* 4. Grid de Días */}
      <View style={styles.grid}>
        {cells.map((cell) => {
          if (cell.type === 'empty') {
            return <View key={cell.key} style={styles.emptyCell} />;
          }

          const rec = cell.record;
          const hasGuardia = rec && rec.isGuardia;
          const hasFullGuardia = rec && rec.isGuardiaCompleta;
          const hasSpecial = rec && rec.isSpecialPay;
          const hasOvertime = rec && rec.overtimeHours > 0;
          const hasWeekendMark = rec && rec.isWeekend && cell.isWeekend;
          const isToday = cell.day === currentDay;

          let cellStyle = styles.dayCellDefault;
          if (hasFullGuardia) cellStyle = styles.dayCellFullGuard;
          else if (hasGuardia) cellStyle = styles.dayCellGuard;
          else if (hasSpecial) cellStyle = styles.dayCellSpecial;
          else if (hasWeekendMark) cellStyle = styles.dayCellWeekendMark;
          else if (cell.isWeekend) cellStyle = styles.dayCellWeekend;

          return (
            <TouchableOpacity
              key={cell.key}
              style={[
                styles.dayCell,
                cellStyle,
                isToday && styles.dayCellToday,
              ]}
              onPress={() => handleDayPress(cell.day)}
              onLongPress={() => handleDayLongPress(cell.day)}
              activeOpacity={0.65}
              delayPressIn={0}
              delayLongPress={220}
            >
              <Text
                style={[
                  styles.dayNumber,
                  isToday && styles.dayNumberToday,
                  cell.hasActivity && styles.dayNumberActive,
                ]}
              >
                {cell.day}
              </Text>

              <View style={styles.badgeBox}>
                {hasFullGuardia ? (
                  <Text style={styles.iconBadgeText}>⭐</Text>
                ) : hasGuardia ? (
                  <Text style={styles.iconBadgeText}>🛡️</Text>
                ) : hasSpecial ? (
                  <Text style={styles.iconBadgeText}>✨</Text>
                ) : hasWeekendMark ? (
                  <Text style={styles.iconBadgeText}>🏖️</Text>
                ) : null}

                {hasOvertime && (
                  <Text style={styles.overtimeText}>+{rec.overtimeHours}h</Text>
                )}
              </View>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* 5. Paleta de Herramientas con Mosaicos Pastel estilo Payment List de Figma */}
      <View style={styles.paletteContainer}>
        <Text style={styles.paletteTitle}>ELIGE QUÉ QUIERES MARCAR Y TOCA LOS DÍAS</Text>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.paletteScroll}
        >
          {brushTools.map((tool) => {
            const isSelected = activeBrush === tool.id;
            return (
              <TouchableOpacity
                key={tool.id}
                style={styles.toolTileItem}
                onPress={() => {
                  try { Vibration.vibrate(15); } catch (e) {}
                  setActiveBrush(tool.id);
                }}
                activeOpacity={0.75}
              >
                <View
                  style={[
                    styles.toolIconBox,
                    { backgroundColor: tool.bg },
                    isSelected && {
                      borderColor: tool.accent,
                      borderWidth: 2,
                      transform: [{ scale: 1.04 }],
                    },
                  ]}
                >
                  <Text style={styles.toolEmoji}>{tool.emoji}</Text>
                </View>
                <Text
                  style={[
                    styles.toolLabel,
                    isSelected && { color: tool.accent, fontWeight: '900' },
                  ]}
                  numberOfLines={1}
                >
                  {tool.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.surface,
    borderRadius: 22,
    marginHorizontal: 16,
    marginVertical: 8,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  arrowBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.surfaceLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '900',
    color: COLORS.text,
    letterSpacing: -0.3,
  },
  presetRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },
  presetBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 9,
    paddingHorizontal: 10,
    borderRadius: 14,
    gap: 6,
  },
  presetWeekend: {
    backgroundColor: COLORS.weekendBg,
  },
  presetWorkweek: {
    backgroundColor: COLORS.primaryBg,
  },
  presetEmoji: {
    fontSize: 14,
  },
  presetText: {
    fontSize: 12,
    fontWeight: '800',
  },
  weekdaysRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingBottom: 8,
    marginBottom: 8,
  },
  weekdayCell: {
    flex: 1,
    alignItems: 'center',
  },
  weekdayText: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.textMuted,
  },
  weekendHeader: {
    color: COLORS.weekend,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  emptyCell: {
    width: '14.28%',
    height: 52,
  },
  dayCell: {
    width: '14.28%',
    height: 52,
    padding: 3,
    borderWidth: 1,
    borderRadius: 12,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dayCellDefault: {
    backgroundColor: '#F9FAFC',
    borderColor: '#FFFFFF',
  },
  dayCellWeekend: {
    backgroundColor: '#FFF5F9',
    borderColor: '#FFFFFF',
  },
  dayCellGuard: {
    backgroundColor: COLORS.guardiaBg,
    borderColor: '#7DD3FC',
  },
  dayCellFullGuard: {
    backgroundColor: COLORS.guardiaCompletaBg,
    borderColor: '#C4B5FD',
  },
  dayCellSpecial: {
    backgroundColor: COLORS.specialBg,
    borderColor: '#FDBA74',
  },
  dayCellWeekendMark: {
    backgroundColor: COLORS.weekendBg,
    borderColor: '#F9A8D4',
  },
  dayCellToday: {
    borderColor: COLORS.primary,
    borderWidth: 2,
  },
  dayNumber: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  dayNumberToday: {
    color: COLORS.primary,
    fontWeight: '900',
  },
  dayNumberActive: {
    color: COLORS.text,
    fontWeight: '900',
  },
  badgeBox: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBadgeText: {
    fontSize: 14,
    lineHeight: 16,
  },
  overtimeText: {
    fontSize: 9,
    fontWeight: '900',
    color: COLORS.overtime,
  },
  paletteContainer: {
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  paletteTitle: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.textMuted,
    letterSpacing: 0.6,
    marginBottom: 10,
  },
  paletteScroll: {
    flexDirection: 'row',
    gap: 12,
    paddingVertical: 2,
    paddingHorizontal: 2,
  },
  toolTileItem: {
    alignItems: 'center',
    width: 64,
  },
  toolIconBox: {
    width: 48,
    height: 48,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: 'transparent',
    marginBottom: 5,
  },
  toolEmoji: {
    fontSize: 20,
  },
  toolLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
});
