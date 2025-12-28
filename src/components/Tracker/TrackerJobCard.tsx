import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { MapPin, DollarSign } from 'lucide-react-native';
import type { Job } from '../../data/JobTypes';
import { useTheme } from '../ThemeProvider';

type Props = {
  job: Job;
  onPress?: () => void;
  onMenuPress?: () => void;
};

function getInitials(company: string) {
  return company
    .split(' ')
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase())
    .join('');
}

function formatPostedDate(datePosted?: string) {
  if (!datePosted) return '';

  if (datePosted.includes('ago')) {
    return datePosted
      .replace(' ago', '')
      .replace(/days?|d/gi, 'd')
      .replace(/weeks?|w/gi, 'w')
      .replace(/months?|mo/gi, 'mo');
  }

  const posted = new Date(datePosted);
  if (isNaN(posted.getTime())) return datePosted;

  const days = Math.floor((Date.now() - posted.getTime()) / (1000 * 60 * 60 * 24));

  if (days <= 0) return 'Today';
  if (days === 1) return '1d ago';
  if (days < 7) return `${days}d ago`;
  if (days < 30) return `${Math.floor(days / 7)}w ago`;
  return `${Math.floor(days / 30)}mo ago`;
}

function getMatchStyle(percent = 0, isDark = false) {
  if (percent >= 80) {
    return {
      label: 'High Match',
      color: isDark ? '#a78bfa' : '#7c3aed',
      bg: isDark ? 'rgba(46, 16, 101, 0.5)' : '#f3e8ff',
    };
  }
  if (percent >= 60) {
    return {
      label: 'Good Match',
      color: isDark ? '#60a5fa' : '#2563eb',
      bg: isDark ? 'rgba(30, 58, 95, 0.5)' : '#dbeafe',
    };
  }
  if (percent >= 40) {
    return {
      label: 'Fair Match',
      color: isDark ? '#fbbf24' : '#ca8a04',
      bg: isDark ? 'rgba(120, 53, 15, 0.5)' : '#fef9c3',
    };
  }
  return {
    label: 'Low Match',
    color: isDark ? '#9ca3af' : '#6b7280',
    bg: isDark ? 'rgba(55, 65, 81, 0.5)' : '#f3f4f6',
  };
}

export default function TrackerJobCard({ job, onPress }: Props) {
  const { isDark, colors } = useTheme();
  const initials = getInitials(job.company);
  const postedLabel = formatPostedDate(job.datePosted);
  const matchPercent = job.matchPercentage ?? 0;
  const match = getMatchStyle(matchPercent, isDark);

  const CardWrapper = onPress ? Pressable : View;

  return (
    <CardWrapper
      onPress={onPress}
      className="rounded-2xl border border-blue-50 bg-white p-4 dark:border-[#222222] dark:bg-[#111111]"
      style={{
        // Shadow for light mode only (flat design for dark)
        shadowColor: isDark ? 'transparent' : '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: isDark ? 0 : 0.06,
        shadowRadius: isDark ? 0 : 6,
        elevation: isDark ? 0 : 3,
      }}>
      {/* Header */}
      <View className="flex-row">
        <View className="mr-3 h-11 w-11 items-center justify-center rounded-xl border border-indigo-200 bg-indigo-50 dark:border-indigo-700/50 dark:bg-indigo-900/40">
          <Text className="text-sm font-bold text-indigo-700 dark:text-indigo-300">{initials}</Text>
        </View>

        <View className="flex-1">
          <Text className="text-base font-bold text-slate-800 dark:text-white" numberOfLines={1}>
            {job.title}
          </Text>

          <Text className="mt-0.5 text-sm text-slate-500 dark:text-neutral-400">
            {job.company}
            {postedLabel && (
              <Text className="text-slate-400 dark:text-neutral-500"> • {postedLabel}</Text>
            )}
          </Text>

          {/* Meta */}
          <View className="mt-2 flex-row flex-wrap items-center">
            {job.location && (
              <View className="flex-row items-center">
                <MapPin size={14} color={isDark ? '#a3a3a3' : '#64748b'} />
                <Text className="ml-1 text-sm text-slate-500 dark:text-neutral-400">
                  {job.location}
                </Text>
              </View>
            )}

            {job.salary && (
              <>
                {job.location && (
                  <Text className="mx-2 text-slate-300 dark:text-neutral-600">•</Text>
                )}
                <View className="flex-row items-center">
                  <DollarSign size={14} color={isDark ? '#a3a3a3' : '#64748b'} />
                  <Text className="ml-1 text-sm text-slate-500 dark:text-neutral-400">
                    {job.salary}
                  </Text>
                </View>
              </>
            )}
          </View>
        </View>
      </View>

      {/* Match */}
      {matchPercent >= 0 && (
        <View className="mt-4 rounded-xl bg-gray-50 p-3 dark:bg-[#1a1a1a]">
          <View className="mb-2 flex-row items-center justify-between">
            <Text className="text-sm font-medium text-slate-500 dark:text-neutral-400">
              Match Score
            </Text>

            <View className="flex-row items-center">
              <Text className="mr-2 text-sm font-bold" style={{ color: match.color }}>
                {matchPercent}%
              </Text>
              <View className="rounded-full px-2.5 py-1" style={{ backgroundColor: match.bg }}>
                <Text className="text-xs font-semibold" style={{ color: match.color }}>
                  {match.label}
                </Text>
              </View>
            </View>
          </View>

          <View className="h-2 overflow-hidden rounded-full bg-gray-200 dark:bg-neutral-700">
            <View
              className="h-full"
              style={{
                width: `${matchPercent}%`,
                backgroundColor: match.color,
              }}
            />
          </View>
        </View>
      )}
    </CardWrapper>
  );
}
