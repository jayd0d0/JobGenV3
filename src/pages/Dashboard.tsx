import React, { useState, useEffect, useContext, useRef } from 'react';
import { View, Text, Dimensions, Alert } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  interpolate,
  runOnJS,
  withTiming,
  Extrapolation,
} from 'react-native-reanimated';
import NetInfo from '@react-native-community/netinfo';
import { normalizeStreakForToday, handleSwipeCount } from '../lib/streak';
import { useAnalytics } from '../data/AnalyticsContext';
import { AuthContext } from '../context/AuthContext';
import JobCard from '../components/Dashboard/JobCard';
import ActionButtons from '../components/Dashboard/ActionButtons';
import { useNavigation } from '@react-navigation/native';
import { fetchJobsFromApify } from '../lib/apify';
import { buildCards } from '../lib/cards';
import { saveCachedJobs, loadCachedJobs, markJobSeen } from '../lib/storage';
import { flushOfflineSaves, saveJob } from '../lib/jobgen';
import { useTheme } from '../components/ThemeProvider';
import SlideDownPrompt from '../components/Dashboard/SlideDownPrompt';
import DashboardLoading from '@/components/Dashboard/DashboardLoading';
import HomeHeader from '../components/HomeHeader';
import SwipeOverlay from '../components/Dashboard/SwipeOverlay';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const SWIPE_THRESHOLD = SCREEN_WIDTH * 0.25;
const CARD_WIDTH = SCREEN_WIDTH - 32;

// Constants for smooth animation (from Jobs.tsx)
const deltaX = SCREEN_WIDTH / 2;
const Alpha = Math.PI / 12;
const A = SCREEN_WIDTH * Math.cos(Alpha) + SCREEN_HEIGHT * Math.sin(Alpha);

