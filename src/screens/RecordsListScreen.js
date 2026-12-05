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
import {
  FigmaHeaderGradient,
  FigmaStatCardBackground,
  HeaderShareVector,
  ShieldVectorIcon,
  StarBadgeVectorIcon,
  SpecialSparkVectorIcon,
  WeekendSunVectorIcon,
  OvertimeBoltVectorIcon,
} from '../components/FigmaVectors';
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
  theme = COLORS,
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
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/* 1. Encabezado con Degradado Real de Figma */}
      <View style={styles.heroHeader}>
        <FigmaHeaderGradient height={190} />

        <View style={styles.headerRow}>
          <View>
            <Text style={styles.title}>Días Trabajados</Text>
            <Text style={styles.subtitle}>
              {MONTH_NAMES[month]} {year} • {items.length} día(s) registrados
            </Text>
          </View>

          <View style={styles.headerActions}>
            <TouchableOpacity
              style={styles.circleHeaderBtn}
              onPress={handleShareWhatsApp}
              activeOpacity={0.75}
            >
              <HeaderShareVector size={18} color="#FFFFFF" />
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

      {/* 2. Contenedor principal */}
      <View style={[styles.whiteSheet, { backgroundColor: theme.background }]}>
        <View style={styles.statCardsRow}>
          <View
            style={[
              styles.statCard,
              theme.isDark && { borderWidth: 1, borderColor: '#362B66' },
            ]}
          >
            <FigmaStatCardBackground variant="midnight" />
            <Text style={styles.statCardLabel}>PAGO DÍA 1 ({calculation.firstCutPercent}%)</Text>
            <Text style={styles.statCardUSD}>{formatUSD(calculation.firstCutTotal)}</Text>
            {bcvRate > 0 && (
              <Text style={styles.statCardVES}>{formatVES(calculation.firstCutTotal * bcvRate)}</Text>
            )}
          </View>

          <View style={styles.statCard}>
            <FigmaStatCardBackground variant="violet" />
            <Text style={styles.statCardLabel}>PAGO DÍA 15 ({calculation.secondCutPercent}%)</Text>
            <Text style={styles.statCardUSD}>{formatUSD(calculation.secondCutTotal)}</Text>
            {bcvRate > 0 && (
              <Text style={styles.statCardVES}>{formatVES(calculation.secondCutTotal * bcvRate)}</Text>
            )}
          </View>
        </View>

        <TouchableOpacity
          style={styles.whatsAppBtn}
          onPress={handleShareWhatsApp}
          activeOpacity={0.85}
        >
          <MaterialCommunityIcons name="whatsapp" size={22} color="#FFFFFF" />
          <Text style={styles.whatsAppTitle}>Enviar Reporte por WhatsApp</Text>
        </TouchableOpacity>

        {/* 3. Lista cronológica */}
        {items.length === 0 ? (
          <View style={styles.emptyBox}>
            <View style={[styles.emptyIconCircle, { backgroundColor: theme.surfaceLight }]}>
              <ShieldVectorIcon size={32} color={theme.primaryText} />
            </View>
            <Text style={[styles.emptyTitle, { color: theme.text }]}>Sin guardias este mes</Text>
            <Text style={[styles.emptySub, { color: theme.textSecondary }]}>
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
                style={[
                  styles.dayCard,
                  {
                    backgroundColor: theme.surface,
                    borderColor: theme.border,
                  },
                ]}
                onPress={() => setEditingDay(item.day)}
                activeOpacity={0.75}
              >
                <View style={[styles.dayCircle, { backgroundColor: theme.surfaceLight }]}>
                  <Text style={[styles.dayCircleText, { color: theme.primaryText }]}>
                    {item.day}
                  </Text>
                </View>

                <View style={styles.dayInfo}>
                  <Text style={[styles.dayOfWeekText, { color: theme.text }]}>
                    {item.fullDayOfWeek}
                  </Text>

                  <View style={styles.tagsRow}>
                    {item.isGuardia && (
                      <View style={[styles.tagPill, { backgroundColor: theme.guardiaBg }]}>
                        <ShieldVectorIcon size={12} color={theme.guardia} />
                        <Text style={[styles.tagText, { color: theme.guardia }]}>
                          {settings?.guardDutyName || 'Regular'}
                        </Text>
                      </View>
                    )}

                    {item.isGuardiaCompleta && (
                      <View style={[styles.tagPill, { backgroundColor: theme.guardiaCompletaBg }]}>
                        <StarBadgeVectorIcon size={12} color={theme.guardiaCompleta} />
                        <Text style={[styles.tagText, { color: theme.guardiaCompleta }]}>
                          {settings?.fullGuardDutyName || 'Completa'}
                        </Text>
                      </View>
                    )}

                    {item.isSpecialPay && (
                      <View style={[styles.tagPill, { backgroundColor: theme.specialBg }]}>
                        <SpecialSparkVectorIcon size={12} color={theme.special} />
                        <Text style={[styles.tagText, { color: theme.special }]}>
                          {settings?.specialPayName || 'Especial'}
                        </Text>
                      </View>
                    )}

                    {item.overtimeHours > 0 && (
                      <View style={[styles.tagPill, { backgroundColor: theme.overtimeBg }]}>
                        <OvertimeBoltVectorIcon size={12} color={theme.overtime} />
                        <Text style={[styles.tagText, { color: theme.overtime }]}>
                          +{item.overtimeHours}h
                        </Text>
                      </View>
                    )}

                    {item.isWeekend && (
                      <View style={[styles.tagPill, { backgroundColor: theme.weekendBg }]}>
                        <WeekendSunVectorIcon size={12} color={theme.weekend} />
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
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 38,
    position: 'relative',
    overflow: 'hidden',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.78)',
    marginTop: 2,
    fontWeight: '500',
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  circleHeaderBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  whiteSheet: {
    flex: 1,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    marginTop: -20,
    paddingTop: 18,
  },
  statCardsRow: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 16,
    marginTop: 0,
  },
  statCard: {
    flex: 1,
    borderRadius: 18,
    padding: 14,
    overflow: 'hidden',
    ...SHADOWS.floating,
  },
  statCardLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: 'rgba(255, 255, 255, 0.84)',
  },
  statCardUSD: {
    fontSize: 19,
    fontWeight: '800',
    color: '#FFFFFF',
    marginTop: 4,
    letterSpacing: -0.4,
  },
  statCardVES: {
    fontSize: 10,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 2,
  },
  whatsAppBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#28C780',
    marginHorizontal: 16,
    marginTop: 12,
    marginBottom: 8,
    paddingVertical: 13,
    borderRadius: 16,
    gap: 8,
    ...SHADOWS.card,
  },
  whatsAppTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#FFFFFF',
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
    padding: 13,
    borderRadius: 18,
    borderWidth: 1,
    justifyContent: 'space-between',
    ...SHADOWS.card,
  },
  dayCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dayCircleText: {
    fontSize: 15,
    fontWeight: '800',
  },
  dayInfo: {
    flex: 1,
    paddingHorizontal: 12,
  },
  dayOfWeekText: {
    fontSize: 14,
    fontWeight: '800',
    marginBottom: 4,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 5,
  },
  tagPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 8,
    gap: 4,
  },
  tagText: {
    fontSize: 10,
    fontWeight: '800',
  },
  notesText: {
    fontSize: 11,
    marginTop: 4,
    fontStyle: 'italic',
  },
  dayAmountCol: {
    alignItems: 'flex-end',
    minWidth: 74,
  },
  dayUSD: {
    fontSize: 14,
    fontWeight: '800',
  },
  dayVES: {
    fontSize: 10,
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
    width: 68,
    height: 68,
    borderRadius: 34,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '800',
  },
  emptySub: {
    fontSize: 12,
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
    fontWeight: '800',
    color: '#FFFFFF',
  },
});
