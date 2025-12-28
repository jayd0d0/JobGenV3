import React from 'react';
import { View, Text } from 'react-native';
import { Zap } from 'lucide-react-native';
import { useTheme } from '../ThemeProvider';

type Props = {
  streak: number;
  activeDays?: number[]; // Array of day numbers (1-31) that have activity
};

const DAYS_OF_WEEK = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

export default function ActivityStreakCalendar({ streak, activeDays = [] }: Props) {
  const { isDark, colors } = useTheme();

  // Get current month info
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();
  const today = now.getDate();

  // Get first day of month and total days
  const firstDayOfMonth = new Date(currentYear, currentMonth, 1).getDay();
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

  // Generate calendar grid
  const calendarDays: (number | null)[] = [];

  // Add empty cells for days before first day of month
  for (let i = 0; i < firstDayOfMonth; i++) {
    calendarDays.push(null);
  }

  // Add all days of the month
  for (let day = 1; day <= daysInMonth; day++) {
    calendarDays.push(day);
  }

  // Generate mock active days based on streak if not provided
  const effectiveActiveDays =
    activeDays.length > 0 ? activeDays : generateMockActiveDays(streak, today);

  const isActiveDay = (day: number | null): boolean => {
    if (day === null) return false;
    return effectiveActiveDays.includes(day);
  };

  const getStreakMessage = () => {
    if (streak === 0) return 'Start your streak today!';
    if (streak === 1) return "You're on fire! 1 day streak.";
    return `You're on fire! ${streak} day streak.`;
  };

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
      {/* Header */}
      <View className="mb-4 flex-row items-start justify-between">
        <View>
          <Text className="text-xl font-bold text-slate-800 dark:text-white">Activity Streak</Text>
          <Text className="mt-1 text-sm text-slate-500 dark:text-neutral-400">
            {getStreakMessage()}
          </Text>
        </View>

        {/* Streak Badge */}
        <View
          className="flex-row items-center rounded-full px-3 py-1.5"
          style={{
            backgroundColor: isDark ? 'rgba(120, 53, 15, 0.5)' : '#fffbeb',
            borderWidth: 2,
            borderColor: isDark ? '#f59e0b' : '#fbbf24',
          }}>
          <Zap size={16} color="#f59e0b" fill="#f59e0b" />
          <Text className="ml-1 font-bold" style={{ color: isDark ? '#fbbf24' : '#d97706' }}>
            {streak} Days
          </Text>
        </View>
      </View>

      {/* Day Headers */}
      <View className="mb-2 flex-row">
        {DAYS_OF_WEEK.map((day, index) => (
          <View key={index} className="flex-1 items-center">
            <Text className="text-xs font-semibold text-slate-400 dark:text-neutral-500">
              {day}
            </Text>
          </View>
        ))}
      </View>

      {/* Calendar Grid */}
      <View className="flex-row flex-wrap">
        {calendarDays.map((day, index) => (
          <View key={index} className="w-[14.28%] items-center py-1.5">
            {day !== null ? (
              isActiveDay(day) ? (
                <View
                  className="h-9 w-9 items-center justify-center rounded-full"
                  style={{ backgroundColor: isDark ? 'rgba(120, 53, 15, 0.5)' : '#fef3c7' }}>
                  <Zap size={18} color="#f97316" fill="#f97316" />
                </View>
              ) : (
                <View className="h-9 w-9 items-center justify-center">
                  <Text
                    className="text-sm"
                    style={{
                      color:
                        day === today
                          ? isDark
                            ? '#3b82f6'
                            : '#2563eb'
                          : isDark
                            ? '#a3a3a3'
                            : '#64748b',
                      fontWeight: day === today ? 'bold' : 'normal',
                    }}>
                    {day}
                  </Text>
                </View>
              )
            ) : (
              <View className="h-9 w-9" />
            )}
          </View>
        ))}
      </View>
    </View>
  );
}

// Helper function to generate mock active days based on streak
function generateMockActiveDays(streak: number, today: number): number[] {
  if (streak === 0) return [];

  const activeDays: number[] = [];
  let currentDay = today;
  let remaining = streak;

  while (remaining > 0 && currentDay >= 1) {
    activeDays.push(currentDay);
    currentDay--;
    remaining--;
  }

  return activeDays;
}
