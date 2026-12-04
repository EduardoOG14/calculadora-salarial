import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
} from 'react-native';
import { COLORS, SHADOWS } from '../constants/theme';
import { MONTH_NAMES } from '../utils/calculator';
import {
  FigmaHeaderGradient,
  HeaderChevronLeftVector,
  SpecialSparkVectorIcon,
} from './FigmaVectors';
import { MaterialCommunityIcons } from '@expo/vector-icons';

export default function SpecialPayModal({
  visible,
  day,
  month,
  year,
  specialPayName = 'Guardia Especial',
  initialAmount,
  onClose,
  onSave,
}) {
  const [amountStr, setAmountStr] = useState('');

  useEffect(() => {
    if (visible) {
      if (
        initialAmount !== undefined &&
        initialAmount !== null &&
        !isNaN(Number(initialAmount)) &&
        Number(initialAmount) > 0
      ) {
        setAmountStr(String(initialAmount));
      } else {
        setAmountStr('');
      }
    }
  }, [visible, day, initialAmount]);

  if (!day) return null;

  const handleKeyPress = (key) => {
    if (key === 'back') {
      setAmountStr((prev) => prev.slice(0, -1));
      return;
    }
    if (key === '.') {
      if (amountStr.includes('.')) return;
      setAmountStr((prev) => (prev === '' ? '0.' : prev + '.'));
      return;
    }
    // Limitar a 2 decimales y longitud razonable
    if (amountStr.includes('.')) {
      const [, decimals] = amountStr.split('.');
      if (decimals && decimals.length >= 2) return;
    }
    if (amountStr.length >= 8) return;

    setAmountStr((prev) => (prev === '0' ? key : prev + key));
  };

  const parsedAmount = parseFloat(amountStr);
  const isValid = amountStr !== '' && !isNaN(parsedAmount) && parsedAmount >= 0;

  const handleConfirm = () => {
    if (!isValid) return;
    onSave(parsedAmount);
  };

  const keypadRows = [
    ['1', '2', '3'],
    ['4', '5', '6'],
    ['7', '8', '9'],
    ['.', '0', 'back'],
  ];

  return (
    <Modal
      visible={visible}
      transparent={false}
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.container}>
        {/* Header Púrpura Degradado estilo Send Money de Figma */}
        <View style={styles.heroHeader}>
          <FigmaHeaderGradient height={160} />
          <View style={styles.headerNavRow}>
            <TouchableOpacity style={styles.circleHeaderBtn} onPress={onClose} activeOpacity={0.75}>
              <HeaderChevronLeftVector size={18} color="#FFFFFF" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>{specialPayName}</Text>
            <View style={{ width: 40 }} />
          </View>
        </View>

        {/* Hoja blanca redondeada con teclado numérico estilo Send Money */}
        <View style={styles.whiteSheet}>
          {/* Tarjeta superior bordeada con la fecha */}
          <View style={styles.dateInfoCard}>
            <View style={styles.dateInfoLeft}>
              <View style={styles.sparkIconBg}>
                <SpecialSparkVectorIcon size={22} color="#F04438" />
              </View>
              <View>
                <Text style={styles.dateInfoTitle}>{specialPayName}</Text>
                <Text style={styles.dateInfoSub}>
                  {day} de {MONTH_NAMES[month]} {year} • Monto variable
                </Text>
              </View>
            </View>
          </View>

          {/* Monto gigante centrado */}
          <View style={styles.amountDisplayBox}>
            <Text style={[styles.amountDisplayText, !amountStr && { color: '#C6C6D4' }]}>
              ${amountStr || '0'}
            </Text>
          </View>

          {/* Teclado Numérico limpio estilo Send Money de Figma */}
          <View style={styles.keypadContainer}>
            {keypadRows.map((row, rIdx) => (
              <View key={rIdx} style={styles.keypadRow}>
                {row.map((key) => (
                  <TouchableOpacity
                    key={key}
                    style={styles.keypadCell}
                    onPress={() => handleKeyPress(key)}
                    activeOpacity={0.5}
                  >
                    {key === 'back' ? (
                      <View style={styles.backspaceCircle}>
                        <MaterialCommunityIcons name="chevron-left" size={20} color="#8E8E9C" />
                      </View>
                    ) : (
                      <Text style={styles.keypadDigit}>{key}</Text>
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            ))}
          </View>

          {/* Botón Continuar / Guardar púrpura eléctrico */}
          <TouchableOpacity
            style={[styles.continueBtn, !isValid && styles.continueBtnDisabled]}
            onPress={handleConfirm}
            disabled={!isValid}
            activeOpacity={0.85}
          >
            <Text style={styles.continueBtnText}>Guardar Monto</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  heroHeader: {
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 44,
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
  whiteSheet: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    marginTop: -22,
    paddingHorizontal: 24,
    paddingTop: 22,
    paddingBottom: 24,
    justifyContent: 'space-between',
  },
  dateInfoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#EBEBF3',
    borderRadius: 16,
    padding: 14,
  },
  dateInfoLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  sparkIconBg: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#FFF0EE',
    justifyContent: 'center',
    alignItems: 'center',
  },
  dateInfoTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.text,
  },
  dateInfoSub: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  amountDisplayBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
  },
  amountDisplayText: {
    fontSize: 42,
    fontWeight: '800',
    color: '#170636',
    letterSpacing: -1,
  },
  keypadContainer: {
    gap: 8,
  },
  keypadRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  keypadCell: {
    flex: 1,
    height: 54,
    justifyContent: 'center',
    alignItems: 'center',
  },
  keypadDigit: {
    fontSize: 23,
    fontWeight: '600',
    color: '#8E8E9C',
  },
  backspaceCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#8E8E9C',
    justifyContent: 'center',
    alignItems: 'center',
  },
  continueBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 8,
    ...SHADOWS.purpleGlow,
  },
  continueBtnDisabled: {
    backgroundColor: '#D6D6E4',
    shadowOpacity: 0,
    elevation: 0,
  },
  continueBtnText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#FFFFFF',
  },
});
