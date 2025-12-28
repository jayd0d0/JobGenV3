import AsyncStorage from '@react-native-async-storage/async-storage';

export const STREAK_KEY = 'swipeStreak';
export const TODAY_COUNT_KEY = 'todaySwipeCount';
export const LAST_SWIPE_DATE_KEY = 'lastSwipeDate';
export const LAST_QUALIFIED_DATE_KEY = 'lastQualifiedSwipeDate';

// normalise streak for today"
export const normalizeStreakForToday = async (): Promise<number> => {
  const today = new Date().toISOString().slice(0, 10);

  const lastQualified = await AsyncStorage.getItem(LAST_QUALIFIED_DATE_KEY);
  let streak = parseInt((await AsyncStorage.getItem(STREAK_KEY)) || '0', 10);

  // 0 qualified days ever so streak should be 0
  if (!lastQualified) {
    if (streak !== 0) {
      streak = 0;
      await AsyncStorage.setItem(STREAK_KEY, '0');
    }
    return streak;
  }

  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const y = yesterday.toISOString().slice(0, 10);

  // last qualified day was today or yesterday, streak still valid
  if (lastQualified === today || lastQualified === y) {
    return streak;
  }

  // else, at least one full day passed without 5 swipes, streak broken
  streak = 0;
  await AsyncStorage.setItem(STREAK_KEY, '0');
  return streak;
};

// increment today's swipe count and update streak when hitting 5
export const handleSwipeCount = async (
  onQualifiedDay?: (streak: number) => void
): Promise<void> => {
  const today = new Date().toISOString().slice(0, 10);

  try {
    const lastDate = await AsyncStorage.getItem(LAST_SWIPE_DATE_KEY);
    let lastQualified = await AsyncStorage.getItem(LAST_QUALIFIED_DATE_KEY);
    let streak = parseInt((await AsyncStorage.getItem(STREAK_KEY)) || '0', 10);

    // if day changed since last swipe, reset today's count
    if (lastDate && lastDate !== today) {
      await AsyncStorage.setItem(TODAY_COUNT_KEY, '0');
    }

    // if we have a last qualified day, check if streak should already be broken
    if (lastQualified) {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const y = yesterday.toISOString().slice(0, 10);

      // if last qualified day is neither today nor yesterday,  streak is broken
      if (lastQualified !== today && lastQualified !== y && streak !== 0) {
        streak = 0;
        await AsyncStorage.setItem(STREAK_KEY, '0');
      }
    }

    // incre today's swipe count
    let count = parseInt((await AsyncStorage.getItem(TODAY_COUNT_KEY)) || '0', 10);
    count += 1;
    await AsyncStorage.setItem(TODAY_COUNT_KEY, String(count));
    await AsyncStorage.setItem(LAST_SWIPE_DATE_KEY, today);

    // First time hitting 5 today, decide streak
    if (count === 5) {
      const yesterday2 = new Date();
      yesterday2.setDate(yesterday2.getDate() - 1);
      const y2 = yesterday2.toISOString().slice(0, 10);

      if (lastQualified === y2 && streak > 0) {
        // yesterday was qualified, continue streak
        streak += 1;
      } else {
        // either no last qualified day, or gap start new streak from 1
        streak = 1;
      }

      await AsyncStorage.setItem(STREAK_KEY, String(streak));
      await AsyncStorage.setItem(LAST_QUALIFIED_DATE_KEY, today);

      if (onQualifiedDay) {
        onQualifiedDay(streak);
      }
    }
  } catch (e) {
    console.error('handleSwipeCount error:', e);
  }
};
