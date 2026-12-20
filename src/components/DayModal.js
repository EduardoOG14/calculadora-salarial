import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Switch,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS, SHADOWS, TABULAR_NUMS } from '../constants/theme';
import {
  MONTH_NAMES,
  FULL_DAY_NAMES,
  isWeekendDay,
  formatUSD,
} from '../utils/calculator';

export default function DayModal({
  visible,
  day,
  month,
  year,
  initialRecord,
  settings,
  onClose,
  onSave,
  theme = COLORS,
}) {
  const styles = useMemo(() => createStyles(theme), [theme]);

  const [isGuardia, setIsGuardia] = useState(false);
  const [isGuardiaCompleta, setIsGuardiaCompleta] = useState(false);
  const [isSpecialPay, setIsSpecialPay] = useState(false);
  const [specialPayAmount, setSpecialPayAmount] = useState('');
  const [overtimeHours, setOvertimeHours] = useState('0');
  const [isWeekend, setIsWeekend] = useState(false);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (visible && day) {
      const rec = initialRecord || {};
      const isCalWk = isWeekendDay(year, month, day);
      setIsGuardia(!!rec.isGuardia);
      setIsGuardiaCompleta(!!rec.isGuardiaCompleta);
      setIsSpecialPay(!!rec.isSpecialPay);

      const fallbackSpecial =
        settings.specialPayRate !== undefined &&
        settings.specialPayRate !== null &&
        !isNaN(Number(settings.specialPayRate))
          ? String(settings.specialPayRate)
          : '';
      const initialSpecialAmount =
        rec.specialPayAmount !== undefined &&
        rec.specialPayAmount !== null &&
        !isNaN(Number(rec.specialPayAmount))
          ? String(rec.specialPayAmount)
          : fallbackSpecial;
      setSpecialPayAmount(initialSpecialAmount);

      setOvertimeHours(String(rec.overtimeHours || 0));
      setIsWeekend(isCalWk ? !!rec.isWeekend : false);
      setNotes(rec.notes || '');
    }
  }, [visible, day, month, year, initialRecord, settings]);

  if (!day) return null;

  const dateObj = new Date(year, month, day);
  const rawDayName = FULL_DAY_NAMES[dateObj.getDay()];
  const fullDayName = rawDayName.charAt(0).toUpperCase() + rawDayName.slice(1);
  const isCalendarWeekend = isWeekendDay(year, month, day);

  const handleHourChange = (delta) => {
    const current = parseInt(overtimeHours, 10) || 0;
    const next = Math.max(0, Math.min(24, current + delta));
    setOvertimeHours(String(next));
  };

  const setPresetHours = (val) => {
    setOvertimeHours(String(val));
  };

  const handleSave = () => {
    const hours = Math.max(0, parseInt(overtimeHours, 10) || 0);
    const parsedSpecial = Math.max(0, parseFloat(specialPayAmount) || 0);
    onSave({
      isGuardia,
      isGuardiaCompleta,
      isSpecialPay,
      specialPayAmount: isSpecialPay ? parsedSpecial : 0,
      overtimeHours: hours,
      isWeekend: isCalendarWeekend ? isWeekend : false,
      notes: notes.trim(),
    });
    onClose();
  };

  const handleClear = () => {
    onSave({
      isGuardia: false,
      isGuardiaCompleta: false,
      isSpecialPay: false,
      specialPayAmount: 0,
      overtimeHours: 0,
      isWeekend: false,
      notes: '',
    });
    onClose();
  };

  const numHours = parseInt(overtimeHours, 10) || 0;
  const numSpecialPay = Math.max(0, parseFloat(specialPayAmount) || 0);
  const guardiaPay = isGuardia ? Number(settings.guardDutyRate) || 0 : 0;
  const guardiaCompletaPay = isGuardiaCompleta ? Number(settings.fullGuardDutyRate) || 0 : 0;
  const specialPay = isSpecialPay ? numSpecialPay : 0;
  const overtimePay = numHours * (Number(settings.overtimeRate) || 0);
  const weekendPay = isCalendarWeekend && isWeekend ? Number(settings.weekendRate) || 0 : 0;
  const totalDayExtra = guardiaPay + guardiaCompletaPay + specialPay + overtimePay + weekendPay;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.overlay}
      >
        <TouchableOpacity
          style={styles.backdrop}
          activeOpacity={1}
          onPress={onClose}
        />

        <View style={styles.modalSheet}>
          {/* Header */}
          <View style={styles.sheetHeader}>
            <View>
              <Text style={styles.sheetSubtitle}>{fullDayName}</Text>
              <Text style={styles.sheetTitle}>
                {day} de {MONTH_NAMES[month]} {year}
              </Text>
            </View>
            <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
              <MaterialCommunityIcons name="close" size={18} color={theme.textSecondary} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.sheetBody} showsVerticalScrollIndicator={false}>
            {/* Guardia Regular */}
            <View style={[styles.optionCard, isGuardia && styles.optionCardActiveGuardia]}>
              <View style={styles.optionInfo}>
                <View style={styles.iconBox}>
                  <MaterialCommunityIcons name="shield-outline" size={18} color={theme.textSecondary} />
                  <View style={[styles.iconDot, { backgroundColor: theme.guardia }]} />
                </View>
                <View style={styles.optionTexts}>
                  <Text style={styles.optionTitle}>{settings?.guardDutyName || 'Guardia Regular'}</Text>
                  <Text style={styles.optionSub}>
                    Tarifa: +{formatUSD(settings.guardDutyRate)} por día
                  </Text>
                </View>
              </View>
              <Switch
                value={isGuardia}
                onValueChange={setIsGuardia}
                trackColor={{ false: theme.isDark ? '#2B244F' : '#D4D4D8', true: theme.guardiaDark }}
                thumbColor="#FFFFFF"
              />
            </View>

            {/* Guardia Completa */}
            <View style={[styles.optionCard, isGuardiaCompleta && styles.optionCardActiveGuardiaCompleta]}>
              <View style={styles.optionInfo}>
                <View style={styles.iconBox}>
                  <MaterialCommunityIcons name="star-circle-outline" size={18} color={theme.textSecondary} />
                  <View style={[styles.iconDot, { backgroundColor: theme.guardiaCompleta }]} />
                </View>
                <View style={styles.optionTexts}>
                  <Text style={styles.optionTitle}>{settings?.fullGuardDutyName || 'Guardia Completa'}</Text>
                  <Text style={styles.optionSub}>
                    Tarifa: +{formatUSD(settings.fullGuardDutyRate)} por día
                  </Text>
                </View>
              </View>
              <Switch
                value={isGuardiaCompleta}
                onValueChange={setIsGuardiaCompleta}
                trackColor={{ false: theme.isDark ? '#2B244F' : '#D4D4D8', true: theme.guardiaCompletaDark }}
                thumbColor="#FFFFFF"
              />
            </View>

            {/* Horas extras */}
            <View style={styles.overtimeCard}>
              <View style={styles.optionInfo}>
                <View style={styles.iconBox}>
                  <MaterialCommunityIcons name="clock-plus-outline" size={18} color={theme.textSecondary} />
                  <View style={[styles.iconDot, { backgroundColor: theme.overtime }]} />
                </View>
                <View style={styles.optionTexts}>
                  <Text style={styles.optionTitle}>{settings?.overtimeName || 'Horas Extras'}</Text>
                  <Text style={styles.optionSub}>
                    Tarifa: +{formatUSD(settings.overtimeRate)} por hora
                  </Text>
                </View>
              </View>

              <View style={styles.stepperRow}>
                <TouchableOpacity
                  style={styles.stepBtn}
                  onPress={() => handleHourChange(-1)}
                  activeOpacity={0.7}
                >
                  <MaterialCommunityIcons name="minus" size={16} color={theme.text} />
                  <Text style={styles.stepBtnText}>1 h</Text>
                </TouchableOpacity>

                <View style={styles.hourInputContainer}>
                  <TextInput
                    style={styles.hourInput}
                    keyboardType="number-pad"
                    value={overtimeHours}
                    onChangeText={(text) => {
                      const clean = text.replace(/[^0-9]/g, '');
                      setOvertimeHours(clean === '' ? '0' : String(parseInt(clean, 10)));
                    }}
                    selectTextOnFocus
                  />
                  <Text style={styles.hourInputUnit}>hrs</Text>
                </View>

                <TouchableOpacity
                  style={styles.stepBtn}
                  onPress={() => handleHourChange(1)}
                  activeOpacity={0.7}
                >
                  <MaterialCommunityIcons name="plus" size={16} color={theme.text} />
                  <Text style={styles.stepBtnText}>1 h</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.presetsRow}>
                {[0, 1, 2, 4, 8].map((h) => (
                  <TouchableOpacity
                    key={h}
                    style={[
                      styles.presetChip,
                      numHours === h && styles.presetChipActive,
                    ]}
                    onPress={() => setPresetHours(h)}
                  >
                    <Text
                      style={[
                        styles.presetChipText,
                        numHours === h && styles.presetChipTextActive,
                      ]}
                    >
                      {h}h
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {numHours > 0 && (
                <Text style={styles.overtimeTotalHint}>
                  Subtotal extras: +{formatUSD(overtimePay)} ({numHours} hrs)
                </Text>
              )}
            </View>

            {/* Fin de semana */}
            <View
              style={[
                styles.optionCard,
                isCalendarWeekend && isWeekend && styles.optionCardActiveWeekend,
                !isCalendarWeekend && styles.optionCardDisabled,
              ]}
            >
              <View style={styles.optionInfo}>
                <View style={styles.iconBox}>
                  <MaterialCommunityIcons
                    name="weather-sunny"
                    size={18}
                    color={isCalendarWeekend ? theme.textSecondary : theme.textMuted}
                  />
                  <View
                    style={[
                      styles.iconDot,
                      { backgroundColor: isCalendarWeekend ? theme.weekend : theme.textMuted },
                    ]}
                  />
                </View>
                <View style={styles.optionTexts}>
                  <Text
                    style={[
                      styles.optionTitle,
                      !isCalendarWeekend && { color: theme.textMuted },
                    ]}
                  >
                    {settings?.weekendName || 'Fin de Semana'}
                  </Text>
                  {isCalendarWeekend ? (
                    <Text style={styles.optionSub}>
                      Tarifa: +{formatUSD(settings.weekendRate)} por {fullDayName.toLowerCase()}
                    </Text>
                  ) : (
                    <Text style={styles.optionSubDisabled}>
                      Disponible sábados y domingos ({fullDayName.toLowerCase()})
                    </Text>
                  )}
                </View>
              </View>
              <Switch
                value={isCalendarWeekend && isWeekend}
                onValueChange={(val) => {
                  if (isCalendarWeekend) setIsWeekend(val);
                }}
                disabled={!isCalendarWeekend}
                trackColor={{
                  false: theme.isDark ? '#2B244F' : '#D4D4D8',
                  true: theme.weekendDark,
                }}
                thumbColor="#FFFFFF"
              />
            </View>

            {/* Guardia Especial */}
            <View style={[styles.specialGuardCard, isSpecialPay && styles.optionCardActiveSpecial]}>
              <View style={styles.optionCardRow}>
                <View style={styles.optionInfo}>
                  <View style={styles.iconBox}>
                    <MaterialCommunityIcons name="cash-plus" size={18} color={theme.textSecondary} />
                    <View style={[styles.iconDot, { backgroundColor: theme.special }]} />
                  </View>
                  <View style={styles.optionTexts}>
                    <Text style={styles.optionTitle}>{settings?.specialPayName || 'Guardia Especial'}</Text>
                    <Text style={styles.optionSub}>
                      {isSpecialPay
                        ? `Monto asignado: +${formatUSD(numSpecialPay)}`
                        : 'Monto personalizado por turno'}
                    </Text>
                  </View>
                </View>
                <Switch
                  value={isSpecialPay}
                  onValueChange={(val) => {
                    setIsSpecialPay(val);
                    if (val && (!specialPayAmount || specialPayAmount === '0')) {
                      setSpecialPayAmount(
                        settings.specialPayRate !== undefined &&
                          settings.specialPayRate !== null &&
                          !isNaN(Number(settings.specialPayRate))
                          ? String(settings.specialPayRate)
                          : ''
                      );
                    }
                  }}
                  trackColor={{ false: theme.isDark ? '#2B244F' : '#D4D4D8', true: theme.specialDark }}
                  thumbColor="#FFFFFF"
                />
              </View>

              {isSpecialPay && (
                <View style={styles.specialAmountPromptBox}>
                  <Text style={styles.specialPromptQuestion}>
                    Monto por {settings?.specialPayName?.toLowerCase() || 'guardia especial'}
                  </Text>

                  <View style={styles.specialAmountInputRow}>
                    <Text style={styles.specialAmountSymbol}>$</Text>
                    <TextInput
                      style={styles.specialAmountInput}
                      keyboardType="numeric"
                      value={specialPayAmount}
                      onChangeText={(val) => {
                        const clean = val.replace(/[^0-9.]/g, '');
                        setSpecialPayAmount(clean);
                      }}
                      placeholder="0.00"
                      placeholderTextColor={theme.textMuted}
                      selectTextOnFocus
                    />
                    <Text style={styles.specialAmountCurrency}>USD</Text>
                  </View>

                  <View style={styles.specialPresetsRow}>
                    {[30, 40, 50, 60, 80, 100].map((amt) => (
                      <TouchableOpacity
                        key={amt}
                        style={[
                          styles.specialPresetChip,
                          parseFloat(specialPayAmount) === amt && styles.specialPresetChipActive,
                        ]}
                        onPress={() => setSpecialPayAmount(String(amt))}
                      >
                        <Text
                          style={[
                            styles.specialPresetChipText,
                            parseFloat(specialPayAmount) === amt && styles.specialPresetChipTextActive,
                          ]}
                        >
                          ${amt}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              )}
            </View>

            {/* Notas opcionales */}
            <View style={styles.notesContainer}>
              <Text style={styles.notesLabel}>Notas o comentarios (opcional)</Text>
              <TextInput
                style={styles.notesInput}
                placeholder="Turno de noche o soporte"
                placeholderTextColor={theme.textMuted}
                value={notes}
                onChangeText={setNotes}
                maxLength={80}
              />
            </View>

            {/* Resumen adicional del día */}
            <View style={styles.daySummaryBox}>
              <Text style={styles.daySummaryLabel}>Total adicional del día</Text>
              <Text style={styles.daySummaryAmount}>+{formatUSD(totalDayExtra)}</Text>
            </View>
          </ScrollView>

          {/* Footer Buttons */}
          <View style={styles.sheetFooter}>
            <TouchableOpacity
              style={styles.clearBtn}
              onPress={handleClear}
              activeOpacity={0.7}
            >
              <Text style={styles.clearBtnText}>Limpiar día</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.saveBtn}
              onPress={handleSave}
              activeOpacity={0.8}
            >
              <MaterialCommunityIcons name="check" size={18} color="#FFFFFF" />
              <Text style={styles.saveBtnText}>Guardar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const createStyles = (theme) => StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: theme.isDark ? 'rgba(6, 4, 18, 0.76)' : 'rgba(23, 23, 23, 0.5)',
  },
  modalSheet: {
    backgroundColor: theme.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '88%',
    width: '100%',
    maxWidth: Platform.OS === 'web' ? 460 : undefined,
    alignSelf: 'center',
    paddingBottom: 24,
    borderTopWidth: 1,
    borderColor: theme.border,
  },
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: theme.border,
  },
  sheetSubtitle: {
    fontSize: 12,
    fontWeight: '500',
    color: theme.textSecondary,
  },
  sheetTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.text,
    marginTop: 2,
    ...TABULAR_NUMS,
  },
  closeBtn: {
    width: 36,
    height: 36,
    backgroundColor: theme.surfaceLight,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: theme.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sheetBody: {
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  optionCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: theme.surfaceCard,
    padding: 12,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: theme.border,
  },
  specialGuardCard: {
    backgroundColor: theme.surfaceCard,
    padding: 12,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: theme.border,
  },
  optionCardRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  specialAmountPromptBox: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: theme.border,
  },
  specialPromptQuestion: {
    fontSize: 12,
    fontWeight: '500',
    color: theme.textSecondary,
    marginBottom: 8,
  },
  specialAmountInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.background,
    borderWidth: 1,
    borderColor: theme.special,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 4,
    justifyContent: 'center',
  },
  specialAmountSymbol: {
    fontSize: 20,
    fontWeight: '600',
    color: theme.special,
    marginRight: 8,
  },
  specialAmountInput: {
    color: theme.text,
    fontSize: 20,
    fontWeight: '600',
    width: 84,
    minWidth: 0,
    textAlign: 'center',
    paddingVertical: 6,
    ...TABULAR_NUMS,
  },
  specialAmountCurrency: {
    color: theme.textMuted,
    fontSize: 12,
    fontWeight: '500',
    marginLeft: 8,
  },
  specialPresetsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginTop: 12,
    flexWrap: 'wrap',
  },
  specialPresetChip: {
    backgroundColor: theme.surfaceLight,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: theme.border,
  },
  specialPresetChipActive: {
    backgroundColor: theme.special,
    borderColor: theme.special,
  },
  specialPresetChipText: {
    color: theme.textSecondary,
    fontSize: 12,
    fontWeight: '500',
    ...TABULAR_NUMS,
  },
  specialPresetChipTextActive: {
    color: '#FFFFFF',
  },
  optionCardActiveGuardia: {
    borderColor: theme.guardia,
    backgroundColor: theme.guardiaBg,
  },
  optionCardActiveGuardiaCompleta: {
    borderColor: theme.guardiaCompleta,
    backgroundColor: theme.guardiaCompletaBg,
  },
  optionCardActiveWeekend: {
    borderColor: theme.weekend,
    backgroundColor: theme.weekendBg,
  },
  optionCardActiveSpecial: {
    borderColor: theme.special,
    backgroundColor: theme.specialBg,
  },
  optionCardDisabled: {
    opacity: 0.6,
  },
  optionSubDisabled: {
    fontSize: 12,
    color: theme.textMuted,
    marginTop: 2,
  },
  optionInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    paddingRight: 8,
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: theme.surfaceLight,
    borderWidth: 1,
    borderColor: theme.border,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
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
  optionTexts: {
    flex: 1,
  },
  optionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.text,
  },
  optionSub: {
    fontSize: 12,
    color: theme.textSecondary,
    marginTop: 2,
    ...TABULAR_NUMS,
  },
  overtimeCard: {
    backgroundColor: theme.surfaceCard,
    padding: 12,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: theme.border,
  },
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
    gap: 8,
  },
  stepBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.surfaceLight,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: theme.border,
    gap: 4,
  },
  stepBtnText: {
    color: theme.text,
    fontSize: 13,
    fontWeight: '500',
  },
  hourInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.background,
    borderWidth: 1,
    borderColor: theme.overtime,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 4,
    minWidth: 84,
    justifyContent: 'center',
  },
  hourInput: {
    color: theme.text,
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
    width: 40,
    minWidth: 0,
    ...TABULAR_NUMS,
  },
  hourInputUnit: {
    color: theme.textMuted,
    fontSize: 12,
    marginLeft: 4,
    fontWeight: '500',
  },
  presetsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginTop: 12,
  },
  presetChip: {
    backgroundColor: theme.surfaceLight,
    borderWidth: 1,
    borderColor: theme.border,
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  presetChipActive: {
    backgroundColor: theme.overtime,
    borderColor: theme.overtime,
  },
  presetChipText: {
    color: theme.textSecondary,
    fontSize: 12,
    fontWeight: '500',
    ...TABULAR_NUMS,
  },
  presetChipTextActive: {
    color: '#FFFFFF',
  },
  overtimeTotalHint: {
    textAlign: 'center',
    color: theme.overtime,
    fontSize: 12,
    fontWeight: '500',
    marginTop: 8,
    ...TABULAR_NUMS,
  },
  notesContainer: {
    marginBottom: 12,
  },
  notesLabel: {
    color: theme.textSecondary,
    fontSize: 13,
    fontWeight: '500',
    marginBottom: 8,
  },
  notesInput: {
    backgroundColor: theme.surfaceCard,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: theme.text,
    fontSize: 14,
  },
  daySummaryBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: theme.primaryBg,
    borderWidth: 1,
    borderColor: theme.primary,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 12,
  },
  daySummaryLabel: {
    color: theme.text,
    fontSize: 13,
    fontWeight: '500',
  },
  daySummaryAmount: {
    color: theme.primaryText,
    fontSize: 16,
    fontWeight: '600',
    ...TABULAR_NUMS,
  },
  sheetFooter: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingTop: 12,
    gap: 12,
  },
  clearBtn: {
    flex: 1,
    backgroundColor: theme.surfaceLight,
    height: 44,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.border,
  },
  clearBtnText: {
    color: theme.textSecondary,
    fontWeight: '500',
    fontSize: 14,
  },
  saveBtn: {
    flex: 2,
    backgroundColor: theme.primary,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    height: 44,
    borderRadius: 10,
    gap: 8,
    ...SHADOWS.purpleGlow,
  },
  saveBtnText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 14,
  },
});
