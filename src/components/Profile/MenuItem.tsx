import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { ChevronRight } from 'lucide-react-native';
import { useTheme } from '../ThemeProvider';

export interface MenuItemProps {
  icon: React.ComponentType<any>;
  title: string;
  subtitle?: string;
  badge?: string;
  badgeColor?: string;
  onPress: () => void;
  isDestructive?: boolean;
  showChevron?: boolean;
  isFirst?: boolean;
  isLast?: boolean;
  children?: React.ReactNode;
}

export default function MenuItem({
  icon: Icon,
  title,
  subtitle,
  badge,
  badgeColor,
  onPress,
  isDestructive = false,
  showChevron = true,
  isFirst = false,
  isLast = false,
  children,
}: MenuItemProps) {
  const { isDark, colors } = useTheme();

  const containerStyles = [
    'flex-row items-center justify-between px-4 py-4 active:opacity-70',
    !isFirst && 'border-t',
    !isLast && 'border-b',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <Pressable
      onPress={onPress}
      className={containerStyles}
      style={{
        borderColor: colors.separator,
        backgroundColor: colors.card,
      }}>
      {children ? (
        children
      ) : (
        <>
          <View className="flex-1 flex-row items-center">
            <View
              className="h-10 w-10 items-center justify-center rounded-full"
              style={{
                backgroundColor: isDestructive
                  ? isDark
                    ? 'rgba(239, 68, 68, 0.2)'
                    : colors.errorBg
                  : isDark
                    ? 'rgba(59, 130, 246, 0.3)'
                    : colors.primaryLight,
              }}>
              <Icon size={20} color={isDestructive ? colors.error : colors.primary} />
            </View>

            <View className="ml-3 flex-1">
              <Text
                className="text-base font-medium"
                style={{ color: isDestructive ? colors.error : colors.textPrimary }}>
                {title}
              </Text>
              {subtitle && (
                <Text className="mt-0.5 text-sm" style={{ color: colors.textSecondary }}>
                  {subtitle}
                </Text>
              )}
            </View>
          </View>

          <View className="flex-row items-center gap-2">
            {badge && (
              <View
                className="rounded-full px-2.5 py-1"
                style={{ backgroundColor: colors.primary }}>
                <Text
                  className="text-xs font-semibold"
                  style={{ color: isDark ? colors.textPrimary : '#ffffff' }}>
                  {badge}
                </Text>
              </View>
            )}
            {showChevron && <ChevronRight size={20} color={colors.iconMuted} />}
          </View>
        </>
      )}
    </Pressable>
  );
}
