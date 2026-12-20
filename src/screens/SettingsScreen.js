import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Modal,
  Switch,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS, DEFAULT_SETTINGS, SHADOWS, TABULAR_NUMS } from '../constants/theme';
import { APP_VERSION, DEFAULT_GITHUB_REPO } from '../constants/version';
import {
  checkForAppUpdates,
  downloadAndInstallApkDirectly,
} from '../services/updateService';
import { FigmaHeaderGradient } from '../components/FigmaVectors';

export default function SettingsScreen({
  settings,
  bcvData,
  bcvLoading,
  onRefreshBcv,
  onSaveManualBcv,
  onSaveSettings,
  theme = COLORS,
}) {
  const styles = useMemo(() => createStyles(theme), [theme]);

  const [baseSalary, setBaseSalary] = useState(String(settings.baseSalary ?? 1200));
  const [firstCutPercent, setFirstCutPercent] = useState(String(settings.firstCutPercent ?? 50));
  const [overtimeRate, setOvertimeRate] = useState(String(settings.overtimeRate ?? 15));
  const [guardDutyRate, setGuardDutyRate] = useState(String(settings.guardDutyRate ?? 50));
  const [fullGuardDutyRate, setFullGuardDutyRate] = useState(String(settings.fullGuardDutyRate ?? 80));
  const [weekendRate, setWeekendRate] = useState(String(settings.weekendRate ?? 40));
  const [manualBcvRate, setManualBcvRate] = useState(String(bcvData?.rate ?? 887.30));

  const [guardDutyName, setGuardDutyName] = useState(settings.guardDutyName || DEFAULT_SETTINGS.guardDutyName);
  const [fullGuardDutyName, setFullGuardDutyName] = useState(settings.fullGuardDutyName || DEFAULT_SETTINGS.fullGuardDutyName);
  const [specialPayName, setSpecialPayName] = useState(settings.specialPayName || DEFAULT_SETTINGS.specialPayName);
  const [overtimeName, setOvertimeName] = useState(settings.overtimeName || DEFAULT_SETTINGS.overtimeName);
  const [weekendName, setWeekendName] = useState(settings.weekendName || DEFAULT_SETTINGS.weekendName);
  const [githubRepo] = useState(settings.githubRepo || DEFAULT_SETTINGS.githubRepo || DEFAULT_GITHUB_REPO);

  const [checkingUpdate, setCheckingUpdate] = useState(false);
  const [updateStatus, setUpdateStatus] = useState(null);
  const [updateModalVisible, setUpdateModalVisible] = useState(false);
  const [updateData, setUpdateData] = useState(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState(0);
  const [downloadError, setDownloadError] = useState(null);

  const [editModalVisible, setEditModalVisible] = useState(false);
  const [modalConfig, setModalConfig] = useState({ key: '', title: '', defaultVal: '' });
  const [modalTempName, setModalTempName] = useState('');
  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    if (bcvData?.rate) {
      setManualBcvRate(String(bcvData.rate));
    }
  }, [bcvData]);

  const handleOpenEditModal = (key, currentVal, defaultVal, title) => {
    setModalConfig({ key, title, defaultVal });
    setModalTempName(currentVal || defaultVal);
    setEditModalVisible(true);
  };

  const handleApplyModalName = () => {
    const trimmed = modalTempName.trim() || modalConfig.defaultVal;
    if (modalConfig.key === 'guardDutyName') setGuardDutyName(trimmed);
    if (modalConfig.key === 'fullGuardDutyName') setFullGuardDutyName(trimmed);
    if (modalConfig.key === 'specialPayName') setSpecialPayName(trimmed);
    if (modalConfig.key === 'overtimeName') setOvertimeName(trimmed);
    if (modalConfig.key === 'weekendName') setWeekendName(trimmed);
    setEditModalVisible(false);
  };

  const handleSave = () => {
    const rawPct = parseFloat(String(firstCutPercent).replace(',', '.')) || 0;
    const parsedPercent = Math.min(100, Math.max(0, parseFloat(rawPct.toFixed(2))));
    const updated = {
      darkMode: !!settings?.darkMode,
      baseSalary: Math.max(0, parseFloat(baseSalary) || 0),
      firstCutPercent: parsedPercent,
      overtimeRate: Math.max(0, parseFloat(overtimeRate) || 0),
      guardDutyRate: Math.max(0, parseFloat(guardDutyRate) || 0),
      fullGuardDutyRate: Math.max(0, parseFloat(fullGuardDutyRate) || 0),
      weekendRate: Math.max(0, parseFloat(weekendRate) || 0),
      specialPayRate: 'ask',
      guardDutyName: guardDutyName.trim() || DEFAULT_SETTINGS.guardDutyName,
      fullGuardDutyName: fullGuardDutyName.trim() || DEFAULT_SETTINGS.fullGuardDutyName,
      specialPayName: specialPayName.trim() || DEFAULT_SETTINGS.specialPayName,
      overtimeName: overtimeName.trim() || DEFAULT_SETTINGS.overtimeName,
      weekendName: weekendName.trim() || DEFAULT_SETTINGS.weekendName,
      githubRepo: githubRepo.trim() || DEFAULT_SETTINGS.githubRepo || DEFAULT_GITHUB_REPO,
    };

    onSaveSettings(updated);
    if (onSaveManualBcv && manualBcvRate) {
      onSaveManualBcv(manualBcvRate);
    }
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2000);
  };

  const handleCheckUpdates = async () => {
    setCheckingUpdate(true);
    setUpdateStatus(null);
    try {
      const result = await checkForAppUpdates(githubRepo);
      if (!result.success) {
        setUpdateStatus({ type: 'error', message: result.error || 'Error al conectar con GitHub' });
      } else if (result.hasUpdate) {
        setUpdateData(result);
        setUpdateModalVisible(true);
        setUpdateStatus({ type: 'available', message: `Nueva versión disponible: v${result.latestVersion}` });
      } else {
        setUpdateStatus({ type: 'success', message: `Aplicación actualizada (v${result.currentVersion})` });
      }
    } catch (err) {
      setUpdateStatus({ type: 'error', message: 'Error al comprobar actualizaciones' });
    } finally {
      setCheckingUpdate(false);
    }
  };

  const handleDirectUpdate = async () => {
    if (!updateData?.downloadUrl) return;
    setIsDownloading(true);
    setDownloadProgress(0);
    setDownloadError(null);

    try {
      await downloadAndInstallApkDirectly(updateData.downloadUrl, (event) => {
        if (event && typeof event.percent === 'number' && event.percent >= 0) {
          setDownloadProgress(event.percent);
        }
      });
      setIsDownloading(false);
    } catch (error) {
      setIsDownloading(false);
      setDownloadError(error?.message || 'Error al descargar o iniciar instalación');
    }
  };

  const handleToggleDarkMode = (nextVal) => {
    onSaveSettings({
      ...settings,
      darkMode: nextVal,
    });
  };

  const day15Percent = parseFloat(Math.max(0, 100 - (parseFloat(String(firstCutPercent).replace(',', '.')) || 0)).toFixed(1));

  const rateRows = [
    {
      key: 'guardDutyName',
      name: guardDutyName,
      defaultName: DEFAULT_SETTINGS.guardDutyName,
      modalTitle: 'Guardia regular',
      sub: 'Por día trabajado',
      icon: 'shield-outline',
      dotColor: theme.guardia,
      value: guardDutyRate,
      onChange: setGuardDutyRate,
      placeholder: '50',
    },
    {
      key: 'fullGuardDutyName',
      name: fullGuardDutyName,
      defaultName: DEFAULT_SETTINGS.fullGuardDutyName,
      modalTitle: 'Guardia completa',
      sub: 'Por día completo',
      icon: 'star-circle-outline',
      dotColor: theme.guardiaCompleta,
      value: fullGuardDutyRate,
      onChange: setFullGuardDutyRate,
      placeholder: '80',
    },
    {
      key: 'weekendName',
      name: weekendName,
      defaultName: DEFAULT_SETTINGS.weekendName,
      modalTitle: 'Fin de semana',
      sub: 'Sábados y domingos',
      icon: 'weather-sunny',
      dotColor: theme.weekend,
      value: weekendRate,
      onChange: setWeekendRate,
      placeholder: '40',
    },
    {
      key: 'overtimeName',
      name: overtimeName,
      defaultName: DEFAULT_SETTINGS.overtimeName,
      modalTitle: 'Horas extras',
      sub: 'Por cada hora adicional',
      icon: 'clock-plus-outline',
      dotColor: theme.overtime,
      value: overtimeRate,
      onChange: setOvertimeRate,
      placeholder: '15',
    },
  ];

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.container}
    >
      {/* Encabezado con degradado y orbGlow Figma */}
      <View style={styles.heroHeader}>
        <FigmaHeaderGradient height={152} />
        <Text style={styles.title}>Ajustes</Text>
        <Text style={styles.subtitle}>Sueldo, quincenas y tarifas</Text>
      </View>

      <ScrollView
        style={styles.sheetScroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {savedSuccess && (
          <View style={styles.successPill}>
            <MaterialCommunityIcons name="check-circle-outline" size={16} color={theme.success} />
            <Text style={styles.successPillText}>Cambios guardados</Text>
          </View>
        )}

        {/* Apariencia / Modo oscuro */}
        <View style={styles.sectionCard}>
          <View style={styles.darkModeRow}>
            <View style={styles.neutralIconTile}>
              <MaterialCommunityIcons
                name={theme.isDark ? 'weather-night' : 'white-balance-sunny'}
                size={18}
                color={theme.textSecondary}
              />
            </View>
            <View style={styles.rateNameCol}>
              <Text style={styles.darkModeTitle}>Modo oscuro</Text>
              <Text style={styles.rateSubText}>
                {theme.isDark ? 'Tema nocturno activo' : 'Tema claro activo'}
              </Text>
            </View>
            <Switch
              value={!!settings?.darkMode}
              onValueChange={handleToggleDarkMode}
              trackColor={{
                false: theme.isDark ? '#2E284D' : '#D4D4D8',
                true: theme.primary,
              }}
              thumbColor="#FFFFFF"
            />
          </View>
        </View>

        {/* Sueldo base mensual */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Sueldo base mensual</Text>

          <View style={styles.salaryInputRow}>
            <Text style={styles.dollarSign}>$</Text>
            <TextInput
              style={styles.salaryInput}
              keyboardType="numeric"
              value={baseSalary}
              onChangeText={setBaseSalary}
              placeholder="1200"
              placeholderTextColor={theme.textMuted}
            />
            <Text style={styles.monthUnit}>/ mes</Text>
          </View>

          <Text style={styles.quincenaLabel}>Porcentaje a cobrar el día 1</Text>

          <View style={styles.percentBoxContainer}>
            <View style={styles.percentInputBox}>
              <TextInput
                style={styles.percentTextInputBig}
                keyboardType="numeric"
                value={firstCutPercent}
                onChangeText={(val) => {
                  const clean = val.replace(/[^0-9.,]/g, '');
                  setFirstCutPercent(clean);
                }}
                placeholder="50"
                placeholderTextColor={theme.textMuted}
                maxLength={5}
                selectTextOnFocus
              />
              <Text style={styles.percentSymbolBig}>%</Text>
            </View>

            <View style={styles.percentExplanationCol}>
              <Text style={styles.percentExplTitle}>
                Día 1: <Text style={{ color: theme.primaryText, fontWeight: '600' }}>{firstCutPercent || '0'}%</Text>
              </Text>
              <Text style={styles.percentExplSub}>
                Día 15: <Text style={{ color: theme.text, fontWeight: '600' }}>{day15Percent}%</Text> restante
              </Text>
            </View>
          </View>

          <View style={styles.chipsRow}>
            {[
              { label: '50% / 50%', val: '50' },
              { label: '60% / 40%', val: '60' },
              { label: '70% / 30%', val: '70' },
            ].map((c) => (
              <TouchableOpacity
                key={c.val}
                style={[
                  styles.chipBtn,
                  firstCutPercent === c.val && styles.chipBtnActive,
                ]}
                onPress={() => setFirstCutPercent(c.val)}
                activeOpacity={0.75}
              >
                <Text
                  style={[
                    styles.chipText,
                    firstCutPercent === c.val && styles.chipTextActive,
                  ]}
                >
                  {c.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Tarifas */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Tarifas de guardias y extras</Text>

          {rateRows.map((row) => (
            <View key={row.key} style={styles.rateRow}>
              <View style={styles.neutralIconTile}>
                <MaterialCommunityIcons name={row.icon} size={18} color={theme.textSecondary} />
                <View style={[styles.tileDot, { backgroundColor: row.dotColor }]} />
              </View>
              <View style={styles.rateNameCol}>
                <TouchableOpacity
                  style={styles.nameWithPencil}
                  onPress={() =>
                    handleOpenEditModal(row.key, row.name, row.defaultName, row.modalTitle)
                  }
                >
                  <Text style={styles.rateNameText} numberOfLines={1}>
                    {row.name}
                  </Text>
                  <MaterialCommunityIcons name="pencil-outline" size={14} color={theme.textMuted} />
                </TouchableOpacity>
                <Text style={styles.rateSubText}>{row.sub}</Text>
              </View>

              <View style={styles.rateInputBox}>
                <Text style={styles.rateCurrency}>$</Text>
                <TextInput
                  style={styles.rateInput}
                  keyboardType="numeric"
                  value={row.value}
                  onChangeText={row.onChange}
                  placeholder={row.placeholder}
                  placeholderTextColor={theme.textMuted}
                />
              </View>
            </View>
          ))}

          {/* Guardia Especial */}
          <View style={[styles.rateRow, { borderBottomWidth: 0, paddingBottom: 0 }]}>
            <View style={styles.neutralIconTile}>
              <MaterialCommunityIcons name="cash-plus" size={18} color={theme.textSecondary} />
              <View style={[styles.tileDot, { backgroundColor: theme.special }]} />
            </View>
            <View style={styles.rateNameCol}>
              <TouchableOpacity
                style={styles.nameWithPencil}
                onPress={() =>
                  handleOpenEditModal(
                    'specialPayName',
                    specialPayName,
                    DEFAULT_SETTINGS.specialPayName,
                    'Guardia especial'
                  )
                }
              >
                <Text style={styles.rateNameText} numberOfLines={1}>
                  {specialPayName}
                </Text>
                <MaterialCommunityIcons name="pencil-outline" size={14} color={theme.textMuted} />
              </TouchableOpacity>
              <Text style={styles.rateSubText}>Monto variable por turno</Text>
            </View>

            <View style={styles.alwaysAskPill}>
              <Text style={styles.alwaysAskText}>Variable</Text>
            </View>
          </View>
        </View>

        {/* Tasa BCV */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Tasa del dólar (BCV)</Text>

          <View style={styles.bcvRow}>
            <View style={styles.bcvInputContainer}>
              <Text style={styles.bcvBsPrefix}>Bs.</Text>
              <TextInput
                style={styles.bcvInput}
                keyboardType="numeric"
                value={manualBcvRate}
                onChangeText={setManualBcvRate}
                placeholder="887.30"
                placeholderTextColor={theme.textMuted}
              />
            </View>

            <TouchableOpacity
              style={styles.refreshBcvBtn}
              onPress={onRefreshBcv}
              disabled={bcvLoading}
              activeOpacity={0.75}
            >
              {bcvLoading ? (
                <ActivityIndicator size="small" color={theme.primaryText} />
              ) : (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                  <MaterialCommunityIcons name="refresh" size={16} color={theme.primaryText} />
                  <Text style={styles.refreshBcvText}>Actualizar</Text>
                </View>
              )}
            </TouchableOpacity>
          </View>
        </View>

        {/* Guardar Cambios */}
        <TouchableOpacity
          style={styles.saveBigBtn}
          onPress={handleSave}
          activeOpacity={0.85}
        >
          <MaterialCommunityIcons name="check" size={18} color="#FFFFFF" />
          <Text style={styles.saveBigBtnText}>Guardar cambios</Text>
        </TouchableOpacity>

        {/* Versión / Actualizaciones */}
        <View style={styles.updateCard}>
          <View style={styles.updateHeader}>
            <Text style={styles.updateTitle}>
              {Platform.OS === 'web' ? 'Versión Web e iPhone' : 'Actualizaciones de la app'}
            </Text>
            <View style={styles.versionBadge}>
              <Text style={styles.versionBadgeText}>v{APP_VERSION}</Text>
            </View>
          </View>

          {Platform.OS === 'web' ? (
            <View style={{ gap: 12 }}>
              <Text style={[styles.updateStatusText, { marginTop: 0, textAlign: 'left', lineHeight: 20 }]}>
                En iPhone abre este enlace en Safari, toca Compartir y selecciona "Agregar a pantalla de inicio".
              </Text>
              <TouchableOpacity
                style={styles.updateCheckBtn}
                onPress={() => {
                  if (typeof window !== 'undefined' && window.location) {
                    window.location.reload();
                  }
                }}
                activeOpacity={0.8}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <MaterialCommunityIcons name="refresh" size={16} color={theme.text} />
                  <Text style={styles.updateCheckBtnText}>Recargar versión web</Text>
                </View>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              <TouchableOpacity
                style={styles.updateCheckBtn}
                onPress={handleCheckUpdates}
                disabled={checkingUpdate}
                activeOpacity={0.8}
              >
                {checkingUpdate ? (
                  <ActivityIndicator size="small" color={theme.primaryText} />
                ) : (
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <MaterialCommunityIcons name="cloud-download-outline" size={16} color={theme.text} />
                    <Text style={styles.updateCheckBtnText}>Buscar nueva versión</Text>
                  </View>
                )}
              </TouchableOpacity>

              {updateStatus && (
                <Text
                  style={[
                    styles.updateStatusText,
                    updateStatus.type === 'available' && { color: theme.primaryText },
                    updateStatus.type === 'success' && { color: theme.success },
                    updateStatus.type === 'error' && { color: theme.danger },
                  ]}
                >
                  {updateStatus.message}
                </Text>
              )}
            </>
          )}
        </View>
      </ScrollView>

      {/* Modal editar nombre */}
      <Modal visible={editModalVisible} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Editar nombre</Text>
            <TextInput
              style={styles.modalInput}
              value={modalTempName}
              onChangeText={setModalTempName}
              placeholder="Nombre de la guardia"
              placeholderTextColor={theme.textMuted}
              autoFocus
            />

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => setEditModalVisible(false)}
              >
                <Text style={styles.modalCancelText}>Cancelar</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.modalSaveBtn}
                onPress={handleApplyModalName}
              >
                <Text style={styles.modalSaveText}>Aceptar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal descargar nueva versión */}
      <Modal visible={updateModalVisible} transparent animationType="slide">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Nueva versión disponible</Text>
            <Text style={styles.modalSub}>
              Versión {updateData?.latestVersion} lista para instalar.
            </Text>

            {isDownloading ? (
              <View style={styles.progressBox}>
                <ActivityIndicator size="large" color={theme.primaryText} />
                <Text style={styles.progressText}>
                  Descargando actualización ({downloadProgress}%)
                </Text>
              </View>
            ) : (
              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={styles.modalCancelBtn}
                  onPress={() => setUpdateModalVisible(false)}
                >
                  <Text style={styles.modalCancelText}>Ahora no</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.modalSaveBtn}
                  onPress={handleDirectUpdate}
                >
                  <Text style={styles.modalSaveText}>Instalar</Text>
                </TouchableOpacity>
              </View>
            )}

            {downloadError && (
              <Text style={styles.downloadErrorText}>{downloadError}</Text>
            )}
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}

const createStyles = (theme) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.background,
  },
  heroHeader: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 38,
    position: 'relative',
    overflow: 'hidden',
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  subtitle: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 2,
    fontWeight: '400',
  },
  sheetScroll: {
    flex: 1,
    backgroundColor: theme.background,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    marginTop: -20,
  },
  scrollContent: {
    paddingTop: 16,
    paddingBottom: 32,
  },
  darkModeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  darkModeTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.text,
  },
  successPill: {
    flexDirection: 'row',
    backgroundColor: theme.successBg,
    borderWidth: 1,
    borderColor: theme.success,
    marginHorizontal: 16,
    marginBottom: 8,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  successPillText: {
    fontSize: 13,
    fontWeight: '500',
    color: theme.success,
  },
  sectionCard: {
    backgroundColor: theme.surfaceCard,
    marginHorizontal: 16,
    marginVertical: 6,
    padding: 16,
    borderRadius: 16,
    borderWidth: theme.isDark ? 1 : 0,
    borderColor: theme.border,
    ...SHADOWS.card,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.text,
    marginBottom: 12,
  },
  salaryInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.surfaceLight,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: theme.border,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  dollarSign: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.primaryText,
    marginRight: 8,
  },
  salaryInput: {
    flex: 1,
    minWidth: 0,
    fontSize: 20,
    fontWeight: '600',
    color: theme.text,
    ...TABULAR_NUMS,
  },
  monthUnit: {
    fontSize: 12,
    color: theme.textSecondary,
    fontWeight: '400',
  },
  quincenaLabel: {
    fontSize: 13,
    color: theme.textSecondary,
    fontWeight: '500',
    marginTop: 16,
    marginBottom: 8,
  },
  percentBoxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  percentInputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.primaryBg,
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: theme.primary,
    width: 88,
  },
  percentTextInputBig: {
    fontSize: 20,
    fontWeight: '600',
    color: theme.text,
    width: 48,
    minWidth: 0,
    textAlign: 'center',
    ...TABULAR_NUMS,
  },
  percentSymbolBig: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.primaryText,
    marginLeft: 2,
  },
  percentExplanationCol: {
    flex: 1,
    gap: 4,
  },
  percentExplTitle: {
    fontSize: 13,
    fontWeight: '500',
    color: theme.text,
    ...TABULAR_NUMS,
  },
  percentExplSub: {
    fontSize: 13,
    color: theme.textSecondary,
    fontWeight: '400',
    ...TABULAR_NUMS,
  },
  chipsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  chipBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: theme.border,
    backgroundColor: theme.surfaceLight,
    alignItems: 'center',
  },
  chipBtnActive: {
    backgroundColor: theme.primary,
    borderColor: theme.primary,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '500',
    color: theme.textSecondary,
    ...TABULAR_NUMS,
  },
  chipTextActive: {
    color: '#FFFFFF',
  },
  rateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: theme.border,
    gap: 12,
  },
  neutralIconTile: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: theme.surfaceLight,
    borderWidth: 1,
    borderColor: theme.border,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  tileDot: {
    position: 'absolute',
    bottom: 4,
    right: 4,
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  rateNameCol: {
    flex: 1,
    minWidth: 0,
  },
  nameWithPencil: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  rateNameText: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.text,
    flexShrink: 1,
  },
  rateSubText: {
    fontSize: 12,
    color: theme.textSecondary,
    marginTop: 2,
  },
  rateInputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.surfaceLight,
    borderWidth: 1,
    borderColor: theme.border,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    width: 78,
    flexShrink: 0,
  },
  rateCurrency: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.textMuted,
    marginRight: 4,
  },
  rateInput: {
    fontSize: 15,
    fontWeight: '600',
    color: theme.text,
    width: 44,
    minWidth: 0,
    ...TABULAR_NUMS,
  },
  alwaysAskPill: {
    backgroundColor: theme.specialBg,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    flexShrink: 0,
  },
  alwaysAskText: {
    fontSize: 12,
    fontWeight: '500',
    color: theme.special,
  },
  bcvRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  bcvInputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.surfaceLight,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  bcvBsPrefix: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.textSecondary,
    marginRight: 8,
  },
  bcvInput: {
    flex: 1,
    minWidth: 0,
    fontSize: 16,
    fontWeight: '600',
    color: theme.text,
    ...TABULAR_NUMS,
  },
  refreshBcvBtn: {
    backgroundColor: theme.primaryBg,
    paddingHorizontal: 14,
    height: 44,
    justifyContent: 'center',
    borderRadius: 10,
  },
  refreshBcvText: {
    fontSize: 13,
    fontWeight: '500',
    color: theme.primaryText,
  },
  saveBigBtn: {
    backgroundColor: theme.primary,
    marginHorizontal: 16,
    marginVertical: 12,
    height: 48,
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    ...SHADOWS.purpleGlow,
  },
  saveBigBtnText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  updateCard: {
    backgroundColor: theme.surfaceCard,
    marginHorizontal: 16,
    marginVertical: 6,
    padding: 16,
    borderRadius: 16,
    borderWidth: theme.isDark ? 1 : 0,
    borderColor: theme.border,
    ...SHADOWS.card,
  },
  updateHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  updateTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.text,
  },
  versionBadge: {
    backgroundColor: theme.surfaceLight,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  versionBadgeText: {
    fontSize: 12,
    fontWeight: '500',
    color: theme.textSecondary,
    ...TABULAR_NUMS,
  },
  updateCheckBtn: {
    backgroundColor: theme.surfaceLight,
    borderWidth: 1,
    borderColor: theme.border,
    height: 44,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  updateCheckBtnText: {
    fontSize: 13,
    fontWeight: '500',
    color: theme.text,
  },
  updateStatusText: {
    fontSize: 13,
    fontWeight: '400',
    color: theme.textSecondary,
    marginTop: 8,
    textAlign: 'center',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: theme.isDark ? 'rgba(6, 4, 18, 0.76)' : 'rgba(23, 23, 23, 0.5)',
    justifyContent: 'center',
    padding: 24,
  },
  modalBox: {
    backgroundColor: theme.surfaceCard,
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: theme.border,
    ...(!theme.isDark ? SHADOWS.floating : {}),
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.text,
    marginBottom: 12,
  },
  modalSub: {
    fontSize: 13,
    color: theme.textSecondary,
    marginBottom: 16,
  },
  modalInput: {
    backgroundColor: theme.surfaceLight,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    fontWeight: '500',
    color: theme.text,
    marginBottom: 16,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
  },
  modalCancelBtn: {
    paddingHorizontal: 16,
    height: 40,
    justifyContent: 'center',
    borderRadius: 8,
    backgroundColor: theme.surfaceLight,
  },
  modalCancelText: {
    fontSize: 13,
    fontWeight: '500',
    color: theme.textSecondary,
  },
  modalSaveBtn: {
    backgroundColor: theme.primary,
    paddingHorizontal: 16,
    height: 40,
    justifyContent: 'center',
    borderRadius: 8,
  },
  modalSaveText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#FFFFFF',
  },
  progressBox: {
    alignItems: 'center',
    paddingVertical: 16,
    gap: 12,
  },
  progressText: {
    fontSize: 13,
    fontWeight: '500',
    color: theme.primaryText,
    ...TABULAR_NUMS,
  },
  downloadErrorText: {
    fontSize: 12,
    color: theme.danger,
    marginTop: 8,
    textAlign: 'center',
  },
});
