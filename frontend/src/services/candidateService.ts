import { apiClient } from './api';
import { ApiResponse } from '../types/api';
import { CandidateProfile } from '../types/portal';

export async function fetchCandidateDashboard(): Promise<Record<string, unknown>> {
  const res = await apiClient.get<ApiResponse<Record<string, unknown>>>('/candidates/me/dashboard');
  return res.data.data;
}

export async function fetchCandidateProfile(): Promise<CandidateProfile> {
  const res = await apiClient.get<ApiResponse<CandidateProfile>>('/candidates/me');
  return res.data.data;
}

export async function updateCandidateProfile(profile: CandidateProfile): Promise<CandidateProfile> {
  const res = await apiClient.put<ApiResponse<CandidateProfile>>('/candidates/me', profile);
  return res.data.data;
}

export async function fetchSkillsMaster(): Promise<Array<{ id: string; name: string }>> {
  const res = await apiClient.get<ApiResponse<Array<{ id: string; name: string }>>>('/candidates/skills-master');
  return res.data.data;
}

export async function changePassword(payload: {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}): Promise<string> {
  const res = await apiClient.post<ApiResponse<null>>('/account/change-password', payload);
  return res.data.message;
}

export async function fetchAccountSettings(): Promise<{
  emailNotificationsEnabled: boolean;
  applicationAlertsEnabled: boolean;
}> {
  const res = await apiClient.get<ApiResponse<{ emailNotificationsEnabled: boolean; applicationAlertsEnabled: boolean }>>('/account/settings');
  return res.data.data;
}

export async function updateAccountSettings(payload: {
  emailNotificationsEnabled: boolean;
  applicationAlertsEnabled: boolean;
}): Promise<void> {
  await apiClient.put('/account/settings', payload);
}

export async function submitDataRequest(payload: { type: string; details: string }): Promise<string> {
  const res = await apiClient.post<ApiResponse<null>>('/account/data-request', payload);
  return res.data.message;
}
