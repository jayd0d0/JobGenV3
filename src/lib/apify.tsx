import type { Prefs } from '../data/AnalyticsContext';

// JobMode[] -> "onsite" | "remote" | "hybrid"
const mapRemoteForLinkedIn = (
  jobMode: Prefs['jobMode']
): 'onsite' | 'remote' | 'hybrid' | undefined => {
  const first = jobMode.find((m) => m !== 'Any');
  if (!first) return undefined;

  switch (first) {
    case 'Onsite':
      return 'onsite';
    case 'Hybrid':
      return 'hybrid';
    case 'Remote':
      return 'remote';
    default:
      return undefined;
  }
};

// Experience level -> "internship" | "entry" | "associate" | "mid_senior" | "director" | "executive"
const mapExperienceLevelForLinkedIn = (
  level: Prefs['jobLevel']
): 'internship' | 'entry' | 'associate' | 'mid_senior' | 'director' | 'executive' | undefined => {
  switch (level) {
    case 'Internship':
      return 'internship';
    case 'Junior':
      return 'entry';
    case 'Graduate':
      return 'associate';
    case 'Senior':
      return 'mid_senior';
    case 'Director':
      return 'director';
    case 'Executive':
      return 'executive';
    case 'Any':
    default:
      return undefined;
  }
};

// date_posted = "day" | "week" | "month"
// UI options are: "Any", "Past day", "Past week", "Past month"
const mapDatePostedForLinkedIn = (
  dl: Prefs['dateListed']
): 'day' | 'week' | 'month' | undefined => {
  switch (dl) {
    case 'Past day':
      return 'day';
    case 'Past week':
      return 'week';
    case 'Past month':
      return 'month';
    case 'Any':
    default:
      return undefined;
  }
};

// choose sort order: "recent" or "relevant"
const mapSortForLinkedIn = (dl: Prefs['dateListed']): 'recent' | 'relevant' | undefined => {
  // if user cares about time range, bias to "recent", else "relevant"
  if (dl !== 'Any') return 'recent';
  return 'relevant';
};

export const fetchJobsFromApify = async (prefs: Prefs, page: number) => {
  try {
    const apifyToken = process.env.EXPO_PUBLIC_APIFY_API_TOKEN;

    if (!apifyToken) {
      console.error('Apify API token is missing');
      return [];
    }

    // build keywords from level + title
    const keywordParts: string[] = [];

    if (prefs.jobLevel !== 'Any') {
      keywordParts.push(prefs.jobLevel);
    }
    if (prefs.jobTitle.trim()) {
      keywordParts.push(prefs.jobTitle.trim());
    }

    const keywords = keywordParts.join(' ').trim() || 'engineer';

    const location = prefs.location?.trim() || 'United States';

    const input: any = {
      keywords,
      limit: 10, // within allowed 1–100
      location,

      // pagination
      page_number: page,

      sort: mapSortForLinkedIn(prefs.dateListed),
      remote: mapRemoteForLinkedIn(prefs.jobMode),
      date_posted: mapDatePostedForLinkedIn(prefs.dateListed),
      experienceLevel: mapExperienceLevelForLinkedIn(prefs.jobLevel),
      // under_10_applicants intentionally not exposed in UI
    };

    // strip empty / undefined values
    Object.keys(input).forEach((key) => {
      const val = input[key];
      if (
        val === undefined ||
        val === null ||
        (typeof val === 'string' && val.trim() === '') ||
        (Array.isArray(val) && val.length === 0)
      ) {
        delete input[key];
      }
    });

    const res = await fetch(
      `https://api.apify.com/v2/acts/apimaestro~linkedin-jobs-scraper-api/run-sync-get-dataset-items?token=${apifyToken}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      }
    );

    const json = await res.json();
    if (!Array.isArray(json)) {
      console.warn('Unexpected Apify response shape:', json);
      return [];
    }
    return json;
  } catch (e) {
    console.error('Apify fetch failed:', e);
    return [];
  }
};
