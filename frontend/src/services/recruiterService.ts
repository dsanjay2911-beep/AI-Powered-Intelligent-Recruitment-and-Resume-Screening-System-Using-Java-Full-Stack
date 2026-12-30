import { apiClient } from './api';
import { ApiResponse } from '../types/api';
import { CandidateProfile } from '../types/portal';

export async function fetchRecruiterDashboard(): Promise<Record<string, number>> {
  const res = await apiClient.get<ApiResponse<Record<string, number>>>('/recruiter/dashboard');
  return res.data.data;
}

export async function fetchAuthorizedCandidate(candidateId: string): Promise<{
  profile: CandidateProfile | null;
  applications: Array<Record<string, unknown>>;
}> {
  const res = await apiClient.get<ApiResponse<{ profile: CandidateProfile | null; applications: Array<Record<string, unknown>> }>>(
    `/recruiter/candidates/${candidateId}`
  );
  return res.data.data;
}

export async function fetchComparison(applicationIds: string[]): Promise<
  Array<{
    applicationId: string;
    jobId: string;
    status: string;
    resumeFileName: string;
    selfReportedProfile: CandidateProfile | null;
    aiStatus: string;
  }>
> {
  const res = await apiClient.get('/recruiter/comparison', {
    params: { applicationIds: applicationIds.join(',') },
  });
  return res.data.data;
}

export async function updateRecruiterProfile(payload: { fullName: string; mobile: string; companyName?: string }): Promise<void> {
  await apiClient.put('/recruiter/me', payload);
}
