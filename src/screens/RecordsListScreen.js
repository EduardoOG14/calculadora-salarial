import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  Share,
} from 'react-native';
import { COLORS, SHADOWS } from '../constants/theme';
import {
  MONTH_NAMES,
  calculateSalary,
  formatUSD,
  formatVES,
  generateShareText,
} from '../utils/calculator';
import DayModal from '../components/DayModal';
import { MaterialCommunityIcons } from '@expo/vector-icons';

export default function RecordsListScreen({
  settings,
  year,
  month,
  records,
  bcvRate = 0,
  onClearMonth,
  onSaveDay,
  onSelectDay,
}) {
  const [editingDay, setEditingDay] = useState(null);
  const calculation = calculateSalary(settings, records, year, month);
  const items = calculation.dailyBreakdown;

  const handleClear = () => {
    Alert.alert(
      'Borrar todo el mes',
      `¿Deseas borrar todas las guardias de ${MONTH_NAMES[month]} ${year}?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Sí, borrar todo',
          style: 'destructive',
          onPress: () => onClearMonth(year, month),
        },
      ]
    );
  };

  const handleShareWhatsApp = async () => {
    try {
      const text = generateShareText(calculation, settings, year, month, bcvRate);
      await Share.share({
        message: text,
        title: `Resumen de Guardias - ${MONTH_NAMES[month]} ${year}`,
      });
    } catch (e) {
      console.log('Error compartiendo:', e);
    }
  };

  return (
    <View style={styles.container}>
      {/* 1. Encabezado Royal Indigo estilo Receipt / Statistic de Figma */}
      <View style={styles.heroHeader}>
        <View style={styles.glowOrb} />

        <View style={styles.headerRow}>
          <View>
            <Text style={styles.title}>Resumen del Mes</Text>
            <Text style={styles.subtitle}>
              {MONTH_NAMES[month]} {year} • {items.length} día(s) con guardia
            </Text>
          </View>

          {items.length > 0 && (
            <TouchableOpacity
              style={styles.clearBtn}
              onPress={handleClear}
              activeOpacity={0.75}
            >
              <MaterialCommunityIcons name="trash-can-outline" size={20} color="#FFFFFF" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* 2. Tarjeta Flotante con Tarjetas Dual-Gradient estilo Statistic de Figma */}
      <View style={styles.receiptCard}>
        <View style={styles.statCardsRow}>
          {/* Tarjeta Midnight Indigo: Pago Día 1 */}
          <View style={[styles.statCard, styles.statCardMidnight]}>
            <View style={styles.statIconCircle}>
              <MaterialCommunityIcons name="arrow-down" size={16} color={COLORS.brandMidnight} />
            </View>
            <Text style={styles.statCardLabel}>PAGO DÍA 1 ({calculation.firstCutPercent}%)</Text>
            <Text style={styles.statCardUSD}>{formatUSD(calculation.firstCutTotal)}</Text>
            {bcvRate > 0 && (
              <Text style={styles.statCardVES}>{formatVES(calculation.firstCutTotal * bcvRate)}</Text>
            )}
          </View>

          {/* Tarjeta Electric Purple: Pago Día 15 */}
          <View style={[styles.statCard, styles.statCardViolet]}>
            <View style={styles.statIconCircle}>
              <MaterialCommunityIcons name="calendar-check" size={15} color={COLORS.primary} />
            </View>
            <Text style={styles.statCardLabel}>PAGO DÍA 15 ({calculation.secondCutPercent}%)</Text>
            <Text style={styles.statCardUSD}>{formatUSD(calculation.secondCutTotal)}</Text>
            {bcvRate > 0 && (
              <Text style={styles.statCardVES}>{formatVES(calculation.secondCutTotal * bcvRate)}</Text>
            )}
          </View>
        </View>

        {/* Fila Total del Mes */}
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>TOTAL DEL MES</Text>
          <View style={styles.totalRight}>
            <Text style={styles.totalUSD}>{formatUSD(calculation.grandTotal)}</Text>
            {bcvRate > 0 && (
              <Text style={styles.totalVES}>{formatVES(calculation.grandTotal * bcvRate)}</Text>
            )}
          </View>
        </View>
      </View>

      {/* 3. Botón Prominente para Compartir por WhatsApp */}
      <TouchableOpacity
        style={styles.whatsAppBtn}
        onPress={handleShareWhatsApp}
        activeOpacity={0.85}
      >
        <View style={styles.whatsAppIconCircle}>
          <MaterialCommunityIcons name="whatsapp" size={22} color="#16A34A" />
        </View>
        <View style={styles.whatsAppTextCol}>
          <Text style={styles.whatsAppTitle}>Enviar Reporte por WhatsApp</Text>
          <Text style={styles.whatsAppSub}>Envía el cálculo quincenal con 1 toque</Text>
        </View>
        <MaterialCommunityIcons name="arrow-right" size={20} color="#FFFFFF" />
      </TouchableOpacity>

      {/* 4. Lista de Días */}
      {items.length === 0 ? (
        <View style={styles.emptyBox}>
          <View style={styles.emptyIconCircle}>
            <Text style={styles.emptyEmoji}>📅</Text>
          </View>
          <Text style={styles.emptyTitle}>Sin guardias este mes</Text>
          <Text style={styles.emptySub}>
            Toca los días en Inicio para marcar tus guardias con 1 toque.
          </Text>
          {onSelectDay && (
            <TouchableOpacity
              style={styles.goToCalendarBtn}
              onPress={() => onSelectDay(1)}
              activeOpacity={0.85}
            >
              <Text style={styles.goToCalendarText}>Ir al Calendario</Text>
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
              style={styles.dayCard}
              onPress={() => setEditingDay(item.day)}
              activeOpacity={0.75}
            >
              {/* Círculo con el número del día */}
              <View style={styles.dayCircle}>
                <Text style={styles.dayCircleText}>{item.day}</Text>
              </View>

              {/* Información del turno */}
              <View style={styles.dayInfo}>
                <Text style={styles.dayOfWeekText}>{item.fullDayOfWeek}</Text>

                <View style={styles.tagsRow}>
                  {item.isGuardia && (
                    <View style={[styles.tagPill, { backgroundColor: COLORS.guardiaBg }]}>
                      <Text style={[styles.tagText, { color: COLORS.guardia }]}>
                        🛡️ {settings?.guardDutyName || 'Regular'}
                      </Text>
                    </View>
                  )}

                  {item.isGuardiaCompleta && (
                    <View style={[styles.tagPill, { backgroundColor: COLORS.guardiaCompletaBg }]}>
                      <Text style={[styles.tagText, { color: COLORS.guardiaCompleta }]}>
                        ⭐ {settings?.fullGuardDutyName || 'Completa'}
                      </Text>
                    </View>
                  )}

                  {item.isSpecialPay && (
                    <View style={[styles.tagPill, { backgroundColor: COLORS.specialBg }]}>
                      <Text style={[styles.tagText, { color: COLORS.special }]}>
                        ✨ {settings?.specialPayName || 'Especial'}
                      </Text>
                    </View>
                  )}

                  {item.overtimeHours > 0 && (
                    <View style={[styles.tagPill, { backgroundColor: COLORS.overtimeBg }]}>
                      <Text style={[styles.tagText, { color: COLORS.overtime }]}>
                        ⏱️ +{item.overtimeHours}h
                      </Text>
                    </View>
                  )}

                  {item.isWeekend && (
                    <View style={[styles.tagPill, { backgroundColor: COLORS.weekendBg }]}>
                      <Text style={[styles.tagText, { color: COLORS.weekend }]}>
                        🏖️ Finde
                      </Text>
                    </View>
                  )}
                </View>

                {item.notes && item.notes.trim().length > 0 && (
                  <Text style={styles.notesText} numberOfLines={1}>
                    📝 {item.notes}
                  </Text>
                )}
              </View>

              {/* Subtotal del día */}
              <View style={styles.dayAmountCol}>
                <Text style={styles.dayUSD}>+{formatUSD(item.totalDayExtra)}</Text>
                {bcvRate > 0 && (
                  <Text style={styles.dayVES}>+{formatVES(item.totalDayExtra * bcvRate)}</Text>
                )}
              </View>
            </TouchableOpacity>
          )}
        />
      )}

      {/* Modal para editar día */}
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
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  heroHeader: {
    backgroundColor: COLORS.brandDeep,
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 44,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    overflow: 'hidden',
    position: 'relative',
  },
  glowOrb: {
    position: 'absolute',
    top: -40,
    right: -25,
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: COLORS.brandMid,
    opacity: 0.45,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: 22,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: -0.4,
  },
  subtitle: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.72)',
    marginTop: 2,
    fontWeight: '600',
  },
  clearBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  receiptCard: {
    backgroundColor: COLORS.surface,
    marginHorizontal: 16,
    marginTop: -28,
    padding: 14,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.floating,
  },
  statCardsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  statCard: {
    flex: 1,
    borderRadius: 18,
    padding: 14,
  },
  statCardMidnight: {
    backgroundColor: COLORS.brandMidnight,
  },
  statCardViolet: {
    backgroundColor: COLORS.primary,
  },
  statIconCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  statCardLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: 'rgba(255, 255, 255, 0.78)',
    letterSpacing: 0.3,
  },
  statCardUSD: {
    fontSize: 19,
    fontWeight: '900',
    color: '#FFFFFF',
    marginTop: 2,
    letterSpacing: -0.4,
  },
  statCardVES: {
    fontSize: 10,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.78)',
    marginTop: 2,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  totalLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.textSecondary,
    letterSpacing: 0.5,
  },
  totalRight: {
    alignItems: 'flex-end',
  },
  totalUSD: {
    fontSize: 17,
    fontWeight: '900',
    color: COLORS.text,
  },
  totalVES: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.success,
  },
  whatsAppBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#16A34A',
    marginHorizontal: 16,
    marginTop: 12,
    marginBottom: 8,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 18,
    gap: 12,
    ...SHADOWS.card,
  },
  whatsAppIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  whatsAppTextCol: {
    flex: 1,
  },
  whatsAppTitle: {
    fontSize: 14,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  whatsAppSub: {
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.86)',
    fontWeight: '600',
    marginTop: 1,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingTop: 6,
    paddingBottom: 28,
    gap: 8,
  },
  dayCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    padding: 13,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    justifyContent: 'space-between',
    ...SHADOWS.card,
  },
  dayCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.primaryBg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dayCircleText: {
    fontSize: 15,
    fontWeight: '900',
    color: COLORS.primary,
  },
  dayInfo: {
    flex: 1,
    paddingHorizontal: 12,
  },
  dayOfWeekText: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: 4,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
  },
  tagPill: {
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 8,
  },
  tagText: {
    fontSize: 10,
    fontWeight: '800',
  },
  notesText: {
    fontSize: 11,
    color: COLORS.overtime,
    marginTop: 4,
    fontStyle: 'italic',
  },
  dayAmountCol: {
    alignItems: 'flex-end',
    minWidth: 74,
  },
  dayUSD: {
    fontSize: 14,
    fontWeight: '900',
    color: COLORS.success,
  },
  dayVES: {
    fontSize: 10,
    color: COLORS.textSecondary,
    marginTop: 2,
    fontWeight: '600',
  },
  emptyBox: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
    paddingBottom: 32,
  },
  emptyIconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: COLORS.primaryBg,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
  },
  emptyEmoji: {
    fontSize: 34,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '900',
    color: COLORS.text,
  },
  emptySub: {
    fontSize: 12,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 18,
  },
  goToCalendarBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 16,
    marginTop: 18,
    ...SHADOWS.purpleGlow,
  },
  goToCalendarText: {
    fontSize: 14,
    fontWeight: '900',
    color: '#FFFFFF',
  },
});
