import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Share,
} from 'react-native';
import { COLORS } from '../constants/theme';
import SalarySummaryCard from '../components/SalarySummaryCard';
import CalendarView from '../components/CalendarView';
import DayModal from '../components/DayModal';
import SpecialPayModal from '../components/SpecialPayModal';
import {
  calculateSalary,
  generateShareText,
  MONTH_NAMES,
} from '../utils/calculator';

export default function HomeScreen({
  settings,
  year,
  month,
  records,
  bcvRate = 0,
  bcvLoading = false,
  onRefreshBcv,
  onPrevMonth,
  onNextMonth,
  onSaveDay,
  onSaveMultipleDays,
  onClearMonth,
  onSaveSettings,
}) {
  const [selectedDay, setSelectedDay] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [specialModalDay, setSpecialModalDay] = useState(null);
  const [specialModalVisible, setSpecialModalVisible] = useState(false);

  // Cálculo en tiempo real
  const calculation = calculateSalary(settings, records, year, month);

  const handleOpenDay = (day) => {
    setSelectedDay(day);
    setModalVisible(true);
  };

  const handleCloseModal = () => {
    setModalVisible(false);
    setSelectedDay(null);
  };

  const handleSaveDayRecord = (dayData) => {
    if (selectedDay) {
      onSaveDay(year, month, selectedDay, dayData);
    }
  };

  const handleCloseSpecialModal = () => {
    setSpecialModalVisible(false);
    setSpecialModalDay(null);
  };

  const handleSaveSpecialPay = (amount) => {
    if (!specialModalDay) return;
    const current = records[specialModalDay] || {};
    onSaveDay(year, month, specialModalDay, {
      ...current,
      isSpecialPay: true,
      specialPayAmount: amount,
    });
    setSpecialModalVisible(false);
    setSpecialModalDay(null);
  };

  // Pincel rápido (1 Toque directo)
  const handleQuickApplyBrush = (day, brushType) => {
    const current = records[day] || {};
    let updated = { ...current };

    if (brushType === 'guardia') {
      updated.isGuardia = !current.isGuardia;
    } else if (brushType === 'guardiaCompleta') {
      updated.isGuardiaCompleta = !current.isGuardiaCompleta;
    } else if (brushType === 'special') {
      if (current.isSpecialPay) {
        updated.isSpecialPay = false;
        updated.specialPayAmount = undefined;
        onSaveDay(year, month, day, updated);
      } else {
        // "Siempre preguntar": abre únicamente la ventana emergente del monto
        setSpecialModalDay(day);
        setSpecialModalVisible(true);
      }
      return;
    } else if (brushType === 'weekend') {
      updated.isWeekend = !current.isWeekend;
    } else if (brushType === 'overtime') {
      const currentHours = Number(current.overtimeHours) || 0;
      const nextHours = currentHours + 1;
      updated.overtimeHours = nextHours > 12 ? 0 : nextHours;
    } else if (brushType === 'eraser') {
      updated = {
        isGuardia: false,
        isGuardiaCompleta: false,
        isSpecialPay: false,
        overtimeHours: 0,
        isWeekend: false,
        notes: '',
      };
    }

    onSaveDay(year, month, day, updated);
  };

  const handleBatchApply = (daysArray, patchData) => {
    if (onSaveMultipleDays && daysArray.length > 0) {
      onSaveMultipleDays(year, month, daysArray, patchData);
    }
  };

  const handleShareSummary = async () => {
    try {
      const text = generateShareText(calculation, settings, year, month, bcvRate);
      await Share.share({
        message: text,
        title: `Resumen Salarial ${MONTH_NAMES[month]} ${year}`,
      });
    } catch (error) {
      console.log('Error sharing:', error);
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Encabezado Hero E-Wallet + Tarjeta Flotante de Quincenas */}
        <SalarySummaryCard
          calculation={calculation}
          periodName={`${MONTH_NAMES[month]} ${year}`}
          bcvRate={bcvRate}
          bcvLoading={bcvLoading}
          onRefreshBcv={onRefreshBcv}
          onShare={handleShareSummary}
        />

        {/* Calendario limpio con Modo Pincel y mosaicos pastel estilo Figma */}
        <CalendarView
          year={year}
          month={month}
          records={records}
          settings={settings}
          onPrevMonth={onPrevMonth}
          onNextMonth={onNextMonth}
          onSelectDay={handleOpenDay}
          onQuickApplyBrush={handleQuickApplyBrush}
          onBatchApply={handleBatchApply}
          onClearMonth={onClearMonth}
        />
      </ScrollView>

      {/* Modal para detalles/notas si se mantiene presionado un día */}
      <DayModal
        visible={modalVisible}
        day={selectedDay}
        month={month}
        year={year}
        initialRecord={selectedDay ? records[selectedDay] : null}
        settings={settings}
        onClose={handleCloseModal}
        onSave={handleSaveDayRecord}
      />

      {/* Ventana emergente exclusiva para ingresar el monto de guardia especial */}
      <SpecialPayModal
        visible={specialModalVisible}
        day={specialModalDay}
        month={month}
        year={year}
        specialPayName={settings?.specialPayName || 'Guardia Especial'}
        initialAmount={specialModalDay && records[specialModalDay] ? records[specialModalDay].specialPayAmount : undefined}
        onClose={handleCloseSpecialModal}
        onSave={handleSaveSpecialPay}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    paddingBottom: 26,
  },
});
