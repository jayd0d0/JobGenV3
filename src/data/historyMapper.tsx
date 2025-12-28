import type { HistoryItem } from '../lib/jobgen';
import type { Job } from './JobTypes';

/**
 * Convert HistoryItem → Job safely with correct types
 */
export const historyItemToJob = (item: HistoryItem): Job => {
  return {
    id: String(item.job_id ?? ''),
    title: item.job_title || 'Title not included',
    company: item.job_company || 'Company not included',

    location: (item as any).job_location || 'Location not included',
    salary: (item as any).salary_text || 'Salary not included',
    type: (item as any).job_type || 'Job type not included',
    mode: (item as any).remote_mode || 'Mode not included',

    datePosted: item.job_created_date || 'Posted date not included',

    matchPercentage:
      typeof (item as any).match_percentage === 'number' ? (item as any).match_percentage : 0,

    skillsRequired: Array.isArray((item as any).skills) ? (item as any).skills : [],

    description: (item as any).job_description || 'Description not included',
    interviewAt: null,
  };
};
