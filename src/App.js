import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  TouchableOpacity,
  ActivityIndicator,
  Platform,
  BackHandler,
} from 'react-native';
import * as NavigationBar from 'expo-navigation-bar';
import { COLORS, DEFAULT_SETTINGS, SHADOWS } from './constants/theme';
import {
  getSettings,
  saveSettings,
  getMonthRecords,
  saveDayRecord,
  saveMultipleDaysRecords,
  clearMonthRecords,
} from './storage/storage';
import {
  fetchLiveBcvRate,
  getCachedBcvRate,
  saveManualBcvRate,
} from './services/bcvService';
import HomeScreen from './screens/HomeScreen';
import RecordsListScreen from './screens/RecordsListScreen';
import SettingsScreen from './screens/SettingsScreen';
import { MaterialCommunityIcons } from '@expo/vector-icons';

export default function App() {
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('calculator'); // 'calculator' | 'records' | 'settings'
  const [tabHistory, setTabHistory] = useState(['calculator']);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [bcvData, setBcvData] = useState({ rate: 887.30, date: null, lastFetched: null });
  const [bcvLoading, setBcvLoading] = useState(false);

  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [records, setRecords] = useState({});

  // Configurar barra de navegación Android acorde al diseño claro de Figma
  useEffect(() => {
    if (Platform.OS === 'android') {
      try {
        NavigationBar.setVisibilityAsync('hidden');
        NavigationBar.setBehaviorAsync('overlay-swipe');
        NavigationBar.setBackgroundColorAsync(COLORS.surface);
        NavigationBar.setButtonStyleAsync('dark');
      } catch (e) {
        console.log('Error configurando NavigationBar:', e);
      }
    }
  }, []);

  // Manejar botón físico/gestual atrás de Android
  useEffect(() => {
    const onBackPress = () => {
      if (tabHistory.length > 1) {
        setTabHistory((prev) => {
          const next = [...prev];
          next.pop();
          const targetTab = next[next.length - 1];
          setActiveTab(targetTab);
          return next;
        });
        return true;
      }

      if (activeTab !== 'calculator') {
        setActiveTab('calculator');
        setTabHistory(['calculator']);
        return true;
      }

      return false;
    };

    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      onBackPress
    );
    return () => backHandler.remove();
  }, [tabHistory, activeTab]);

  const handleSwitchTab = (tab) => {
    if (tab !== activeTab) {
      setTabHistory((prev) => [...prev, tab]);
      setActiveTab(tab);
    }
  };

  useEffect(() => {
    async function init() {
      try {
        const storedSettings = await getSettings();
        setSettings(storedSettings);
        const storedRecords = await getMonthRecords(year, month);
        setRecords(storedRecords);

        const cachedBcv = await getCachedBcvRate();
        setBcvData(cachedBcv);

        setBcvLoading(true);
        const liveBcv = await fetchLiveBcvRate();
        if (liveBcv && liveBcv.rate) {
          setBcvData(liveBcv);
        }
      } catch (e) {
        console.error('Error al inicializar app:', e);
      } finally {
        setLoading(false);
        setBcvLoading(false);
      }
    }
    init();
  }, []);

  const handleRefreshBcv = async () => {
    setBcvLoading(true);
    try {
      const updated = await fetchLiveBcvRate();
      if (updated && updated.rate) {
        setBcvData(updated);
      }
    } catch (e) {
      console.log('Error refrescando tasa BCV:', e);
    } finally {
      setBcvLoading(false);
    }
  };

  const handleSaveManualBcv = async (manualRate) => {
    const saved = await saveManualBcvRate(manualRate);
    if (saved) {
      setBcvData(saved);
    }
  };

  const loadMonth = useCallback(async (y, m) => {
    try {
      const recs = await getMonthRecords(y, m);
      setRecords(recs);
    } catch (e) {
      console.error('Error al cargar mes:', e);
    }
  }, []);

  const handlePrevMonth = () => {
    let newM = month - 1;
    let newY = year;
    if (newM < 0) {
      newM = 11;
      newY = year - 1;
    }
    setYear(newY);
    setMonth(newM);
    loadMonth(newY, newM);
  };

  const handleNextMonth = () => {
    let newM = month + 1;
    let newY = year;
    if (newM > 11) {
      newM = 0;
      newY = year + 1;
    }
    setYear(newY);
    setMonth(newM);
    loadMonth(newY, newM);
  };

  const handleSaveDay = async (y, m, d, data) => {
    const updated = await saveDayRecord(y, m, d, data);
    if (updated) {
      setRecords({ ...updated });
    }
  };

  const handleSaveMultipleDays = async (y, m, daysArray, patchData) => {
    const updated = await saveMultipleDaysRecords(y, m, daysArray, patchData);
    if (updated) {
      setRecords({ ...updated });
    }
  };

  const handleClearMonth = async (y, m) => {
    const ok = await clearMonthRecords(y, m);
    if (ok) {
      setRecords({});
    }
  };

  const handleSaveSettings = async (newSettings) => {
    setSettings(newSettings);
    await saveSettings(newSettings);
  };

  const handleSelectDayFromList = (day) => {
    handleSwitchTab('calculator');
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <StatusBar barStyle="light-content" backgroundColor={COLORS.brandDeep} />
        <View style={styles.loadingIconCircle}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
        <Text style={styles.loadingText}>Cargando Calculadora Salarial...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.brandDeep} />

      <View style={styles.mainContainer}>
        {activeTab === 'calculator' && (
          <HomeScreen
            settings={settings}
            year={year}
            month={month}
            records={records}
            bcvRate={bcvData.rate}
            bcvLoading={bcvLoading}
            onRefreshBcv={handleRefreshBcv}
            onPrevMonth={handlePrevMonth}
            onNextMonth={handleNextMonth}
            onSaveDay={handleSaveDay}
            onSaveMultipleDays={handleSaveMultipleDays}
            onClearMonth={handleClearMonth}
            onSaveSettings={handleSaveSettings}
          />
        )}

        {activeTab === 'records' && (
          <RecordsListScreen
            settings={settings}
            year={year}
            month={month}
            records={records}
            bcvRate={bcvData.rate}
            onClearMonth={handleClearMonth}
            onSaveDay={handleSaveDay}
            onSelectDay={handleSelectDayFromList}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsScreen
            settings={settings}
            bcvData={bcvData}
            bcvLoading={bcvLoading}
            onRefreshBcv={handleRefreshBcv}
            onSaveManualBcv={handleSaveManualBcv}
            onSaveSettings={handleSaveSettings}
          />
        )}
      </View>

      {/* Barra de Navegación Inferior estilo E-Wallet Figma */}
      <View style={styles.bottomNavWrapper}>
        <View style={styles.bottomNav}>
          {/* Izquierda: Calendario */}
          <TouchableOpacity
            style={styles.navItem}
            onPress={() => handleSwitchTab('calculator')}
            activeOpacity={0.75}
          >
            <View
              style={[
                styles.navIconPill,
                activeTab === 'calculator' && styles.navIconPillActive,
              ]}
            >
              <MaterialCommunityIcons
                name={activeTab === 'calculator' ? 'home-variant' : 'home-variant-outline'}
                size={23}
                color={activeTab === 'calculator' ? COLORS.primary : COLORS.textMuted}
              />
            </View>
            <Text
              style={[
                styles.navItemText,
                activeTab === 'calculator' && styles.navItemTextActive,
              ]}
            >
              Inicio
            </Text>
          </TouchableOpacity>

          {/* Centro: Resumen (Botón flotante elevado púrpura estilo Figma) */}
          <TouchableOpacity
            style={styles.centerNavItem}
            onPress={() => handleSwitchTab('records')}
            activeOpacity={0.85}
          >
            <View
              style={[
                styles.centerFab,
                activeTab === 'records' ? styles.centerFabActive : styles.centerFabIdle,
              ]}
            >
              <MaterialCommunityIcons
                name="chart-bar"
                size={25}
                color="#FFFFFF"
              />
            </View>
            <Text
              style={[
                styles.navItemText,
                { marginTop: 4 },
                activeTab === 'records' && styles.navItemTextActive,
              ]}
            >
              Resumen
            </Text>
          </TouchableOpacity>

          {/* Derecha: Ajustes */}
          <TouchableOpacity
            style={styles.navItem}
            onPress={() => handleSwitchTab('settings')}
            activeOpacity={0.75}
          >
            <View
              style={[
                styles.navIconPill,
                activeTab === 'settings' && styles.navIconPillActive,
              ]}
            >
              <MaterialCommunityIcons
                name={activeTab === 'settings' ? 'cog' : 'cog-outline'}
                size={23}
                color={activeTab === 'settings' ? COLORS.primary : COLORS.textMuted}
              />
            </View>
            <Text
              style={[
                styles.navItemText,
                activeTab === 'settings' && styles.navItemTextActive,
              ]}
            >
              Ajustes
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.brandDeep,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingIconCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: COLORS.primaryBg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: COLORS.textSecondary,
    fontSize: 14,
    marginTop: 14,
    fontWeight: '700',
  },
  mainContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  bottomNavWrapper: {
    backgroundColor: COLORS.background,
  },
  bottomNav: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    paddingTop: 8,
    paddingBottom: Platform.OS === 'ios' ? 22 : 10,
    paddingHorizontal: 18,
    justifyContent: 'space-around',
    alignItems: 'flex-end',
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    ...SHADOWS.floating,
  },
  navItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 2,
  },
  navIconPill: {
    paddingHorizontal: 14,
    paddingVertical: 4,
    borderRadius: 14,
  },
  navIconPillActive: {
    backgroundColor: COLORS.primaryBg,
  },
  centerNavItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -22,
  },
  centerFab: {
    width: 52,
    height: 52,
    borderRadius: 26,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#FFFFFF',
    ...SHADOWS.purpleGlow,
  },
  centerFabActive: {
    backgroundColor: COLORS.primaryDark,
  },
  centerFabIdle: {
    backgroundColor: COLORS.primary,
  },
  navItemText: {
    color: COLORS.textMuted,
    fontSize: 11,
    fontWeight: '700',
    marginTop: 3,
  },
  navItemTextActive: {
    color: COLORS.primary,
    fontWeight: '800',
  },
});
