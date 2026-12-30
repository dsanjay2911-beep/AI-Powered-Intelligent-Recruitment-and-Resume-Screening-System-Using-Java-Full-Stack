import { apiClient } from './api';
import { ApiResponse } from '../types/api';
import { ApplicationHistoryItem, ApplicationItem, ApplicationStatus } from '../types/portal';

export async function submitApplication(payload: {
  jobId: string;
  resumeId: string;
  coverLetter?: string;
}): Promise<ApplicationItem> {
  const res = await apiClient.post<ApiResponse<ApplicationItem>>('/applications', payload);
  return res.data.data;
}

export async function fetchMyApplications(): Promise<ApplicationItem[]> {
  const res = await apiClient.get<ApiResponse<ApplicationItem[]>>('/applications/me');
  return res.data.data;
}

export async function fetchRecruiterApplications(params?: {
  status?: ApplicationStatus;
  jobId?: string;
}): Promise<ApplicationItem[]> {
  const res = await apiClient.get<ApiResponse<ApplicationItem[]>>('/applications/recruiter', { params });
  return res.data.data;
}

export async function fetchApplicationDetail(id: string): Promise<ApplicationItem> {
  const res = await apiClient.get<ApiResponse<ApplicationItem>>(`/applications/${id}`);
  return res.data.data;
}

export async function fetchApplicationHistory(id: string): Promise<ApplicationHistoryItem[]> {
  const res = await apiClient.get<ApiResponse<ApplicationHistoryItem[]>>(`/applications/${id}/history`);
  return res.data.data;
}

export async function updateApplicationStatus(
  id: string,
  status: ApplicationStatus,
  reason?: string
): Promise<ApplicationItem> {
  const res = await apiClient.patch<ApiResponse<ApplicationItem>>(`/applications/${id}/status`, {
    status,
    reason,
  });
  return res.data.data;
}

export async function shortlistApplication(id: string, reason: string): Promise<ApplicationItem> {
  const res = await apiClient.post<ApiResponse<ApplicationItem>>(`/applications/${id}/shortlist`, { reason });
  return res.data.data;
}

export async function removeShortlist(id: string, reason: string): Promise<ApplicationItem> {
  const res = await apiClient.post<ApiResponse<ApplicationItem>>(`/applications/${id}/remove-shortlist`, { reason });
  return res.data.data;
}

export async function withdrawApplication(id: string, reason?: string): Promise<ApplicationItem> {
  const res = await apiClient.post<ApiResponse<ApplicationItem>>(`/applications/${id}/withdraw`, { reason });
  return res.data.data;
}

export async function addPrivateNote(id: string, note: string): Promise<ApplicationItem> {
  const res = await apiClient.post<ApiResponse<ApplicationItem>>(`/applications/${id}/notes`, { note });
  return res.data.data;
}
