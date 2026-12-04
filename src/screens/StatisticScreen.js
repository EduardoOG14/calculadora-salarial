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
}) {
  const [chartData, setChartData] = useState([]);

  const calculation = calculateSalary(settings, records, year, month);
  const grandTotalVES = bcvRate > 0 ? calculation.grandTotal * bcvRate : 0;

  // Cargar los últimos 6 meses desde AsyncStorage para mostrar datos reales en la gráfica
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

  // Calcular escala máxima de la gráfica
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

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      {/* Encabezado limpio estilo Statistic de Figma */}
      <Text style={styles.screenTitle}>Estadísticas</Text>

      {/* Balance Total */}
      <View style={styles.balanceHeader}>
        <Text style={styles.balanceLabel}>Total {MONTH_NAMES[month]} {year}</Text>
        <Text style={styles.balanceValue}>{formatUSD(calculation.grandTotal)}</Text>
        {bcvRate > 0 && (
          <Text style={styles.balanceVES}>≈ {formatVES(grandTotalVES)}</Text>
        )}
      </View>

      {/* Cabecera de la gráfica + Pill desplegable */}
      <View style={styles.overviewRow}>
        <Text style={styles.overviewTitle}>Resumen</Text>
        <TouchableOpacity style={styles.monthPill} onPress={onOpenReceipt} activeOpacity={0.75}>
          <Text style={styles.monthPillText}>{MONTH_NAMES[month].slice(0, 3)} {year}</Text>
          <MaterialCommunityIcons name="chevron-down" size={16} color={COLORS.text} />
        </TouchableOpacity>
      </View>

      {/* Gráfica de barras verticales redondeadas idéntica a Figma */}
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
                  fill="#9292A0"
                  textAnchor="end"
                >
                  ${formatAxisLabel(labelVal)}
                </SvgText>
                <Line
                  x1={plotLeft}
                  y1={yPos}
                  x2={chartWidth - 6}
                  y2={yPos}
                  stroke="#E8E8F0"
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
                {/* Barra Púrpura Eléctrico: Extras / Guardias */}
                <Rect
                  x={cx - barW - 2}
                  y={plotBottom - extrasH}
                  width={barW}
                  height={extrasH}
                  rx={4.5}
                  fill="#741CF5"
                />
                {/* Barra Midnight Indigo: Sueldo Base */}
                <Rect
                  x={cx + 2}
                  y={plotBottom - baseH}
                  width={barW}
                  height={baseH}
                  rx={4.5}
                  fill="#170636"
                />
                {/* Etiqueta de Mes */}
                <SvgText
                  x={cx}
                  y={chartHeight - 6}
                  fontSize="11"
                  fontWeight="600"
                  fill="#8D8D9B"
                  textAnchor="middle"
                >
                  {d.label}
                </SvgText>
              </React.Fragment>
            );
          })}
        </Svg>

        {/* Leyenda de la gráfica */}
        <View style={styles.legendRow}>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: '#170636' }]} />
            <Text style={styles.legendText}>Sueldo Base</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: '#741CF5' }]} />
            <Text style={styles.legendText}>Guardias y Extras</Text>
          </View>
        </View>
      </View>

      {/* Dos tarjetas con degradado y flecha gigante de Figma (Día 1 & Día 15) */}
      <View style={styles.statCardsRow}>
        {/* Pago Día 1 (Midnight Indigo) */}
        <View style={styles.statCard}>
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

        {/* Pago Día 15 (Electric Purple) */}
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
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 38,
  },
  screenTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.text,
    textAlign: 'center',
    marginBottom: 20,
  },
  balanceHeader: {
    marginBottom: 22,
  },
  balanceLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  balanceValue: {
    fontSize: 32,
    fontWeight: '800',
    color: '#170636',
    letterSpacing: -0.6,
    marginTop: 4,
  },
  balanceVES: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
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
    color: COLORS.text,
  },
  monthPill: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E5EF',
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 7,
    gap: 6,
  },
  monthPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.text,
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
    color: COLORS.textSecondary,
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
    color: 'rgba(255, 255, 255, 0.78)',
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
    color: 'rgba(255, 255, 255, 0.76)',
    marginTop: 2,
  },
});
