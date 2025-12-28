import React from 'react';
import { View, ScrollView, Pressable, Text } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAnalytics } from '../data/AnalyticsContext';
import { useTheme } from '@/components/ThemeProvider';
import ScreenHeader from '../components/ScreenHeader';
import ActivityStreakCalendar from '../components/Analytics/ActivityStreakCalendar';
import ConversionFunnel from '../components/Analytics/ConversionFunnel';
import { MoveRight } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';

export default function Analytics() {
  const { saved, applied, interviews, offers, streak } = useAnalytics();
  const { isDark, colors, isAccessible, accessiblePalette } = useTheme();
  const navigation = useNavigation<any>();

  const handleReportPress = () => navigation.navigate('Report');

  // Primary button colors - blue in light mode, white in dark mode
  const gradientColors: readonly [string, string] = isDark
    ? ['#ffffff', '#e5e7eb']
    : ['#2B6BF5', '#1A4ED8'];

  return (
    <View
      className="flex-1 bg-gray-50 dark:bg-black"
      style={{ backgroundColor: colors.background }}>
      {/* Header */}
      <ScreenHeader title="Analytics" subtitle={`Track your job search progress`} />

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 50 }}
        showsVerticalScrollIndicator={false}>
        {/* Activity Streak Calendar */}
        <ActivityStreakCalendar streak={streak ?? 0} />

        {/* Conversion Funnel */}
        <ConversionFunnel saved={saved} applied={applied} interviews={interviews} offers={offers} />

        {/* View Full Report Button - Primary CTA */}
        <Pressable
          onPress={handleReportPress}
          className="mx-4 mt-2 overflow-hidden rounded-2xl"
          style={isAccessible ? { backgroundColor: '#003366' } : {}}>
          <LinearGradient
            colors={gradientColors}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            className="flex-row items-center justify-center px-6 py-4">
            <Text
              className={`mr-2 text-center text-lg font-bold ${isDark ? 'text-black' : 'text-white'}`}
              style={
                isAccessible
                  ? {
                      fontFamily: accessiblePalette.fontFamily,
                      fontSize: accessiblePalette.bodyFontSize,
                    }
                  : {}
              }>
              View Full Report
            </Text>
            <MoveRight size={20} color={isDark ? '#000000' : '#ffffff'} />
          </LinearGradient>
        </Pressable>
      </ScrollView>
    </View>
  );
}
