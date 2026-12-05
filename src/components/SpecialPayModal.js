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
  theme = COLORS,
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
      <View style={[styles.container, { backgroundColor: theme.surface }]}>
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

        <View style={[styles.whiteSheet, { backgroundColor: theme.surface }]}>
          <View
            style={[
              styles.dateInfoCard,
              {
                backgroundColor: theme.isDark ? theme.surfaceLight : '#FFFFFF',
                borderColor: theme.border,
              },
            ]}
          >
            <View style={styles.dateInfoLeft}>
              <View style={[styles.sparkIconBg, { backgroundColor: theme.specialBg }]}>
                <SpecialSparkVectorIcon size={22} color={theme.special} />
              </View>
              <View>
                <Text style={[styles.dateInfoTitle, { color: theme.text }]}>{specialPayName}</Text>
                <Text style={[styles.dateInfoSub, { color: theme.textSecondary }]}>
                  {day} de {MONTH_NAMES[month]} {year} • Monto variable
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.amountDisplayBox}>
            <Text
              style={[
                styles.amountDisplayText,
                { color: amountStr ? (theme.isDark ? '#FFFFFF' : '#170636') : theme.textMuted },
              ]}
            >
              ${amountStr || '0'}
            </Text>
          </View>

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
                      <View style={[styles.backspaceCircle, { borderColor: theme.textSecondary }]}>
                        <MaterialCommunityIcons name="chevron-left" size={20} color={theme.textSecondary} />
                      </View>
                    ) : (
                      <Text style={[styles.keypadDigit, { color: theme.textSecondary }]}>{key}</Text>
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            ))}
          </View>

          <TouchableOpacity
            style={[
              styles.continueBtn,
              !isValid && [styles.continueBtnDisabled, { backgroundColor: theme.surfaceLight }],
            ]}
            onPress={handleConfirm}
            disabled={!isValid}
            activeOpacity={0.85}
          >
            <Text
              style={[
                styles.continueBtnText,
                !isValid && { color: theme.textMuted },
              ]}
            >
              Guardar Monto
            </Text>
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
    justifyContent: 'center',
    alignItems: 'center',
  },
  dateInfoTitle: {
    fontSize: 15,
    fontWeight: '800',
  },
  dateInfoSub: {
    fontSize: 12,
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
  },
  backspaceCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1.5,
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
    shadowOpacity: 0,
    elevation: 0,
  },
  continueBtnText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#FFFFFF',
  },
});
