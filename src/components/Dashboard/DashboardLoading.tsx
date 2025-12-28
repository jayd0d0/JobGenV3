import React from 'react';
import { View, Text, Dimensions } from 'react-native';
import { Skeleton } from 'moti/skeleton';
import { MapPin, CircleDollarSign, Briefcase, Clock2 } from 'lucide-react-native';
import ActionButtons from './ActionButtons';
import { useSharedValue } from 'react-native-reanimated';

const { width } = Dimensions.get('window');

export default function DashboardLoading({
  isConnected = true,
  isDark,
  themedPalette,
}: {
  isConnected?: boolean;
  isDark: boolean;
  themedPalette: any;
}) {
  const textMuted = isDark ? '#737373' : '#6b7280';
  const textPrimary = isDark ? '#ffffff' : '#1e293b';

  const cardBg = isDark ? '#111111' : '#ffffff';
  const cardBorder = isDark ? '#222222' : '#eff6ff';

  const saveButtonScale = useSharedValue(1);
  const applyButtonScale = useSharedValue(1);
  const skipButtonScale = useSharedValue(1);

  const skeletonColors = isDark
    ? ['#1a1a1a', '#2a2a2a', '#1a1a1a']
    : ['#d1d5db', '#f3f4f6', '#d1d5db'];

  // 🚀 FAST skeleton config (reuse everywhere)
  const skeletonProps = {
    colorMode: isDark ? 'dark' : 'light',
    colors: skeletonColors,
    transition: {
      type: 'timing',
      duration: 400, // Fast but still noticeable
    },
  } as const;

  const infoIcons = [
    { icon: MapPin, color: isDark ? '#3b82f6' : '#2563eb' },
    { icon: CircleDollarSign, color: isDark ? '#4ade80' : '#059669' },
    { icon: Briefcase, color: isDark ? '#fbbf24' : '#92400e' },
    { icon: Clock2, color: isDark ? '#fbbf24' : '#d97706' },
  ];

  return (
    <View className="flex-1 px-4 pb-3" style={{ backgroundColor: themedPalette.background }}>
      <View className="relative flex-1 items-center justify-center">
        {/* Next card peek */}
        <View
          style={{
            position: 'absolute',
            width: width - 48,
            height: '95%',
            bottom: 30,
            borderRadius: 16,
            backgroundColor: cardBg,
            borderWidth: 1,
            borderColor: cardBorder,
            opacity: 0.9,
            shadowColor: isDark ? 'transparent' : '#000',
            shadowOpacity: isDark ? 0 : 0.1,
            shadowOffset: { width: 0, height: 2 },
            shadowRadius: isDark ? 0 : 4,
            elevation: isDark ? 0 : 2,
          }}
        />

        {/* Main skeleton card */}
        <View
          style={{
            width: width - 32,
            height: '95%',
            borderRadius: 16,
            backgroundColor: cardBg,
            borderWidth: 1,
            borderColor: cardBorder,
            shadowColor: isDark ? 'transparent' : '#000',
            shadowOpacity: isDark ? 0 : 0.15,
            shadowOffset: { width: 0, height: 4 },
            shadowRadius: isDark ? 0 : 8,
            elevation: isDark ? 0 : 4,
            padding: 20,
          }}>
          {/* Title */}
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 16,
            }}>
            <Skeleton {...skeletonProps} width={180} height={24} radius={8} />
            <Skeleton {...skeletonProps} width={60} height={24} radius={12} />
          </View>

          <Skeleton {...skeletonProps} width={220} height={18} radius={8} />
          <View style={{ height: 10 }} />
          <Skeleton {...skeletonProps} width={140} height={18} radius={8} />

          {/* Info rows */}
          <View style={{ marginTop: 16 }}>
            {infoIcons.map(({ icon: Icon, color }, i) => (
              <View
                key={i}
                style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
                <Icon size={16} color={color} style={{ marginRight: 8, opacity: 0.25 }} />
                <Skeleton {...skeletonProps} width={150} height={16} radius={6} />
              </View>
            ))}
          </View>

          {/* Skills */}
          <Text
            style={{
              marginTop: 16,
              marginBottom: 8,
              fontWeight: '600',
              color: textPrimary,
              opacity: 0.5,
            }}>
            Skills Required:
          </Text>

          <View style={{ flexDirection: 'row', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
            <Skeleton {...skeletonProps} width={70} height={24} radius={20} />
            <Skeleton {...skeletonProps} width={60} height={24} radius={20} />
            <Skeleton {...skeletonProps} width={90} height={24} radius={20} />
          </View>

          {/* Description */}
          <Skeleton {...skeletonProps} width="100%" height={96} radius={8} />

          <Text
            style={{
              marginTop: 16,
              textAlign: 'center',
              color: textMuted,
              fontSize: 13,
            }}>
            {isConnected ? 'Ranking and summarizing jobs…' : 'Loading cached jobs…'}
          </Text>
        </View>
      </View>

      <ActionButtons
        onSave={() => {}}
        onSkip={() => {}}
        onApply={() => {}}
        saveButtonScale={saveButtonScale}
        applyButtonScale={applyButtonScale}
        skipButtonScale={skipButtonScale}
      />
    </View>
  );
}
