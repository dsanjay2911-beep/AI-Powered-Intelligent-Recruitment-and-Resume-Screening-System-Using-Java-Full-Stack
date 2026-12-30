import { apiClient } from './api';
import { ApiResponse } from '../types/api';
import { JobDetail } from '../types/job';

export interface SavedJobEntry {
  id: string;
  jobId: string;
  savedAt: string;
  job: JobDetail | null;
}

export async function fetchSavedJobs(): Promise<SavedJobEntry[]> {
  const res = await apiClient.get<ApiResponse<SavedJobEntry[]>>('/saved-jobs');
  return res.data.data;
}

export async function saveJob(jobId: string): Promise<void> {
  await apiClient.post(`/saved-jobs/${jobId}`);
}

export async function removeSavedJob(jobId: string): Promise<void> {
  await apiClient.delete(`/saved-jobs/${jobId}`);
}
