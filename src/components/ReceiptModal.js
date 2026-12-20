import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  Platform,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS, SHADOWS, TABULAR_NUMS } from '../constants/theme';
import {
  MONTH_NAMES,
  calculateSalary,
  formatUSD,
  formatVES,
  generateShareText,
} from '../utils/calculator';
import { shareSalaryText } from '../utils/platformActions';
import { FigmaHeaderGradient } from './FigmaVectors';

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
      await shareSalaryText(text, `Comprobante salarial - ${MONTH_NAMES[month]} ${year}`);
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
      <View
        style={[
          styles.webOuter,
          Platform.OS === 'web' && { backgroundColor: theme.isDark ? '#090717' : '#EAEAF4' },
        ]}
      >
      <View
        style={[
          styles.container,
          { backgroundColor: theme.background },
          Platform.OS === 'web' && styles.webFrame,
        ]}
      >
        {/* Encabezado con degradado y orbGlow Figma */}
        <View style={styles.heroHeader}>
          <FigmaHeaderGradient height={200} />

          <View style={styles.headerNavRow}>
            <TouchableOpacity
              style={styles.circleHeaderBtn}
              onPress={onClose}
              activeOpacity={0.75}
            >
              <MaterialCommunityIcons name="chevron-left" size={20} color="#FFFFFF" />
            </TouchableOpacity>

            <Text style={styles.headerTitle}>Comprobante</Text>

            <TouchableOpacity
              style={styles.circleHeaderBtn}
              onPress={handleShareWhatsApp}
              activeOpacity={0.75}
            >
              <MaterialCommunityIcons name="export-variant" size={18} color="#FFFFFF" />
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
                backgroundColor: theme.surfaceCard,
                borderColor: theme.border,
                borderWidth: theme.isDark ? 1 : 0,
              },
              SHADOWS.floating,
            ]}
          >
            <View style={styles.receiptTopSection}>
              <View style={[styles.checkBadge, { backgroundColor: theme.successBg }]}>
                <MaterialCommunityIcons name="check" size={22} color={theme.success} />
              </View>
              <Text style={[styles.successTitle, { color: theme.text }]}>Cálculo listo</Text>
              <Text style={[styles.successSub, { color: theme.textSecondary }]}>
                Resumen salarial de {MONTH_NAMES[month]} {year}
              </Text>
            </View>

            <View style={[styles.divider, { backgroundColor: theme.border }]} />

            <View style={styles.receiptBody}>
              <View style={styles.kvRow}>
                <Text style={[styles.kvLabel, { color: theme.textSecondary }]}>Total del mes</Text>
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
                  <View style={[styles.innerIconBg, { backgroundColor: theme.surfaceCard, borderColor: theme.border }]}>
                    <MaterialCommunityIcons name="wallet-outline" size={18} color={theme.textSecondary} />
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
                  {calculation.dailyBreakdown.length} {calculation.dailyBreakdown.length === 1 ? 'día' : 'días'}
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
              <Text style={[styles.seeDetailText, { color: theme.text }]}>Ver detalle</Text>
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

        <View
          style={[
            styles.bottomCtaBar,
            { backgroundColor: theme.background, borderTopColor: theme.border },
          ]}
        >
          <TouchableOpacity
            style={[styles.primaryDoneBtn, { backgroundColor: theme.primary }]}
            onPress={handleShareWhatsApp}
            activeOpacity={0.85}
          >
            <MaterialCommunityIcons name="whatsapp" size={18} color="#FFFFFF" />
            <Text style={styles.primaryDoneText}>Enviar por WhatsApp</Text>
          </TouchableOpacity>
        </View>
      </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  webOuter: {
    flex: 1,
    width: '100%',
  },
  webFrame: {
    maxWidth: 460,
    width: '100%',
    alignSelf: 'center',
  },
  container: {
    flex: 1,
  },
  heroHeader: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 72,
    position: 'relative',
    overflow: 'hidden',
  },
  headerNavRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  circleHeaderBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  bodyScroll: {
    flex: 1,
    marginTop: -48,
  },
  bodyContent: {
    padding: 16,
  },
  receiptCard: {
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
  },
  receiptTopSection: {
    alignItems: 'center',
    paddingTop: 24,
    paddingBottom: 20,
    paddingHorizontal: 20,
  },
  checkBadge: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  successTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 12,
  },
  successSub: {
    fontSize: 13,
    textAlign: 'center',
    marginTop: 4,
  },
  divider: {
    height: 1,
    marginHorizontal: 16,
  },
  receiptBody: {
    padding: 16,
    gap: 12,
  },
  kvRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  kvLabel: {
    fontSize: 13,
    fontWeight: '400',
  },
  kvValueBig: {
    fontSize: 18,
    fontWeight: '600',
    ...TABULAR_NUMS,
  },
  kvValue: {
    fontSize: 13,
    fontWeight: '500',
    ...TABULAR_NUMS,
  },
  innerCutsBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
  },
  innerCutsLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  innerIconBg: {
    width: 36,
    height: 36,
    borderRadius: 10,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  innerCutName: {
    fontSize: 14,
    fontWeight: '600',
    ...TABULAR_NUMS,
  },
  innerCutSub: {
    fontSize: 12,
    marginTop: 2,
    ...TABULAR_NUMS,
  },
  innerPercentBadge: {
    fontSize: 12,
    fontWeight: '500',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    ...TABULAR_NUMS,
  },
  seeDetailFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
  },
  seeDetailText: {
    fontSize: 14,
    fontWeight: '500',
  },
  expandedDetails: {
    paddingHorizontal: 16,
    paddingBottom: 16,
    gap: 8,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  detailLabel: {
    fontSize: 13,
  },
  detailVal: {
    fontSize: 13,
    fontWeight: '500',
    ...TABULAR_NUMS,
  },
  bottomCtaBar: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 20,
    borderTopWidth: 1,
  },
  primaryDoneBtn: {
    borderRadius: 12,
    height: 48,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    ...SHADOWS.purpleGlow,
  },
  primaryDoneText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});
