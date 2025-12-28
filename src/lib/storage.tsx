import AsyncStorage from '@react-native-async-storage/async-storage';
import { CACHED_JOBS_KEY, LAST_UPDATED_KEY, SEEN_JOBS_KEY } from './constants';

export type datedJob = {
  jobId: string;
  date: string; // In form "Tue Nov 18 2025 15:42:10 GMT+1100 (Australian Eastern Daylight Time)"
};

// Cached jobs
export const saveCachedJobs = async (enrichedCards: any[]) => {
  await AsyncStorage.setItem(CACHED_JOBS_KEY, JSON.stringify(enrichedCards));
  await AsyncStorage.setItem(LAST_UPDATED_KEY, Date.now().toString());
};

export const loadCachedJobs = async (): Promise<any[]> => {
  const raw = await AsyncStorage.getItem(CACHED_JOBS_KEY);
  return raw ? JSON.parse(raw) : [];
};

// Seen jobs
export const getSeenJobs = async (): Promise<datedJob[]> => {
  const raw = await AsyncStorage.getItem(SEEN_JOBS_KEY);
  return raw ? JSON.parse(raw) : [];
};

export const markJobSeen = async (jobId: string) => {
  const seen = await getSeenJobs();
  if (
    seen.some((job) => {
      return job.jobId === jobId;
    })
  )
    return;
  const next = [...seen, { jobId, date: Date.now().toString() }];
  await AsyncStorage.setItem(SEEN_JOBS_KEY, JSON.stringify(next));
};
