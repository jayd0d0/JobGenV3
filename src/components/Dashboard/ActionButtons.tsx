import React from 'react';
import { View, TouchableOpacity } from 'react-native';
import { X, ArrowUp, Heart } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../ThemeProvider';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import type { SharedValue } from 'react-native-reanimated';

interface Props {
  onSave: () => void;
  onSkip: () => void;
  onApply: () => void;
  saveButtonScale: SharedValue<number>;
  applyButtonScale: SharedValue<number>;
  skipButtonScale: SharedValue<number>;
}

export default function ActionButtons({
  onSave,
  onSkip,
  onApply,
  saveButtonScale,
  applyButtonScale,
  skipButtonScale,
}: Props) {
  const { isDark } = useTheme();

  // Animated styles for each button - simplified, only scale
  const animatedSaveStyle = useAnimatedStyle(() => ({
    transform: [{ scale: saveButtonScale.value }],
  }));

  const animatedApplyStyle = useAnimatedStyle(() => ({
    transform: [{ scale: applyButtonScale.value }],
  }));

  const animatedSkipStyle = useAnimatedStyle(() => ({
    transform: [{ scale: skipButtonScale.value }],
  }));

  return (
    <View className="flex-row items-center justify-center gap-10 py-4">
      {/* SAVE BUTTON */}
      <Animated.View style={animatedSaveStyle}>
        <LinearGradient
          colors={isDark ? ['#166534', '#22c55e'] : ['#4ade80', '#22c55e']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{
            width: 64,
            height: 64,
            borderRadius: 999,
          }}
          className="items-center justify-center shadow-md dark:shadow-none">
          <TouchableOpacity
            onPress={onSave}
            style={{
              width: '100%',
              height: '100%',
              borderRadius: 999,
            }}
            className="items-center justify-center"
            activeOpacity={0.7}>
            <Heart color="#ffffff" fill="#ffffff" size={28} />
          </TouchableOpacity>
        </LinearGradient>
      </Animated.View>

      {/* APPLY BUTTON */}
      <Animated.View style={animatedApplyStyle}>
        <LinearGradient
          colors={isDark ? ['#ffffff', '#e5e7eb'] : ['#60a5fa', '#2563eb']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{
            width: 80,
            height: 80,
            borderRadius: 999,
          }}
          className="items-center justify-center shadow-lg dark:shadow-none">
          <TouchableOpacity
            onPress={onApply}
            style={{
              width: '100%',
              height: '100%',
              borderRadius: 999,
            }}
            className="items-center justify-center"
            activeOpacity={0.7}>
            <ArrowUp color={isDark ? '#000000' : '#ffffff'} size={32} />
          </TouchableOpacity>
        </LinearGradient>
      </Animated.View>

      {/* SKIP BUTTON */}
      <Animated.View style={animatedSkipStyle}>
        <LinearGradient
          colors={isDark ? ['#7f1d1d', '#ef4444'] : ['#f87171', '#ef4444']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{
            width: 64,
            height: 64,
            borderRadius: 999,
          }}
          className="items-center justify-center shadow-md dark:shadow-none">
          <TouchableOpacity
            onPress={onSkip}
            style={{
              width: '100%',
              height: '100%',
              borderRadius: 999,
            }}
            className="items-center justify-center"
            activeOpacity={0.7}>
            <X color="#ffffff" size={28} />
          </TouchableOpacity>
        </LinearGradient>
      </Animated.View>
    </View>
  );
}
