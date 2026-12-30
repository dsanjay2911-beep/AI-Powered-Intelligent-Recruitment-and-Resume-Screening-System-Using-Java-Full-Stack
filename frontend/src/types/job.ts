export type EmploymentType = 'FULL_TIME' | 'PART_TIME' | 'INTERNSHIP' | 'CONTRACT';

export interface PublicStatistics {
  publishedJobs: number;
  registeredCandidates: number;
  activeRecruiters: number;
  applicationsSubmitted: number;
}

export interface JobCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
  publishedJobCount: number;
}

export interface JobCardItem {
  id: string;
  title: string;
  companyName: string;
  categoryId: string;
  categoryName: string;
  location: string;
  employmentType: EmploymentType;
  summary: string;
  requiredSkills: string[];
  minimumExperience: number;
  maximumExperience: number;
  salaryMin?: number;
  salaryMax?: number;
  salaryCurrency?: string;
  publishedAt: string;
  applicationDeadline: string;
}

export interface JobDetail extends JobCardItem {
  description: string;
  responsibilities: string[];
  preferredSkills: string[];
  educationQualification?: string;
  benefits: string[];
  vacancies: number;
}

export interface PagedResponse<T> {
  items: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface JobSearchParams {
  q?: string;
  category?: string;
  location?: string;
  employmentType?: string;
  minExperience?: number | string;
  skill?: string;
  sortBy?: string;
  page?: number;
  size?: number;
}

export interface EnquiryPayload {
  fullName: string;
  email: string;
  subject: string;
  message: string;
}
