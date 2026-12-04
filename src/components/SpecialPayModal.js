import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { COLORS, SHADOWS } from '../constants/theme';
import { MONTH_NAMES } from '../utils/calculator';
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
  const [amount, setAmount] = useState('');

  useEffect(() => {
    if (visible) {
      if (initialAmount !== undefined && initialAmount !== null && !isNaN(Number(initialAmount)) && Number(initialAmount) > 0) {
        setAmount(String(initialAmount));
      } else {
        setAmount('');
      }
    }
  }, [visible, day, initialAmount]);

  if (!day) return null;

  const cleanAmountStr = amount.replace(',', '.').trim();
  const parsedAmount = parseFloat(cleanAmountStr);
  const isValid = cleanAmountStr !== '' && !isNaN(parsedAmount) && parsedAmount >= 0;

  const handleConfirm = () => {
    if (!isValid) return;
    onSave(parsedAmount);
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.overlay}
      >
        <TouchableOpacity
          style={styles.backdrop}
          activeOpacity={1}
          onPress={onClose}
        />

        <View style={styles.card}>
          {/* Cabecera */}
          <View style={styles.headerRow}>
            <View style={styles.titleRow}>
              <View style={styles.pastelIconCircle}>
                <Text style={styles.emoji}>✨</Text>
              </View>
              <View>
                <Text style={styles.title} numberOfLines={1}>
                  {specialPayName}
                </Text>
                <Text style={styles.subtitle}>
                  {day} de {MONTH_NAMES[month]} {year}
                </Text>
              </View>
            </View>

            <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
              <MaterialCommunityIcons name="close" size={20} color={COLORS.textSecondary} />
            </TouchableOpacity>
          </View>

          <Text style={styles.promptLabel}>Ingresa el monto a cobrar ($ USD):</Text>

          {/* Campo grande de monto */}
          <View style={styles.inputBox}>
            <Text style={styles.currencySymbol}>$</Text>
            <TextInput
              style={styles.amountInput}
              keyboardType="decimal-pad"
              value={amount}
              onChangeText={(val) => setAmount(val.replace(/[^0-9.,]/g, ''))}
              placeholder="0.00"
              placeholderTextColor={COLORS.textMuted}
              autoFocus
              selectTextOnFocus
              onSubmitEditing={handleConfirm}
              returnKeyType="done"
            />
          </View>

          {/* Montos rápidos opcionales */}
          <View style={styles.presetsRow}>
            {[20, 30, 50, 80, 100].map((val) => (
              <TouchableOpacity
                key={val}
                style={[
                  styles.presetChip,
                  parsedAmount === val && styles.presetChipActive,
                ]}
                onPress={() => setAmount(String(val))}
                activeOpacity={0.75}
              >
                <Text
                  style={[
                    styles.presetChipText,
                    parsedAmount === val && styles.presetChipTextActive,
                  ]}
                >
                  ${val}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Botones de acción */}
          <View style={styles.actionsRow}>
            <TouchableOpacity
              style={styles.cancelBtn}
              onPress={onClose}
              activeOpacity={0.75}
            >
              <Text style={styles.cancelBtnText}>Cancelar</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.saveBtn, !isValid && styles.saveBtnDisabled]}
              onPress={handleConfirm}
              disabled={!isValid}
              activeOpacity={0.85}
            >
              <Text style={[styles.saveBtnText, !isValid && styles.saveBtnTextDisabled]}>
                Guardar
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(18, 10, 40, 0.6)',
  },
  card: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: COLORS.surface,
    borderRadius: 24,
    padding: 20,
    ...SHADOWS.floating,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  pastelIconCircle: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: COLORS.specialBg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emoji: {
    fontSize: 20,
  },
  title: {
    fontSize: 17,
    fontWeight: '900',
    color: COLORS.text,
  },
  subtitle: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
    marginTop: 1,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.surfaceLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  promptLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textSecondary,
    marginBottom: 8,
  },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    marginBottom: 12,
  },
  currencySymbol: {
    fontSize: 26,
    fontWeight: '900',
    color: COLORS.primary,
    marginRight: 8,
  },
  amountInput: {
    flex: 1,
    fontSize: 28,
    fontWeight: '900',
    color: COLORS.text,
  },
  presetsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 6,
    marginBottom: 18,
  },
  presetChip: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  presetChipActive: {
    backgroundColor: COLORS.primaryBg,
    borderColor: COLORS.primary,
  },
  presetChipText: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.textSecondary,
  },
  presetChipTextActive: {
    color: COLORS.primary,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 14,
    backgroundColor: COLORS.surfaceLight,
    alignItems: 'center',
  },
  cancelBtnText: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.textSecondary,
  },
  saveBtn: {
    flex: 1.4,
    paddingVertical: 13,
    borderRadius: 14,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    ...SHADOWS.purpleGlow,
  },
  saveBtnDisabled: {
    backgroundColor: COLORS.borderLight,
    shadowOpacity: 0,
    elevation: 0,
  },
  saveBtnText: {
    fontSize: 14,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  saveBtnTextDisabled: {
    color: COLORS.textMuted,
  },
});
