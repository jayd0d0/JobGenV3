import React, { createContext, useContext, useState, useEffect } from 'react';
import type { Job } from './JobTypes';
import { fetchJobgenHistory } from '../lib/jobgen';
import { historyItemToJob } from './historyMapper';
import { AuthContext } from '../context/AuthContext';
import { normalizeStreakForToday } from '../lib/streak';

// UI options for "Date listed" -> LinkedIn date_posted = day/week/month
export const DATE_LISTED = ['Any', 'Past day', 'Past week', 'Past month'] as const;

// For LinkedIn "remote" filter -> "onsite" | "remote" | "hybrid"
export type JobMode = 'Any' | 'Remote' | 'Hybrid' | 'Onsite';

// "internship" | "entry" | "associate" | "mid_senior" | "director" | "executive"
export type JobLevel =
  | 'Any'
  | 'Internship'
  | 'Junior'
  | 'Graduate'
  | 'Senior'
  | 'Director'
  | 'Executive';

// ---- USER PREFERENCES ----
export type Prefs = {
  jobMode: JobMode[]; // -> remote
  jobLevel: JobLevel; // -> experienceLevel
  location: string;
  dateListed: (typeof DATE_LISTED)[number];
  jobTitle: string;
};

const DEFAULT_PREFS: Prefs = {
  jobMode: [],
  jobLevel: 'Any',
  location: '',
  dateListed: 'Any',
  jobTitle: '',
};

type Ctx = {
  saved: number;
  applied: number;
  interviews: number;
  offers: number;
  streak: number;

  incrementSaved: () => void;
  decrementSaved: () => void;

  incrementApplied: () => void;
  decrementApplied: () => void;

  incrementInterviews: () => void;
  decrementInterviews: () => void;

  incrementOffers: () => void;
  decrementOffers: () => void;

  savedJobs: Job[];
  addSavedJob: (job: Job) => void;
  removeSavedJob: (id: number | string) => void;
  getSavedJob: (id: number | string) => Job | undefined;

  appliedJobs: Job[];
  addAppliedJob: (job: Job) => void;
  removeAppliedJob: (id: number | string) => void;
  getAppliedJob: (id: number | string) => Job | undefined;

  interviewJobs: Job[];
  addInterviewJob: (job: Job) => void;
  removeInterviewJob: (id: number | string) => void;
  getInterviewJob: (id: number | string) => Job | undefined;
  updateInterviewJob: (job: Job) => void;

  offerJobs: Job[];
  addOfferJob: (job: Job) => void;
  removeOfferJob: (id: number | string) => void;
  getOfferJob: (id: number | string) => Job | undefined;

  skippedJobs: Job[];
  addSkippedJob: (job: Job) => void;
  removeSkippedJob: (id: number | string) => void;
  getSkippedJob: (id: number | string) => Job | undefined;

  prefs: Prefs;
  setPrefs: (patch: Partial<Prefs>) => void;

  setStreak: (x: number | ((prev: number) => number)) => void;
};

const AnalyticsCtx = createContext<Ctx>(null as any);

