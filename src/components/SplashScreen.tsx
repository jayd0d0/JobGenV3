import React, { useEffect, useState } from 'react';
import { View, Text, Image, useColorScheme } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withRepeat,
  interpolate,
  runOnJS,
} from 'react-native-reanimated';

interface GetaheadSplashProps {
  onFinish: () => void;
}

// Pure Black Background
const COLORS = {
  darkBackground: '#000000', // Pure black background
  darkSurface: '#1C1C1C', // Lighter gray for inputs/buttons (better contrast)
  darkBorder: '#3A3A3A', // Lighter borders for visibility
  textPrimary: '#FFFFFF',
  textSecondary: '#B0B0B0', // Slightly lighter for better readability
  brandBlue: '#2b6bf5',
};

export default function GetaheadSplash({ onFinish }: GetaheadSplashProps) {
  const systemTheme = useColorScheme();
  const isDark = systemTheme === 'dark';

  const pulse = useSharedValue(1);
  const [currentMessage, setCurrentMessage] = useState('');

  const messages = [
    'Analyzing your skills and experience...',
    'Scanning thousands of job listings...',
    'Matching your profile with opportunities...',
    'Preparing your personalized dashboard...',
    'Optimizing your job search strategy...',
    'Loading industry insights...',
    'Setting up smart notifications...',
    'Finalizing your career toolkit...',
  ];

  const getRandomMessage = (current: string) => {
    const available = messages.filter((m) => m !== current);
    if (available.length === 0) return messages[0];
    return available[Math.floor(Math.random() * available.length)];
  };

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
  }));

  const messageStyle = useAnimatedStyle(() => {
    const opacity = interpolate(pulse.value, [1, 1.15], [0.4, 1]);
    return { opacity };
  });

  useEffect(() => {
    const startTime = Date.now(); // Track start time

    setCurrentMessage(getRandomMessage(''));
    pulse.value = withRepeat(withTiming(1.15, { duration: 900 }), -1, true);

    const interval = setInterval(() => {
      runOnJS(setCurrentMessage)((prev) => getRandomMessage(prev));
    }, 1250);

    const finishTimer = setTimeout(() => {
      const duration = Date.now() - startTime; // Calculate duration
      console.log(`Splash screen displayed for: ${duration}ms (${(duration / 1000).toFixed(2)}s)`);

      clearInterval(interval);
      runOnJS(onFinish)();
    }, 12000);

    return () => {
      clearInterval(interval);
      clearTimeout(finishTimer);
    };
  }, []);

  // Pure Black Dark Mode
  const colors = {
    background: isDark ? COLORS.darkBackground : COLORS.brandBlue,
    logoBackground: isDark ? COLORS.darkSurface : 'rgba(255,255,255,0.15)',
    text: isDark ? COLORS.textPrimary : '#ffffff',
    textSecondary: isDark ? COLORS.textSecondary : '#ffffff',
  };

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.background,
        justifyContent: 'center',
        alignItems: 'center',
      }}>
      {/* LOGO BOX */}
      <Animated.View
        style={[
          {
            height: 80,
            width: 80,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: colors.logoBackground,
            borderRadius: 20,
            marginBottom: 20,
            borderWidth: isDark ? 1 : 0, // Match login dark separating border
            borderColor: isDark ? COLORS.darkBorder : 'transparent',
          },
          pulseStyle,
        ]}>
        <Image
          source={
            isDark ? require('../assets/logo-darkmode.png') : require('../assets/logo-good.png')
          }
          style={{ height: 60, width: 60 }}
          resizeMode="contain"
        />
      </Animated.View>

      {/* TITLE */}
      <Text
        style={{
          fontSize: 32,
          fontWeight: '700',
          color: colors.text,
          letterSpacing: 1,
          marginBottom: 20,
        }}>
        JOBGEN.AI
      </Text>

      {/* MESSAGE */}
      <Animated.Text
        style={[
          {
            color: colors.textSecondary,
            fontSize: 16,
            marginTop: 20,
            textAlign: 'center',
            paddingHorizontal: 20,
          },
          messageStyle,
        ]}>
        {currentMessage}
      </Animated.Text>
    </View>
  );
}
