// components/DraggableJobCard.tsx
import React, { useEffect } from 'react';
import { View, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  runOnJS,
  interpolate,
  Extrapolation,
} from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { ChevronRight, Trash2 } from 'lucide-react-native';

const SCREEN_WIDTH = Dimensions.get('window').width;
const SWIPE_THRESHOLD = 100;

export default function DraggableJobCard({
  children,
  onMoveRight,
  onMoveLeft,
  onSwipeComplete,
  onPress,
  resetSignal,
  rightLabel = 'Move',
  leftLabel = 'Delete',
  showLeftAction = true,
  showRightAction = true,
}: {
  children: React.ReactNode;
  onMoveRight?: () => void;
  onMoveLeft?: () => void;
  onSwipeComplete?: () => void;
  onPress?: () => void;
  resetSignal?: any;
  rightLabel?: string;
  leftLabel?: string;
  showLeftAction?: boolean;
  showRightAction?: boolean;
}) {
  const translateX = useSharedValue(0);

  // Tap gesture for clicking
  const tap = Gesture.Tap().onEnd(() => {
    if (onPress) {
      runOnJS(onPress)();
    }
  });

  // Pan gesture for swiping
  const pan = Gesture.Pan()
    .activeOffsetX([-10, 10]) // Only activate after 10px horizontal movement
    .onUpdate((e) => {
      // Allow both directions based on props
      if (showRightAction && showLeftAction) {
        translateX.value = e.translationX;
      } else if (showRightAction) {
        translateX.value = Math.max(e.translationX, 0);
      } else if (showLeftAction) {
        translateX.value = Math.min(e.translationX, 0);
      }
    })
    .onEnd(() => {
      const swipedRight = translateX.value > SWIPE_THRESHOLD && showRightAction;
      const swipedLeft = translateX.value < -SWIPE_THRESHOLD && showLeftAction;

      if (swipedRight && onMoveRight) {
        // Animate off screen to the right
        translateX.value = withTiming(SCREEN_WIDTH, { duration: 200 }, (finished) => {
          if (finished) {
            runOnJS(onMoveRight)();
          }
        });
      } else if (swipedLeft && onMoveLeft) {
        // Animate off screen to the left
        translateX.value = withTiming(-SCREEN_WIDTH, { duration: 200 }, (finished) => {
          if (finished) {
            runOnJS(onMoveLeft)();
          }
        });
      } else {
        // Reset card position
        translateX.value = withSpring(0, {}, (finished) => {
          if (finished && onSwipeComplete) {
            runOnJS(onSwipeComplete)();
          }
        });
      }
    });

  // Combine tap and pan gestures - tap takes priority when no movement
  const composedGesture = Gesture.Race(tap, pan);

  // external reset (if user cancels modal)
  useEffect(() => {
    translateX.value = withSpring(0);
  }, [resetSignal]);

  const cardStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  // Right action (green/blue background)
  const rightActionStyle = useAnimatedStyle(() => {
    const opacity = interpolate(
      translateX.value,
      [0, SWIPE_THRESHOLD],
      [0, 1],
      Extrapolation.CLAMP
    );
    return { opacity };
  });

  // Left action (red background)
  const leftActionStyle = useAnimatedStyle(() => {
    const opacity = interpolate(
      translateX.value,
      [0, -SWIPE_THRESHOLD],
      [0, 1],
      Extrapolation.CLAMP
    );
    return { opacity };
  });

  return (
    <View className="relative mb-3">
      {/* Right Action Background (Move/Apply) */}
      {showRightAction && (
        <Animated.View
          style={[rightActionStyle]}
          className="absolute bottom-0 left-0 top-0 w-24 items-center justify-center rounded-l-2xl bg-blue-500">
          <ChevronRight size={28} color="white" />
        </Animated.View>
      )}

      {/* Left Action Background (Delete) */}
      {showLeftAction && (
        <Animated.View
          style={[leftActionStyle]}
          className="absolute bottom-0 right-0 top-0 w-24 items-center justify-center rounded-r-2xl bg-red-500">
          <Trash2 size={24} color="white" />
        </Animated.View>
      )}

      {/* Draggable Card */}
      <GestureDetector gesture={composedGesture}>
        <Animated.View style={[cardStyle]}>{children}</Animated.View>
      </GestureDetector>
    </View>
  );
}
