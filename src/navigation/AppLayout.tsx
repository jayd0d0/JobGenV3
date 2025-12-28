import React, { useState } from 'react';
import GetaheadSplash from '../components/SplashScreen';
import { View, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Home, BarChart3, User, Bell, Briefcase } from 'lucide-react-native';

import ProfileNavigator from '@/navigation/ProfileNavigator';
import AnalyticsNavigator from '@/navigation/AnalyticsNavigator';
import TrackerNavigator from './TrackerNavigator';
import Notifications from '../pages/Notifications';
import HomeNavigator from './HomeNavigator';
import { useTheme } from '../components/ThemeProvider';

const Tab = createBottomTabNavigator();

export default function AppLayout() {
  const [showSplash, setShowSplash] = useState(true);
  const { isDark, colors } = useTheme();

  return (
    <View style={{ flex: 1 }}>
      <SafeAreaView
        edges={['top', 'left', 'right']}
        style={{ flex: 1, backgroundColor: colors.background }}>
        <View style={{ flex: 1, backgroundColor: colors.background }}>
          <Tab.Navigator
            screenOptions={({ route }) => ({
              headerShown: false,
              tabBarShowLabel: true,
              tabBarLabelStyle: {
                fontSize: 11,
                fontWeight: '500',
                marginTop: -4,
              },
              tabBarStyle: {
                // Bottom Navigation Bar styling per design system
                // Light: bg-white, Dark: bg-black
                backgroundColor: isDark ? '#000000' : '#ffffff',
                height: 85,
                paddingTop: 8,
                paddingBottom: 12,
                // Border: border-t border-blue-50 dark:border-[#222222]
                borderTopWidth: 1,
                borderTopColor: isDark ? '#222222' : '#eff6ff',
                // Light uses shadow, dark is flat
                shadowColor: isDark ? 'transparent' : '#000',
                shadowOpacity: isDark ? 0 : 0.08,
                shadowRadius: isDark ? 0 : 8,
                elevation: isDark ? 0 : 8,
              },
              // Active Icon: text-blue-600 dark:text-white
              tabBarActiveTintColor: isDark ? '#ffffff' : '#2563eb',
              // Inactive Icon: text-slate-400 dark:text-neutral-600
              tabBarInactiveTintColor: isDark ? '#525252' : '#94a3b8',
              tabBarIcon: ({ focused, color }) => {
                const size = 22;
                if (route.name === 'Home') return <Home size={size} color={color} />;
                if (route.name === 'Tracker') return <Briefcase size={size} color={color} />;
                if (route.name === 'Analytics') return <BarChart3 size={size} color={color} />;
                if (route.name === 'Alerts') return <Bell size={size} color={color} />;
                if (route.name === 'Profile') return <User size={size} color={color} />;
              },
            })}>
            <Tab.Screen name="Home" component={HomeNavigator} />
            <Tab.Screen name="Tracker" component={TrackerNavigator} />
            <Tab.Screen name="Analytics" component={AnalyticsNavigator} />
            <Tab.Screen name="Alerts" component={Notifications} />
            <Tab.Screen name="Profile" component={ProfileNavigator} />
          </Tab.Navigator>
        </View>
      </SafeAreaView>
      {showSplash && (
        <View style={StyleSheet.absoluteFill}>
          <GetaheadSplash onFinish={() => setShowSplash(false)} />
        </View>
      )}
    </View>
  );
}
