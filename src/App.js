import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  ActivityIndicator,
  Platform,
  BackHandler,
  AppState,
} from 'react-native';
import * as NavigationBar from 'expo-navigation-bar';
import * as Font from 'expo-font';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS, DEFAULT_SETTINGS, getThemeColors } from './constants/theme';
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
import StatisticScreen from './screens/StatisticScreen';
import RecordsListScreen from './screens/RecordsListScreen';
import SettingsScreen from './screens/SettingsScreen';
import FigmaBottomNav from './components/FigmaBottomNav';
import ReceiptModal from './components/ReceiptModal';

export default function App() {
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('calculator'); // 'calculator' | 'stats' | 'records' | 'settings'
  const [tabHistory, setTabHistory] = useState(['calculator']);
  const [receiptVisible, setReceiptVisible] = useState(false);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [bcvData, setBcvData] = useState({ rate: 887.30, date: null, lastFetched: null });
  const [bcvLoading, setBcvLoading] = useState(false);

  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [records, setRecords] = useState({});

  const isDark = !!settings?.darkMode;
  const theme = useMemo(() => getThemeColors(isDark), [isDark]);

  const applyImmersiveNavBar = useCallback(() => {
    if (Platform.OS === 'android') {
      try {
        NavigationBar.setVisibilityAsync('hidden');
        NavigationBar.setBehaviorAsync('overlay-swipe');
        NavigationBar.setBackgroundColorAsync(isDark ? '#16132B' : '#FFFFFF');
        NavigationBar.setButtonStyleAsync(isDark ? 'light' : 'dark');
      } catch (e) {
        console.log('Error configurando NavigationBar inmersivo:', e);
      }
    }
  }, [isDark]);

  useEffect(() => {
    applyImmersiveNavBar();
    const sub = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        applyImmersiveNavBar();
      }
    });
    return () => sub.remove();
  }, [applyImmersiveNavBar]);

  useEffect(() => {
    const onBackPress = () => {
      if (receiptVisible) {
        setReceiptVisible(false);
        return true;
      }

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
  }, [tabHistory, activeTab, receiptVisible]);

  const handleSwitchTab = (tab) => {
    if (tab !== activeTab) {
      setTabHistory((prev) => [...prev, tab]);
      setActiveTab(tab);
    }
  };

  useEffect(() => {
    async function init() {
      try {
        await Font.loadAsync(MaterialCommunityIcons.font).catch(() => {});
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

  const handleSelectDayFromList = () => {
    handleSwitchTab('calculator');
  };

  const isLightHeader = activeTab === 'stats' && !isDark;
  const statusBarBg = activeTab === 'stats' ? theme.surface : '#1B034D';

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: theme.background }]}>
        <StatusBar barStyle="light-content" backgroundColor="#1B034D" />
        <View style={[styles.loadingIconCircle, { backgroundColor: theme.primaryBg }]}>
          <ActivityIndicator size="large" color={theme.primaryText} />
        </View>
        <Text style={[styles.loadingText, { color: theme.textSecondary }]}>
          Cargando Calculadora Salarial...
        </Text>
      </View>
    );
  }

  return (
    <View
      style={[
        styles.webOuterShell,
        Platform.OS === 'web' && {
          backgroundColor: isDark ? '#090717' : '#EAEAF4',
        },
      ]}
    >
      <SafeAreaView
        style={[
          styles.safeArea,
          { backgroundColor: theme.surface },
          Platform.OS === 'web' && styles.webMobileFrame,
        ]}
      >
      {/* Espaciador superior exclusivo para StatusBar en Android para evitar tintar el fondo inferior */}
      {Platform.OS === 'android' && (
        <View
          style={{
            height: StatusBar.currentHeight || 0,
            backgroundColor: statusBarBg,
          }}
        />
      )}
      <StatusBar
        barStyle={isLightHeader ? 'dark-content' : 'light-content'}
        backgroundColor={statusBarBg}
        translucent={false}
      />

      <View style={[styles.mainContainer, { backgroundColor: theme.background }]}>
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
            theme={theme}
          />
        )}

        {activeTab === 'stats' && (
          <StatisticScreen
            settings={settings}
            year={year}
            month={month}
            records={records}
            bcvRate={bcvData.rate}
            theme={theme}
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
            theme={theme}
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
            theme={theme}
          />
        )}
      </View>

      {/* Barra de Navegación Curva con Botón Flotante Púrpura Central (Exacto a Figma) */}
      <FigmaBottomNav
        activeTab={activeTab}
        onSwitchTab={handleSwitchTab}
        onOpenReceipt={() => setReceiptVisible(true)}
        topBgColor={activeTab === 'stats' ? theme.surface : theme.background}
        theme={theme}
      />

      {/* Comprobante / Receipt estilo Figma para revisar y enviar por WhatsApp */}
      <ReceiptModal
        visible={receiptVisible}
        settings={settings}
        year={year}
        month={month}
        records={records}
        bcvRate={bcvData.rate}
        onClose={() => setReceiptVisible(false)}
        theme={theme}
      />
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  webOuterShell: {
    flex: 1,
    width: '100%',
    height: Platform.OS === 'web' ? '100dvh' : '100%',
  },
  webMobileFrame: {
    maxWidth: 460,
    width: '100%',
    alignSelf: 'center',
    overflow: 'hidden',
  },
  safeArea: {
    flex: 1,
    backgroundColor: '#FFFFFF',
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
});
