import React, { useState, useEffect } from 'react';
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
} from 'react-native';
import { COLORS, DEFAULT_SETTINGS, SHADOWS } from '../constants/theme';
import { APP_VERSION, DEFAULT_GITHUB_REPO } from '../constants/version';
import {
  checkForAppUpdates,
  downloadAndInstallApkDirectly,
} from '../services/updateService';
import {
  FigmaHeaderGradient,
  ShieldVectorIcon,
  StarBadgeVectorIcon,
  WeekendSunVectorIcon,
  OvertimeBoltVectorIcon,
  SpecialSparkVectorIcon,
} from '../components/FigmaVectors';
import { MaterialCommunityIcons } from '@expo/vector-icons';

export default function SettingsScreen({
  settings,
  bcvData,
  bcvLoading,
  onRefreshBcv,
  onSaveManualBcv,
  onSaveSettings,
}) {
  const [baseSalary, setBaseSalary] = useState(String(settings.baseSalary ?? 1200));
  const [firstCutPercent, setFirstCutPercent] = useState(String(settings.firstCutPercent ?? 50));
  const [overtimeRate, setOvertimeRate] = useState(String(settings.overtimeRate ?? 15));
  const [guardDutyRate, setGuardDutyRate] = useState(String(settings.guardDutyRate ?? 50));
  const [fullGuardDutyRate, setFullGuardDutyRate] = useState(String(settings.fullGuardDutyRate ?? 80));
  const [weekendRate, setWeekendRate] = useState(String(settings.weekendRate ?? 40));
  const [manualBcvRate, setManualBcvRate] = useState(String(bcvData?.rate ?? 887.30));

  const [guardDutyName, setGuardDutyName] = useState(settings.guardDutyName || DEFAULT_SETTINGS.guardDutyName || 'Guardia Regular');
  const [fullGuardDutyName, setFullGuardDutyName] = useState(settings.fullGuardDutyName || DEFAULT_SETTINGS.fullGuardDutyName || 'Guardia Completa');
  const [specialPayName, setSpecialPayName] = useState(settings.specialPayName || DEFAULT_SETTINGS.specialPayName || 'Guardia Especial');
  const [overtimeName, setOvertimeName] = useState(settings.overtimeName || DEFAULT_SETTINGS.overtimeName || 'Horas Extras');
  const [weekendName, setWeekendName] = useState(settings.weekendName || DEFAULT_SETTINGS.weekendName || 'Fin de Semana');
  const [githubRepo] = useState(settings.githubRepo || DEFAULT_SETTINGS.githubRepo || DEFAULT_GITHUB_REPO);

  const [checkingUpdate, setCheckingUpdate] = useState(false);
  const [updateStatus, setUpdateStatus] = useState(null);
  const [updateModalVisible, setUpdateModalVisible] = useState(false);
  const [updateData, setUpdateData] = useState(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState(0);
  const [downloadError, setDownloadError] = useState(null);

  const [editModalVisible, setEditModalVisible] = useState(false);
  const [modalConfig, setModalConfig] = useState({ key: '', title: '', defaultVal: '', color: COLORS.primary });
  const [modalTempName, setModalTempName] = useState('');
  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    if (bcvData?.rate) {
      setManualBcvRate(String(bcvData.rate));
    }
  }, [bcvData]);

  const handleOpenEditModal = (key, currentVal, defaultVal, title, color) => {
    setModalConfig({ key, title, defaultVal, color });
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
        setUpdateStatus({ type: 'error', message: result.error || 'Error al conectar con GitHub.' });
      } else if (result.hasUpdate) {
        setUpdateData(result);
        setUpdateModalVisible(true);
        setUpdateStatus({ type: 'available', message: `¡Nueva versión v${result.latestVersion} disponible!` });
      } else {
        setUpdateStatus({ type: 'success', message: `¡Tu aplicación está al día! (v${result.currentVersion})` });
      }
    } catch (err) {
      setUpdateStatus({ type: 'error', message: 'Error al comprobar actualizaciones.' });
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
      setDownloadError(error?.message || 'Error al descargar o iniciar instalación.');
    }
  };

  const day15Percent = parseFloat(Math.max(0, 100 - (parseFloat(String(firstCutPercent).replace(',', '.')) || 0)).toFixed(1));

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.container}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Encabezado Púrpura Degradado Figma */}
        <View style={styles.heroHeader}>
          <FigmaHeaderGradient height={160} />
          <Text style={styles.title}>Ajustes</Text>
          <Text style={styles.subtitle}>Configura tu sueldo, quincenas y tarifas</Text>
        </View>

        <View style={styles.whiteSheet}>
          {savedSuccess && (
            <View style={styles.successPill}>
              <MaterialCommunityIcons name="check-circle" size={16} color={COLORS.success} />
              <Text style={styles.successPillText}>¡Cambios guardados con éxito!</Text>
            </View>
          )}

          {/* 1. Sueldo Base Mensual y Porcentaje Editable del Día 1 */}
          <View style={[styles.sectionCard, { marginTop: -24 }]}>
            <Text style={styles.sectionTitle}>SUELDO BASE MENSUAL</Text>

            <View style={styles.salaryInputRow}>
              <Text style={styles.dollarSign}>$</Text>
              <TextInput
                style={styles.salaryInput}
                keyboardType="numeric"
                value={baseSalary}
                onChangeText={setBaseSalary}
                placeholder="1200"
                placeholderTextColor={COLORS.textMuted}
              />
              <Text style={styles.monthUnit}>/ mes</Text>
            </View>

            <Text style={styles.quincenaLabel}>% DEL SUELDO BASE A COBRAR EL 1RO DE CADA MES</Text>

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
                  placeholderTextColor={COLORS.textMuted}
                  maxLength={5}
                  selectTextOnFocus
                />
                <Text style={styles.percentSymbolBig}>%</Text>
              </View>

              <View style={styles.percentExplanationCol}>
                <Text style={styles.percentExplTitle}>
                  Día 1: <Text style={{ color: COLORS.primary, fontWeight: '800' }}>{firstCutPercent || '0'}%</Text>
                </Text>
                <Text style={styles.percentExplSub}>
                  Día 15: <Text style={{ color: COLORS.brandMidnight, fontWeight: '800' }}>{day15Percent}%</Text> restante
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

          {/* 2. Tarifas por Guardia (Mosaicos #F5F5FA + Vectores Figma + Lápiz) */}
          <View style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>TARIFAS DE GUARDIAS Y HORAS EXTRAS</Text>

            {/* Tarifa 1: Regular */}
            <View style={styles.rateRow}>
              <View style={styles.neutralIconTile}>
                <ShieldVectorIcon size={22} color="#2E66F5" />
              </View>
              <View style={styles.rateNameCol}>
                <TouchableOpacity
                  style={styles.nameWithPencil}
                  onPress={() =>
                    handleOpenEditModal(
                      'guardDutyName',
                      guardDutyName,
                      DEFAULT_SETTINGS.guardDutyName,
                      'Guardia Regular',
                      '#2E66F5'
                    )
                  }
                >
                  <Text style={styles.rateNameText} numberOfLines={1}>
                    {guardDutyName}
                  </Text>
                  <MaterialCommunityIcons name="pencil" size={14} color="#2E66F5" />
                </TouchableOpacity>
                <Text style={styles.rateSubText}>Por día trabajado</Text>
              </View>

              <View style={styles.rateInputBox}>
                <Text style={styles.rateCurrency}>$</Text>
                <TextInput
                  style={styles.rateInput}
                  keyboardType="numeric"
                  value={guardDutyRate}
                  onChangeText={setGuardDutyRate}
                  placeholder="50"
                  placeholderTextColor={COLORS.textMuted}
                />
              </View>
            </View>

            {/* Tarifa 2: Completa */}
            <View style={styles.rateRow}>
              <View style={styles.neutralIconTile}>
                <StarBadgeVectorIcon size={22} color="#7A1CF7" />
              </View>
              <View style={styles.rateNameCol}>
                <TouchableOpacity
                  style={styles.nameWithPencil}
                  onPress={() =>
                    handleOpenEditModal(
                      'fullGuardDutyName',
                      fullGuardDutyName,
                      DEFAULT_SETTINGS.fullGuardDutyName,
                      'Guardia Completa',
                      '#7A1CF7'
                    )
                  }
                >
                  <Text style={styles.rateNameText} numberOfLines={1}>
                    {fullGuardDutyName}
                  </Text>
                  <MaterialCommunityIcons name="pencil" size={14} color="#7A1CF7" />
                </TouchableOpacity>
                <Text style={styles.rateSubText}>Por día completo</Text>
              </View>

              <View style={styles.rateInputBox}>
                <Text style={styles.rateCurrency}>$</Text>
                <TextInput
                  style={styles.rateInput}
                  keyboardType="numeric"
                  value={fullGuardDutyRate}
                  onChangeText={setFullGuardDutyRate}
                  placeholder="80"
                  placeholderTextColor={COLORS.textMuted}
                />
              </View>
            </View>

            {/* Tarifa 3: Fin de Semana */}
            <View style={styles.rateRow}>
              <View style={styles.neutralIconTile}>
                <WeekendSunVectorIcon size={22} color="#EC38BC" />
              </View>
              <View style={styles.rateNameCol}>
                <TouchableOpacity
                  style={styles.nameWithPencil}
                  onPress={() =>
                    handleOpenEditModal(
                      'weekendName',
                      weekendName,
                      DEFAULT_SETTINGS.weekendName,
                      'Fin de Semana',
                      '#EC38BC'
                    )
                  }
                >
                  <Text style={styles.rateNameText} numberOfLines={1}>
                    {weekendName}
                  </Text>
                  <MaterialCommunityIcons name="pencil" size={14} color="#EC38BC" />
                </TouchableOpacity>
                <Text style={styles.rateSubText}>Sábados y Domingos</Text>
              </View>

              <View style={styles.rateInputBox}>
                <Text style={styles.rateCurrency}>$</Text>
                <TextInput
                  style={styles.rateInput}
                  keyboardType="numeric"
                  value={weekendRate}
                  onChangeText={setWeekendRate}
                  placeholder="40"
                  placeholderTextColor={COLORS.textMuted}
                />
              </View>
            </View>

            {/* Tarifa 4: Horas Extras */}
            <View style={styles.rateRow}>
              <View style={styles.neutralIconTile}>
                <OvertimeBoltVectorIcon size={22} color="#FDB022" />
              </View>
              <View style={styles.rateNameCol}>
                <TouchableOpacity
                  style={styles.nameWithPencil}
                  onPress={() =>
                    handleOpenEditModal(
                      'overtimeName',
                      overtimeName,
                      DEFAULT_SETTINGS.overtimeName,
                      'Horas Extras',
                      '#D97706'
                    )
                  }
                >
                  <Text style={styles.rateNameText} numberOfLines={1}>
                    {overtimeName}
                  </Text>
                  <MaterialCommunityIcons name="pencil" size={14} color="#D97706" />
                </TouchableOpacity>
                <Text style={styles.rateSubText}>Por cada hora adicional</Text>
              </View>

              <View style={styles.rateInputBox}>
                <Text style={styles.rateCurrency}>$</Text>
                <TextInput
                  style={styles.rateInput}
                  keyboardType="numeric"
                  value={overtimeRate}
                  onChangeText={setOvertimeRate}
                  placeholder="15"
                  placeholderTextColor={COLORS.textMuted}
                />
              </View>
            </View>

            {/* Tarifa 5: Guardia Especial ("Siempre preguntar", sin input) */}
            <View style={[styles.rateRow, { borderBottomWidth: 0 }]}>
              <View style={styles.neutralIconTile}>
                <SpecialSparkVectorIcon size={22} color="#F04438" />
              </View>
              <View style={styles.rateNameCol}>
                <TouchableOpacity
                  style={styles.nameWithPencil}
                  onPress={() =>
                    handleOpenEditModal(
                      'specialPayName',
                      specialPayName,
                      DEFAULT_SETTINGS.specialPayName,
                      'Guardia Especial',
                      '#F04438'
                    )
                  }
                >
                  <Text style={styles.rateNameText} numberOfLines={1}>
                    {specialPayName}
                  </Text>
                  <MaterialCommunityIcons name="pencil" size={14} color="#F04438" />
                </TouchableOpacity>
                <Text style={styles.rateSubText}>Monto variable por turno</Text>
              </View>

              <View style={styles.alwaysAskPill}>
                <Text style={styles.alwaysAskText}>Siempre preguntar</Text>
              </View>
            </View>
          </View>

          {/* 3. Dólar Oficial BCV */}
          <View style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>TASA DEL DÓLAR (BCV)</Text>

            <View style={styles.bcvRow}>
              <View style={styles.bcvInputContainer}>
                <Text style={styles.bcvBsPrefix}>Bs.</Text>
                <TextInput
                  style={styles.bcvInput}
                  keyboardType="numeric"
                  value={manualBcvRate}
                  onChangeText={setManualBcvRate}
                  placeholder="887.30"
                  placeholderTextColor={COLORS.textMuted}
                />
              </View>

              <TouchableOpacity
                style={styles.refreshBcvBtn}
                onPress={onRefreshBcv}
                disabled={bcvLoading}
                activeOpacity={0.75}
              >
                {bcvLoading ? (
                  <ActivityIndicator size="small" color={COLORS.primary} />
                ) : (
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                    <MaterialCommunityIcons name="refresh" size={15} color={COLORS.primary} />
                    <Text style={styles.refreshBcvText}>Actualizar</Text>
                  </View>
                )}
              </TouchableOpacity>
            </View>
          </View>

          {/* 4. Botón Principal Eléctrico Púrpura (estilo Continue/Done de Figma) */}
          <TouchableOpacity
            style={styles.saveBigBtn}
            onPress={handleSave}
            activeOpacity={0.85}
          >
            <MaterialCommunityIcons name="content-save-check" size={20} color="#FFFFFF" />
            <Text style={styles.saveBigBtnText}>Guardar Cambios</Text>
          </TouchableOpacity>

          {/* 5. Actualizador In-App */}
          <View style={styles.updateCard}>
            <View style={styles.updateHeader}>
              <Text style={styles.updateTitle}>ACTUALIZACIONES DE LA APP</Text>
              <View style={styles.versionBadge}>
                <Text style={styles.versionBadgeText}>v{APP_VERSION}</Text>
              </View>
            </View>

            <TouchableOpacity
              style={styles.updateCheckBtn}
              onPress={handleCheckUpdates}
              disabled={checkingUpdate}
              activeOpacity={0.8}
            >
              {checkingUpdate ? (
                <ActivityIndicator size="small" color={COLORS.primary} />
              ) : (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}>
                  <MaterialCommunityIcons name="cloud-download-outline" size={18} color={COLORS.primary} />
                  <Text style={styles.updateCheckBtnText}>Buscar Nueva Versión</Text>
                </View>
              )}
            </TouchableOpacity>

            {updateStatus && (
              <Text
                style={[
                  styles.updateStatusText,
                  updateStatus.type === 'available' && { color: COLORS.primary },
                  updateStatus.type === 'success' && { color: COLORS.success },
                  updateStatus.type === 'error' && { color: COLORS.danger },
                ]}
              >
                {updateStatus.message}
              </Text>
            )}
          </View>
        </View>
      </ScrollView>

      {/* Modal editar nombre */}
      <Modal visible={editModalVisible} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Editar nombre de la guardia</Text>
            <TextInput
              style={styles.modalInput}
              value={modalTempName}
              onChangeText={setModalTempName}
              placeholder="Escribe el nombre aquí..."
              placeholderTextColor={COLORS.textMuted}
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
            <Text style={styles.modalTitle}>¡Nueva versión disponible!</Text>
            <Text style={styles.modalSub}>
              Versión {updateData?.latestVersion} lista para instalar.
            </Text>

            {isDownloading ? (
              <View style={styles.progressBox}>
                <ActivityIndicator size="large" color={COLORS.primary} />
                <Text style={styles.progressText}>
                  Descargando actualización... ({downloadProgress}%)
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
                  <Text style={styles.modalSaveText}>Instalar ahora</Text>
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

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    paddingBottom: 38,
  },
  heroHeader: {
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 46,
    position: 'relative',
    overflow: 'hidden',
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.74)',
    marginTop: 2,
    fontWeight: '500',
  },
  whiteSheet: {
    backgroundColor: COLORS.background,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    marginTop: -22,
    paddingTop: 4,
  },
  successPill: {
    flexDirection: 'row',
    backgroundColor: COLORS.successBg,
    borderWidth: 1,
    borderColor: COLORS.success,
    marginHorizontal: 16,
    marginTop: 12,
    marginBottom: 4,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  successPillText: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.success,
  },
  sectionCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginVertical: 8,
    padding: 16,
    borderRadius: 22,
    ...SHADOWS.card,
  },
  sectionTitle: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.textMuted,
    letterSpacing: 0.8,
    marginBottom: 12,
  },
  salaryInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5FA',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  dollarSign: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.primary,
    marginRight: 6,
  },
  salaryInput: {
    flex: 1,
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.text,
  },
  monthUnit: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  quincenaLabel: {
    fontSize: 10,
    color: COLORS.textMuted,
    fontWeight: '800',
    letterSpacing: 0.5,
    marginTop: 14,
    marginBottom: 8,
  },
  percentBoxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 10,
  },
  percentInputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primaryBg,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    minWidth: 92,
  },
  percentTextInputBig: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.text,
    minWidth: 48,
  },
  percentSymbolBig: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.primary,
    marginLeft: 4,
  },
  percentExplanationCol: {
    flex: 1,
    gap: 3,
  },
  percentExplTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
  },
  percentExplSub: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  chipsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  chipBtn: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 12,
    backgroundColor: '#F5F5FA',
    alignItems: 'center',
  },
  chipBtnActive: {
    backgroundColor: COLORS.primary,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  chipTextActive: {
    color: '#FFFFFF',
  },
  rateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F2F2F8',
    gap: 12,
  },
  neutralIconTile: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#F5F5FA',
    justifyContent: 'center',
    alignItems: 'center',
  },
  rateNameCol: {
    flex: 1,
  },
  nameWithPencil: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  rateNameText: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.text,
  },
  rateSubText: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 1,
  },
  rateInputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5FA',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    minWidth: 74,
  },
  rateCurrency: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.primary,
    marginRight: 4,
  },
  rateInput: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.text,
    minWidth: 40,
  },
  alwaysAskPill: {
    backgroundColor: '#FFF0EE',
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 12,
  },
  alwaysAskText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#F04438',
  },
  bcvRow: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
  },
  bcvInputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5FA',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  bcvBsPrefix: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textSecondary,
    marginRight: 6,
  },
  bcvInput: {
    flex: 1,
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.text,
  },
  refreshBcvBtn: {
    backgroundColor: COLORS.primaryBg,
    paddingHorizontal: 14,
    paddingVertical: 13,
    borderRadius: 14,
  },
  refreshBcvText: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.primary,
  },
  saveBigBtn: {
    backgroundColor: COLORS.primary,
    marginHorizontal: 16,
    marginVertical: 12,
    paddingVertical: 15,
    borderRadius: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    ...SHADOWS.purpleGlow,
  },
  saveBigBtnText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  updateCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginVertical: 6,
    padding: 16,
    borderRadius: 22,
    ...SHADOWS.card,
  },
  updateHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  updateTitle: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.textMuted,
    letterSpacing: 0.8,
  },
  versionBadge: {
    backgroundColor: COLORS.primaryBg,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 10,
  },
  versionBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.primary,
  },
  updateCheckBtn: {
    backgroundColor: '#F5F5FA',
    paddingVertical: 12,
    borderRadius: 14,
    alignItems: 'center',
  },
  updateCheckBtnText: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.text,
  },
  updateStatusText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textSecondary,
    marginTop: 8,
    textAlign: 'center',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(18, 10, 40, 0.6)',
    justifyContent: 'center',
    padding: 24,
  },
  modalBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 20,
    ...SHADOWS.floating,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: 12,
  },
  modalSub: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginBottom: 16,
  },
  modalInput: {
    backgroundColor: '#F5F5FA',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 16,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
  },
  modalCancelBtn: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 12,
    backgroundColor: '#F5F5FA',
  },
  modalCancelText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  modalSaveBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 18,
    paddingVertical: 9,
    borderRadius: 12,
  },
  modalSaveText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  progressBox: {
    alignItems: 'center',
    paddingVertical: 14,
    gap: 10,
  },
  progressText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
  },
  downloadErrorText: {
    fontSize: 11,
    color: COLORS.danger,
    marginTop: 8,
    textAlign: 'center',
  },
});
