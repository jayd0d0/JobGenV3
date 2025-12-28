import React from 'react';
import { View, Text } from 'react-native';
import { Bell } from 'lucide-react-native';
import { useTheme } from '../components/ThemeProvider';
import ScreenHeader from '../components/ScreenHeader';

export default function Notifications() {
  const { isDark, colors } = useTheme();

  return (
    <View
      className="flex-1 bg-gray-50 dark:bg-black"
      style={{ backgroundColor: colors.background }}>
      <ScreenHeader title="Alerts" subtitle="Stay updated on your job applications" />

      <View className="flex-1 items-center justify-center px-6">
        <View className="items-center justify-center rounded-full bg-blue-50 p-6 dark:bg-[#111111]">
          <Bell size={40} color={isDark ? '#525252' : '#94a3b8'} />
        </View>
        <Text className="mt-6 text-xl font-semibold text-slate-800 dark:text-white">
          Notifications Coming Soon
        </Text>
      </View>
    </View>
  );
}
