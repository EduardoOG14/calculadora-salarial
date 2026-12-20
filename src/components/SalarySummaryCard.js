import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS, SHADOWS, TABULAR_NUMS } from '../constants/theme';
import { formatUSD, formatVES } from '../utils/calculator';
import { FigmaHeaderGradient } from './FigmaVectors';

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
      {/* Cabecera con degradado y orbGlow Figma */}
      <View style={styles.heroHeader}>
        <FigmaHeaderGradient height={232} />

        <View style={styles.topBar}>
          <View style={styles.titleBlock}>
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
                  BCV {bcvRate.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </Text>
                {bcvLoading ? (
                  <ActivityIndicator size="small" color="#FFFFFF" style={{ marginLeft: 4 }} />
                ) : (
                  <MaterialCommunityIcons
                    name="refresh"
                    size={16}
                    color="rgba(255,255,255,0.85)"
                    style={{ marginLeft: 4 }}
                  />
                )}
              </TouchableOpacity>
            )}

            {onShare && (
              <TouchableOpacity
                style={styles.iconHeaderBtn}
                onPress={onShare}
                activeOpacity={0.75}
              >
                <MaterialCommunityIcons name="export-variant" size={18} color="#FFFFFF" />
              </TouchableOpacity>
            )}
          </View>
        </View>

        <View style={styles.balanceCenter}>
          <Text style={styles.balanceLabel}>Total estimado del mes</Text>
          <Text style={styles.balanceHeroUSD}>{formatUSD(grandTotal)}</Text>
          {bcvRate > 0 && (
            <Text style={styles.balanceVesText}>{formatVES(grandTotalVES)}</Text>
          )}
        </View>
      </View>

      {/* Tarjeta flotante superpuesta */}
      <View style={[styles.sheetTop, { backgroundColor: theme.background }]}>
        <View
          style={[
            styles.floatingCard,
            {
              backgroundColor: theme.surfaceCard,
              borderColor: theme.border,
              borderWidth: theme.isDark ? 1 : 0,
            },
          ]}
        >
          <View style={styles.cutsRow}>
            <View style={styles.cutCol}>
              <View style={[styles.cutIconBox, { backgroundColor: theme.primaryBg }]}>
                <MaterialCommunityIcons name="wallet-outline" size={18} color={theme.primaryText} />
              </View>
              <Text style={[styles.cutCaption, { color: theme.textSecondary }]}>
                Pago día 1 ({firstCutPercent}%)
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

            <View style={styles.cutCol}>
              <View style={[styles.cutIconBox, { backgroundColor: theme.primaryBg }]}>
                <MaterialCommunityIcons name="calendar-month-outline" size={18} color={theme.primaryText} />
              </View>
              <Text style={[styles.cutCaption, { color: theme.textSecondary }]}>
                Pago día 15 ({secondCutPercent}%)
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
                <View style={styles.detailLabelWrap}>
                  <View style={[styles.dot, { backgroundColor: theme.textMuted }]} />
                  <Text style={[styles.detailLabel, { color: theme.textSecondary }]}>
                    Sueldo base mensual
                  </Text>
                </View>
                <Text style={[styles.detailValue, { color: theme.text }]}>
                  {formatUSD(baseSalary)}
                </Text>
              </View>

              {totalGuardDays > 0 && (
                <View style={styles.detailRow}>
                  <View style={styles.detailLabelWrap}>
                    <View style={[styles.dot, { backgroundColor: theme.guardia }]} />
                    <Text style={[styles.detailLabel, { color: theme.textSecondary }]}>
                      Guardias regulares ({totalGuardDays})
                    </Text>
                  </View>
                  <Text style={[styles.detailValue, { color: theme.guardia }]}>
                    +{formatUSD(guardTotalPay)}
                  </Text>
                </View>
              )}

              {totalFullGuardDays > 0 && (
                <View style={styles.detailRow}>
                  <View style={styles.detailLabelWrap}>
                    <View style={[styles.dot, { backgroundColor: theme.guardiaCompleta }]} />
                    <Text style={[styles.detailLabel, { color: theme.textSecondary }]}>
                      Guardias completas ({totalFullGuardDays})
                    </Text>
                  </View>
                  <Text style={[styles.detailValue, { color: theme.guardiaCompleta }]}>
                    +{formatUSD(fullGuardTotalPay)}
                  </Text>
                </View>
              )}

              {totalSpecialDays > 0 && (
                <View style={styles.detailRow}>
                  <View style={styles.detailLabelWrap}>
                    <View style={[styles.dot, { backgroundColor: theme.special }]} />
                    <Text style={[styles.detailLabel, { color: theme.textSecondary }]}>
                      Guardias especiales ({totalSpecialDays})
                    </Text>
                  </View>
                  <Text style={[styles.detailValue, { color: theme.special }]}>
                    +{formatUSD(specialTotalPay)}
                  </Text>
                </View>
              )}

              {totalWeekendDays > 0 && (
                <View style={styles.detailRow}>
                  <View style={styles.detailLabelWrap}>
                    <View style={[styles.dot, { backgroundColor: theme.weekend }]} />
                    <Text style={[styles.detailLabel, { color: theme.textSecondary }]}>
                      Fines de semana ({totalWeekendDays})
                    </Text>
                  </View>
                  <Text style={[styles.detailValue, { color: theme.weekend }]}>
                    +{formatUSD(weekendTotalPay)}
                  </Text>
                </View>
              )}

              {totalOvertimeHours > 0 && (
                <View style={styles.detailRow}>
                  <View style={styles.detailLabelWrap}>
                    <View style={[styles.dot, { backgroundColor: theme.overtime }]} />
                    <Text style={[styles.detailLabel, { color: theme.textSecondary }]}>
                      Horas extras ({totalOvertimeHours}h)
                    </Text>
                  </View>
                  <Text style={[styles.detailValue, { color: theme.overtime }]}>
                    +{formatUSD(overtimeTotalPay)}
                  </Text>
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
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 56,
    position: 'relative',
    overflow: 'hidden',
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  titleBlock: {
    flex: 1,
    paddingRight: 8,
  },
  appTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  periodSubtitle: {
    fontSize: 12,
    fontWeight: '400',
    color: 'rgba(255, 255, 255, 0.78)',
    marginTop: 2,
  },
  topActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  bcvPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.22)',
  },
  bcvText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#FFFFFF',
    ...TABULAR_NUMS,
  },
  iconHeaderBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.24)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  balanceCenter: {
    alignItems: 'center',
  },
  balanceLabel: {
    fontSize: 13,
    fontWeight: '400',
    color: 'rgba(255, 255, 255, 0.8)',
  },
  balanceHeroUSD: {
    fontSize: 32,
    fontWeight: '600',
    color: '#FFFFFF',
    letterSpacing: -0.5,
    marginTop: 4,
    ...TABULAR_NUMS,
  },
  balanceVesText: {
    fontSize: 12,
    fontWeight: '500',
    color: 'rgba(255, 255, 255, 0.84)',
    marginTop: 4,
    ...TABULAR_NUMS,
  },
  sheetTop: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    marginTop: -20,
    paddingHorizontal: 16,
    paddingBottom: 4,
  },
  floatingCard: {
    marginTop: -24,
    borderRadius: 16,
    paddingVertical: 16,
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
    paddingHorizontal: 8,
  },
  cutIconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  verticalDivider: {
    width: 1,
    alignSelf: 'stretch',
    marginVertical: 4,
  },
  cutCaption: {
    fontSize: 12,
    fontWeight: '500',
  },
  cutAmountUSD: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 4,
    ...TABULAR_NUMS,
  },
  cutAmountVES: {
    fontSize: 12,
    fontWeight: '400',
    marginTop: 2,
    ...TABULAR_NUMS,
  },
  seeMoreBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    gap: 4,
  },
  seeMoreText: {
    fontSize: 13,
    fontWeight: '500',
    ...TABULAR_NUMS,
  },
  detailBox: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    gap: 8,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  detailLabelWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  detailLabel: {
    fontSize: 13,
    fontWeight: '400',
  },
  detailValue: {
    fontSize: 13,
    fontWeight: '600',
    ...TABULAR_NUMS,
  },
});
