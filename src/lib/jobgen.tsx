import { Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { OFFLINE_SAVE_QUEUE } from './constants';

/** ---------- Types ---------- */
export type HistoryItem = {
  job_id: string;
  job_title: string;
  job_company: string;
  job_portal: string;
  job_created_date: string;
  status: 'Saved' | 'Applied' | 'Applying' | string;
  link: string;
};

export type SavePayload = {
  job_url: string;
  job_id: string;
  job_title: string;
  company: string;
  job_portal: string;
  excitement: string;
  description: string;
  ts?: number;
};

/** ---------- History ---------- */
export async function fetchJobgenHistory(jwt: string): Promise<HistoryItem[]> {
  const res = await fetch('https://jobgen.ai/api/1.1/wf/jobgen_history', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${jwt}`,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({}),
  });

  if (res.status === 403) {
    throw new Error('Unauthorized (403). Check your JWT.');
  }

  const data = await res.json();
  const status = data?.status ?? data?.succes;
  if (status !== 'success') {
    throw new Error(`History fetch failed: ${JSON.stringify(data)}`);
  }

  let items: HistoryItem[] = [];
  if (data?.response?.progress_data) {
    try {
      items = JSON.parse(`[${data.response.progress_data}]`);
    } catch (err) {
      console.warn('Failed to parse progress_data:', err);
    }
  }
  return items;
}

/** ---------- Save API ---------- */
export const sendSaveToJobgen = async (payload: SavePayload, jwt: string): Promise<boolean> => {
  try {
    const res = await fetch('https://jobgen.ai/api/1.1/wf/jobgen_save', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${jwt}`,
      },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      console.warn('Save failed:', res.status, err);
      return false;
    }

    const data = await res.json().catch(() => ({}));
    console.log('[save] API ok:', payload.job_id, payload.job_title, data);
    return true;
  } catch (e) {
    console.warn('Save error:', e);
    return false;
  }
};

