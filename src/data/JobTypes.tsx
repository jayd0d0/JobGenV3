export type Job = {
  id: string;
  title: string;
  company: string;
  location: string;
  salary: string;
  type: string;
  mode: string;
  datePosted: string;
  matchPercentage: number;
  skillsRequired?: string[];
  description?: string;
  interviewAt: Date | null;
};
