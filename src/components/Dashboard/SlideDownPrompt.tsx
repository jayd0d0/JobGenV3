import React, { useEffect } from 'react';
import { Text, StyleSheet } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withTiming } from 'react-native-reanimated';

interface Props {
  message: string;
  visible: boolean;
  bgColor?: string;
}

export default function SlideDownPrompt({ message, visible, bgColor = '#333' }: Props) {
  const translateY = useSharedValue(-80);

  useEffect(() => {
    // when visible -> slide down, when not -> slide up
    translateY.value = withTiming(visible && message ? 0 : -80, { duration: 250 });
  }, [visible, message]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  return (
    <Animated.View style={[styles.container, { backgroundColor: bgColor }, animatedStyle]}>
      <Text style={styles.text}>{message}</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 15,
    left: 12,
    right: 12,
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 8,
    elevation: 5,
    zIndex: 9999,
  },
  text: {
    color: 'white',
    fontWeight: '600',
    fontSize: 15,
    textAlign: 'center',
  },
});
