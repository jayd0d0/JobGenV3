import React from 'react';
import { View, Text } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { User } from 'lucide-react-native';
import { useTheme } from '../ThemeProvider';

interface ProfileSummaryProps {
  user?: {
    first_name?: string;
    last_name?: string;
    email?: string;
  };
  jobTitle?: string;
  completion: number;
  isProfileComplete: boolean;
  isPro?: boolean;
}

export default function ProfileSummary({
  user,
  jobTitle,
  completion,
  isProfileComplete,
  isPro = true,
}: ProfileSummaryProps) {
  const { isDark, colors } = useTheme();

  // Circle Progress Ring calculations
  const size = 120;
  const strokeWidth = 8;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = Math.min(Math.max(completion / 100, 0), 1);
  const strokeDashoffset = circumference * (1 - progress);

  return (
    <View className="mb-8 mt-6 items-center">
      {/* Avatar with Progress Ring */}
      <View style={{ width: size, height: size, position: 'relative', marginBottom: 16 }}>
        <Svg width={size} height={size}>
          {/* Background Circle */}
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={isDark ? '#1a1a1a' : '#e5e7eb'}
            strokeWidth={strokeWidth}
            fill="none"
          />
          {/* Progress Circle */}
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={colors.primary}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            fill="none"
            rotation="-90"
            originX={size / 2}
            originY={size / 2}
          />
        </Svg>

        {/* Center Avatar */}
        <View className="absolute inset-0 items-center justify-center">
          <View
            className="items-center justify-center rounded-full shadow-sm"
            style={{
              width: size - 20,
              height: size - 20,
              backgroundColor: isDark ? colors.surface : '#ffffff',
            }}>
            <User size={48} color={colors.icon} />
          </View>
        </View>
      </View>

      {/* User Info */}
      <Text className="mb-1 text-2xl font-bold" style={{ color: colors.textPrimary }}>
        {user?.first_name ? `${user.first_name} ${user.last_name || ''}` : 'Guest User'}
      </Text>
      <View className="mb-2 mt-1 flex-row items-center gap-2">
        <View
          className="rounded-full px-3 py-1"
          style={{
            backgroundColor: isPro
              ? 'rgba(34,197,94,0.15)'
              : isDark
                ? 'rgba(148,163,184,0.2)'
                : '#f1f5f9',
          }}>
          <Text
            className="text-xs font-semibold"
            style={{
              color: isPro ? '#22c55e' : colors.textSecondary,
            }}>
            {isPro ? 'PRO MEMBER' : 'FREE PLAN'}
          </Text>
        </View>
      </View>
      <Text className="mb-3 text-sm" style={{ color: colors.textSecondary }}>
        {user?.email || 'Setup your profile'}
      </Text>

      <Text
        className="mb-4 px-6 text-center text-base leading-relaxed"
        style={{ color: colors.textMuted }}>
        {jobTitle
          ? `Ready to land your next role as a ${jobTitle}?`
          : 'Ready to land your next role?'}
      </Text>

      {/* Profile Strength Badge */}
      <View
        className="rounded-full px-5 py-2.5"
        style={{ backgroundColor: isDark ? 'rgba(59, 130, 246, 0.2)' : '#dbeafe' }}>
        <Text className="text-sm font-semibold" style={{ color: colors.primary }}>
          {completion}% Complete
        </Text>
      </View>
    </View>
  );
}