/** ---------- Apply API (no offline queue) ---------- */
export const applyJobToJobgen = async (job: any, jwt: string) => {
  if (!jwt) return null;

  const payload = {
    job_url: job.url,
    description: job.description || 'Description not included',
    cover_letter: 'yes',
    company: job.company || 'Company not included',
    job_title: job.title || 'Title not included',
    job_id: job.id?.toString() || '0',
    job_portal: 'LinkedIn',
    updated_resume: 'yes',
  };

  try {
    const res = await fetch('https://jobgen.ai/api/1.1/wf/jobgen_apply', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${jwt}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    const data = await res.json().catch(() => ({}));

    console.log('[applyJobToJobgen] raw response:', data); // <--- log full response

    if (!res.ok || data?.status !== 'success') {
      console.warn('[applyJobToJobgen] unexpected:', data);
      return null;
    }

    console.log('[applyJobToJobgen] resume:', data?.resume);
    console.log('[applyJobToJobgen] cover_letter:', data?.cover_letter);

    return {
      resume: data?.response?.resume,
      cover_letter: data?.response?.cover_letter,
      job_url: payload.job_url,
    };
  } catch (err) {
    console.error('[applyJobToJobgen error]:', err);
    return null;
  }
};

/** ---------- Offline queue for Saved ---------- */
const readQueue = async (): Promise<SavePayload[]> => {
  const raw = await AsyncStorage.getItem(OFFLINE_SAVE_QUEUE);
  return raw ? JSON.parse(raw) : [];
};

const writeQueue = async (q: SavePayload[]) =>
  AsyncStorage.setItem(OFFLINE_SAVE_QUEUE, JSON.stringify(q));

export const enqueueSave = async (payload: SavePayload) => {
  const q = await readQueue();
  if (!q.some((p) => p.job_id === payload.job_id)) {
    q.push({ ...payload, ts: Date.now() });
    await writeQueue(q);
  }
};

export const flushOfflineSaves = async (jwt: string): Promise<number> => {
  const q = await readQueue();
  if (!q.length) return 0;

  let successCount = 0;
  const remain: SavePayload[] = [];

  for (const payload of q) {
    const ok = await sendSaveToJobgen(payload, jwt);
    if (ok) {
      successCount += 1;
      console.log('[offline→online] synced:', payload.job_id, payload.job_title);
    } else {
      remain.push(payload);
    }
  }

  await writeQueue(remain);

  if (remain.length) {
    console.log(`[offline] ${remain.length} saves still queued (will retry later).`);
  }

  return successCount;
};

/** ---------- Match & Summary ---------- */
const summaryCache: Record<string, string> = {};

export const fetchJobMatch = async (job: any, jwt: string | null) => {
  if (!jwt) return null;

  // Try normalised LinkedIn/EnrichedCard first, then fall back to old Seek structure
  const description = job.description || '';

  const company = job.company || 'Unknown Company';

  const job_title = job.job_title || 'Untitled Job';
  const job_id = job.job_id;

  const job_portal = 'linkedin';

  try {
    const response = await fetch('https://jobgen.ai/api/1.1/wf/jobgen_job_match', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${jwt}` },
      body: JSON.stringify({ description, company, job_title, job_id, job_portal }),
    });

    if (!response.ok) return null;
    const data = await response.json();
    if (data?.status !== 'success') return null;

    let matchData = data?.response?.job_data;
    if (typeof matchData === 'string') {
      try {
        matchData = JSON.parse(matchData);
      } catch {
        return null;
      }
    }
    return matchData || null;
  } catch (err) {
    console.error('match error:', err);
    return null;
  }
};

export const summariseJobDescription = async (description: string, jwt: string | null) => {
  if (!jwt || !description) return description;
  if (summaryCache[description]) return summaryCache[description];

  try {
    const res = await fetch('https://jobgen.ai/api/1.1/wf/jobgen_gpt_access', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${jwt}`,
      },
      body: JSON.stringify({
        question: `
          Summarise the job below into exactly 5 bullet points for a job-swipe app.

          Formatting rules (must follow exactly):
          • Use the bullet symbol "•" (not "-")
          • Each bullet must be on its own line
          • Add ONE empty line between each bullet
          • Do NOT add text before or after the bullets

          Content rules:
          • Max 20 words per bullet
          • One bullet = core responsibilities
          • One bullet = key requirements / skills
          • One bullet = biggest benefit (pay, growth, impact, flexibility, etc.)
          • Use clear, concrete language. No buzzwords.

          Return ONLY the formatted bullets.

          Job description:
          ${description}
          `,
      }),
    });

    if (!res.ok) return description;
    const data = await res.json();

    let raw: any = data?.response?.answer ?? description;

    const parseAnswer = (input: any): string => {
      try {
        if (typeof input === 'string') {
          // Parse if it's stringified JSON
          if (input.trim().startsWith('{') || input.trim().startsWith('[')) {
            input = JSON.parse(input);
          } else {
            return input.trim();
          }
        }

        if (Array.isArray(input)) {
          return input.map((item) => `- ${item.trim()}`).join('\n');
        }

        if (input && typeof input === 'object') {
          // If object has "answer" field
          if (input.answer) return parseAnswer(input.answer);

          // If object has numeric or string values
          const values = Object.values(input).filter((v) => typeof v === 'string');
          if (values.length > 0) return values.map((v) => `- ${v.trim()}`).join('\n');

          return JSON.stringify(input);
        }

        return String(input).trim();
      } catch {
        return String(input);
      }
    };

    const output = parseAnswer(raw);

    summaryCache[description] = output;
    return output;
  } catch (e) {
    console.error('Error summarising job:', e);
    return description;
  }
};

/** ---------- One-call "save" that handles offline ---------- */
export const saveJob = async (job: any, jwt: string | null, isConnected: boolean | null) => {
  const payload: SavePayload = {
    job_url: job.url,
    job_id: job.id,
    job_title: job.title,
    company: job.company,
    job_portal: 'LinkedIn',
    excitement: '5',
    description: job.description || 'No description provided',
  };

  if (!jwt || !isConnected) {
    await enqueueSave(payload);
    return;
  }
  const ok = await sendSaveToJobgen(payload, jwt);
  if (!ok) await enqueueSave(payload);
};
