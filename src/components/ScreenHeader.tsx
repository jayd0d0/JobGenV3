import React from 'react';
import { View, Text } from 'react-native';
import { useTheme } from './ThemeProvider';

interface ScreenHeaderProps {
  title: string;
  subtitle?: string;
}

export default function ScreenHeader({ title, subtitle }: ScreenHeaderProps) {
  const { colors } = useTheme();

  return (
    <View className="px-5 pb-4 pt-3" style={{ backgroundColor: colors.background }}>
      <Text className="text-2xl font-bold" style={{ color: colors.textPrimary }}>
        {title}
      </Text>
      {subtitle && (
        <Text className="mt-1 text-sm" style={{ color: colors.textSecondary }}>
          {subtitle}
        </Text>
      )}
    </View>
  );
}
