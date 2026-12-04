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
import {
  HeaderChevronLeftVector,
  HeaderChevronRightVector,
  ShieldVectorIcon,
  StarBadgeVectorIcon,
  SpecialSparkVectorIcon,
  WeekendSunVectorIcon,
  OvertimeBoltVectorIcon,
  EraserVectorIcon,
} from './FigmaVectors';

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
      renderIcon: () => <ShieldVectorIcon size={30} color="#2E66F5" />,
      accent: '#2E66F5',
    },
    {
      id: 'guardiaCompleta',
      label: settings?.fullGuardDutyName || 'Completa',
      renderIcon: () => <StarBadgeVectorIcon size={30} color="#7A1CF7" />,
      accent: '#7A1CF7',
    },
    {
      id: 'special',
      label: settings?.specialPayName || 'Especial',
      renderIcon: () => <SpecialSparkVectorIcon size={30} color="#F04438" />,
      accent: '#F04438',
    },
    {
      id: 'weekend',
      label: settings?.weekendName || 'Finde',
      renderIcon: () => <WeekendSunVectorIcon size={30} color="#EC38BC" />,
      accent: '#EC38BC',
    },
    {
      id: 'overtime',
      label: '+1h Extra',
      renderIcon: () => <OvertimeBoltVectorIcon size={30} color="#FDB022" />,
      accent: '#D97706',
    },
    {
      id: 'eraser',
      label: 'Borrar',
      renderIcon: () => <EraserVectorIcon size={30} color="#52C41A" />,
      accent: '#18C97E',
    },
  ];

  return (
    <View style={styles.sectionWrapper}>
      {/* Tarjeta de Calendario */}
      <View style={styles.calendarCard}>
        {/* Selector de Mes con botones circulares Figma */}
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.arrowBtn} onPress={onPrevMonth} activeOpacity={0.7}>
            <HeaderChevronLeftVector size={18} color={COLORS.text} />
          </TouchableOpacity>

          <Text style={styles.headerTitle}>
            {MONTH_NAMES[month]} {year}
          </Text>

          <TouchableOpacity style={styles.arrowBtn} onPress={onNextMonth} activeOpacity={0.7}>
            <HeaderChevronRightVector size={18} color={COLORS.text} />
          </TouchableOpacity>
        </View>

        {/* Píldoras rápidas */}
        <View style={styles.presetRow}>
          <TouchableOpacity
            style={[styles.presetBtn, { backgroundColor: '#FDF2F8' }]}
            onPress={handleBatchWeekends}
            activeOpacity={0.75}
          >
            <WeekendSunVectorIcon size={15} color="#EC38BC" />
            <Text style={[styles.presetText, { color: '#EC38BC' }]}>Fines de semana</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.presetBtn, { backgroundColor: COLORS.primaryBg }]}
            onPress={handleBatchWorkDays}
            activeOpacity={0.75}
          >
            <ShieldVectorIcon size={15} color={COLORS.primary} />
            <Text style={[styles.presetText, { color: COLORS.primary }]}>Lunes a Viernes</Text>
          </TouchableOpacity>
        </View>

        {/* Cabecera Días */}
        <View style={styles.weekdaysRow}>
          {WEEKDAYS.map((w, idx) => (
            <View key={idx} style={styles.weekdayCell}>
              <Text style={[styles.weekdayText, (idx === 5 || idx === 6) && styles.weekendHeader]}>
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
            else if (hasOvertime) cellStyle = styles.dayCellOvertime;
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
                    <StarBadgeVectorIcon size={20} color="#6D12EB" />
                  ) : hasGuardia ? (
                    <ShieldVectorIcon size={20} color="#1D54E8" />
                  ) : hasSpecial ? (
                    <SpecialSparkVectorIcon size={20} color="#E03125" />
                  ) : hasWeekendMark ? (
                    <WeekendSunVectorIcon size={20} color="#D91FA6" />
                  ) : hasOvertime ? (
                    <OvertimeBoltVectorIcon size={18} color="#D97706" />
                  ) : null}

                  {hasOvertime && (
                    <Text style={styles.overtimeText}>+{rec.overtimeHours}h</Text>
                  )}
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* Paleta estilo "Payment List" de Figma abajo del calendario */}
      <View style={styles.paymentListBlock}>
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>Elige qué marcar</Text>
          <Text style={styles.sectionHint}>1 toque en el día</Text>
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
                    isSelected && [
                      styles.toolIconBoxActive,
                      { borderColor: COLORS.primary },
                    ],
                  ]}
                >
                  {tool.renderIcon()}
                </View>
                <Text
                  style={[
                    styles.toolLabel,
                    isSelected && { color: COLORS.primary, fontWeight: '800' },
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
  sectionWrapper: {
    paddingTop: 10,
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
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.text,
  },
  sectionHint: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.primary,
  },
  paletteScroll: {
    flexDirection: 'row',
    gap: 14,
    paddingHorizontal: 2,
  },
  toolTileItem: {
    alignItems: 'center',
    width: 68,
  },
  toolIconBox: {
    width: 60,
    height: 60,
    borderRadius: 18,
    backgroundColor: '#EDEDF6',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
    marginBottom: 6,
  },
  toolIconBoxActive: {
    backgroundColor: '#E8DCFF',
  },
  toolLabel: {
    fontSize: 11.5,
    fontWeight: '700',
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  calendarCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    marginHorizontal: 16,
    padding: 16,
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
    backgroundColor: '#F5F5FA',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.text,
    letterSpacing: -0.2,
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
    borderRadius: 12,
    gap: 6,
  },
  presetText: {
    fontSize: 12,
    fontWeight: '700',
  },
  weekdaysRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F1F7',
    paddingBottom: 8,
    marginBottom: 8,
  },
  weekdayCell: {
    flex: 1,
    alignItems: 'center',
  },
  weekdayText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
  weekendHeader: {
    color: '#EC38BC',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  emptyCell: {
    width: '14.28%',
    height: 56,
  },
  dayCell: {
    width: '14.28%',
    height: 56,
    padding: 3,
    borderWidth: 1,
    borderRadius: 12,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dayCellDefault: {
    backgroundColor: '#F6F6FB',
    borderColor: '#FFFFFF',
  },
  dayCellWeekend: {
    backgroundColor: '#FCECF6',
    borderColor: '#FFFFFF',
  },
  dayCellGuard: {
    backgroundColor: '#D6E6FF',
    borderColor: '#2E66F5',
    borderWidth: 1.5,
  },
  dayCellFullGuard: {
    backgroundColor: '#E5D4FF',
    borderColor: '#7A1CF7',
    borderWidth: 1.5,
  },
  dayCellSpecial: {
    backgroundColor: '#FFDAD6',
    borderColor: '#F04438',
    borderWidth: 1.5,
  },
  dayCellWeekendMark: {
    backgroundColor: '#FAD4EE',
    borderColor: '#EC38BC',
    borderWidth: 1.5,
  },
  dayCellOvertime: {
    backgroundColor: '#FDE8C4',
    borderColor: '#D97706',
    borderWidth: 1.5,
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
  overtimeText: {
    fontSize: 9,
    fontWeight: '900',
    color: '#D97706',
  },
});
