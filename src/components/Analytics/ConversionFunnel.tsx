import React from 'react';
import { View, Text } from 'react-native';
import { useTheme } from '../ThemeProvider';

type Props = {
  saved: number;
  applied: number;
  interviews: number;
  offers: number;
};

type FunnelBarProps = {
  label: string;
  count: number;
  percentage?: number;
  color: string;
  maxWidth: number;
  isFirst?: boolean;
  isDark: boolean;
};

function FunnelBar({
  label,
  count,
  percentage,
  color,
  maxWidth,
  isFirst = false,
  isDark,
}: FunnelBarProps) {
  return (
    <View
      style={
        isFirst
          ? {}
          : {
              marginLeft: 16,
              borderLeftWidth: 2,
              borderLeftColor: isDark ? '#222222' : '#eff6ff',
              paddingLeft: 16,
            }
      }>
      <View className="mb-1 flex-row items-center justify-between">
        <Text className="text-sm font-medium text-slate-500 dark:text-neutral-400">{label}</Text>
        <Text className="text-sm font-bold text-slate-800 dark:text-white">
          {count}
          {percentage !== undefined && (
            <Text className="font-normal text-slate-400 dark:text-neutral-500">
              {' '}
              ({percentage}%)
            </Text>
          )}
        </Text>
      </View>
      <View className="h-3 overflow-hidden rounded-full bg-gray-100 dark:bg-[#1a1a1a]">
        <View
          className="h-full rounded-full"
          style={{
            width: `${maxWidth}%`,
            backgroundColor: color,
          }}
        />
      </View>
    </View>
  );
}

export default function ConversionFunnel({ saved, applied, interviews, offers }: Props) {
  const { isDark, colors } = useTheme();

  // Total jobs in pipeline (all stages combined)
  const total = saved + applied + interviews + offers;

  // Calculate percentages relative to total jobs
  const savedTotal = total;
  const appliedPercent = savedTotal > 0 ? Math.round((applied / savedTotal) * 100) : 0;
  const interviewsPercent = savedTotal > 0 ? Math.round((interviews / savedTotal) * 100) : 0;
  const offersPercent = savedTotal > 0 ? Math.round((offers / savedTotal) * 100) : 0;

  // Calculate bar widths (relative to total as 100%)
  const savedWidth = total > 0 ? (saved / total) * 100 : 0;
  const appliedWidth = total > 0 ? Math.max((applied / total) * 100, applied > 0 ? 5 : 0) : 0;
  const interviewsWidth =
    total > 0 ? Math.max((interviews / total) * 100, interviews > 0 ? 5 : 0) : 0;
  const offersWidth = total > 0 ? Math.max((offers / total) * 100, offers > 0 ? 5 : 0) : 0;

  return (
    <View
      className="mx-4 mb-4 rounded-2xl border border-blue-50 bg-white p-5 dark:border-[#222222] dark:bg-[#111111]"
      style={{
        // Shadow for light mode, flat for dark
        shadowColor: isDark ? 'transparent' : '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: isDark ? 0 : 0.05,
        shadowRadius: isDark ? 0 : 8,
        elevation: isDark ? 0 : 3,
      }}>
      <Text className="mb-5 text-xl font-bold text-slate-800 dark:text-white">
        Conversion Funnel
      </Text>

      <View className="gap-4">
        {/* Saved Jobs */}
        <FunnelBar
          label="Saved Jobs"
          count={saved}
          color={isDark ? '#60a5fa' : '#3b82f6'}
          maxWidth={savedWidth > 0 ? Math.max(savedWidth, 5) : 0}
          isFirst
          isDark={isDark}
        />

        {/* Applied */}
        <FunnelBar
          label="Applied"
          count={applied}
          percentage={appliedPercent}
          color={isDark ? '#60a5fa' : '#3b82f6'}
          maxWidth={appliedWidth}
          isDark={isDark}
        />

        {/* Interviews */}
        <FunnelBar
          label="Interviews"
          count={interviews}
          percentage={interviewsPercent}
          color={isDark ? '#a78bfa' : '#8b5cf6'}
          maxWidth={interviewsWidth}
          isDark={isDark}
        />

        {/* Offers */}
        <FunnelBar
          label="Offers"
          count={offers}
          percentage={offersPercent}
          color={isDark ? '#fbbf24' : '#eab308'}
          maxWidth={offersWidth}
          isDark={isDark}
        />
      </View>
    </View>
  );
}
