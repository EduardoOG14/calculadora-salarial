import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Vibration,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS, SHADOWS, TABULAR_NUMS } from '../constants/theme';
import {
  MONTH_NAMES,
  getDaysInMonth,
  isWeekendDay,
} from '../utils/calculator';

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
  theme = COLORS,
}) {
  const [activeBrush, setActiveBrush] = useState('guardia');

  const totalDays = getDaysInMonth(year, month);
  const firstDayDate = new Date(year, month, 1);
  const firstDayOfWeek = (firstDayDate.getDay() + 6) % 7;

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
      label: settings?.guardDutyName || 'Regular',
      icon: 'shield-outline',
      dotColor: theme.guardia,
    },
    {
      id: 'guardiaCompleta',
      label: settings?.fullGuardDutyName || 'Completa',
      icon: 'star-circle-outline',
      dotColor: theme.guardiaCompleta,
    },
    {
      id: 'special',
      label: settings?.specialPayName || 'Especial',
      icon: 'cash-plus',
      dotColor: theme.special,
    },
    {
      id: 'weekend',
      label: settings?.weekendName || 'Finde',
      icon: 'weather-sunny',
      dotColor: theme.weekend,
    },
    {
      id: 'overtime',
      label: '+1h Extra',
      icon: 'clock-plus-outline',
      dotColor: theme.overtime,
    },
    {
      id: 'eraser',
      label: 'Borrar',
      icon: 'eraser',
      dotColor: theme.textMuted,
    },
  ];

  return (
    <View style={styles.sectionWrapper}>
      {/* Tarjeta de Calendario */}
      <View
        style={[
          styles.calendarCard,
          {
            backgroundColor: theme.surfaceCard,
            borderColor: theme.border,
            borderWidth: theme.isDark ? 1 : 0,
          },
          SHADOWS.card,
        ]}
      >
        {/* Selector de Mes */}
        <View style={styles.headerRow}>
          <TouchableOpacity
            style={[
              styles.arrowBtn,
              { backgroundColor: theme.surfaceLight, borderColor: theme.border },
            ]}
            onPress={onPrevMonth}
            activeOpacity={0.7}
          >
            <MaterialCommunityIcons name="chevron-left" size={18} color={theme.text} />
          </TouchableOpacity>

          <Text style={[styles.headerTitle, { color: theme.text }]}>
            {MONTH_NAMES[month]} {year}
          </Text>

          <TouchableOpacity
            style={[
              styles.arrowBtn,
              { backgroundColor: theme.surfaceLight, borderColor: theme.border },
            ]}
            onPress={onNextMonth}
            activeOpacity={0.7}
          >
            <MaterialCommunityIcons name="chevron-right" size={18} color={theme.text} />
          </TouchableOpacity>
        </View>

        {/* Píldoras rápidas */}
        <View style={styles.presetRow}>
          <TouchableOpacity
            style={[
              styles.presetBtn,
              { backgroundColor: theme.surfaceLight, borderColor: theme.border },
            ]}
            onPress={handleBatchWeekends}
            activeOpacity={0.75}
          >
            <View style={[styles.presetDot, { backgroundColor: theme.weekend }]} />
            <Text style={[styles.presetText, { color: theme.textSecondary }]}>
              Fines de semana
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.presetBtn,
              { backgroundColor: theme.surfaceLight, borderColor: theme.border },
            ]}
            onPress={handleBatchWorkDays}
            activeOpacity={0.75}
          >
            <View style={[styles.presetDot, { backgroundColor: theme.guardia }]} />
            <Text style={[styles.presetText, { color: theme.textSecondary }]}>
              Lunes a viernes
            </Text>
          </TouchableOpacity>
        </View>

        {/* Cabecera Días */}
        <View style={[styles.weekdaysRow, { borderBottomColor: theme.border }]}>
          {WEEKDAYS.map((w, idx) => (
            <View key={idx} style={styles.weekdayCell}>
              <Text
                style={[
                  styles.weekdayText,
                  { color: theme.textMuted },
                  (idx === 5 || idx === 6) && { color: theme.weekend },
                ]}
              >
                {w}
              </Text>
            </View>
          ))}
        </View>

        {/* Grid */}
        <View style={styles.grid}>
          {cells.map((cell) => {
            if (cell.type === 'empty') {
              return <View key={cell.key} style={styles.emptyCell} />;
            }

            const rec = cell.record;
            const hasGuardia = !!(rec && rec.isGuardia);
            const hasFullGuardia = !!(rec && rec.isGuardiaCompleta);
            const hasSpecial = !!(rec && rec.isSpecialPay);
            const hasOvertime = !!(rec && rec.overtimeHours > 0);
            const hasWeekendMark = !!(rec && rec.isWeekend && cell.isWeekend);
            const isToday = cell.day === currentDay;

            let bg = theme.calDefaultBg;
            let border = theme.calDefaultBorder;

            if (hasFullGuardia) {
              bg = theme.calFullGuardBg;
              border = theme.calFullGuardBorder;
            } else if (hasGuardia) {
              bg = theme.calGuardBg;
              border = theme.calGuardBorder;
            } else if (hasSpecial) {
              bg = theme.calSpecialBg;
              border = theme.calSpecialBorder;
            } else if (hasWeekendMark) {
              bg = theme.calWeekendMarkBg;
              border = theme.calWeekendMarkBorder;
            } else if (hasOvertime) {
              bg = theme.calOvertimeBg;
              border = theme.calOvertimeBorder;
            } else if (cell.isWeekend) {
              bg = theme.calWeekendBg;
              border = theme.calWeekendBorder;
            }

            const activeDots = [];
            if (hasGuardia) activeDots.push({ key: 'g', color: theme.guardia });
            if (hasFullGuardia) activeDots.push({ key: 'fc', color: theme.guardiaCompleta });
            if (hasSpecial) activeDots.push({ key: 'sp', color: theme.special });
            if (hasWeekendMark) activeDots.push({ key: 'wk', color: theme.weekend });
            if (hasOvertime && activeDots.length === 0) {
              activeDots.push({ key: 'ot', color: theme.overtime });
            }

            return (
              <TouchableOpacity
                key={cell.key}
                style={[
                  styles.dayCell,
                  {
                    backgroundColor: bg,
                    borderColor: isToday ? theme.primaryText : border,
                    borderWidth: isToday ? 1.5 : 1,
                  },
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
                    { color: theme.textSecondary },
                    isToday && { color: theme.primaryText, fontWeight: '600' },
                    cell.hasActivity && { color: theme.text, fontWeight: '600' },
                  ]}
                >
                  {cell.day}
                </Text>

                <View style={styles.dotsRow}>
                  {activeDots.map((dot) => (
                    <View
                      key={dot.key}
                      style={[styles.categoryDot, { backgroundColor: dot.color }]}
                    />
                  ))}
                  {hasOvertime && (
                    <Text style={[styles.overtimeText, { color: theme.overtime }]}>
                      +{rec.overtimeHours}h
                    </Text>
                  )}
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* Pinceles de 1 toque debajo del calendario */}
      <View style={styles.paymentListBlock}>
        <View style={styles.sectionHeaderRow}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Elige qué marcar</Text>
          <Text style={[styles.sectionHint, { color: theme.textMuted }]}>1 toque en el día</Text>
        </View>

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
                    {
                      backgroundColor: isSelected ? theme.primaryBg : theme.surfaceCard,
                      borderColor: isSelected ? theme.primaryText : theme.border,
                    },
                  ]}
                >
                  <MaterialCommunityIcons
                    name={tool.icon}
                    size={20}
                    color={isSelected ? theme.primaryText : theme.textSecondary}
                  />
                  <View
                    style={[
                      styles.toolDotBadge,
                      {
                        backgroundColor: tool.dotColor,
                        borderColor: isSelected ? theme.primaryBg : theme.surfaceCard,
                      },
                    ]}
                  />
                </View>
                <Text
                  style={[
                    styles.toolLabel,
                    { color: theme.textSecondary },
                    isSelected && { color: theme.primaryText, fontWeight: '600' },
                  ]}
                  numberOfLines={2}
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
  sectionWrapper: {
    paddingTop: 12,
  },
  paymentListBlock: {
    paddingHorizontal: 16,
    marginTop: 16,
    marginBottom: 8,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '600',
  },
  sectionHint: {
    fontSize: 12,
    fontWeight: '400',
  },
  paletteScroll: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 4,
  },
  toolTileItem: {
    alignItems: 'center',
    width: 72,
  },
  toolIconBox: {
    width: 56,
    height: 56,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    marginBottom: 8,
    position: 'relative',
  },
  toolDotBadge: {
    position: 'absolute',
    bottom: 6,
    right: 6,
    width: 8,
    height: 8,
    borderRadius: 4,
    borderWidth: 1,
  },
  toolLabel: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '500',
    textAlign: 'center',
  },
  calendarCard: {
    borderRadius: 16,
    borderWidth: 1,
    marginHorizontal: 16,
    padding: 16,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  arrowBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  presetRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  presetBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 8,
    borderRadius: 10,
    borderWidth: 1,
    gap: 8,
  },
  presetDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  presetText: {
    fontSize: 12,
    fontWeight: '500',
  },
  weekdaysRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    paddingBottom: 8,
    marginBottom: 8,
  },
  weekdayCell: {
    flex: 1,
    alignItems: 'center',
  },
  weekdayText: {
    fontSize: 12,
    fontWeight: '500',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  emptyCell: {
    width: '14.285%',
    minHeight: 48,
  },
  dayCell: {
    width: '13.485%',
    marginHorizontal: '0.4%',
    marginBottom: 4,
    minHeight: 48,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 6,
    paddingHorizontal: 2,
  },
  dayNumber: {
    fontSize: 13,
    fontWeight: '500',
    ...TABULAR_NUMS,
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    minHeight: 12,
  },
  categoryDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  overtimeText: {
    fontSize: 10,
    fontWeight: '600',
    marginLeft: 2,
    ...TABULAR_NUMS,
  },
});
