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
      {/* Encabezado compacto */}
      <View
        style={[
          styles.topBar,
          {
            backgroundColor: theme.headerBg,
            borderBottomColor: theme.border,
          },
        ]}
      >
        <View>
          <Text style={[styles.title, { color: theme.headerText }]}>Días trabajados</Text>
          <Text style={[styles.subtitle, { color: theme.headerSubText }]}>
            {MONTH_NAMES[month]} {year} · {items.length} {items.length === 1 ? 'registro' : 'registros'}
          </Text>
        </View>

        <View style={styles.headerActions}>
          <TouchableOpacity
            style={[
              styles.iconHeaderBtn,
              { backgroundColor: theme.headerBtnBg, borderColor: theme.headerBtnBorder },
            ]}
            onPress={handleShareWhatsApp}
            activeOpacity={0.75}
          >
            <MaterialCommunityIcons name="export-variant" size={18} color={theme.headerText} />
          </TouchableOpacity>

          {items.length > 0 && (
            <TouchableOpacity
              style={[
                styles.iconHeaderBtn,
                { backgroundColor: theme.headerBtnBg, borderColor: theme.headerBtnBorder },
              ]}
              onPress={handleClear}
              activeOpacity={0.75}
            >
              <MaterialCommunityIcons name="trash-can-outline" size={18} color={theme.danger} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Contenido principal */}
      <View style={styles.body}>
        <View style={styles.statCardsRow}>
          <View
            style={[
              styles.statCard,
              { backgroundColor: theme.surfaceCard, borderColor: theme.border },
              !theme.isDark && SHADOWS.card,
            ]}
          >
            <Text style={[styles.statCardLabel, { color: theme.textSecondary }]}>
              Pago día 1 ({calculation.firstCutPercent}%)
            </Text>
            <Text style={[styles.statCardUSD, { color: theme.text }]}>
              {formatUSD(calculation.firstCutTotal)}
            </Text>
            {bcvRate > 0 && (
              <Text style={[styles.statCardVES, { color: theme.textMuted }]}>
                {formatVES(calculation.firstCutTotal * bcvRate)}
              </Text>
            )}
          </View>

          <View
            style={[
              styles.statCard,
              { backgroundColor: theme.surfaceCard, borderColor: theme.border },
              !theme.isDark && SHADOWS.card,
            ]}
          >
            <Text style={[styles.statCardLabel, { color: theme.textSecondary }]}>
              Pago día 15 ({calculation.secondCutPercent}%)
            </Text>
            <Text style={[styles.statCardUSD, { color: theme.text }]}>
              {formatUSD(calculation.secondCutTotal)}
            </Text>
            {bcvRate > 0 && (
              <Text style={[styles.statCardVES, { color: theme.textMuted }]}>
                {formatVES(calculation.secondCutTotal * bcvRate)}
              </Text>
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
                color={theme.textMuted}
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
                  !theme.isDark && SHADOWS.card,
                ]}
                onPress={() => setEditingDay(item.day)}
                activeOpacity={0.75}
              >
                <View style={[styles.dayBadge, { backgroundColor: theme.surfaceLight }]}>
                  <Text style={[styles.dayBadgeText, { color: theme.text }]}>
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
                    <Text style={[styles.notesText, { color: theme.textMuted }]} numberOfLines={1}>
                      {item.notes}
                    </Text>
                  )}
                </View>

                <View style={styles.dayAmountCol}>
                  <Text style={[styles.dayUSD, { color: theme.success }]}>
                    +{formatUSD(item.totalDayExtra)}
                  </Text>
                  {bcvRate > 0 && (
                    <Text style={[styles.dayVES, { color: theme.textMuted }]}>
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
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
  },
  subtitle: {
    fontSize: 12,
    fontWeight: '400',
    marginTop: 2,
    ...TABULAR_NUMS,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  iconHeaderBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  body: {
    flex: 1,
    paddingTop: 16,
  },
  statCardsRow: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 16,
  },
  statCard: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 1,
    padding: 16,
  },
  statCardLabel: {
    fontSize: 12,
    fontWeight: '500',
  },
  statCardUSD: {
    fontSize: 20,
    fontWeight: '600',
    marginTop: 4,
    ...TABULAR_NUMS,
  },
  statCardVES: {
    fontSize: 12,
    fontWeight: '400',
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
    borderRadius: 10,
    gap: 8,
  },
  whatsAppTitle: {
    fontSize: 14,
    fontWeight: '500',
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
    borderRadius: 12,
    borderWidth: 1,
    justifyContent: 'space-between',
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
    fontWeight: '500',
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
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 16,
  },
  goToCalendarText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#FFFFFF',
  },
});
