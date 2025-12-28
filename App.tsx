import React from 'react';
import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { NavigationContainer } from '@react-navigation/native';
import RootNavigator from '@/navigation/RootNavigator';
import { AnalyticsProvider } from './src/data/AnalyticsContext';
import { ThemeProvider, useTheme } from './src/components/ThemeProvider';
import { AuthProvider } from './src/context/AuthContext';
import './global.css';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { ProfileProvider } from '@/context/ProfileContext';

declare const process: { env: Record<string, string | undefined> };

GoogleSignin.configure({
  webClientId: process.env.EXPO_PUBLIC_WEB_ID,
  iosClientId: process.env.EXPO_PUBLIC_IOS_ID,
  scopes: ['profile', 'email'],
  offlineAccess: true,
  forceCodeForRefreshToken: false,
});

// Separate component to read theme
function AppContent() {
  const { isDark } = useTheme();
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <NavigationContainer>
        <RootNavigator />
      </NavigationContainer>
    </GestureHandlerRootView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <ThemeProvider>
          <ProfileProvider>
            <AnalyticsProvider>
              <AppContent />
            </AnalyticsProvider>
          </ProfileProvider>
        </ThemeProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
