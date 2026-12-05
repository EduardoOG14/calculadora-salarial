import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
} from 'react-native';
import Svg, { Path, Circle } from 'react-native-svg';
import { COLORS } from '../constants/theme';
import {
  MONTH_NAMES,
  calculateSalary,
  formatUSD,
  formatVES,
} from '../utils/calculator';
import { getMonthRecords } from '../storage/storage';
import { MaterialCommunityIcons } from '@expo/vector-icons';

function polarToCartesian(cx, cy, r, angleInDegrees) {
  const angleInRadians = ((angleInDegrees - 90) * Math.PI) / 180.0;
  return {
    x: cx + r * Math.cos(angleInRadians),
    y: cy + r * Math.sin(angleInRadians),
  };
}

function buildArcPath(cx, cy, r, startAngle, endAngle) {
  const start = polarToCartesian(cx, cy, r, startAngle);
  const end = polarToCartesian(cx, cy, r, endAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';
  return [
    'M', start.x, start.y,
    'A', r, r, 0, largeArcFlag, 1, end.x, end.y,
  ].join(' ');
}

function MonthlyArcGauge({
  segments,
  total,
  totalFormatted,
  subtitle,
  bcvSubtitle,
  centerBg,
  emptyTrackColor,
  dotColor,
  textColor,
  subTextColor,
}) {
  const width = 264;
  const height = 146;
  const vbWidth = 528;
  const vbHeight = 292;
  const cx = vbWidth / 2;
  const cy = 248;
  const radius = 198;
  const strokeWidth = 28;
  const dotRadius = radius - 38;
  const dotAngles = Array.from({ length: 19 }, (_, idx) => -86 + (idx * 172) / 18);

  const activeSegments = segments.filter((s) => s.value > 0);
  const arcSegments = [];

  if (total > 0 && activeSegments.length === 1) {
    arcSegments.push({
      ...activeSegments[0],
      startAngle: -90,
      endAngle: 90,
      midAngle: 0,
    });
  } else if (total > 0 && activeSegments.length >= 2) {
    const gapDeg = 12;
    const totalUsable = 180 - (activeSegments.length - 1) * gapDeg;
    const minDeg = Math.min(10, Math.floor(totalUsable / (activeSegments.length * 2)));
    const distributable = totalUsable - activeSegments.length * minDeg;

    let cursor = -90;
    activeSegments.forEach((seg, idx) => {
      const sweep = minDeg + distributable * (seg.value / total);
      const startAngle = cursor;
      const endAngle = idx === activeSegments.length - 1 ? 90 : startAngle + sweep;
      arcSegments.push({
        ...seg,
        startAngle,
        endAngle,
        midAngle: (startAngle + endAngle) / 2,
      });
      cursor = endAngle + gapDeg;
    });
  }

  const markerSegment =
    arcSegments.length >= 2 ? arcSegments.find((s) => s.key !== 'base') || arcSegments[1] : null;
  const markerPos = markerSegment
    ? polarToCartesian(cx, cy, radius, markerSegment.midAngle)
    : null;

  return (
    <View style={gaugeStyles.container}>
      <View style={[gaugeStyles.svgBox, { width, height }]}>
        <Svg
          width={width}
          height={height}
          viewBox={`0 0 ${vbWidth} ${vbHeight}`}
          style={Platform.OS === 'web' ? { shapeRendering: 'geometricPrecision' } : undefined}
        >
          {/* Pista punteada interior */}
          {dotAngles.map((deg, idx) => {
            const pt = polarToCartesian(cx, cy, dotRadius, deg);
            return (
              <Circle
                key={idx}
                cx={pt.x}
                cy={pt.y}
                r={3}
                fill={dotColor}
                opacity={0.45}
              />
            );
          })}

          {/* Pista vacía si total es 0 */}
          {arcSegments.length === 0 ? (
            <Path
              d={buildArcPath(cx, cy, radius, -90, 90)}
              fill="none"
              stroke={emptyTrackColor}
              strokeWidth={strokeWidth}
              strokeLinecap="round"
            />
          ) : (
            arcSegments.map((seg) => (
              <Path
                key={seg.key}
                d={buildArcPath(cx, cy, radius, seg.startAngle, seg.endAngle)}
                fill="none"
                stroke={seg.color}
                strokeWidth={strokeWidth}
                strokeLinecap="round"
              />
            ))
          )}

          {/* Indicador tipo nodo circular en el tramo de guardias */}
          {markerPos && markerSegment && (
            <>
              <Circle
                cx={markerPos.x}
                cy={markerPos.y}
                r={20}
                fill={markerSegment.color}
              />
              <Circle
                cx={markerPos.x}
                cy={markerPos.y}
                r={9}
                fill={centerBg}
              />
            </>
          )}
        </Svg>

        <View style={gaugeStyles.centerAmountBox} pointerEvents="none">
          <Text style={[gaugeStyles.centerAmount, { color: textColor }]} numberOfLines={1}>
            {totalFormatted}
          </Text>
        </View>
      </View>

      <Text style={[gaugeStyles.subtitle, { color: textColor }]}>{subtitle}</Text>
      {!!bcvSubtitle && (
        <Text style={[gaugeStyles.bcvSubtitle, { color: subTextColor }]}>{bcvSubtitle}</Text>
      )}
    </View>
  );
}

const gaugeStyles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingTop: 4,
    paddingBottom: 8,
  },
  svgBox: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerAmountBox: {
    position: 'absolute',
    bottom: 8,
    left: 24,
    right: 24,
    alignItems: 'center',
  },
  centerAmount: {
    fontSize: 25,
    fontWeight: '900',
    letterSpacing: -0.6,
  },
  subtitle: {
    fontSize: 13,
    fontWeight: '800',
    marginTop: 2,
  },
  bcvSubtitle: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 2,
  },
});

