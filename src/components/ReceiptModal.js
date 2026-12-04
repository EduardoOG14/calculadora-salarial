import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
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
}) {
  const [showDetail, setShowDetail] = useState(false);

  if (!visible) return null;

  const calculation = calculateSalary(settings, records, year, month);
  const grandTotalVES = bcvRate > 0 ? calculation.grandTotal * bcvRate : 0;

  const handleShareWhatsApp = async () => {
    try {
      const text = generateShareText(calculation, settings, year, month, bcvRate);
      await Share.share({
        message: text,
        title: `Comprobante Salarial - ${MONTH_NAMES[month]} ${year}`,
      });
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
      <View style={styles.container}>
        {/* Header Púrpura Degradado estilo Receipt de Figma */}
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

        {/* Fondo claro con Tarjeta Receipt flotante */}
        <ScrollView
          style={styles.bodyScroll}
          contentContainerStyle={styles.bodyContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.receiptCard}>
            <View style={styles.receiptTopSection}>
              <ReceiptSuccessCheckVector size={70} />
              <Text style={styles.successTitle}>¡Cálculo Listo!</Text>
              <Text style={styles.successSub}>
                Resumen salarial de {MONTH_NAMES[month]} {year}
              </Text>
            </View>

            <View style={styles.divider} />

            {/* Filas de detalle estilo Receipt de Figma */}
            <View style={styles.receiptBody}>
              <View style={styles.kvRow}>
                <Text style={styles.kvLabel}>Total del Mes</Text>
                <Text style={styles.kvValueBig}>{formatUSD(calculation.grandTotal)}</Text>
              </View>

              {/* Caja bordeada interior con cortes Día 1 y Día 15 (estilo Clarissa Bates card en Figma) */}
              <View style={styles.innerCutsBox}>
                <View style={styles.innerCutsLeft}>
                  <View style={styles.innerIconBg}>
                    <WalletDuotoneIcon size={22} color={COLORS.primary} />
                  </View>
                  <View>
                    <Text style={styles.innerCutName}>
                      Día 1: {formatUSD(calculation.firstCutTotal)}
                    </Text>
                    <Text style={styles.innerCutSub}>
                      Día 15: {formatUSD(calculation.secondCutTotal)}
                    </Text>
                  </View>
                </View>
                <Text style={styles.innerPercentBadge}>
                  {calculation.firstCutPercent}/{calculation.secondCutPercent}%
                </Text>
              </View>

              <View style={styles.kvRow}>
                <Text style={styles.kvLabel}>Días trabajados</Text>
                <Text style={styles.kvValue}>
                  {calculation.dailyBreakdown.length} día(s)
                </Text>
              </View>

              {bcvRate > 0 && (
                <View style={styles.kvRow}>
                  <Text style={styles.kvLabel}>Equivalente BCV</Text>
                  <Text style={styles.kvValue}>{formatVES(grandTotalVES)}</Text>
                </View>
              )}
            </View>

            {/* Footer gris desplegable "Ver Detalle" */}
            <TouchableOpacity
              style={styles.seeDetailFooter}
              onPress={() => setShowDetail(!showDetail)}
              activeOpacity={0.75}
            >
              <Text style={styles.seeDetailText}>Ver Detalle</Text>
              <MaterialCommunityIcons
                name={showDetail ? 'chevron-up' : 'chevron-down'}
                size={18}
                color={COLORS.text}
              />
            </TouchableOpacity>

            {showDetail && (
              <View style={styles.expandedDetails}>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Sueldo base</Text>
                  <Text style={styles.detailVal}>{formatUSD(calculation.baseSalary)}</Text>
                </View>
                {calculation.totalGuardDays > 0 && (
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Guardias regulares ({calculation.totalGuardDays})</Text>
                    <Text style={styles.detailVal}>+{formatUSD(calculation.guardTotalPay)}</Text>
                  </View>
                )}
                {calculation.totalFullGuardDays > 0 && (
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Guardias completas ({calculation.totalFullGuardDays})</Text>
                    <Text style={styles.detailVal}>+{formatUSD(calculation.fullGuardTotalPay)}</Text>
                  </View>
                )}
                {calculation.totalSpecialDays > 0 && (
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Guardias especiales ({calculation.totalSpecialDays})</Text>
                    <Text style={styles.detailVal}>+{formatUSD(calculation.specialTotalPay)}</Text>
                  </View>
                )}
                {calculation.totalWeekendDays > 0 && (
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Fines de semana ({calculation.totalWeekendDays})</Text>
                    <Text style={styles.detailVal}>+{formatUSD(calculation.weekendTotalPay)}</Text>
                  </View>
                )}
                {calculation.totalOvertimeHours > 0 && (
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Horas extras ({calculation.totalOvertimeHours}h)</Text>
                    <Text style={styles.detailVal}>+{formatUSD(calculation.overtimeTotalPay)}</Text>
                  </View>
                )}
              </View>
            )}
          </View>
        </ScrollView>

        {/* Botón inferior estilo "Done" / "Continue" Púrpura Eléctrico de Figma */}
        <View style={styles.bottomCtaBar}>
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
    backgroundColor: '#F5F5FA',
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
    backgroundColor: '#FFFFFF',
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
    color: COLORS.text,
    marginTop: 14,
  },
  successSub: {
    fontSize: 13,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: 4,
  },
  divider: {
    height: 1,
    backgroundColor: '#F1F1F7',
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
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  kvValueBig: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.text,
  },
  kvValue: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
  },
  innerCutsBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#EBEBF3',
    borderRadius: 14,
    padding: 12,
    backgroundColor: '#FCFCFF',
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
    backgroundColor: COLORS.primaryBg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  innerCutName: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.text,
  },
  innerCutSub: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  innerPercentBadge: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.primary,
    backgroundColor: COLORS.primaryBg,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  seeDetailFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#F7F7FB',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderTopWidth: 1,
    borderTopColor: '#F1F1F7',
  },
  seeDetailText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
  },
  expandedDetails: {
    backgroundColor: '#F7F7FB',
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
    color: COLORS.textSecondary,
  },
  detailVal: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.text,
  },
  bottomCtaBar: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 22,
    backgroundColor: '#F5F5FA',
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
