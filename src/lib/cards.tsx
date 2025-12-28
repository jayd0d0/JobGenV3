import { fetchJobMatch, summariseJobDescription } from './jobgen';

type LinkedInJob = {
  company: string;
  company_url?: string;
  company_urn?: string;
  job_title: string;
  job_url: string;
  job_id: string;
  location: string;
  work_type: string | null;
  salary: string | null;
  posted_at: string | null;
  posted_at_epoch?: number;
  skills?: string[];
  benefits?: string[];
  is_easy_apply?: boolean;
  is_promoted?: boolean;
  applicant_count?: string | null;
  description?: string;
  created_at?: string;
  created_at_epoch?: number;
  geo_id?: string;
  navigation_subtitle?: string;
  is_verified?: boolean;
  job_insights?: string[];
  apply_url?: string;
};

export type EnrichedCard = {
  id: string;
  source: 'linkedin';
  url: string | null;
  applyUrl: string | null;
  title: string;
  company: string;
  location: string;
  salary: string;
  type: string;
  mode: string;
  datePosted: string | null;
  matchPercentage: number;
  skillsRequired: string[];
  responsibilities: string[];
  alignment: string;
  description: string;
  enriched: boolean;
  cachedAt: number;
};

export const buildCards = async (
  sourceJobs: LinkedInJob[],
  online: boolean,
  jwt: string | null
): Promise<EnrichedCard[]> => {
  const cards = await Promise.all(
    sourceJobs.map(async (job) => {
      const rawContent = job.description?.trim() || 'No description available';

      const matchPayload = {
        id: job.job_id,
        title: job.job_title,
        company: job.company,
        location: job.location,
        url: job.job_url,
        description: rawContent,
        source: 'linkedin',
      };

      const match = online && jwt ? await fetchJobMatch(matchPayload, jwt) : null;

      const description =
        online && jwt ? await summariseJobDescription(rawContent, jwt) : rawContent;

      // extracting from insghts if exist
      const salaryFromInsights = job.job_insights?.find((i) => i.includes('$')) ?? null;

      const typeFromInsights =
        job.job_insights?.find((i) =>
          ['full-time', 'part-time', 'intern', 'internship', 'contract'].some((t) =>
            i.toLowerCase().includes(t)
          )
        ) ?? null;

      const modeFromInsights =
        job.job_insights?.find((i) =>
          ['remote', 'on-site', 'onsite', 'hybrid'].some((t) => i.toLowerCase().includes(t))
        ) ?? null;

      const skillsFromMatch =
        match && (match.skills || match.technical_skills || match.keywords)
          ? Array.from(
              new Set([
                ...(match.skills || []),
                ...(match.technical_skills || []),
                ...(match.keywords || []),
              ])
            )
          : [];

      const card: EnrichedCard = {
        id: job.job_id,
        source: 'linkedin',
        url: job.job_url || job.apply_url || null,
        applyUrl: job.apply_url || job.job_url || null,

        title: job.job_title || 'Untitled Job',
        company: job.company || 'Unknown Company',
        location: job.location || 'Location not specified',

        salary: job.salary || salaryFromInsights || 'Not specified',

        type: typeFromInsights || 'N/A',

        mode: job.work_type || modeFromInsights || 'N/A',

        datePosted: job.posted_at || null,

        matchPercentage: match ? parseInt(match.job_match_score?.replace('%', '') || '0', 10) : 0,

        skillsRequired: skillsFromMatch.length > 0 ? skillsFromMatch : job.skills || [],

        responsibilities: match?.top_responsibilities || [],
        alignment: match?.alignment_with_user_profile || 'N/A',

        description,
        enriched: !!match,
        cachedAt: Date.now(),
      };

      return card;
    })
  );

  // sort by match score descending
  cards.sort((a, b) => (b.matchPercentage || 0) - (a.matchPercentage || 0));

  return cards;
};
