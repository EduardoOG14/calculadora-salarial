import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS, SHADOWS, TABULAR_NUMS } from '../constants/theme';
import { MONTH_NAMES } from '../utils/calculator';
import { FigmaHeaderGradient } from './FigmaVectors';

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
          <FigmaHeaderGradient height={148} />
          <View style={styles.headerNavRow}>
            <TouchableOpacity
              style={styles.circleHeaderBtn}
              onPress={onClose}
              activeOpacity={0.75}
            >
              <MaterialCommunityIcons name="chevron-left" size={20} color="#FFFFFF" />
            </TouchableOpacity>

            <Text style={styles.headerTitle}>{specialPayName}</Text>

            <View style={{ width: 36 }} />
          </View>
        </View>

        <View style={[styles.body, { backgroundColor: theme.surface }]}>
          <View
            style={[
              styles.dateInfoCard,
              {
                backgroundColor: theme.isDark ? theme.surfaceLight : theme.surfaceCard,
                borderColor: theme.border,
              },
              SHADOWS.card,
            ]}
          >
            <View style={styles.dateInfoLeft}>
              <View style={[styles.iconBox, { backgroundColor: theme.surfaceLight, borderColor: theme.border }]}>
                <MaterialCommunityIcons name="cash-plus" size={18} color={theme.textSecondary} />
                <View style={[styles.iconDot, { backgroundColor: theme.special }]} />
              </View>
              <View>
                <Text style={[styles.dateInfoTitle, { color: theme.text }]}>{specialPayName}</Text>
                <Text style={[styles.dateInfoSub, { color: theme.textSecondary }]}>
                  {day} de {MONTH_NAMES[month]} {year} · Monto variable
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.amountDisplayBox}>
            <Text
              style={[
                styles.amountDisplayText,
                { color: amountStr ? theme.text : theme.textMuted },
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
                    style={[
                      styles.keypadCell,
                      { backgroundColor: theme.surfaceCard, borderColor: theme.border },
                    ]}
                    onPress={() => handleKeyPress(key)}
                    activeOpacity={0.5}
                  >
                    {key === 'back' ? (
                      <MaterialCommunityIcons name="backspace-outline" size={20} color={theme.textSecondary} />
                    ) : (
                      <Text style={[styles.keypadDigit, { color: theme.text }]}>{key}</Text>
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            ))}
          </View>

          <TouchableOpacity
            style={[
              styles.continueBtn,
              { backgroundColor: isValid ? theme.primary : theme.surfaceLight },
              isValid ? SHADOWS.purpleGlow : { borderWidth: 1, borderColor: theme.border },
            ]}
            onPress={handleConfirm}
            disabled={!isValid}
            activeOpacity={0.85}
          >
            <Text
              style={[
                styles.continueBtnText,
                { color: isValid ? '#FFFFFF' : theme.textMuted },
              ]}
            >
              Guardar monto
            </Text>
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
    paddingBottom: 40,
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
  body: {
    flex: 1,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    marginTop: -20,
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 24,
    justifyContent: 'space-between',
  },
  dateInfoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
  },
  dateInfoLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  iconDot: {
    position: 'absolute',
    bottom: 4,
    right: 4,
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  dateInfoTitle: {
    fontSize: 14,
    fontWeight: '600',
  },
  dateInfoSub: {
    fontSize: 12,
    marginTop: 2,
    ...TABULAR_NUMS,
  },
  amountDisplayBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
  },
  amountDisplayText: {
    fontSize: 40,
    fontWeight: '600',
    letterSpacing: -0.5,
    ...TABULAR_NUMS,
  },
  keypadContainer: {
    gap: 8,
  },
  keypadRow: {
    flexDirection: 'row',
    gap: 8,
  },
  keypadCell: {
    flex: 1,
    height: 52,
    borderRadius: 10,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  keypadDigit: {
    fontSize: 20,
    fontWeight: '500',
    ...TABULAR_NUMS,
  },
  continueBtn: {
    borderRadius: 10,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 12,
  },
  continueBtnText: {
    fontSize: 15,
    fontWeight: '600',
  },
});
