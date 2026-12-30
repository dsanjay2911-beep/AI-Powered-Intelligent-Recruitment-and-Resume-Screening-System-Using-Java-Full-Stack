import { apiClient } from './api';
import { ApiResponse } from '../types/api';

export interface RecruitmentReport {
  totalJobs: number;
  totalApplications: number;
  totalInterviews: number;
  statusDistribution: Record<string, number>;
  interviewDistribution: Record<string, number>;
  jobWiseApplications: Array<{ jobId: string; title: string; status: string; applications: number }>;
  skillDemand: Array<{ skill: string; count: number }>;
}

export async function fetchRecruitmentReport(jobId?: string): Promise<RecruitmentReport> {
  const res = await apiClient.get<ApiResponse<RecruitmentReport>>('/reports/recruitment', {
    params: jobId ? { jobId } : undefined,
  });
  return res.data.data;
}

export async function exportReportCsv(jobId?: string): Promise<Blob> {
  const res = await apiClient.get('/reports/export', {
    params: jobId ? { jobId } : undefined,
    responseType: 'blob',
  });
  return res.data as Blob;
}