export function AnalyticsProvider({ children }: { children: React.ReactNode }) {
  const { jwt } = useContext(AuthContext);

  const [saved, setSaved] = useState(0);
  const [applied, setApplied] = useState(0);
  const [interviews, setInterviews] = useState(0);
  const [offers, setOffers] = useState(0);
  const [streak, setStreak] = useState(0);

  const [savedJobs, setSavedJobs] = useState<Job[]>([]);
  const [appliedJobs, setAppliedJobs] = useState<Job[]>([]);
  const [interviewJobs, setInterviewJobs] = useState<Job[]>([]);
  const [offerJobs, setOfferJobs] = useState<Job[]>([]);
  const [skippedJobs, setSkippedJobs] = useState<Job[]>([]);

  // ---- Preferences state ----
  const [prefs, setPrefsState] = useState<Prefs>(DEFAULT_PREFS);

  const setPrefs = (patch: Partial<Prefs>) =>
    setPrefsState((prev) => ({
      ...prev,
      ...patch,
    }));

  /** ---------- Load job history once on app start / login ---------- */
  useEffect(() => {
    if (!jwt) {
      console.log('[Analytics] No JWT yet, skipping history fetch');
      return;
    }

    let cancelled = false;

    (async () => {
      try {
        console.log('[Analytics] Fetching job history…');
        const history = await fetchJobgenHistory(jwt);
        if (cancelled) return;

        console.log('[Analytics] History length:', history.length);

        const savedList: Job[] = [];
        const appliedList: Job[] = [];
        const interviewList: Job[] = [];
        const offerList: Job[] = [];

        for (const item of history) {
          const status = (item.status || '').trim().toLowerCase();
          const job = historyItemToJob(item);

          console.log('[Analytics] history item:', {
            title: item.job_title,
            rawStatus: item.status,
            normStatus: status,
          });

          // treat statuses as mutually exclusive pipeline stages
          if (status === 'saved') {
            if (!savedList.find((j) => String(j.id) === String(job.id))) {
              savedList.push(job);
            }
          } else if (status === 'applying' || status === 'applied') {
            if (!appliedList.find((j) => String(j.id) === String(job.id))) {
              appliedList.push(job);
            }
          } else if (status === 'interview') {
            if (!interviewList.find((j) => String(j.id) === String(job.id))) {
              interviewList.push(job);
            }
          } else if (status === 'offer') {
            if (!offerList.find((j) => String(j.id) === String(job.id))) {
              offerList.push(job);
            }
          }
        }

        setSavedJobs(savedList);
        setAppliedJobs(appliedList);
        setInterviewJobs(interviewList);
        setOfferJobs(offerList);

        setSaved(savedList.length);
        setApplied(appliedList.length);
        setInterviews(interviewList.length);
        setOffers(offerList.length);

        console.log('[Analytics] Hydrated from history', {
          savedCount: savedList.length,
          appliedCount: appliedList.length,
          interviewCount: interviewList.length,
          offerCount: offerList.length,
        });
      } catch (err) {
        console.warn('[Analytics] Failed to load job history:', err);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [jwt]);

  useEffect(() => {
    (async () => {
      const v = await normalizeStreakForToday();
      setStreak(v);
    })();
  }, []);

  /** ---------- Local list helpers ---------- */
  // Saved
  const addSavedJob = (job: Job) =>
    setSavedJobs((arr) => (arr.find((j) => j.id === job.id) ? arr : [...arr, job]));
  const removeSavedJob = (id: number | string) =>
    setSavedJobs((arr) => arr.filter((j) => String(j.id) !== String(id)));
  const getSavedJob = (id: number | string) => savedJobs.find((j) => String(j.id) === String(id));

  // Applied
  const addAppliedJob = (job: Job) =>
    setAppliedJobs((arr) => (arr.find((j) => j.id === job.id) ? arr : [...arr, job]));
  const removeAppliedJob = (id: number | string) =>
    setAppliedJobs((arr) => arr.filter((j) => String(j.id) !== String(id)));
  const getAppliedJob = (id: number | string) =>
    appliedJobs.find((j) => String(j.id) === String(id));

  // Interviews
  const addInterviewJob = (job: Job) =>
    setInterviewJobs((arr) => (arr.find((j) => j.id === job.id) ? arr : [...arr, job]));
  const removeInterviewJob = (id: number | string) =>
    setInterviewJobs((arr) => arr.filter((j) => String(j.id) !== String(id)));
  const getInterviewJob = (id: number | string) =>
    interviewJobs.find((j) => String(j.id) === String(id));
  const updateInterviewJob = (job: Job) =>
    setInterviewJobs((arr) => arr.map((j) => (String(j.id) === String(job.id) ? job : j)));

  // Offers
  const addOfferJob = (job: Job) =>
    setOfferJobs((arr) => (arr.find((j) => j.id === job.id) ? arr : [...arr, job]));
  const removeOfferJob = (id: number | string) =>
    setOfferJobs((arr) => arr.filter((j) => String(j.id) !== String(id)));
  const getOfferJob = (id: number | string) => offerJobs.find((j) => String(j.id) === String(id));

  // Skipped
  const addSkippedJob = (job: Job) =>
    setSkippedJobs((arr) => (arr.find((j) => j.id === job.id) ? arr : [...arr, job]));
  const removeSkippedJob = (id: number | string) =>
    setSkippedJobs((arr) => arr.filter((j) => String(j.id) !== String(id)));
  const getSkippedJob = (id: number | string) =>
    skippedJobs.find((j) => String(j.id) === String(id));

  return (
    <AnalyticsCtx.Provider
      value={{
        saved,
        applied,
        interviews,
        offers,

        incrementSaved: () => setSaved((n) => n + 1),
        decrementSaved: () => setSaved((n) => Math.max(0, n - 1)),

        incrementApplied: () => setApplied((n) => n + 1),
        decrementApplied: () => setApplied((n) => Math.max(0, n - 1)),

        incrementInterviews: () => setInterviews((n) => n + 1),
        decrementInterviews: () => setInterviews((n) => Math.max(0, n - 1)),

        incrementOffers: () => setOffers((n) => n + 1),
        decrementOffers: () => setOffers((n) => Math.max(0, n - 1)),

        savedJobs,
        addSavedJob,
        removeSavedJob,
        getSavedJob,

        appliedJobs,
        addAppliedJob,
        removeAppliedJob,
        getAppliedJob,

        interviewJobs,
        addInterviewJob,
        removeInterviewJob,
        getInterviewJob,
        updateInterviewJob,

        offerJobs,
        addOfferJob,
        removeOfferJob,
        getOfferJob,

        skippedJobs,
        addSkippedJob,
        removeSkippedJob,
        getSkippedJob,

        prefs,
        setPrefs,

        streak,
        setStreak,
      }}>
      {children}
    </AnalyticsCtx.Provider>
  );
}

export const useAnalytics = () => useContext(AnalyticsCtx);
