import { apiClient } from './api';
import { ApiResponse } from '../types/api';
import {
  EnquiryPayload,
  JobCardItem,
  JobCategory,
  JobDetail,
  JobSearchParams,
  PagedResponse,
  PublicStatistics,
} from '../types/job';

export async function fetchPublicStatistics(): Promise<PublicStatistics> {
  const res = await apiClient.get<ApiResponse<PublicStatistics>>('/public/statistics');
  return res.data.data;
}

export async function fetchFeaturedJobs(): Promise<JobCardItem[]> {
  const res = await apiClient.get<ApiResponse<JobCardItem[]>>('/public/featured-jobs');
  return res.data.data;
}

export async function fetchJobCategories(): Promise<JobCategory[]> {
  const res = await apiClient.get<ApiResponse<JobCategory[]>>('/public/job-categories');
  return res.data.data;
}

export async function searchPublicJobs(params: JobSearchParams): Promise<PagedResponse<JobCardItem>> {
  const res = await apiClient.get<ApiResponse<PagedResponse<JobCardItem>>>('/public/jobs', { params });
  return res.data.data;
}

export async function fetchPublicJobById(id: string): Promise<JobDetail> {
  const res = await apiClient.get<ApiResponse<JobDetail>>(`/public/jobs/${encodeURIComponent(id)}`);
  return res.data.data;
}

export async function fetchRelatedJobs(id: string): Promise<JobCardItem[]> {
  const res = await apiClient.get<ApiResponse<JobCardItem[]>>(`/public/jobs/${encodeURIComponent(id)}/related`);
  return res.data.data;
}

export async function submitContactEnquiry(payload: EnquiryPayload): Promise<string> {
  const res = await apiClient.post<ApiResponse<{ id: string }>>('/public/enquiries', payload);
  return res.data.message;
}
