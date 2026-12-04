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
import { MaterialCommunityIcons } from '@expo/vector-icons';

export default function SalarySummaryCard({
  calculation,
  periodName,
  bcvRate = 0,
  bcvLoading = false,
  onRefreshBcv,
  onShare,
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
    <View style={styles.wrapper}>
      {/* Encabezado Hero Púrpura estilo E-Wallet Figma */}
      <View style={styles.heroHeader}>
        {/* Orbes decorativos suaves en el fondo del header */}
        <View style={styles.glowOrbTopRight} />
        <View style={styles.glowOrbBottomLeft} />

        {/* Barra superior: Título + BCV + Botón Compartir circular */}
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
                <Text style={styles.bcvFlag}>🇻🇪</Text>
                <Text style={styles.bcvText}>
                  Bs. {bcvRate.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </Text>
                {bcvLoading ? (
                  <ActivityIndicator size="small" color="#FFFFFF" style={{ marginLeft: 4 }} />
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
                <MaterialCommunityIcons name="share-variant-outline" size={18} color="#FFFFFF" />
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Balance Total Centrado (estilo Available Balance de Figma) */}
        <View style={styles.balanceCenter}>
          <Text style={styles.balanceLabel}>TOTAL ESTIMADO DEL MES</Text>
          <Text style={styles.balanceHeroUSD}>{formatUSD(grandTotal)}</Text>
          {bcvRate > 0 && (
            <View style={styles.balanceVesPill}>
              <Text style={styles.balanceVesText}>≈ {formatVES(grandTotalVES)}</Text>
            </View>
          )}
        </View>
      </View>

      {/* Tarjeta Blanca Flotante Superpuesta con Cortes Quincenales */}
      <View style={styles.floatingCard}>
        <View style={styles.cutsRow}>
          {/* Quincena 1 */}
          <View style={styles.cutCol}>
            <View style={[styles.cutBadge, { backgroundColor: COLORS.primaryBg }]}>
              <View style={[styles.cutDot, { backgroundColor: COLORS.primary }]} />
              <Text style={[styles.cutBadgeText, { color: COLORS.primary }]}>
                DÍA 1 ({firstCutPercent}%)
              </Text>
            </View>
            <Text style={styles.cutAmountUSD}>{formatUSD(firstCutTotal)}</Text>
            {bcvRate > 0 && (
              <Text style={styles.cutAmountVES}>≈ {formatVES(firstCutVES)}</Text>
            )}
            <Text style={styles.cutFootnote}>Base + Extras</Text>
          </View>

          <View style={styles.verticalDivider} />

          {/* Quincena 2 */}
          <View style={styles.cutCol}>
            <View style={[styles.cutBadge, { backgroundColor: COLORS.surfaceLight }]}>
              <View style={[styles.cutDot, { backgroundColor: COLORS.brandMidnight }]} />
              <Text style={[styles.cutBadgeText, { color: COLORS.brandMidnight }]}>
                DÍA 15 ({secondCutPercent}%)
              </Text>
            </View>
            <Text style={styles.cutAmountUSD}>{formatUSD(secondCutTotal)}</Text>
            {bcvRate > 0 && (
              <Text style={styles.cutAmountVES}>≈ {formatVES(secondCutVES)}</Text>
            )}
            <Text style={styles.cutFootnote}>2da quincena</Text>
          </View>
        </View>

        {/* Enlace "Ver desglose" estilo "See more" de Figma */}
        {extrasTotalPay > 0 && (
          <TouchableOpacity
            style={styles.seeMoreBtn}
            onPress={() => setShowDetail(!showDetail)}
            activeOpacity={0.7}
          >
            <Text style={styles.seeMoreText}>
              {showDetail
                ? 'Ocultar desglose ▲'
                : `Ver desglose (+${formatUSD(extrasTotalPay)} en extras) ▼`}
            </Text>
          </TouchableOpacity>
        )}

        {/* Desglose desplegable limpio */}
        {showDetail && (
          <View style={styles.detailBox}>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Sueldo base mensual</Text>
              <Text style={styles.detailValue}>{formatUSD(baseSalary)}</Text>
            </View>

            {totalGuardDays > 0 && (
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>🛡️ Guardias regulares ({totalGuardDays})</Text>
                <Text style={[styles.detailValue, { color: COLORS.guardia }]}>+{formatUSD(guardTotalPay)}</Text>
              </View>
            )}

            {totalFullGuardDays > 0 && (
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>⭐ Guardias completas ({totalFullGuardDays})</Text>
                <Text style={[styles.detailValue, { color: COLORS.primary }]}>+{formatUSD(fullGuardTotalPay)}</Text>
              </View>
            )}

            {totalSpecialDays > 0 && (
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>✨ Guardias especiales ({totalSpecialDays})</Text>
                <Text style={[styles.detailValue, { color: COLORS.special }]}>+{formatUSD(specialTotalPay)}</Text>
              </View>
            )}

            {totalWeekendDays > 0 && (
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>🏖️ Fines de semana ({totalWeekendDays})</Text>
                <Text style={[styles.detailValue, { color: COLORS.weekend }]}>+{formatUSD(weekendTotalPay)}</Text>
              </View>
            )}

            {totalOvertimeHours > 0 && (
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>⏱️ Horas extras ({totalOvertimeHours}h)</Text>
                <Text style={[styles.detailValue, { color: COLORS.overtime }]}>+{formatUSD(overtimeTotalPay)}</Text>
              </View>
            )}
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 8,
  },
  heroHeader: {
    backgroundColor: COLORS.brandDeep,
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 56,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    overflow: 'hidden',
    position: 'relative',
  },
  glowOrbTopRight: {
    position: 'absolute',
    top: -40,
    right: -30,
    width: 170,
    height: 170,
    borderRadius: 85,
    backgroundColor: COLORS.brandMid,
    opacity: 0.45,
  },
  glowOrbBottomLeft: {
    position: 'absolute',
    bottom: -50,
    left: -30,
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: COLORS.primary,
    opacity: 0.3,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 18,
  },
  appTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: -0.3,
  },
  periodSubtitle: {
    fontSize: 12,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.72)',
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
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.18)',
  },
  bcvFlag: {
    fontSize: 12,
    marginRight: 4,
  },
  bcvText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  circleHeaderBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.18)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  balanceCenter: {
    alignItems: 'center',
    paddingVertical: 2,
  },
  balanceLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: 'rgba(255, 255, 255, 0.72)',
    letterSpacing: 0.8,
  },
  balanceHeroUSD: {
    fontSize: 34,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: -0.8,
    marginTop: 4,
  },
  balanceVesPill: {
    marginTop: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 14,
  },
  balanceVesText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#E9D8FD',
  },
  floatingCard: {
    backgroundColor: COLORS.surface,
    marginHorizontal: 16,
    marginTop: -38,
    borderRadius: 22,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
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
    height: 62,
    backgroundColor: COLORS.border,
  },
  cutBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 10,
    gap: 5,
    marginBottom: 6,
  },
  cutDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  cutBadgeText: {
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.3,
  },
  cutAmountUSD: {
    fontSize: 21,
    fontWeight: '900',
    color: COLORS.text,
    letterSpacing: -0.5,
  },
  cutAmountVES: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  cutFootnote: {
    fontSize: 10,
    fontWeight: '600',
    color: COLORS.textMuted,
    marginTop: 3,
  },
  seeMoreBtn: {
    alignItems: 'center',
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  seeMoreText: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.primary,
  },
  detailBox: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    gap: 7,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  detailLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  detailValue: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.text,
  },
});
