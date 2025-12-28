import React from 'react';
import { View, Text } from 'react-native';
import Animated, { useAnimatedStyle, interpolate, Extrapolate } from 'react-native-reanimated';
import type { SharedValue } from 'react-native-reanimated';
import { Heart, X, Send } from 'lucide-react-native';
import { useTheme } from '../ThemeProvider'; // Import your theme hook

interface Props {
  translateX: SharedValue<number>;
  translateY: SharedValue<number>;
}

const THRESHOLD = 50;
const MAX_TRANSLATE = 150;

export default function SwipeOverlay({ translateX, translateY }: Props) {
  const { isDark } = useTheme();

  // Define colors based on theme
  // Dark Mode: White Stamp (matches the White button)
  // Light Mode: Blue Stamp (matches the Blue button)
  const applyColor = isDark ? '#ffffff' : '#3b82f6';

  // 1. SAVE (Left Swipe) - Green Stamp
  const saveStyle = useAnimatedStyle(() => {
    const absX = Math.abs(translateX.value);
    const absY = Math.abs(translateY.value);
    const isHorizontalDominant = absX > absY;
    const isSwipingLeft = translateX.value < -THRESHOLD;

    return {
      opacity:
        isHorizontalDominant && isSwipingLeft
          ? interpolate(
              translateX.value,
              [-MAX_TRANSLATE, -THRESHOLD, 0],
              [1, 0, 0],
              Extrapolate.CLAMP
            )
          : 0,
      transform: [
        {
          scale: interpolate(
            translateX.value,
            [-MAX_TRANSLATE, -THRESHOLD, 0],
            [1.1, 1, 0.5],
            Extrapolate.CLAMP
          ),
        },
      ],
    };
  });

  // 2. SKIP (Right Swipe) - Red Stamp
  const skipStyle = useAnimatedStyle(() => {
    const absX = Math.abs(translateX.value);
    const absY = Math.abs(translateY.value);
    const isHorizontalDominant = absX > absY;
    const isSwipingRight = translateX.value > THRESHOLD;

    return {
      opacity:
        isHorizontalDominant && isSwipingRight
          ? interpolate(
              translateX.value,
              [0, THRESHOLD, MAX_TRANSLATE],
              [0, 0, 1],
              Extrapolate.CLAMP
            )
          : 0,
      transform: [
        {
          scale: interpolate(
            translateX.value,
            [0, THRESHOLD, MAX_TRANSLATE],
            [0.5, 1, 1.1],
            Extrapolate.CLAMP
          ),
        },
      ],
    };
  });

  // 3. APPLY (Up Swipe) - Dynamic Color Stamp
  const applyStyle = useAnimatedStyle(() => {
    const absX = Math.abs(translateX.value);
    const absY = Math.abs(translateY.value);
    const isVerticalDominant = absY > absX;
    const isSwipingUp = translateY.value < -THRESHOLD;

    return {
      opacity:
        isVerticalDominant && isSwipingUp
          ? interpolate(
              translateY.value,
              [-MAX_TRANSLATE, -THRESHOLD, 0],
              [1, 0, 0],
              Extrapolate.CLAMP
            )
          : 0,
      transform: [
        {
          scale: interpolate(
            translateY.value,
            [-MAX_TRANSLATE, -THRESHOLD, 0],
            [1.2, 1, 0.5],
            Extrapolate.CLAMP
          ),
        },
      ],
    };
  });

  return (
    <View className="pointer-events-none absolute inset-0 z-50">
      {/* SAVE - Top Right - Static -15deg rotation */}
      <Animated.View
        style={[saveStyle, { transform: [{ rotate: '-15deg' }] }]}
        className="absolute right-8 top-12">
        <View className="flex-row items-center justify-center rounded-lg border-[5px] border-green-500 bg-white/20 px-4 py-2">
          <Heart color="#22c55e" fill="none" strokeWidth={3} size={32} style={{ marginRight: 8 }} />
          <Text className="text-3xl font-black uppercase tracking-widest text-green-500">
            SAVED
          </Text>
        </View>
      </Animated.View>

      {/* SKIP - Top Left - Static 15deg rotation */}
      <Animated.View
        style={[skipStyle, { transform: [{ rotate: '15deg' }] }]}
        className="absolute left-8 top-12">
        <View className="flex-row items-center justify-center rounded-lg border-[5px] border-red-500 bg-white/20 px-4 py-2">
          <X color="#ef4444" strokeWidth={4} size={32} style={{ marginRight: 8 }} />
          <Text className="text-3xl font-black uppercase tracking-widest text-red-500">SKIP</Text>
        </View>
      </Animated.View>

      {/* APPLY - Center/Bottom - Dynamic Color */}
      <Animated.View style={applyStyle} className="absolute bottom-1/3 left-0 right-0 items-center">
        <View
          className="flex-row items-center justify-center rounded-lg border-[5px] bg-white/20 px-6 py-3"
          style={{ borderColor: applyColor }} // Dynamic Border Color
        >
          <Send
            color={applyColor} // Dynamic Icon Color
            strokeWidth={3}
            size={36}
            style={{ marginRight: 10 }}
          />
          <Text
            className="text-4xl font-black uppercase tracking-widest"
            style={{ color: applyColor }} // Dynamic Text Color
          >
            APPLY
          </Text>
        </View>
      </Animated.View>
    </View>
  );
}
