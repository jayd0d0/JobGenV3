import React from 'react';
import { View, Text } from 'react-native';
import { useTheme } from '../ThemeProvider';

interface SectionHeaderProps {
  title: string;
  children?: React.ReactNode;
}

export default function SectionHeader({ title, children }: SectionHeaderProps) {
  const { colors } = useTheme();

  return (
    <View className="mb-6">
      {title && (
        <Text className="mb-2 ml-4 text-sm font-semibold" style={{ color: colors.textSecondary }}>
          {title.toUpperCase()}
        </Text>
      )}
      <View
        className="overflow-hidden rounded-2xl shadow-sm"
        style={{ backgroundColor: colors.card }}>
        {children}
      </View>
    </View>
  );
}
