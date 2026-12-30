import { apiClient } from './api';
import { ApiResponse } from '../types/api';
import { JobDetail } from '../types/job';

export interface RecruiterJobRow {
  job: JobDetail & { status: 'DRAFT' | 'PUBLISHED' | 'CLOSED' | 'ARCHIVED' };
  applicationCount: number;
}

export async function fetchRecruiterJobs(): Promise<RecruiterJobRow[]> {
  const res = await apiClient.get<ApiResponse<RecruiterJobRow[]>>('/jobs/recruiter/list');
  return res.data.data;
}

export async function createJob(
  payload: Partial<JobDetail> & { status?: 'DRAFT' | 'PUBLISHED' | 'CLOSED' | 'ARCHIVED' },
): Promise<JobDetail> {
  const res = await apiClient.post<ApiResponse<JobDetail>>('/jobs', payload);
  return res.data.data;
}

export async function updateJob(id: string, payload: Partial<JobDetail>): Promise<JobDetail> {
  const res = await apiClient.put<ApiResponse<JobDetail>>(`/jobs/${id}`, payload);
  return res.data.data;
}

export async function publishJob(id: string): Promise<JobDetail> {
  const res = await apiClient.post<ApiResponse<JobDetail>>(`/jobs/${id}/publish`);
  return res.data.data;
}

export async function closeJob(id: string): Promise<JobDetail> {
  const res = await apiClient.post<ApiResponse<JobDetail>>(`/jobs/${id}/close`);
  return res.data.data;
}

export async function archiveJob(id: string): Promise<JobDetail> {
  const res = await apiClient.post<ApiResponse<JobDetail>>(`/jobs/${id}/archive`);
  return res.data.data;
}

export async function deleteDraftJob(id: string): Promise<void> {
  await apiClient.delete(`/jobs/${id}`);
}
