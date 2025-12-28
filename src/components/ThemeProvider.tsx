import { createContext, useState, useContext, useEffect } from 'react';
import { useColorScheme } from 'react-native';
import { colorScheme } from 'nativewind';
import AsyncStorage from '@react-native-async-storage/async-storage';

const THEME_STORAGE_KEY = '@app_theme_preference';

type AppPalette = {
  // Backgrounds
  background: string;
  surface: string;
  surfaceSecondary: string;

  // Text
  textPrimary: string;
  textSecondary: string;
  textMuted: string;

  // Cards
  card: string;
  cardBorder: string;

  // Accents
  primary: string;
  primaryLight: string;

  // Status Colors
  success: string;
  successBg: string;
  successBorder: string;
  warning: string;
  warningBg: string;
  error: string;
  errorBg: string;

  // UI elements
  separator: string;
  icon: string;
  iconMuted: string;

  // Button colors (theme-specific)
  buttonPrimaryBg: string;
  buttonPrimaryText: string;

  // Legacy
  primaryBlue: string;
  secondaryBlue: string;
  whiteComponent: string;
  whiteComponentTitle: string;
  whiteComponentBody: string;
  blueContrastText: string;
  backgroundTitle: string;
  backgroundBody: string;
  darkerWhite: string;
};

type Theme = 'light' | 'dark';

interface ThemeContextType {
  theme: Theme;
  isDark: boolean;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
  colors: AppPalette;
}

const ThemeContext = createContext<ThemeContextType>({
  theme: 'light',
  isDark: false,
  setTheme: () => {},
  toggleTheme: () => {},
  colors: {} as AppPalette,
});

/* =======================
   PALETTE
======================= */

const palette: Record<Theme, AppPalette> = {
  light: {
    background: '#f9fafb',
    surface: '#ffffff',
    surfaceSecondary: '#f3f4f6',

    textPrimary: '#1e293b',
    textSecondary: '#64748b',
    textMuted: '#94a3b8',

    card: '#ffffff',
    cardBorder: '#eff6ff',

    primary: '#2563eb',
    primaryLight: '#dbeafe',

    success: '#059669',
    successBg: '#ecfdf5',
    successBorder: '#d1fae5',
    warning: '#d97706',
    warningBg: '#fefce8',
    error: '#dc2626',
    errorBg: '#fef2f2',

    separator: '#eff6ff',
    icon: '#64748b',
    iconMuted: '#94a3b8',

    buttonPrimaryBg: '#2563eb',
    buttonPrimaryText: '#ffffff',

    primaryBlue: '#2563eb',
    secondaryBlue: '#3b82f6',
    whiteComponent: '#ffffff',
    whiteComponentTitle: '#1e293b',
    whiteComponentBody: '#64748b',
    blueContrastText: '#ffffff',
    backgroundTitle: '#1e293b',
    backgroundBody: '#64748b',
    darkerWhite: '#f3f4f6',
  },

  dark: {
    background: '#000000',
    surface: '#111111',
    surfaceSecondary: '#1a1a1a',

    textPrimary: '#ffffff',
    textSecondary: '#a3a3a3',
    textMuted: '#737373',

    card: '#111111',
    cardBorder: '#222222',

    primary: '#3b82f6',
    primaryLight: '#111111',

    success: '#4ade80',
    successBg: 'rgba(34,197,94,0.3)',
    successBorder: 'transparent',
    warning: '#fbbf24',
    warningBg: 'rgba(120,53,15,0.5)',
    error: '#ef4444',
    errorBg: 'rgba(127,29,29,0.2)',

    separator: '#222222',
    icon: '#a3a3a3',
    iconMuted: '#525252',

    buttonPrimaryBg: '#ffffff',
    buttonPrimaryText: '#000000',

    primaryBlue: '#111111',
    secondaryBlue: '#3b82f6',
    whiteComponent: '#111111',
    whiteComponentTitle: '#ffffff',
    whiteComponentBody: '#a3a3a3',
    blueContrastText: '#ffffff',
    backgroundTitle: '#ffffff',
    backgroundBody: '#a3a3a3',
    darkerWhite: '#1a1a1a',
  },
};

/* =======================
   PROVIDER
======================= */

export const ThemeProvider = ({ children }: { children: React.ReactNode }) => {
  const systemColorScheme = useColorScheme();
  const [theme, setThemeState] = useState<Theme>('light');

  const isDark = theme === 'dark';

  // Initial load
  useEffect(() => {
    (async () => {
      const saved = await AsyncStorage.getItem(THEME_STORAGE_KEY);
      const initialTheme =
        saved === 'light' || saved === 'dark'
          ? saved
          : systemColorScheme === 'dark'
            ? 'dark'
            : 'light';

      setThemeState(initialTheme);
      await AsyncStorage.setItem(THEME_STORAGE_KEY, initialTheme);
    })();
  }, []);

  // Sync NativeWind immediately
  useEffect(() => {
    colorScheme.set(theme);
  }, [theme]);

  const setTheme = (newTheme: Theme) => {
    setThemeState(newTheme);
    AsyncStorage.setItem(THEME_STORAGE_KEY, newTheme).catch(() => {});
  };

  const toggleTheme = () => {
    setTheme(theme === 'light' ? 'dark' : 'light');
  };

  return (
    <ThemeContext.Provider
      value={{
        theme,
        isDark,
        setTheme,
        toggleTheme,
        colors: palette[theme],
      }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
