import { apiClient } from './api';
import { ApiResponse } from '../types/api';
import { InterviewItem } from '../types/portal';

export async function fetchMyInterviews(): Promise<InterviewItem[]> {
  const res = await apiClient.get<ApiResponse<InterviewItem[]>>('/interviews/me');
  return res.data.data;
}

export async function fetchRecruiterInterviews(): Promise<InterviewItem[]> {
  const res = await apiClient.get<ApiResponse<InterviewItem[]>>('/interviews/recruiter');
  return res.data.data;
}

export async function scheduleInterview(payload: {
  applicationId: string;
  title: string;
  scheduledAt: string;
  durationMinutes: number;
  mode: 'ONLINE' | 'IN_PERSON' | 'TELEPHONE';
  meetingInformation: string;
  candidateInstructions?: string;
}): Promise<InterviewItem> {
  const res = await apiClient.post<ApiResponse<InterviewItem>>('/interviews', payload);
  return res.data.data;
}

export async function rescheduleInterview(
  id: string,
  payload: {
    title?: string;
    mode?: 'ONLINE' | 'IN_PERSON' | 'TELEPHONE';
    scheduledAt: string;
    durationMinutes: number;
    meetingInformation?: string;
  }
): Promise<InterviewItem> {
  const res = await apiClient.patch<ApiResponse<InterviewItem>>(`/interviews/${id}/reschedule`, payload);
  return res.data.data;
}

export async function cancelInterview(id: string, reason: string): Promise<InterviewItem> {
  const res = await apiClient.post<ApiResponse<InterviewItem>>(`/interviews/${id}/cancel`, { reason });
  return res.data.data;
}

export async function completeInterview(id: string): Promise<InterviewItem> {
  const res = await apiClient.post<ApiResponse<InterviewItem>>(`/interviews/${id}/complete`);
  return res.data.data;
}

export async function submitInterviewFeedback(
  id: string,
  feedback: NonNullable<InterviewItem['feedback']>
): Promise<InterviewItem> {
  const res = await apiClient.post<ApiResponse<InterviewItem>>(`/interviews/${id}/feedback`, feedback);
  return res.data.data;
}