export default function StatisticScreen({
  settings,
  year,
  month,
  records,
  bcvRate = 0,
  theme = COLORS,
}) {
  const [selectedYear, setSelectedYear] = useState(year);
  const [yearlyMonths, setYearlyMonths] = useState([]);
  const [expandedMonth, setExpandedMonth] = useState(null);

  useEffect(() => {
    setSelectedYear(year);
    setExpandedMonth(null);
  }, [year]);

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
          guardTotalPay: calc.guardTotalPay || 0,
          totalGuardDays: calc.totalGuardDays || 0,
          guardDutyName: calc.guardDutyName || 'Guardia Regular',
          fullGuardTotalPay: calc.fullGuardTotalPay || 0,
          totalFullGuardDays: calc.totalFullGuardDays || 0,
          fullGuardDutyName: calc.fullGuardDutyName || 'Guardia Completa',
          specialTotalPay: calc.specialTotalPay || 0,
          totalSpecialDays: calc.totalSpecialDays || 0,
          specialPayName: calc.specialPayName || 'Guardia Especial',
          weekendTotalPay: calc.weekendTotalPay || 0,
          totalWeekendDays: calc.totalWeekendDays || 0,
          weekendName: calc.weekendName || 'Fin de Semana',
          overtimeTotalPay: calc.overtimeTotalPay || 0,
          overtimeName: calc.overtimeName || 'Horas Extras',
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

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.surface }]}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      <Text style={[styles.screenTitle, { color: theme.text }]}>Estadísticas</Text>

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
              onPress={() => {
                setSelectedYear((prev) => prev - 1);
                setExpandedMonth(null);
              }}
              style={styles.yearArrowBtn}
              activeOpacity={0.7}
            >
              <MaterialCommunityIcons name="chevron-left" size={20} color={theme.text} />
            </TouchableOpacity>
            <Text style={[styles.yearSelectorText, { color: theme.text }]}>
              {selectedYear}
            </Text>
            <TouchableOpacity
              onPress={() => {
                setSelectedYear((prev) => prev + 1);
                setExpandedMonth(null);
              }}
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
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={[styles.annualSummaryTotal, { color: theme.text }]}>
                {formatUSD(annualTotals.total)}
              </Text>
              {bcvRate > 0 && (
                <Text style={[styles.annualSummaryVES, { color: theme.primaryText }]}>
                  ≈ {formatVES(annualTotals.total * bcvRate)}
                </Text>
              )}
            </View>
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
            const isExpanded = expandedMonth === item.monthIndex;

            const baseColor = theme.isDark ? '#9F8BFF' : '#856BF7';
            const piePanelBg = theme.isDark ? '#15112A' : '#F8F7FC';
            const pieSegments = [
              {
                key: 'base',
                label: 'Salario Base',
                detail: 'Fijo mensual',
                value: item.baseSalary,
                color: baseColor,
              },
              {
                key: 'guard',
                label: item.guardDutyName,
                detail: `${item.totalGuardDays} ${item.totalGuardDays === 1 ? 'día' : 'días'}`,
                value: item.guardTotalPay,
                color: theme.guardia,
              },
              {
                key: 'fullGuard',
                label: item.fullGuardDutyName,
                detail: `${item.totalFullGuardDays} ${item.totalFullGuardDays === 1 ? 'día' : 'días'}`,
                value: item.fullGuardTotalPay,
                color: theme.guardiaCompleta,
              },
              {
                key: 'special',
                label: item.specialPayName,
                detail: `${item.totalSpecialDays} ${item.totalSpecialDays === 1 ? 'día' : 'días'}`,
                value: item.specialTotalPay,
                color: theme.special,
              },
              {
                key: 'weekend',
                label: item.weekendName,
                detail: `${item.totalWeekendDays} ${item.totalWeekendDays === 1 ? 'día' : 'días'}`,
                value: item.weekendTotalPay,
                color: theme.weekend,
              },
              {
                key: 'overtime',
                label: item.overtimeName,
                detail: `${item.overtimeHours} ${item.overtimeHours === 1 ? 'hora' : 'hrs'}`,
                value: item.overtimeTotalPay,
                color: theme.overtime,
              },
            ];

            const guardTypes = pieSegments.filter((s) => s.key !== 'base');
            const activeGuardTypes = guardTypes.filter((s) => s.value > 0);
            const basePct = item.grandTotal > 0 ? ((item.baseSalary / item.grandTotal) * 100).toFixed(1) : '0.0';
            const extrasPct = item.grandTotal > 0 ? ((item.extrasTotalPay / item.grandTotal) * 100).toFixed(1) : '0.0';

            return (
              <TouchableOpacity
                key={item.monthIndex}
                activeOpacity={0.85}
                onPress={() =>
                  setExpandedMonth((prev) => (prev === item.monthIndex ? null : item.monthIndex))
                }
                style={[
                  styles.monthCard,
                  {
                    backgroundColor: theme.surfaceCard,
                    borderColor: isExpanded || item.isCurrentMonth ? theme.primary : theme.borderLight,
                  },
                  (isExpanded || item.isCurrentMonth) && styles.monthCardActive,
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

                  <View style={styles.monthRightGroup}>
                    <Text style={[styles.monthTotalText, { color: theme.text }]}>
                      {formatUSD(item.grandTotal)}
                    </Text>
                    <MaterialCommunityIcons
                      name={isExpanded ? 'chevron-up' : 'chevron-down'}
                      size={18}
                      color={theme.textMuted}
                    />
                  </View>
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

                {isExpanded && (
                  <View
                    style={[
                      styles.expandedBox,
                      {
                        backgroundColor: piePanelBg,
                        borderColor: theme.border,
                      },
                    ]}
                  >
                    <MonthlyArcGauge
                      segments={pieSegments}
                      total={item.grandTotal}
                      totalFormatted={formatUSD(item.grandTotal)}
                      subtitle={`Total ganado en ${item.name}`}
                      bcvSubtitle={
                        bcvRate > 0
                          ? `Equivalente BCV: ${formatVES(item.grandTotal * bcvRate)}`
                          : `${item.guardCount} guardias · ${item.overtimeHours} hrs extras`
                      }
                      centerBg={piePanelBg}
                      emptyTrackColor={theme.surfaceLight}
                      dotColor={theme.textMuted}
                      textColor={theme.text}
                      subTextColor={theme.textSecondary}
                    />

                    {/* Comparativa Salario Base vs Total Guardias */}
                    <View
                      style={[
                        styles.splitCardsRow,
                        {
                          backgroundColor: theme.surfaceCard,
                          borderColor: theme.border,
                        },
                      ]}
                    >
                      <View style={styles.summarySplitItem}>
                        <View style={styles.legendLabelRow}>
                          <View style={[styles.legendDot, { backgroundColor: baseColor }]} />
                          <Text style={[styles.splitLabel, { color: theme.text }]}>
                            Salario Base
                          </Text>
                        </View>
                        <Text style={[styles.splitAmount, { color: theme.text }]}>
                          {formatUSD(item.baseSalary)}
                        </Text>
                        <Text style={[styles.splitPct, { color: theme.textMuted }]}>
                          {basePct}% del total
                        </Text>
                      </View>

                      <View
                        style={[
                          styles.splitVerticalDivider,
                          { backgroundColor: theme.border },
                        ]}
                      />

                      <View style={[styles.summarySplitItem, { alignItems: 'flex-end' }]}>
                        <View style={styles.legendLabelRow}>
                          <View style={[styles.legendDot, { backgroundColor: theme.primaryText }]} />
                          <Text style={[styles.splitLabel, { color: theme.text }]}>
                            Total Guardias
                          </Text>
                        </View>
                        <Text
                          style={[
                            styles.splitAmountRight,
                            { color: hasActivity ? theme.primaryText : theme.textMuted },
                          ]}
                        >
                          +{formatUSD(item.extrasTotalPay)}
                        </Text>
                        <Text style={[styles.splitPctRight, { color: theme.textMuted }]}>
                          {extrasPct}% del total
                        </Text>
                      </View>
                    </View>

                    {/* Desglose por cada tipo de guardia */}
                    <View
                      style={[
                        styles.guardTypesSection,
                        { borderTopColor: theme.border },
                      ]}
                    >
                      <Text style={[styles.guardTypesTitle, { color: theme.textSecondary }]}>
                        POR TIPO DE GUARDIA Y EXTRA
                      </Text>

                      {activeGuardTypes.length === 0 ? (
                        <Text style={[styles.noGuardsText, { color: theme.textMuted }]}>
                          Sin guardias ni horas extras registradas en {item.name}.
                        </Text>
                      ) : (
                        <View style={styles.guardTypesList}>
                          {activeGuardTypes.map((seg) => {
                            const pct =
                              item.grandTotal > 0
                                ? ((seg.value / item.grandTotal) * 100).toFixed(1)
                                : '0.0';
                            return (
                              <View key={seg.key} style={styles.guardTypeRow}>
                                <View style={styles.guardTypeLeft}>
                                  <View
                                    style={[
                                      styles.legendDot,
                                      { backgroundColor: seg.color },
                                    ]}
                                  />
                                  <View>
                                    <Text style={[styles.guardTypeName, { color: theme.text }]}>
                                      {seg.label}
                                    </Text>
                                    <Text style={[styles.guardTypeDetail, { color: theme.textMuted }]}>
                                      {seg.detail} · {pct}% del total
                                    </Text>
                                  </View>
                                </View>
                                <Text style={[styles.guardTypeAmount, { color: seg.color }]}>
                                  +{formatUSD(seg.value)}
                                </Text>
                              </View>
                            );
                          })}
                        </View>
                      )}
                    </View>
                  </View>
                )}
              </TouchableOpacity>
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
    marginBottom: 18,
  },
  annualSection: {
    marginTop: 2,
  },
  annualSummaryVES: {
    fontSize: 11,
    fontWeight: '700',
    marginTop: 2,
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
  monthRightGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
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
  expandedBox: {
    marginTop: 12,
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
  },
  splitCardsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    borderWidth: 1,
    paddingVertical: 10,
    paddingHorizontal: 14,
    marginTop: 8,
  },
  summarySplitItem: {
    flex: 1,
  },
  legendLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  splitLabel: {
    fontSize: 12,
    fontWeight: '700',
  },
  splitAmount: {
    fontSize: 16,
    fontWeight: '800',
    marginTop: 3,
    paddingLeft: 17,
  },
  splitPct: {
    fontSize: 11,
    fontWeight: '600',
    paddingLeft: 17,
  },
  splitAmountRight: {
    fontSize: 16,
    fontWeight: '800',
    marginTop: 3,
  },
  splitPctRight: {
    fontSize: 11,
    fontWeight: '600',
  },
  splitVerticalDivider: {
    width: 1,
    alignSelf: 'stretch',
    marginHorizontal: 10,
  },
  guardTypesSection: {
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
  },
  guardTypesTitle: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.6,
    marginBottom: 8,
  },
  noGuardsText: {
    fontSize: 12,
    fontStyle: 'italic',
  },
  guardTypesList: {
    gap: 8,
  },
  guardTypeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  guardTypeLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  guardTypeName: {
    fontSize: 13,
    fontWeight: '700',
  },
  guardTypeDetail: {
    fontSize: 11,
    fontWeight: '600',
  },
  guardTypeAmount: {
    fontSize: 13,
    fontWeight: '800',
  },
});
