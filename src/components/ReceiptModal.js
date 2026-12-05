import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { COLORS, SHADOWS } from '../constants/theme';
import {
  MONTH_NAMES,
  calculateSalary,
  formatUSD,
  formatVES,
  generateShareText,
} from '../utils/calculator';
import { shareSalaryText } from '../utils/platformActions';
import {
  FigmaHeaderGradient,
  ReceiptSuccessCheckVector,
  HeaderChevronLeftVector,
  HeaderShareVector,
  WalletDuotoneIcon,
} from './FigmaVectors';
import { MaterialCommunityIcons } from '@expo/vector-icons';

export default function ReceiptModal({
  visible,
  settings,
  year,
  month,
  records,
  bcvRate = 0,
  onClose,
  theme = COLORS,
}) {
  const [showDetail, setShowDetail] = useState(false);

  if (!visible) return null;

  const calculation = calculateSalary(settings, records, year, month);
  const grandTotalVES = bcvRate > 0 ? calculation.grandTotal * bcvRate : 0;

  const handleShareWhatsApp = async () => {
    try {
      const text = generateShareText(calculation, settings, year, month, bcvRate);
      await shareSalaryText(text, `Comprobante Salarial - ${MONTH_NAMES[month]} ${year}`);
    } catch (e) {
      console.log('Error compartiendo comprobante:', e);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={false}
      onRequestClose={onClose}
    >
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        <View style={styles.heroHeader}>
          <FigmaHeaderGradient height={210} />

          <View style={styles.headerNavRow}>
            <TouchableOpacity style={styles.circleHeaderBtn} onPress={onClose} activeOpacity={0.75}>
              <HeaderChevronLeftVector size={18} color="#FFFFFF" />
            </TouchableOpacity>

            <Text style={styles.headerTitle}>Comprobante</Text>

            <TouchableOpacity
              style={styles.circleHeaderBtn}
              onPress={handleShareWhatsApp}
              activeOpacity={0.75}
            >
              <HeaderShareVector size={18} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>

        <ScrollView
          style={styles.bodyScroll}
          contentContainerStyle={styles.bodyContent}
          showsVerticalScrollIndicator={false}
        >
          <View
            style={[
              styles.receiptCard,
              {
                backgroundColor: theme.surface,
                borderColor: theme.border,
                borderWidth: theme.isDark ? 1 : 0,
              },
            ]}
          >
            <View style={styles.receiptTopSection}>
              <ReceiptSuccessCheckVector size={70} haloColor={theme.successHalo} />
              <Text style={[styles.successTitle, { color: theme.text }]}>¡Cálculo Listo!</Text>
              <Text style={[styles.successSub, { color: theme.textSecondary }]}>
                Resumen salarial de {MONTH_NAMES[month]} {year}
              </Text>
            </View>

            <View style={[styles.divider, { backgroundColor: theme.border }]} />

            <View style={styles.receiptBody}>
              <View style={styles.kvRow}>
                <Text style={[styles.kvLabel, { color: theme.textSecondary }]}>Total del Mes</Text>
                <Text style={[styles.kvValueBig, { color: theme.text }]}>
                  {formatUSD(calculation.grandTotal)}
                </Text>
              </View>

              <View
                style={[
                  styles.innerCutsBox,
                  {
                    backgroundColor: theme.surfaceLight,
                    borderColor: theme.border,
                  },
                ]}
              >
                <View style={styles.innerCutsLeft}>
                  <View style={[styles.innerIconBg, { backgroundColor: theme.primaryBg }]}>
                    <WalletDuotoneIcon
                      size={22}
                      color={theme.primaryText}
                      fillTint={theme.duotoneFill}
                      badgeBg={theme.surface}
                    />
                  </View>
                  <View>
                    <Text style={[styles.innerCutName, { color: theme.text }]}>
                      Día 1: {formatUSD(calculation.firstCutTotal)}
                    </Text>
                    <Text style={[styles.innerCutSub, { color: theme.textSecondary }]}>
                      Día 15: {formatUSD(calculation.secondCutTotal)}
                    </Text>
                  </View>
                </View>
                <Text
                  style={[
                    styles.innerPercentBadge,
                    { color: theme.primaryText, backgroundColor: theme.primaryBg },
                  ]}
                >
                  {calculation.firstCutPercent}/{calculation.secondCutPercent}%
                </Text>
              </View>

              <View style={styles.kvRow}>
                <Text style={[styles.kvLabel, { color: theme.textSecondary }]}>Días trabajados</Text>
                <Text style={[styles.kvValue, { color: theme.text }]}>
                  {calculation.dailyBreakdown.length} día(s)
                </Text>
              </View>

              {bcvRate > 0 && (
                <View style={styles.kvRow}>
                  <Text style={[styles.kvLabel, { color: theme.textSecondary }]}>Equivalente BCV</Text>
                  <Text style={[styles.kvValue, { color: theme.text }]}>{formatVES(grandTotalVES)}</Text>
                </View>
              )}
            </View>

            <TouchableOpacity
              style={[
                styles.seeDetailFooter,
                {
                  backgroundColor: theme.surfaceLight,
                  borderTopColor: theme.border,
                },
              ]}
              onPress={() => setShowDetail(!showDetail)}
              activeOpacity={0.75}
            >
              <Text style={[styles.seeDetailText, { color: theme.text }]}>Ver Detalle</Text>
              <MaterialCommunityIcons
                name={showDetail ? 'chevron-up' : 'chevron-down'}
                size={18}
                color={theme.text}
              />
            </TouchableOpacity>

            {showDetail && (
              <View style={[styles.expandedDetails, { backgroundColor: theme.surfaceLight }]}>
                <View style={styles.detailRow}>
                  <Text style={[styles.detailLabel, { color: theme.textSecondary }]}>Sueldo base</Text>
                  <Text style={[styles.detailVal, { color: theme.text }]}>
                    {formatUSD(calculation.baseSalary)}
                  </Text>
                </View>
                {calculation.totalGuardDays > 0 && (
                  <View style={styles.detailRow}>
                    <Text style={[styles.detailLabel, { color: theme.textSecondary }]}>
                      Guardias regulares ({calculation.totalGuardDays})
                    </Text>
                    <Text style={[styles.detailVal, { color: theme.guardia }]}>
                      +{formatUSD(calculation.guardTotalPay)}
                    </Text>
                  </View>
                )}
                {calculation.totalFullGuardDays > 0 && (
                  <View style={styles.detailRow}>
                    <Text style={[styles.detailLabel, { color: theme.textSecondary }]}>
                      Guardias completas ({calculation.totalFullGuardDays})
                    </Text>
                    <Text style={[styles.detailVal, { color: theme.guardiaCompleta }]}>
                      +{formatUSD(calculation.fullGuardTotalPay)}
                    </Text>
                  </View>
                )}
                {calculation.totalSpecialDays > 0 && (
                  <View style={styles.detailRow}>
                    <Text style={[styles.detailLabel, { color: theme.textSecondary }]}>
                      Guardias especiales ({calculation.totalSpecialDays})
                    </Text>
                    <Text style={[styles.detailVal, { color: theme.special }]}>
                      +{formatUSD(calculation.specialTotalPay)}
                    </Text>
                  </View>
                )}
                {calculation.totalWeekendDays > 0 && (
                  <View style={styles.detailRow}>
                    <Text style={[styles.detailLabel, { color: theme.textSecondary }]}>
                      Fines de semana ({calculation.totalWeekendDays})
                    </Text>
                    <Text style={[styles.detailVal, { color: theme.weekend }]}>
                      +{formatUSD(calculation.weekendTotalPay)}
                    </Text>
                  </View>
                )}
                {calculation.totalOvertimeHours > 0 && (
                  <View style={styles.detailRow}>
                    <Text style={[styles.detailLabel, { color: theme.textSecondary }]}>
                      Horas extras ({calculation.totalOvertimeHours}h)
                    </Text>
                    <Text style={[styles.detailVal, { color: theme.overtime }]}>
                      +{formatUSD(calculation.overtimeTotalPay)}
                    </Text>
                  </View>
                )}
              </View>
            )}
          </View>
        </ScrollView>

        <View style={[styles.bottomCtaBar, { backgroundColor: theme.background }]}>
          <TouchableOpacity
            style={styles.primaryDoneBtn}
            onPress={handleShareWhatsApp}
            activeOpacity={0.85}
          >
            <MaterialCommunityIcons name="whatsapp" size={20} color="#FFFFFF" />
            <Text style={styles.primaryDoneText}>Enviar por WhatsApp</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  heroHeader: {
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 92,
    position: 'relative',
    overflow: 'hidden',
  },
  headerNavRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  circleHeaderBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  bodyScroll: {
    flex: 1,
    marginTop: -66,
  },
  bodyContent: {
    paddingHorizontal: 20,
    paddingBottom: 24,
  },
  receiptCard: {
    borderRadius: 22,
    overflow: 'hidden',
    ...SHADOWS.floating,
  },
  receiptTopSection: {
    alignItems: 'center',
    paddingTop: 28,
    paddingBottom: 20,
    paddingHorizontal: 20,
  },
  successTitle: {
    fontSize: 19,
    fontWeight: '800',
    marginTop: 14,
  },
  successSub: {
    fontSize: 13,
    textAlign: 'center',
    marginTop: 4,
  },
  divider: {
    height: 1,
    marginHorizontal: 20,
  },
  receiptBody: {
    padding: 20,
    gap: 14,
  },
  kvRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  kvLabel: {
    fontSize: 13,
    fontWeight: '500',
  },
  kvValueBig: {
    fontSize: 16,
    fontWeight: '800',
  },
  kvValue: {
    fontSize: 13,
    fontWeight: '700',
  },
  innerCutsBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderRadius: 14,
    padding: 12,
  },
  innerCutsLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  innerIconBg: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  innerCutName: {
    fontSize: 14,
    fontWeight: '800',
  },
  innerCutSub: {
    fontSize: 12,
    marginTop: 2,
  },
  innerPercentBadge: {
    fontSize: 11,
    fontWeight: '800',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  seeDetailFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderTopWidth: 1,
  },
  seeDetailText: {
    fontSize: 14,
    fontWeight: '700',
  },
  expandedDetails: {
    paddingHorizontal: 20,
    paddingBottom: 16,
    gap: 6,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  detailLabel: {
    fontSize: 12,
  },
  detailVal: {
    fontSize: 12,
    fontWeight: '700',
  },
  bottomCtaBar: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 22,
  },
  primaryDoneBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 16,
    paddingVertical: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    ...SHADOWS.purpleGlow,
  },
  primaryDoneText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#FFFFFF',
  },
});
