import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Crown, Sparkles, ArrowRight } from 'lucide-react-native';
import { useTheme } from '../ThemeProvider';

export default function UpgradeCard({ onPress }: { onPress: () => void }) {
  const { colors, isDark } = useTheme();

  // Premium Accents (Gold is consistent in both themes)
  const PREMIUM_GOLD = '#FFD700';

  // Theme-specific colors
  const cardBackground = isDark ? colors.surface : '#FFFFFF';

  // Outer Border and Glow (More pronounced in Dark Mode)
  const outerBorderColor = isDark ? PREMIUM_GOLD : 'rgba(255,215,0,0.35)';
  const washColor = isDark ? 'rgba(255, 215, 0, 0.08)' : 'rgba(255, 215, 0, 0.06)';
  const orbOpacity = isDark ? 0.2 : 0.08;

  // Text colors mapped to your theme palette
  const titleColor = isDark ? colors.textPrimary : colors.textPrimary; // White in dark, Dark in light
  const bodyColor = isDark ? colors.textSecondary : colors.textSecondary; // Gray in dark, Muted Gray in light

  return (
    <Pressable
      onPress={onPress}
      className="mb-6"
      // Use theme-aware shadow (optional: you could set a gold shadow for dark mode here)
      style={isDark ? darkStyles.shadow : lightStyles.shadow}>
      <View
        className="relative overflow-hidden rounded-3xl border"
        style={{
          backgroundColor: cardBackground,
          borderColor: outerBorderColor,
          borderWidth: 1,
        }}>
        {/* Subtle Gold Wash */}
        <View
          pointerEvents="none"
          className="absolute inset-0"
          style={{ backgroundColor: washColor }}
        />

        {/* Soft Gold Orb (Glow) */}
        <View
          className="absolute -right-12 -top-12 h-32 w-32 rounded-full"
          style={{ backgroundColor: PREMIUM_GOLD, opacity: orbOpacity }}
        />

        {/* Content */}
        <View className="flex-row items-center justify-between p-5">
          <View className="flex-1 flex-row items-center">
            {/* Icon */}
            <View
              className="mr-4 h-12 w-12 items-center justify-center rounded-2xl"
              style={{
                // Icon background is more vibrant in Dark Mode
                backgroundColor: isDark ? 'rgba(255,215,0,0.2)' : 'rgba(255,215,0,0.12)',
                borderWidth: 1,
                borderColor: 'rgba(255,215,0,0.35)',
              }}>
              <Crown size={24} color={PREMIUM_GOLD} fill={PREMIUM_GOLD} />
            </View>

            {/* Text */}
            <View className="mr-2 flex-1">
              <View className="mb-1 flex-row items-center">
                <Text
                  className="text-xs font-bold uppercase tracking-widest"
                  style={{ color: PREMIUM_GOLD }}>
                  Premium Access
                </Text>
                <Sparkles size={10} color={PREMIUM_GOLD} style={{ marginLeft: 4 }} />
              </View>

              <Text className="text-lg font-bold" style={{ color: titleColor }} numberOfLines={1}>
                Upgrade to Pro
              </Text>

              <Text className="mt-0.5 text-xs" style={{ color: bodyColor }}>
                Unlimited AI tools • Resume, Cover Letters & More
              </Text>
            </View>
          </View>

          {/* CTA Button */}
          <View
            className="flex-row items-center rounded-full px-4 py-2"
            style={{ backgroundColor: PREMIUM_GOLD }}>
            <Text className="mr-1 text-xs font-bold text-black">UPGRADE</Text>
            <ArrowRight size={14} color="black" />
          </View>
        </View>
      </View>
    </Pressable>
  );
}

const lightStyles = StyleSheet.create({
  shadow: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 4,
  },
});

const darkStyles = StyleSheet.create({
  shadow: {
    shadowColor: '#FFD700', // Gold shadow for dark mode
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 6,
  },
});
