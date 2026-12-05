import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import Svg, { Rect, Line, Text as SvgText } from 'react-native-svg';
import { COLORS, SHADOWS } from '../constants/theme';
import {
  MONTH_NAMES,
  calculateSalary,
  formatUSD,
  formatVES,
} from '../utils/calculator';
import { getMonthRecords } from '../storage/storage';
import { FigmaStatCardBackground } from '../components/FigmaVectors';
import { MaterialCommunityIcons } from '@expo/vector-icons';

export default function StatisticScreen({
  settings,
  year,
  month,
  records,
  bcvRate = 0,
  onOpenReceipt,
  theme = COLORS,
}) {
  const [chartData, setChartData] = useState([]);
  const [selectedYear, setSelectedYear] = useState(year);
  const [yearlyMonths, setYearlyMonths] = useState([]);

  useEffect(() => {
    setSelectedYear(year);
  }, [year]);

  const calculation = calculateSalary(settings, records, year, month);
  const grandTotalVES = bcvRate > 0 ? calculation.grandTotal * bcvRate : 0;

  useEffect(() => {
    let active = true;
    async function loadSixMonths() {
      const points = [];
      for (let offset = 5; offset >= 0; offset--) {
        let m = month - offset;
        let y = year;
        while (m < 0) {
          m += 12;
          y -= 1;
        }
        const recs = offset === 0 ? records : await getMonthRecords(y, m);
        const calc = calculateSalary(settings, recs, y, m);
        points.push({
          label: MONTH_NAMES[m].slice(0, 3),
          base: calc.baseSalary || 0,
          extras: calc.extrasTotalPay || 0,
          total: calc.grandTotal || 0,
        });
      }
      if (active) setChartData(points);
    }
    loadSixMonths();
    return () => {
      active = false;
    };
  }, [year, month, records, settings]);

  useEffect(() => {
    let active = true;
    async function loadYearBreakdown() {
      const monthsList = [];
      for (let m = 0; m < 12; m++) {
        const isCurrentMonth = selectedYear === year && m === month;
        const recs = isCurrentMonth ? records : await getMonthRecords(selectedYear, m);
        const calc = calculateSalary(settings, recs, selectedYear, m);
        const guardCount =
          (calc.totalGuardDays || 0) +
          (calc.totalFullGuardDays || 0) +
          (calc.totalSpecialDays || 0) +
          (calc.totalWeekendDays || 0);
        monthsList.push({
          monthIndex: m,
          name: MONTH_NAMES[m],
          baseSalary: calc.baseSalary || 0,
          extrasTotalPay: calc.extrasTotalPay || 0,
          grandTotal: calc.grandTotal || 0,
          guardCount,
          overtimeHours: calc.totalOvertimeHours || 0,
          isCurrentMonth,
        });
      }
      if (active) setYearlyMonths(monthsList);
    }
    loadYearBreakdown();
    return () => {
      active = false;
    };
  }, [selectedYear, year, month, records, settings]);

  const annualTotals = yearlyMonths.reduce(
    (acc, item) => ({
      base: acc.base + item.baseSalary,
      extras: acc.extras + item.extrasTotalPay,
      total: acc.total + item.grandTotal,
    }),
    { base: 0, extras: 0, total: 0 }
  );

  const maxVal = Math.max(
    100,
    ...chartData.map((d) => Math.max(d.base, d.extras, d.total))
  );
  const chartCeiling = Math.ceil((maxVal * 1.15) / 100) * 100;

  const formatAxisLabel = (v) => {
    if (v >= 1000) return `${(v / 1000).toFixed(1).replace('.0', '')}k`;
    return `${Math.round(v)}`;
  };

  const chartWidth = 310;
  const chartHeight = 175;
  const plotLeft = 36;
  const plotBottom = 148;
  const plotTop = 14;
  const plotHeight = plotBottom - plotTop;
  const groupWidth = (chartWidth - plotLeft - 8) / Math.max(chartData.length, 1);

  const baseBarColor = theme.isDark ? '#D5CCFA' : '#170636';
  const extrasBarColor = theme.isDark ? '#8C3DFF' : '#741CF5';
  const gridColor = theme.isDark ? '#2D2754' : '#E8E8F0';

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.surface }]}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      <Text style={[styles.screenTitle, { color: theme.text }]}>Estadísticas</Text>

      <View style={styles.balanceHeader}>
        <Text style={[styles.balanceLabel, { color: theme.textSecondary }]}>
          Total {MONTH_NAMES[month]} {year}
        </Text>
        <Text style={[styles.balanceValue, { color: theme.isDark ? '#FFFFFF' : '#170636' }]}>
          {formatUSD(calculation.grandTotal)}
        </Text>
        {bcvRate > 0 && (
          <Text style={[styles.balanceVES, { color: theme.primaryText }]}>
            ≈ {formatVES(grandTotalVES)}
          </Text>
        )}
      </View>

      <View style={styles.overviewRow}>
        <Text style={[styles.overviewTitle, { color: theme.text }]}>Resumen</Text>
        <TouchableOpacity
          style={[
            styles.monthPill,
            {
              borderColor: theme.borderLight,
              backgroundColor: theme.isDark ? theme.surfaceLight : 'transparent',
            },
          ]}
          onPress={onOpenReceipt}
          activeOpacity={0.75}
        >
          <Text style={[styles.monthPillText, { color: theme.text }]}>
            {MONTH_NAMES[month].slice(0, 3)} {year}
          </Text>
          <MaterialCommunityIcons name="chevron-down" size={16} color={theme.text} />
        </TouchableOpacity>
      </View>

      <View style={styles.chartWrapper}>
        <Svg width="100%" height={chartHeight} viewBox={`0 0 ${chartWidth} ${chartHeight}`}>
          {[0, 0.33, 0.66, 1].map((step, i) => {
            const yPos = plotBottom - step * plotHeight;
            const labelVal = chartCeiling * step;
            return (
              <React.Fragment key={i}>
                <SvgText
                  x={28}
                  y={yPos + 4}
                  fontSize="10"
                  fontWeight="600"
                  fill={theme.textMuted}
                  textAnchor="end"
                >
                  ${formatAxisLabel(labelVal)}
                </SvgText>
                <Line
                  x1={plotLeft}
                  y1={yPos}
                  x2={chartWidth - 6}
                  y2={yPos}
                  stroke={gridColor}
                  strokeWidth="1"
                  strokeDasharray="4 4"
                />
              </React.Fragment>
            );
          })}

          {chartData.map((d, idx) => {
            const cx = plotLeft + idx * groupWidth + groupWidth / 2;
            const barW = 9;
            const extrasH = Math.max(6, (d.extras / chartCeiling) * plotHeight);
            const baseH = Math.max(8, (d.base / chartCeiling) * plotHeight);

            return (
              <React.Fragment key={idx}>
                <Rect
                  x={cx - barW - 2}
                  y={plotBottom - extrasH}
                  width={barW}
                  height={extrasH}
                  rx={4.5}
                  fill={extrasBarColor}
                />
                <Rect
                  x={cx + 2}
                  y={plotBottom - baseH}
                  width={barW}
                  height={baseH}
                  rx={4.5}
                  fill={baseBarColor}
                />
                <SvgText
                  x={cx}
                  y={chartHeight - 6}
                  fontSize="11"
                  fontWeight="600"
                  fill={theme.textSecondary}
                  textAnchor="middle"
                >
                  {d.label}
                </SvgText>
              </React.Fragment>
            );
          })}
        </Svg>

        <View style={styles.legendRow}>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: baseBarColor }]} />
            <Text style={[styles.legendText, { color: theme.textSecondary }]}>Sueldo Base</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: extrasBarColor }]} />
            <Text style={[styles.legendText, { color: theme.textSecondary }]}>Guardias y Extras</Text>
          </View>
        </View>
      </View>

      <View style={styles.statCardsRow}>
        <View
          style={[
            styles.statCard,
            theme.isDark && { borderWidth: 1, borderColor: '#362B66' },
          ]}
        >
          <FigmaStatCardBackground variant="midnight" />
          <View style={styles.statCardIconCircle}>
            <MaterialCommunityIcons name="arrow-down" size={18} color="#170636" />
          </View>
          <View>
            <Text style={styles.statCardTitle}>Pago Día 1 ({calculation.firstCutPercent}%)</Text>
            <Text style={styles.statCardAmount}>{formatUSD(calculation.firstCutTotal)}</Text>
            {bcvRate > 0 && (
              <Text style={styles.statCardVES}>{formatVES(calculation.firstCutTotal * bcvRate)}</Text>
            )}
          </View>
        </View>

        <View style={styles.statCard}>
          <FigmaStatCardBackground variant="violet" />
          <View style={styles.statCardIconCircle}>
            <MaterialCommunityIcons name="arrow-up" size={18} color="#6D16EB" />
          </View>
          <View>
            <Text style={styles.statCardTitle}>Pago Día 15 ({calculation.secondCutPercent}%)</Text>
            <Text style={styles.statCardAmount}>{formatUSD(calculation.secondCutTotal)}</Text>
            {bcvRate > 0 && (
              <Text style={styles.statCardVES}>{formatVES(calculation.secondCutTotal * bcvRate)}</Text>
            )}
          </View>
        </View>
      </View>

      {/* Desglose anual de todos los meses */}
      <View style={styles.annualSection}>
        <View style={styles.annualHeaderRow}>
          <View>
            <Text style={[styles.annualTitle, { color: theme.text }]}>Desglose por Año</Text>
            <Text style={[styles.annualSubtitle, { color: theme.textSecondary }]}>
              Salario base y guardias mes a mes
            </Text>
          </View>

          <View
            style={[
              styles.yearSelectorPill,
              {
                backgroundColor: theme.surfaceLight,
                borderColor: theme.borderLight,
              },
            ]}
          >
            <TouchableOpacity
              onPress={() => setSelectedYear((prev) => prev - 1)}
              style={styles.yearArrowBtn}
              activeOpacity={0.7}
            >
              <MaterialCommunityIcons name="chevron-left" size={20} color={theme.text} />
            </TouchableOpacity>
            <Text style={[styles.yearSelectorText, { color: theme.text }]}>
              {selectedYear}
            </Text>
            <TouchableOpacity
              onPress={() => setSelectedYear((prev) => prev + 1)}
              style={styles.yearArrowBtn}
              activeOpacity={0.7}
            >
              <MaterialCommunityIcons name="chevron-right" size={20} color={theme.text} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Tarjeta resumen del año */}
        <View
          style={[
            styles.annualSummaryCard,
            {
              backgroundColor: theme.isDark ? '#201B40' : '#F4F1FE',
              borderColor: theme.isDark ? '#3A316B' : '#E3D8FD',
            },
          ]}
        >
          <View style={styles.annualSummaryTop}>
            <Text style={[styles.annualSummaryLabel, { color: theme.textSecondary }]}>
              Acumulado {selectedYear}
            </Text>
            <Text style={[styles.annualSummaryTotal, { color: theme.text }]}>
              {formatUSD(annualTotals.total)}
            </Text>
          </View>
          <View style={[styles.annualSummaryDivider, { backgroundColor: theme.borderLight }]} />
          <View style={styles.annualSummaryMetrics}>
            <View style={styles.annualSummaryMetricCol}>
              <Text style={[styles.metricCaption, { color: theme.textMuted }]}>Salario Base Anual</Text>
              <Text style={[styles.metricValueBase, { color: theme.text }]}>
                {formatUSD(annualTotals.base)}
              </Text>
            </View>
            <View style={styles.annualSummaryMetricCol}>
              <Text style={[styles.metricCaption, { color: theme.textMuted }]}>Guardias y Extras</Text>
              <Text style={[styles.metricValueGuard, { color: theme.primaryText }]}>
                +{formatUSD(annualTotals.extras)}
              </Text>
            </View>
          </View>
        </View>

        {/* Lista de los 12 meses */}
        <View style={styles.monthsList}>
          {yearlyMonths.map((item) => {
            const hasActivity = item.extrasTotalPay > 0;
            return (
              <View
                key={item.monthIndex}
                style={[
                  styles.monthCard,
                  {
                    backgroundColor: theme.surfaceCard,
                    borderColor: item.isCurrentMonth ? theme.primary : theme.borderLight,
                  },
                  item.isCurrentMonth && styles.monthCardActive,
                ]}
              >
                <View style={styles.monthCardHeader}>
                  <View style={styles.monthNameRow}>
                    <Text style={[styles.monthNameText, { color: theme.text }]}>
                      {item.name}
                    </Text>
                    {item.isCurrentMonth && (
                      <View
                        style={[
                          styles.currentBadge,
                          { backgroundColor: theme.primaryBg },
                        ]}
                      >
                        <Text style={[styles.currentBadgeText, { color: theme.primaryText }]}>
                          Actual
                        </Text>
                      </View>
                    )}
                    {(item.guardCount > 0 || item.overtimeHours > 0) && (
                      <View
                        style={[
                          styles.activityBadge,
                          {
                            backgroundColor: theme.isDark
                              ? 'rgba(139, 92, 246, 0.16)'
                              : '#EFE9FE',
                          },
                        ]}
                      >
                        <Text style={[styles.activityBadgeText, { color: theme.primaryText }]}>
                          {item.guardCount > 0 ? `${item.guardCount}G` : ''}
                          {item.guardCount > 0 && item.overtimeHours > 0 ? ' · ' : ''}
                          {item.overtimeHours > 0 ? `${item.overtimeHours}h` : ''}
                        </Text>
                      </View>
                    )}
                  </View>

                  <Text style={[styles.monthTotalText, { color: theme.text }]}>
                    {formatUSD(item.grandTotal)}
                  </Text>
                </View>

                <View
                  style={[
                    styles.monthMetricsRow,
                    { borderTopColor: theme.border },
                  ]}
                >
                  <View style={styles.monthMetricCol}>
                    <Text style={[styles.monthMetricLabel, { color: theme.textMuted }]}>
                      Salario Base
                    </Text>
                    <Text style={[styles.monthMetricValue, { color: theme.textSecondary }]}>
                      {formatUSD(item.baseSalary)}
                    </Text>
                  </View>
                  <View style={[styles.monthMetricCol, styles.monthMetricRight]}>
                    <Text style={[styles.monthMetricLabel, { color: theme.textMuted }]}>
                      Guardias y Extras
                    </Text>
                    <Text
                      style={[
                        styles.monthMetricValue,
                        { color: hasActivity ? theme.primaryText : theme.textMuted },
                      ]}
                    >
                      {hasActivity ? `+${formatUSD(item.extrasTotalPay)}` : formatUSD(0)}
                    </Text>
                  </View>
                </View>
              </View>
            );
          })}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 38,
  },
  screenTitle: {
    fontSize: 18,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 20,
  },
  balanceHeader: {
    marginBottom: 22,
  },
  balanceLabel: {
    fontSize: 13,
    fontWeight: '600',
  },
  balanceValue: {
    fontSize: 32,
    fontWeight: '800',
    letterSpacing: -0.6,
    marginTop: 4,
  },
  balanceVES: {
    fontSize: 12,
    fontWeight: '700',
    marginTop: 2,
  },
  overviewRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  overviewTitle: {
    fontSize: 17,
    fontWeight: '800',
  },
  monthPill: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 7,
    gap: 6,
  },
  monthPillText: {
    fontSize: 12,
    fontWeight: '700',
  },
  chartWrapper: {
    marginBottom: 22,
  },
  legendRow: {
    flexDirection: 'row',
    gap: 20,
    marginTop: 10,
    paddingLeft: 34,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  legendDot: {
    width: 11,
    height: 11,
    borderRadius: 4,
  },
  legendText: {
    fontSize: 12,
    fontWeight: '600',
  },
  statCardsRow: {
    flexDirection: 'row',
    gap: 14,
  },
  statCard: {
    flex: 1,
    height: 162,
    borderRadius: 20,
    padding: 16,
    justifyContent: 'space-between',
    overflow: 'hidden',
    ...SHADOWS.card,
  },
  statCardIconCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  statCardTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.84)',
  },
  statCardAmount: {
    fontSize: 20,
    fontWeight: '800',
    color: '#FFFFFF',
    marginTop: 4,
    letterSpacing: -0.4,
  },
  statCardVES: {
    fontSize: 10,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.82)',
    marginTop: 2,
  },
  annualSection: {
    marginTop: 28,
  },
  annualHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  annualTitle: {
    fontSize: 17,
    fontWeight: '800',
  },
  annualSubtitle: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
  },
  yearSelectorPill: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 18,
    paddingHorizontal: 6,
    paddingVertical: 4,
    gap: 4,
  },
  yearArrowBtn: {
    padding: 4,
    borderRadius: 12,
  },
  yearSelectorText: {
    fontSize: 14,
    fontWeight: '800',
    minWidth: 44,
    textAlign: 'center',
  },
  annualSummaryCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 15,
    marginBottom: 14,
  },
  annualSummaryTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  annualSummaryLabel: {
    fontSize: 13,
    fontWeight: '700',
  },
  annualSummaryTotal: {
    fontSize: 19,
    fontWeight: '800',
  },
  annualSummaryDivider: {
    height: 1,
    marginVertical: 10,
  },
  annualSummaryMetrics: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  annualSummaryMetricCol: {
    flex: 1,
  },
  metricCaption: {
    fontSize: 11,
    fontWeight: '600',
  },
  metricValueBase: {
    fontSize: 15,
    fontWeight: '800',
    marginTop: 2,
  },
  metricValueGuard: {
    fontSize: 15,
    fontWeight: '800',
    marginTop: 2,
  },
  monthsList: {
    gap: 10,
  },
  monthCard: {
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  monthCardActive: {
    borderWidth: 1.5,
  },
  monthCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  monthNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  monthNameText: {
    fontSize: 15,
    fontWeight: '800',
  },
  currentBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  currentBadgeText: {
    fontSize: 10,
    fontWeight: '800',
  },
  activityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  activityBadgeText: {
    fontSize: 10,
    fontWeight: '800',
  },
  monthTotalText: {
    fontSize: 16,
    fontWeight: '800',
  },
  monthMetricsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    paddingTop: 9,
  },
  monthMetricCol: {
    flex: 1,
  },
  monthMetricRight: {
    alignItems: 'flex-end',
  },
  monthMetricLabel: {
    fontSize: 11,
    fontWeight: '600',
  },
  monthMetricValue: {
    fontSize: 13,
    fontWeight: '700',
    marginTop: 2,
  },
});
