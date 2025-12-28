import React from 'react';
import { View, Text, Pressable, Switch } from 'react-native';
import { Moon, Sun } from 'lucide-react-native';
import { useTheme } from '../ThemeProvider';
import MenuItem, { MenuItemProps } from './MenuItem';

export interface ThemeToggleItemProps {
  isFirst?: boolean;
  isLast?: boolean;
}

export default function ThemeToggleItem({ isFirst = false, isLast = false }: ThemeToggleItemProps) {
  const { isDark, colors, toggleTheme } = useTheme();

  return (
    <MenuItem
      icon={isDark ? Moon : Sun}
      title={isDark ? 'Dark Mode' : 'Light Mode'}
      subtitle="Switch between light and dark theme"
      showChevron={false}
      onPress={toggleTheme}
      isFirst={isFirst}
      isLast={isLast}>
      <View className="flex-1 flex-row items-center">
        <View
          className="h-10 w-10 items-center justify-center rounded-full"
          style={{ backgroundColor: isDark ? 'rgba(59, 130, 246, 0.3)' : colors.primaryLight }}>
          {isDark ? (
            <Moon size={20} color={colors.primary} />
          ) : (
            <Sun size={20} color={colors.primary} />
          )}
        </View>

        <View className="ml-3 flex-1">
          <Text className="text-base font-medium" style={{ color: colors.textPrimary }}>
            {isDark ? 'Dark Mode' : 'Light Mode'}
          </Text>
          <Text className="mt-0.5 text-sm" style={{ color: colors.textSecondary }}>
            Switch between light and dark theme
          </Text>
        </View>
      </View>

      <Switch
        value={isDark}
        onValueChange={toggleTheme}
        trackColor={{
          false: isDark ? '#374151' : '#d1d5db',
          true: colors.primary,
        }}
        thumbColor={isDark ? '#ffffff' : '#f3f4f6'}
        ios_backgroundColor={isDark ? '#374151' : '#d1d5db'}
      />
    </MenuItem>
  );
}