export default function Dashboard() {
  const { isDark, colors } = useTheme();
  const navigation = useNavigation<any>();

  const [fetchedJobs, setFetchedJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentJobIndex, setCurrentJobIndex] = useState(0);
  const [isConnected, setIsConnected] = useState<boolean | null>(null);

  const pageRef = useRef(1);
  const requestIdRef = useRef(0);

  const { jwt } = useContext(AuthContext);
  const {
    incrementSaved,
    incrementApplied,
    addSavedJob,
    addAppliedJob,
    addSkippedJob,
    prefs,
    setStreak,
  } = useAnalytics();

  // ===== Reanimated values =====
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const context = useSharedValue({ x: 0, y: 0 });
  const isAnimating = useSharedValue(false);
  const isDragging = useSharedValue(false);
  const nextCardOpacity = useSharedValue(1);

  const swipeProgress = useSharedValue(0);

  const saveButtonScale = useSharedValue(1);
  const applyButtonScale = useSharedValue(1);
  const skipButtonScale = useSharedValue(1);

  const currentJob = fetchedJobs[currentJobIndex];
  const nextJob = fetchedJobs[currentJobIndex + 1];

  // ===== Prompt system =====
  const [promptMsg, setPromptMsg] = useState('');
  const [promptVisible, setPromptVisible] = useState(false);
  const [promptColor, setPromptColor] = useState('#333');
  const promptQueue = useRef<{ msg: string; color: string }[]>([]);
  const isPromptShowing = useRef(false);

  const showPrompt = (msg: string, color: string = '#333') => {
    promptQueue.current.push({ msg, color });
    processPromptQueue();
  };

  const processPromptQueue = () => {
    if (isPromptShowing.current) return;
    const next = promptQueue.current.shift();
    if (!next) return;

    isPromptShowing.current = true;
    setPromptMsg(next.msg);
    setPromptColor(next.color);
    setPromptVisible(true);

    setTimeout(() => {
      setPromptVisible(false);
      setTimeout(() => {
        isPromptShowing.current = false;
        processPromptQueue();
      }, 300);
    }, 2600);
  };

  // ===== Network =====
  useEffect(() => {
    const sub = NetInfo.addEventListener((state) => setIsConnected(state.isConnected));
    NetInfo.fetch().then((state) => setIsConnected(state.isConnected));
    return () => sub();
  }, []);

  useEffect(() => {
    if (isConnected === null) return;

    if (isConnected) {
      if (jwt) {
        (async () => {
          try {
            const synced = await flushOfflineSaves(jwt);
            showPrompt(
              synced > 0
                ? `You are back online • synced ${synced} job${synced === 1 ? '' : 's'}`
                : 'You are online',
              '#22c55e'
            );
          } catch {
            showPrompt('You are online', '#22c55e');
          }
        })();
      } else {
        showPrompt('You are online', '#22c55e');
      }
    } else {
      showPrompt('You went offline', '#ef4444');
    }
  }, [isConnected, jwt]);

  useEffect(() => {
    (async () => {
      try {
        const streak = await normalizeStreakForToday();
        showPrompt(`Welcome back! You are on 🔥 streak ${streak}`, '#1d4ed8');
      } catch {}
    })();
  }, []);

  // ===== Data =====
  const hydrateFromCards = async (cards: any[]) => {
    const sorted = [...cards].sort(
      (a: any, b: any) => (b.matchPercentage || 0) - (a.matchPercentage || 0)
    );
    setFetchedJobs(sorted);
    setCurrentJobIndex(0);
  };

  const fetchAndHydrate = async (online: boolean) => {
    const myRequestId = ++requestIdRef.current;
    setLoading(true);

    try {
      let cards: any[] = [];
      if (online) {
        const freshRaw = await fetchJobsFromApify(prefs, pageRef.current);
        const enriched = await buildCards(freshRaw, true, jwt);
        await saveCachedJobs(enriched);
        cards = enriched;
      } else {
        cards = (await loadCachedJobs()) || [];
      }

      if (myRequestId !== requestIdRef.current) return;
      await hydrateFromCards(cards);
    } catch (e) {
      console.error('fetchAndHydrate error:', e);
    } finally {
      if (myRequestId === requestIdRef.current) setLoading(false);
    }
  };

  useEffect(() => {
    if (isConnected === null) return;
    pageRef.current = 1;
    const handle = setTimeout(() => fetchAndHydrate(!!isConnected), 400);
    return () => clearTimeout(handle);
  }, [prefs, jwt, isConnected]);

  useEffect(() => {
    if (!loading && fetchedJobs.length > 0 && currentJobIndex >= fetchedJobs.length) {
      if (isConnected) {
        pageRef.current += 1;
        fetchAndHydrate(true);
      } else {
        Alert.alert('No more jobs', "You're offline. Come back later for new listings.");
      }
    }
  }, [currentJobIndex, fetchedJobs.length, isConnected, loading]);

  // ===== Reset animated values AFTER index changes =====
  useEffect(() => {
    // Small delay to ensure smooth transition
    const timer = setTimeout(() => {
      translateX.value = 0;
      translateY.value = 0;
      swipeProgress.value = 0;
      isAnimating.value = false;
      nextCardOpacity.value = withTiming(1, { duration: 200 });

      saveButtonScale.value = 1;
      applyButtonScale.value = 1;
      skipButtonScale.value = 1;
    }, 50);

    return () => clearTimeout(timer);
  }, [currentJobIndex]);

  const advance = () => {
    isAnimating.value = true;
    setCurrentJobIndex((prev) => prev + 1);
  };

  // ===== Gesture =====
  const panGesture = Gesture.Pan()
    .runOnJS(true)
    .onStart(() => {
      context.value = { x: translateX.value, y: translateY.value };
      isDragging.value = false;
    })
    .onUpdate((e) => {
      translateX.value = context.value.x + e.translationX;
      translateY.value = context.value.y + e.translationY;

      // Mark as dragging if moved more than 5 pixels
      if (Math.abs(e.translationX) > 5 || Math.abs(e.translationY) > 5) {
        isDragging.value = true;
      }

      const absX = Math.abs(translateX.value);
      const absY = Math.abs(translateY.value);

      const progressX = Math.min(absX / SWIPE_THRESHOLD, 1);
      const progressY = Math.min(absY / SWIPE_THRESHOLD, 1);
      swipeProgress.value = Math.max(progressX, progressY);

      const threshold = 50;
      if (translateX.value < -threshold) {
        saveButtonScale.value = 1 + progressX * 0.3;
        skipButtonScale.value = 1;
        applyButtonScale.value = 1;
      } else if (translateX.value > threshold) {
        skipButtonScale.value = 1 + progressX * 0.3;
        saveButtonScale.value = 1;
        applyButtonScale.value = 1;
      } else if (translateY.value < -threshold) {
        applyButtonScale.value = 1 + progressY * 0.3;
        saveButtonScale.value = 1;
        skipButtonScale.value = 1;
      } else {
        saveButtonScale.value = 1;
        applyButtonScale.value = 1;
        skipButtonScale.value = 1;
      }
    })
    .onEnd((e) => {
      if (!currentJob) return;

      const absX = Math.abs(translateX.value);
      const absY = Math.abs(translateY.value);

      const velocityThreshold = 500;
      const shouldSwipeX = absX > SWIPE_THRESHOLD || Math.abs(e.velocityX) > velocityThreshold;
      const shouldSwipeY = absY > SWIPE_THRESHOLD || Math.abs(e.velocityY) > velocityThreshold;

      if (shouldSwipeX) {
        const direction = translateX.value > 0 ? 1 : -1;

        if (direction === -1) {
          incrementSaved();
          addSavedJob(currentJob);
          saveJob(currentJob, jwt, !!isConnected);
        } else {
          addSkippedJob(currentJob);
        }

        markJobSeen(currentJob.id);
        handleSwipeCount((s) => {
          setStreak(s);
          showPrompt(`🔥 Swipe streak ${s} day${s === 1 ? '' : 's'}`, '#f97316');
        });

        translateX.value = withSpring(
          direction * SCREEN_WIDTH * 1.5,
          { velocity: e.velocityX },
          () => {
            runOnJS(advance)();
          }
        );
        return;
      }

      if (shouldSwipeY && translateY.value < 0) {
        incrementApplied();
        addAppliedJob(currentJob);
        markJobSeen(currentJob.id);

        handleSwipeCount((s) => {
          setStreak(s);
          showPrompt(`🔥 Swipe streak ${s} day${s === 1 ? '' : 's'}`, '#f97316');
        });

        translateY.value = withSpring(-SCREEN_HEIGHT * 1.5, { velocity: e.velocityY }, () => {
          runOnJS(advance)();
        });

        if (jwt && isConnected) {
          navigation.navigate('ApplyPreview', { job: currentJob });
        }
        return;
      }

      translateX.value = withSpring(0);
      translateY.value = withSpring(0);
    });

  const animatedCardStyle = useAnimatedStyle(() => {
    const rotateZ = interpolate(
      translateX.value,
      [-deltaX, 0, deltaX],
      [Alpha, 0, -Alpha],
      Extrapolation.CLAMP
    );

    // Hide the old card completely when animation is done
    const opacity = isAnimating.value ? 0 : 1;

    return {
      transform: [
        { translateX: translateX.value },
        { translateY: translateY.value },
        { rotateZ: `${rotateZ}rad` },
      ],
      opacity,
    };
  });

  const nextCardStyle = useAnimatedStyle(() => {
    // When animating state change, make next card immediately visible
    if (isAnimating.value) {
      return {
        transform: [{ scale: 1 }, { translateY: 0 }],
        opacity: nextCardOpacity.value,
      };
    }

    // When the current card moves, the next card scales up and moves
    const progress = interpolate(Math.abs(translateX.value), [0, A], [0, 1], Extrapolation.CLAMP);

    // Smooth size transition from slightly smaller to full size
    const scale = interpolate(progress, [0, 1], [0.95, 1], Extrapolation.CLAMP);

    // Opacity from slightly faded to fully visible
    const baseOpacity = interpolate(progress, [0, 1], [0.9, 1], Extrapolation.CLAMP);

    // Translate from -30px (behind current card) to 0
    const translateY = interpolate(progress, [0, 1], [-30, 0], Extrapolation.CLAMP);

    return {
      transform: [{ scale }, { translateY }],
      opacity: baseOpacity * nextCardOpacity.value,
    };
  });

  // ===== Button handlers =====
  const handleButtonPress = (action: 'save' | 'skip' | 'apply') => {
    if (!currentJob) return;

    if (action === 'save') {
      incrementSaved();
      addSavedJob(currentJob);
      markJobSeen(currentJob.id);
      saveJob(currentJob, jwt, !!isConnected);
      handleSwipeCount((s) => {
        setStreak(s);
        showPrompt(`🔥 Swipe streak ${s} day${s === 1 ? '' : 's'}`, '#f97316');
      });
      translateX.value = withSpring(-SCREEN_WIDTH * 1.5, {}, () => runOnJS(advance)());
    } else if (action === 'skip') {
      addSkippedJob(currentJob);
      markJobSeen(currentJob.id);
      handleSwipeCount((s) => {
        setStreak(s);
        showPrompt(`🔥 Swipe streak ${s} day${s === 1 ? '' : 's'}`, '#f97316');
      });
      translateX.value = withSpring(SCREEN_WIDTH * 1.5, {}, () => runOnJS(advance)());
    } else if (action === 'apply') {
      incrementApplied();
      addAppliedJob(currentJob);
      markJobSeen(currentJob.id);
      handleSwipeCount((s) => {
        setStreak(s);
        showPrompt(`🔥 Swipe streak ${s} day${s === 1 ? '' : 's'}`, '#f97316');
      });
      translateY.value = withSpring(-SCREEN_HEIGHT * 1.5, {}, () => runOnJS(advance)());
      if (jwt && isConnected) {
        navigation.navigate('ApplyPreview', { job: currentJob });
      }
    }
  };

  // ===== UI =====
  if (loading) {
    return (
      <View className="flex-1" style={{ backgroundColor: colors.background }}>
        <HomeHeader />
        <SlideDownPrompt message={promptMsg} visible={promptVisible} bgColor={promptColor} />
        <DashboardLoading isConnected={!!isConnected} isDark={isDark} themedPalette={colors} />
      </View>
    );
  }

  if (!currentJob) {
    return (
      <View className="flex-1" style={{ backgroundColor: colors.background }}>
        <HomeHeader />
        <SlideDownPrompt message={promptMsg} visible={promptVisible} bgColor={promptColor} />
        <View className="flex-1 items-center justify-center px-6">
          <Text className="mb-3 text-2xl text-slate-500 dark:text-neutral-400">
            No more job listings.
          </Text>
          <Text className="text-center text-base text-slate-400 dark:text-neutral-500">
            {isConnected
              ? 'Try again later or tweak filters.'
              : "You're offline. Reconnect to get fresh listings."}
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View className="flex-1" style={{ backgroundColor: colors.background }}>
      <HomeHeader />
      <SlideDownPrompt message={promptMsg} visible={promptVisible} bgColor={promptColor} />

      <View className="flex-1 px-4 pb-3">
        <View className="relative flex-1 items-center justify-center">
          {/* Next card (behind current card) */}
          {nextJob && (
            <Animated.View
              pointerEvents="none"
              style={[
                nextCardStyle,
                {
                  width: CARD_WIDTH,
                  height: '95%',
                  position: 'absolute',
                  shadowColor: isDark ? 'transparent' : '#000',
                  shadowOpacity: isDark ? 0 : 0.1,
                  shadowRadius: isDark ? 0 : 4,
                  elevation: isDark ? 0 : 2,
                },
              ]}
              className="rounded-2xl border border-blue-50 bg-white dark:border-[#222222] dark:bg-[#111111]">
              <JobCard job={nextJob} />
            </Animated.View>
          )}

          {/* Current card */}
          <GestureDetector gesture={panGesture}>
            <Animated.View
              key={currentJob.id}
              style={[
                animatedCardStyle,
                {
                  width: CARD_WIDTH,
                  height: '95%',
                  position: 'absolute',
                  shadowColor: isDark ? 'transparent' : '#000',
                  shadowOpacity: isDark ? 0 : 0.15,
                  shadowRadius: isDark ? 0 : 8,
                  elevation: isDark ? 0 : 4,
                },
              ]}
              className="rounded-2xl border border-blue-50 bg-white dark:border-[#222222] dark:bg-[#111111]">
              <JobCard job={currentJob} />
              <SwipeOverlay translateX={translateX} translateY={translateY} />
            </Animated.View>
          </GestureDetector>
        </View>

        <ActionButtons
          onSave={() => handleButtonPress('save')}
          onSkip={() => handleButtonPress('skip')}
          onApply={() => handleButtonPress('apply')}
          saveButtonScale={saveButtonScale}
          applyButtonScale={applyButtonScale}
          skipButtonScale={skipButtonScale}
        />
      </View>
    </View>
  );
}
