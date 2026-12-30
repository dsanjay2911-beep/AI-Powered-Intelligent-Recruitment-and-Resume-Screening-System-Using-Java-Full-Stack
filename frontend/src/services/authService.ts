import { apiClient } from './api';
import { ApiResponse } from '../types/api';
import { AuthResponse, DashboardEntry, LoginPayload, RegisterPayload, UserSummary } from '../types/auth';

export async function loginRequest(payload: LoginPayload): Promise<AuthResponse> {
  const res = await apiClient.post<ApiResponse<AuthResponse>>('/auth/login', payload);
  return res.data.data;
}

export async function registerRequest(payload: RegisterPayload): Promise<AuthResponse> {
  const res = await apiClient.post<ApiResponse<AuthResponse>>('/auth/register', payload);
  return res.data.data;
}

export async function logoutRequest(): Promise<void> {
  await apiClient.post('/auth/logout');
}

export async function fetchCurrentUser(): Promise<UserSummary> {
  const res = await apiClient.get<ApiResponse<UserSummary>>('/auth/me');
  return res.data.data;
}

export async function forgotPasswordRequest(email: string): Promise<string> {
  const res = await apiClient.post<ApiResponse<null>>('/auth/forgot-password', { email });
  return res.data.message;
}

export async function resetPasswordRequest(
  token: string,
  newPassword: string,
  confirmPassword: string
): Promise<string> {
  const res = await apiClient.post<ApiResponse<null>>('/auth/reset-password', {
    token,
    newPassword,
    confirmPassword,
  });
  return res.data.message;
}

export async function fetchCandidateEntry(): Promise<DashboardEntry> {
  const res = await apiClient.get<ApiResponse<DashboardEntry>>('/candidate/me');
  return res.data.data;
}

export async function fetchRecruiterEntry(): Promise<DashboardEntry> {
  const res = await apiClient.get<ApiResponse<DashboardEntry>>('/recruiter/me');
  return res.data.data;
}

export async function fetchAdminEntry(): Promise<DashboardEntry> {
  const res = await apiClient.get<ApiResponse<DashboardEntry>>('/admin/me');
  return res.data.data;
}
