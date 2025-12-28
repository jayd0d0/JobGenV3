import React from 'react';
import { View, Text, Pressable } from 'react-native';
import type { MaterialTopTabBarProps } from '@react-navigation/material-top-tabs';
import { useAnalytics } from '../../data/AnalyticsContext';
import { useTheme } from '../ThemeProvider';

const LABELS: Record<string, string> = {
  Saved: 'Saved',
  Applied: 'Applied',
  Interviews: 'Interviews',
  Offers: 'Offers',
};

export default function TrackerTopNav({ state, navigation }: MaterialTopTabBarProps) {
  const { saved, applied, interviews, offers } = useAnalytics();
  const { isDark, colors } = useTheme();

  const getCounts = (name: string): number => {
    switch (name) {
      case 'Saved':
        return saved;
      case 'Applied':
        return applied;
      case 'Interviews':
        return interviews;
      case 'Offers':
        return offers;
      default:
        return 0;
    }
  };

  return (
    <View className="mx-4 mb-3 flex-row rounded-xl bg-slate-100 p-1 dark:bg-[#1a1a1a]">
      {state.routes.map((route, index) => {
        const isActive = state.index === index;
        const label = LABELS[route.name] ?? route.name;
        const count = getCounts(route.name);

        const onPress = () => {
          if (!isActive) {
            navigation.navigate(route.name);
          }
        };

        return (
          <Pressable
            key={route.key}
            onPress={onPress}
            className={`flex-1 items-center rounded-lg py-2 ${
              isActive ? 'bg-white dark:bg-[#111111]' : ''
            }`}
            style={{
              // Shadow for light mode only
              shadowColor: isActive && !isDark ? '#000' : 'transparent',
              shadowOpacity: isActive && !isDark ? 0.08 : 0,
              shadowRadius: 4,
              shadowOffset: { width: 0, height: 2 },
              elevation: isActive && !isDark ? 2 : 0,
            }}>
            <Text
              className={`text-sm font-semibold ${
                isActive ? 'text-slate-800 dark:text-white' : 'text-slate-400 dark:text-neutral-500'
              }`}>
              {label}
            </Text>
            {/* Count under the label */}
            <Text
              className={`mt-0.5 text-xs ${
                isActive
                  ? 'text-blue-600 dark:text-blue-500'
                  : 'text-slate-400 dark:text-neutral-500'
              }`}>
              {count}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
