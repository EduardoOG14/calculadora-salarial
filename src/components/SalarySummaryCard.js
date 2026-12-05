import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { COLORS, SHADOWS } from '../constants/theme';
import { formatUSD, formatVES } from '../utils/calculator';
import {
  FigmaHeaderGradient,
  WalletDuotoneIcon,
  CalendarDuotoneIcon,
  HeaderShareVector,
} from './FigmaVectors';
import { MaterialCommunityIcons } from '@expo/vector-icons';

export default function SalarySummaryCard({
  calculation,
  periodName,
  bcvRate = 0,
  bcvLoading = false,
  onRefreshBcv,
  onShare,
  theme = COLORS,
}) {
  const [showDetail, setShowDetail] = useState(false);

  const {
    baseSalary = 0,
    firstCutPercent = 50,
    secondCutPercent = 50,
    firstCutTotal = 0,
    secondCutTotal = 0,
    grandTotal = 0,
    totalGuardDays = 0,
    guardTotalPay = 0,
    totalFullGuardDays = 0,
    fullGuardTotalPay = 0,
    totalWeekendDays = 0,
    weekendTotalPay = 0,
    totalSpecialDays = 0,
    specialTotalPay = 0,
    totalOvertimeHours = 0,
    overtimeTotalPay = 0,
    extrasTotalPay = 0,
  } = calculation;

  const firstCutVES = bcvRate > 0 ? firstCutTotal * bcvRate : 0;
  const secondCutVES = bcvRate > 0 ? secondCutTotal * bcvRate : 0;
  const grandTotalVES = bcvRate > 0 ? grandTotal * bcvRate : 0;

  return (
    <View style={[styles.wrapper, { backgroundColor: theme.background }]}>
      {/* 1. Cabecera con Degradado Real de Figma */}
      <View style={styles.heroHeader}>
        <FigmaHeaderGradient height={240} />

        <View style={styles.topBar}>
          <View>
            <Text style={styles.appTitle}>Calculadora Salarial</Text>
            <Text style={styles.periodSubtitle}>{periodName}</Text>
          </View>

          <View style={styles.topActions}>
            {bcvRate > 0 && (
              <TouchableOpacity
                style={styles.bcvPill}
                onPress={onRefreshBcv}
                disabled={bcvLoading}
                activeOpacity={0.75}
              >
                <Text style={styles.bcvText}>
                  BCV: {bcvRate.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </Text>
                {bcvLoading ? (
                  <ActivityIndicator size="small" color="#FFFFFF" style={{ marginLeft: 5 }} />
                ) : (
                  <MaterialCommunityIcons name="refresh" size={13} color="rgba(255,255,255,0.85)" style={{ marginLeft: 4 }} />
                )}
              </TouchableOpacity>
            )}

            {onShare && (
              <TouchableOpacity
                style={styles.circleHeaderBtn}
                onPress={onShare}
                activeOpacity={0.75}
              >
                <HeaderShareVector size={18} color="#FFFFFF" />
              </TouchableOpacity>
            )}
          </View>
        </View>

        <View style={styles.balanceCenter}>
          <Text style={styles.balanceLabel}>Total Estimado del Mes</Text>
          <Text style={styles.balanceHeroUSD}>{formatUSD(grandTotal)}</Text>
          {bcvRate > 0 && (
            <Text style={styles.balanceVesText}>≈ {formatVES(grandTotalVES)}</Text>
          )}
        </View>
      </View>

      {/* 2. Cuerpo redondeado + Tarjeta Flotante */}
      <View style={[styles.whiteSheetTop, { backgroundColor: theme.background }]}>
        <View
          style={[
            styles.floatingCard,
            {
              backgroundColor: theme.surface,
              borderColor: theme.border,
              borderWidth: theme.isDark ? 1 : 0,
            },
          ]}
        >
          <View style={styles.cutsRow}>
            {/* Quincena 1 */}
            <View style={styles.cutCol}>
              <WalletDuotoneIcon
                size={25}
                color={theme.primaryText}
                fillTint={theme.duotoneFill}
                badgeBg={theme.surface}
              />
              <Text style={[styles.cutCaption, { color: theme.textSecondary }]}>
                Pago Día 1 ({firstCutPercent}%)
              </Text>
              <Text style={[styles.cutAmountUSD, { color: theme.text }]}>
                {formatUSD(firstCutTotal)}
              </Text>
              {bcvRate > 0 && (
                <Text style={[styles.cutAmountVES, { color: theme.textMuted }]}>
                  {formatVES(firstCutVES)}
                </Text>
              )}
            </View>

            <View style={[styles.verticalDivider, { backgroundColor: theme.border }]} />

            {/* Quincena 2 */}
            <View style={styles.cutCol}>
              <CalendarDuotoneIcon
                size={25}
                color={theme.primaryText}
                fillTint={theme.duotoneFill}
              />
              <Text style={[styles.cutCaption, { color: theme.textSecondary }]}>
                Pago Día 15 ({secondCutPercent}%)
              </Text>
              <Text style={[styles.cutAmountUSD, { color: theme.text }]}>
                {formatUSD(secondCutTotal)}
              </Text>
              {bcvRate > 0 && (
                <Text style={[styles.cutAmountVES, { color: theme.textMuted }]}>
                  {formatVES(secondCutVES)}
                </Text>
              )}
            </View>
          </View>

          {extrasTotalPay > 0 && (
            <TouchableOpacity
              style={[styles.seeMoreBtn, { borderTopColor: theme.border }]}
              onPress={() => setShowDetail(!showDetail)}
              activeOpacity={0.7}
            >
              <Text style={[styles.seeMoreText, { color: theme.primaryText }]}>
                {showDetail
                  ? 'Ocultar desglose'
                  : `Ver desglose (+${formatUSD(extrasTotalPay)} en extras)`}
              </Text>
              <MaterialCommunityIcons
                name={showDetail ? 'chevron-up' : 'chevron-down'}
                size={16}
                color={theme.primaryText}
              />
            </TouchableOpacity>
          )}

          {showDetail && (
            <View style={[styles.detailBox, { borderTopColor: theme.border }]}>
              <View style={styles.detailRow}>
                <Text style={[styles.detailLabel, { color: theme.textSecondary }]}>Sueldo base mensual</Text>
                <Text style={[styles.detailValue, { color: theme.text }]}>{formatUSD(baseSalary)}</Text>
              </View>

              {totalGuardDays > 0 && (
                <View style={styles.detailRow}>
                  <Text style={[styles.detailLabel, { color: theme.textSecondary }]}>
                    Guardias regulares ({totalGuardDays})
                  </Text>
                  <Text style={[styles.detailValue, { color: theme.guardia }]}>+{formatUSD(guardTotalPay)}</Text>
                </View>
              )}

              {totalFullGuardDays > 0 && (
                <View style={styles.detailRow}>
                  <Text style={[styles.detailLabel, { color: theme.textSecondary }]}>
                    Guardias completas ({totalFullGuardDays})
                  </Text>
                  <Text style={[styles.detailValue, { color: theme.guardiaCompleta }]}>+{formatUSD(fullGuardTotalPay)}</Text>
                </View>
              )}

              {totalSpecialDays > 0 && (
                <View style={styles.detailRow}>
                  <Text style={[styles.detailLabel, { color: theme.textSecondary }]}>
                    Guardias especiales ({totalSpecialDays})
                  </Text>
                  <Text style={[styles.detailValue, { color: theme.special }]}>+{formatUSD(specialTotalPay)}</Text>
                </View>
              )}

              {totalWeekendDays > 0 && (
                <View style={styles.detailRow}>
                  <Text style={[styles.detailLabel, { color: theme.textSecondary }]}>
                    Fines de semana ({totalWeekendDays})
                  </Text>
                  <Text style={[styles.detailValue, { color: theme.weekend }]}>+{formatUSD(weekendTotalPay)}</Text>
                </View>
              )}

              {totalOvertimeHours > 0 && (
                <View style={styles.detailRow}>
                  <Text style={[styles.detailLabel, { color: theme.textSecondary }]}>
                    Horas extras ({totalOvertimeHours}h)
                  </Text>
                  <Text style={[styles.detailValue, { color: theme.overtime }]}>+{formatUSD(overtimeTotalPay)}</Text>
                </View>
              )}
            </View>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {},
  heroHeader: {
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 62,
    position: 'relative',
    overflow: 'hidden',
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  appTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: -0.2,
  },
  periodSubtitle: {
    fontSize: 12,
    fontWeight: '500',
    color: 'rgba(255, 255, 255, 0.74)',
    marginTop: 1,
  },
  topActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  bcvPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    paddingVertical: 7,
    paddingHorizontal: 11,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  bcvText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#FFFFFF',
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
  balanceCenter: {
    alignItems: 'center',
  },
  balanceLabel: {
    fontSize: 13,
    fontWeight: '500',
    color: 'rgba(255, 255, 255, 0.78)',
  },
  balanceHeroUSD: {
    fontSize: 34,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: -0.6,
    marginTop: 4,
  },
  balanceVesText: {
    fontSize: 12,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 4,
  },
  whiteSheetTop: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    marginTop: -22,
    paddingHorizontal: 16,
    paddingBottom: 6,
  },
  floatingCard: {
    marginTop: -24,
    borderRadius: 18,
    paddingVertical: 14,
    paddingHorizontal: 12,
    ...SHADOWS.floating,
  },
  cutsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cutCol: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 6,
  },
  verticalDivider: {
    width: 1,
    height: 58,
  },
  cutCaption: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 6,
  },
  cutAmountUSD: {
    fontSize: 19,
    fontWeight: '800',
    marginTop: 2,
    letterSpacing: -0.4,
  },
  cutAmountVES: {
    fontSize: 10,
    fontWeight: '600',
    marginTop: 2,
  },
  seeMoreBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    gap: 4,
  },
  seeMoreText: {
    fontSize: 12,
    fontWeight: '700',
  },
  detailBox: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    gap: 7,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  detailLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  detailValue: {
    fontSize: 12,
    fontWeight: '800',
  },
});
