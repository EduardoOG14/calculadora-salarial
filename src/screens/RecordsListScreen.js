import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS, SHADOWS, TABULAR_NUMS } from '../constants/theme';
import {
  MONTH_NAMES,
  calculateSalary,
  formatUSD,
  formatVES,
  generateShareText,
} from '../utils/calculator';
import { shareSalaryText, confirmAction } from '../utils/platformActions';
import DayModal from '../components/DayModal';
import { FigmaHeaderGradient, FigmaStatCardBackground } from '../components/FigmaVectors';

export default function RecordsListScreen({
  settings,
  year,
  month,
  records,
  bcvRate = 0,
  onClearMonth,
  onSaveDay,
  onSelectDay,
  theme = COLORS,
}) {
  const [editingDay, setEditingDay] = useState(null);
  const calculation = calculateSalary(settings, records, year, month);
  const items = calculation.dailyBreakdown;

  const handleClear = () => {
    confirmAction(
      'Borrar todo el mes',
      `¿Deseas borrar todas las guardias de ${MONTH_NAMES[month]} ${year}?`,
      'Sí, borrar todo',
      () => onClearMonth(year, month)
    );
  };

  const handleShareWhatsApp = async () => {
    try {
      const text = generateShareText(calculation, settings, year, month, bcvRate);
      await shareSalaryText(text, `Resumen de guardias - ${MONTH_NAMES[month]} ${year}`);
    } catch (e) {
      console.log('Error compartiendo:', e);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Cabecera con degradado y orbGlow Figma */}
      <View style={styles.heroHeader}>
        <FigmaHeaderGradient height={180} />

        <View style={styles.headerRow}>
          <View>
            <Text style={styles.title}>Días trabajados</Text>
            <Text style={styles.subtitle}>
              {MONTH_NAMES[month]} {year} · {items.length} {items.length === 1 ? 'registro' : 'registros'}
            </Text>
          </View>

          <View style={styles.headerActions}>
            <TouchableOpacity
              style={styles.circleHeaderBtn}
              onPress={handleShareWhatsApp}
              activeOpacity={0.75}
            >
              <MaterialCommunityIcons name="export-variant" size={18} color="#FFFFFF" />
            </TouchableOpacity>

            {items.length > 0 && (
              <TouchableOpacity
                style={styles.circleHeaderBtn}
                onPress={handleClear}
                activeOpacity={0.75}
              >
                <MaterialCommunityIcons name="trash-can-outline" size={18} color="#FFFFFF" />
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>

      {/* Contenedor principal */}
      <View style={[styles.sheetBody, { backgroundColor: theme.background }]}>
        <View style={styles.statCardsRow}>
          <View
            style={[
              styles.statCard,
              theme.isDark && { borderWidth: 1, borderColor: '#362B66' },
            ]}
          >
            <FigmaStatCardBackground variant="midnight" />
            <Text style={styles.statCardLabel}>
              Pago día 1 ({calculation.firstCutPercent}%)
            </Text>
            <Text style={styles.statCardUSD}>{formatUSD(calculation.firstCutTotal)}</Text>
            {bcvRate > 0 && (
              <Text style={styles.statCardVES}>{formatVES(calculation.firstCutTotal * bcvRate)}</Text>
            )}
          </View>

          <View style={styles.statCard}>
            <FigmaStatCardBackground variant="violet" />
            <Text style={styles.statCardLabel}>
              Pago día 15 ({calculation.secondCutPercent}%)
            </Text>
            <Text style={styles.statCardUSD}>{formatUSD(calculation.secondCutTotal)}</Text>
            {bcvRate > 0 && (
              <Text style={styles.statCardVES}>{formatVES(calculation.secondCutTotal * bcvRate)}</Text>
            )}
          </View>
        </View>

        <TouchableOpacity
          style={[styles.whatsAppBtn, { backgroundColor: theme.whatsapp }]}
          onPress={handleShareWhatsApp}
          activeOpacity={0.85}
        >
          <MaterialCommunityIcons name="whatsapp" size={18} color="#FFFFFF" />
          <Text style={styles.whatsAppTitle}>Enviar reporte por WhatsApp</Text>
        </TouchableOpacity>

        {/* Lista cronológica */}
        {items.length === 0 ? (
          <View style={styles.emptyBox}>
            <View
              style={[
                styles.emptyIconCircle,
                { backgroundColor: theme.surfaceLight, borderColor: theme.border },
              ]}
            >
              <MaterialCommunityIcons
                name="calendar-blank-outline"
                size={24}
                color={theme.primaryText}
              />
            </View>
            <Text style={[styles.emptyTitle, { color: theme.text }]}>Sin guardias este mes</Text>
            <Text style={[styles.emptySub, { color: theme.textSecondary }]}>
              Toca los días en Inicio para marcar guardias en un toque.
            </Text>
            {onSelectDay && (
              <TouchableOpacity
                style={[styles.goToCalendarBtn, { backgroundColor: theme.primary }]}
                onPress={() => onSelectDay(1)}
                activeOpacity={0.85}
              >
                <Text style={styles.goToCalendarText}>Ir al calendario</Text>
              </TouchableOpacity>
            )}
          </View>
        ) : (
          <FlatList
            data={items}
            keyExtractor={(item) => String(item.day)}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[
                  styles.dayCard,
                  {
                    backgroundColor: theme.surfaceCard,
                    borderColor: theme.border,
                  },
                ]}
                onPress={() => setEditingDay(item.day)}
                activeOpacity={0.75}
              >
                <View style={[styles.dayBadge, { backgroundColor: theme.surfaceLight }]}>
                  <Text style={[styles.dayBadgeText, { color: theme.primaryText }]}>
                    {item.day}
                  </Text>
                </View>

                <View style={styles.dayInfo}>
                  <Text style={[styles.dayOfWeekText, { color: theme.text }]}>
                    {item.fullDayOfWeek}
                  </Text>

                  <View style={styles.tagsRow}>
                    {item.isGuardia && (
                      <View style={[styles.tagChip, { backgroundColor: theme.guardiaBg }]}>
                        <View style={[styles.tagDot, { backgroundColor: theme.guardia }]} />
                        <Text style={[styles.tagText, { color: theme.guardia }]}>
                          {settings?.guardDutyName || 'Regular'}
                        </Text>
                      </View>
                    )}

                    {item.isGuardiaCompleta && (
                      <View style={[styles.tagChip, { backgroundColor: theme.guardiaCompletaBg }]}>
                        <View style={[styles.tagDot, { backgroundColor: theme.guardiaCompleta }]} />
                        <Text style={[styles.tagText, { color: theme.guardiaCompleta }]}>
                          {settings?.fullGuardDutyName || 'Completa'}
                        </Text>
                      </View>
                    )}

                    {item.isSpecialPay && (
                      <View style={[styles.tagChip, { backgroundColor: theme.specialBg }]}>
                        <View style={[styles.tagDot, { backgroundColor: theme.special }]} />
                        <Text style={[styles.tagText, { color: theme.special }]}>
                          {settings?.specialPayName || 'Especial'}
                        </Text>
                      </View>
                    )}

                    {item.overtimeHours > 0 && (
                      <View style={[styles.tagChip, { backgroundColor: theme.overtimeBg }]}>
                        <View style={[styles.tagDot, { backgroundColor: theme.overtime }]} />
                        <Text style={[styles.tagText, { color: theme.overtime }]}>
                          +{item.overtimeHours}h
                        </Text>
                      </View>
                    )}

                    {item.isWeekend && (
                      <View style={[styles.tagChip, { backgroundColor: theme.weekendBg }]}>
                        <View style={[styles.tagDot, { backgroundColor: theme.weekend }]} />
                        <Text style={[styles.tagText, { color: theme.weekend }]}>Finde</Text>
                      </View>
                    )}
                  </View>

                  {item.notes && item.notes.trim().length > 0 && (
                    <Text style={[styles.notesText, { color: theme.textSecondary }]} numberOfLines={1}>
                      {item.notes}
                    </Text>
                  )}
                </View>

                <View style={styles.dayAmountCol}>
                  <Text style={[styles.dayUSD, { color: theme.success }]}>
                    +{formatUSD(item.totalDayExtra)}
                  </Text>
                  {bcvRate > 0 && (
                    <Text style={[styles.dayVES, { color: theme.textSecondary }]}>
                      +{formatVES(item.totalDayExtra * bcvRate)}
                    </Text>
                  )}
                </View>
              </TouchableOpacity>
            )}
          />
        )}
      </View>

      {editingDay && (
        <DayModal
          visible={!!editingDay}
          day={editingDay}
          month={month}
          year={year}
          initialRecord={records[editingDay] || null}
          settings={settings}
          onClose={() => setEditingDay(null)}
          onSave={(dayData) => {
            if (onSaveDay) onSaveDay(year, month, editingDay, dayData);
          }}
          theme={theme}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  heroHeader: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 36,
    position: 'relative',
    overflow: 'hidden',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  subtitle: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 2,
    fontWeight: '400',
    ...TABULAR_NUMS,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  circleHeaderBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sheetBody: {
    flex: 1,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    marginTop: -20,
    paddingTop: 16,
  },
  statCardsRow: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 16,
  },
  statCard: {
    flex: 1,
    borderRadius: 16,
    padding: 16,
    overflow: 'hidden',
    ...SHADOWS.floating,
  },
  statCardLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: 'rgba(255, 255, 255, 0.86)',
  },
  statCardUSD: {
    fontSize: 19,
    fontWeight: '600',
    color: '#FFFFFF',
    marginTop: 4,
    ...TABULAR_NUMS,
  },
  statCardVES: {
    fontSize: 11,
    fontWeight: '400',
    color: 'rgba(255, 255, 255, 0.82)',
    marginTop: 2,
    ...TABULAR_NUMS,
  },
  whatsAppBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 16,
    marginTop: 12,
    marginBottom: 8,
    height: 44,
    borderRadius: 12,
    gap: 8,
    ...SHADOWS.card,
  },
  whatsAppTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 24,
    gap: 8,
  },
  dayCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    justifyContent: 'space-between',
    ...SHADOWS.card,
  },
  dayBadge: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dayBadgeText: {
    fontSize: 14,
    fontWeight: '600',
    ...TABULAR_NUMS,
  },
  dayInfo: {
    flex: 1,
    paddingHorizontal: 12,
  },
  dayOfWeekText: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
  },
  tagChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    gap: 4,
  },
  tagDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  tagText: {
    fontSize: 12,
    fontWeight: '500',
    ...TABULAR_NUMS,
  },
  notesText: {
    fontSize: 12,
    marginTop: 4,
  },
  dayAmountCol: {
    alignItems: 'flex-end',
    minWidth: 76,
  },
  dayUSD: {
    fontSize: 14,
    fontWeight: '600',
    ...TABULAR_NUMS,
  },
  dayVES: {
    fontSize: 12,
    marginTop: 2,
    fontWeight: '400',
    ...TABULAR_NUMS,
  },
  emptyBox: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
    paddingBottom: 32,
  },
  emptyIconCircle: {
    width: 56,
    height: 56,
    borderRadius: 16,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  emptySub: {
    fontSize: 13,
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 20,
  },
  goToCalendarBtn: {
    paddingHorizontal: 20,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 16,
    ...SHADOWS.purpleGlow,
  },
  goToCalendarText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});
