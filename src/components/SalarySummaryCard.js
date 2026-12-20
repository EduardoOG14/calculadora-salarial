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
      {/* Barra superior compacta (56-60px) */}
      <View
        style={[
          styles.topBar,
          {
            backgroundColor: theme.headerBg,
            borderBottomColor: theme.border,
          },
        ]}
      >
        <View style={styles.titleBlock}>
          <Text style={[styles.appTitle, { color: theme.headerText }]}>
            Calculadora Salarial
          </Text>
          <Text style={[styles.periodSubtitle, { color: theme.headerSubText }]}>
            {periodName}
          </Text>
        </View>

        <View style={styles.topActions}>
          {bcvRate > 0 && (
            <TouchableOpacity
              style={[
                styles.bcvPill,
                {
                  backgroundColor: theme.headerBtnBg,
                  borderColor: theme.headerBtnBorder,
                },
              ]}
              onPress={onRefreshBcv}
              disabled={bcvLoading}
              activeOpacity={0.75}
            >
              <Text style={[styles.bcvText, { color: theme.headerText }]}>
                BCV {bcvRate.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </Text>
              {bcvLoading ? (
                <ActivityIndicator size="small" color={theme.primaryText} style={{ marginLeft: 4 }} />
              ) : (
                <MaterialCommunityIcons
                  name="refresh"
                  size={16}
                  color={theme.headerSubText}
                  style={{ marginLeft: 4 }}
                />
              )}
            </TouchableOpacity>
          )}

          {onShare && (
            <TouchableOpacity
              style={[
                styles.iconHeaderBtn,
                {
                  backgroundColor: theme.headerBtnBg,
                  borderColor: theme.headerBtnBorder,
                },
              ]}
              onPress={onShare}
              activeOpacity={0.75}
            >
              <MaterialCommunityIcons name="export-variant" size={18} color={theme.headerText} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Tarjeta principal limpia de resumen mensual */}
      <View style={styles.cardOuter}>
        <View
          style={[
            styles.summaryCard,
            {
              backgroundColor: theme.surfaceCard,
              borderColor: theme.border,
            },
            !theme.isDark && SHADOWS.card,
          ]}
        >
          <View style={styles.balanceHeader}>
            <View style={styles.balanceTopRow}>
              <Text style={[styles.balanceLabel, { color: theme.textSecondary }]}>
                Total estimado del mes
              </Text>
              {bcvRate > 0 && (
                <Text style={[styles.balanceVesText, { color: theme.textMuted }]}>
                  {formatVES(grandTotalVES)}
                </Text>
              )}
            </View>
            <Text style={[styles.balanceHeroUSD, { color: theme.text }]}>
              {formatUSD(grandTotal)}
            </Text>
          </View>

          <View style={[styles.horizontalDivider, { backgroundColor: theme.border }]} />

          <View style={styles.cutsRow}>
            <View style={styles.cutCol}>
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

            <View style={styles.cutColRight}>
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
                  <Text style={[styles.detailValue, { color: theme.text }]}>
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
                  <Text style={[styles.detailValue, { color: theme.text }]}>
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
                  <Text style={[styles.detailValue, { color: theme.text }]}>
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
                  <Text style={[styles.detailValue, { color: theme.text }]}>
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
                  <Text style={[styles.detailValue, { color: theme.text }]}>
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
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  titleBlock: {
    flex: 1,
    paddingRight: 8,
  },
  appTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  periodSubtitle: {
    fontSize: 12,
    fontWeight: '400',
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
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
  },
  bcvText: {
    fontSize: 12,
    fontWeight: '500',
    ...TABULAR_NUMS,
  },
  iconHeaderBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardOuter: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 4,
  },
  summaryCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
  },
  balanceHeader: {
    marginBottom: 12,
  },
  balanceTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  balanceLabel: {
    fontSize: 13,
    fontWeight: '500',
  },
  balanceHeroUSD: {
    fontSize: 32,
    fontWeight: '600',
    letterSpacing: -0.5,
    marginTop: 4,
    ...TABULAR_NUMS,
  },
  balanceVesText: {
    fontSize: 12,
    fontWeight: '400',
    ...TABULAR_NUMS,
  },
  horizontalDivider: {
    height: 1,
    marginBottom: 12,
  },
  cutsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cutCol: {
    flex: 1,
    paddingRight: 12,
  },
  cutColRight: {
    flex: 1,
    paddingLeft: 12,
    alignItems: 'flex-end',
  },
  verticalDivider: {
    width: 1,
    alignSelf: 'stretch',
  },
  cutCaption: {
    fontSize: 12,
    fontWeight: '400',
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
    justifyContent: 'space-between',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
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
    fontWeight: '500',
    ...TABULAR_NUMS,
  },
});
