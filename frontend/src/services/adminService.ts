import { apiClient } from './api';
import { ApiResponse } from '../types/api';
import { UserSummary } from '../types/auth';

export async function fetchAdminDashboard(): Promise<Record<string, unknown>> {
  const res = await apiClient.get<ApiResponse<Record<string, unknown>>>('/admin/dashboard');
  return res.data.data;
}

export async function fetchAdminAnalytics(): Promise<Record<string, unknown>> {
  const res = await apiClient.get<ApiResponse<Record<string, unknown>>>('/admin/analytics');
  return res.data.data;
}

export async function fetchAdminUsers(): Promise<UserSummary[]> {
  const res = await apiClient.get<ApiResponse<UserSummary[]>>('/admin/users');
  return res.data.data;
}

export async function createRecruiter(payload: {
  fullName: string;
  email: string;
  mobile: string;
  companyName?: string;
  password: string;
}): Promise<UserSummary> {
  const res = await apiClient.post<ApiResponse<UserSummary>>('/admin/users/recruiters', payload);
  return res.data.data;
}

export async function updateUserStatus(id: string, status: 'ACTIVE' | 'DISABLED'): Promise<UserSummary> {
  const res = await apiClient.patch<ApiResponse<UserSummary>>(`/admin/users/${id}/status`, { status });
  return res.data.data;
}

export async function resetUserPassword(id: string, newPassword: string): Promise<UserSummary> {
  const res = await apiClient.patch<ApiResponse<UserSummary>>(`/admin/users/${id}/password`, { newPassword });
  return res.data.data;
}

export async function fetchAdminCandidates(): Promise<Array<Record<string, unknown>>> {
  const res = await apiClient.get('/admin/candidates');
  return res.data.data;
}

export async function fetchAdminRecruiters(): Promise<Array<Record<string, unknown>>> {
  const res = await apiClient.get('/admin/recruiters');
  return res.data.data;
}

export async function fetchAdminOrganizations(): Promise<Array<Record<string, unknown>>> {
  const res = await apiClient.get('/admin/organizations');
  return res.data.data;
}

export async function createAdminOrganization(payload: Record<string, unknown>): Promise<void> {
  await apiClient.post('/admin/organizations', payload);
}

export async function updateAdminOrganization(id: string, payload: Record<string, unknown>): Promise<void> {
  await apiClient.put(`/admin/organizations/${id}`, payload);
}

export async function deleteAdminOrganization(id: string): Promise<void> {
  await apiClient.delete(`/admin/organizations/${id}`);
}

export async function updateAdminOrganizationStatus(id: string, payload: Record<string, unknown>): Promise<void> {
  await apiClient.patch(`/admin/organizations/${id}/status`, payload);
}

export async function fetchRolesPermissions(): Promise<Array<Record<string, unknown>>> {
  const res = await apiClient.get('/admin/roles-permissions');
  return res.data.data;
}

export async function fetchAdminVerifications(): Promise<Array<Record<string, unknown>>> {
  const res = await apiClient.get('/admin/verifications');
  return res.data.data;
}

export async function reviewAdminVerification(id: string, status: string, reviewReason: string): Promise<void> {
  await apiClient.patch(`/admin/verifications/${id}/review`, { status, reviewReason });
}

export async function fetchAdminJobs(): Promise<Array<Record<string, unknown>>> {
  const res = await apiClient.get('/admin/jobs');
  return res.data.data;
}

export async function createAdminJob(payload: Record<string, unknown>): Promise<void> {
  await apiClient.post('/admin/jobs', payload);
}

export async function updateAdminJob(id: string, payload: Record<string, unknown>): Promise<void> {
  await apiClient.put(`/admin/jobs/${id}`, payload);
}

export async function updateAdminJobStatus(id: string, status: string): Promise<void> {
  await apiClient.patch(`/admin/jobs/${id}/status`, { status });
}

export async function updateAdminApplicationStatus(id: string, status: string): Promise<void> {
  await apiClient.patch(`/admin/applications/${id}/status`, { status });
}

export async function updateAdminInterviewStatus(id: string, status: string): Promise<void> {
  await apiClient.patch(`/admin/interviews/${id}/status`, { status });
}

export async function updateAdminOfferStatus(id: string, status: string): Promise<void> {
  await apiClient.patch(`/admin/offers/${id}/status`, { status });
}

export async function fetchAdminApplications(): Promise<Array<Record<string, unknown>>> {
  const res = await apiClient.get('/admin/applications');
  return res.data.data;
}

export async function fetchAdminResumes(): Promise<Array<Record<string, unknown>>> {
  const res = await apiClient.get('/admin/resumes');
  return res.data.data;
}

export async function fetchAdminInterviews(): Promise<Array<Record<string, unknown>>> {
  const res = await apiClient.get('/admin/interviews');
  return res.data.data;
}

export async function fetchAdminInterviewFeedback(): Promise<Array<Record<string, unknown>>> {
  const res = await apiClient.get('/admin/interview-feedback');
  return res.data.data;
}

export async function fetchAdminOffers(): Promise<Array<Record<string, unknown>>> {
  const res = await apiClient.get('/admin/offers');
  return res.data.data;
}

export async function fetchAdminCategories(): Promise<Array<{ id: string; name: string; slug: string; description: string; archived: boolean }>> {
  const res = await apiClient.get('/admin/categories');
  return res.data.data;
}

export async function createAdminCategory(payload: { name: string; description: string }): Promise<void> {
  await apiClient.post('/admin/categories', payload);
}

export async function fetchAdminSkills(): Promise<Array<{ id: string; name: string; category: string; aliases: string[] }>> {
  const res = await apiClient.get('/admin/skills');
  return res.data.data;
}

export async function updateAdminCategory(id: string, payload: { name: string; description: string }): Promise<void> {
  await apiClient.put(`/admin/categories/${id}`, payload);
}

export async function toggleAdminCategoryArchive(id: string): Promise<void> {
  await apiClient.patch(`/admin/categories/${id}/archive`);
}

export async function createAdminSkill(payload: { name: string; category: string; aliases: string[] }): Promise<void> {
  await apiClient.post('/admin/skills', payload);
}

export async function updateAdminSkill(id: string, payload: { name: string; category: string; aliases: string[] }): Promise<void> {
  await apiClient.put(`/admin/skills/${id}`, payload);
}

export async function deleteAdminSkill(id: string): Promise<void> {
  await apiClient.delete(`/admin/skills/${id}`);
}

export async function fetchAdminDepartments(): Promise<Array<Record<string, unknown>>> {
  const res = await apiClient.get('/admin/departments');
  return res.data.data;
}

export async function createAdminDepartment(payload: { name: string; code: string; description: string }): Promise<void> {
  await apiClient.post('/admin/departments', payload);
}

export async function updateAdminDepartment(id: string, payload: { name: string; code: string; description: string }): Promise<void> {
  await apiClient.put(`/admin/departments/${id}`, payload);
}

export async function toggleAdminDepartment(id: string): Promise<void> {
  await apiClient.patch(`/admin/departments/${id}/toggle`);
}

export async function fetchAdminEmploymentTypes(): Promise<Array<Record<string, unknown>>> {
  const res = await apiClient.get('/admin/employment-types');
  return res.data.data;
}

export async function createAdminEmploymentType(payload: { name: string; code: string; description: string }): Promise<void> {
  await apiClient.post('/admin/employment-types', payload);
}

export async function updateAdminEmploymentType(id: string, payload: { name: string; code: string; description: string }): Promise<void> {
  await apiClient.put(`/admin/employment-types/${id}`, payload);
}

export async function toggleAdminEmploymentType(id: string): Promise<void> {
  await apiClient.patch(`/admin/employment-types/${id}/toggle`);
}

export async function fetchAdminQualifications(): Promise<Array<Record<string, unknown>>> {
  const res = await apiClient.get('/admin/qualifications');
  return res.data.data;
}

export async function createAdminQualification(payload: { name: string; level: string; description: string }): Promise<void> {
  await apiClient.post('/admin/qualifications', payload);
}

export async function updateAdminQualification(id: string, payload: { name: string; level: string; description: string }): Promise<void> {
  await apiClient.put(`/admin/qualifications/${id}`, payload);
}

export async function toggleAdminQualification(id: string): Promise<void> {
  await apiClient.patch(`/admin/qualifications/${id}/toggle`);
}

export async function fetchAdminAiModels(): Promise<Record<string, unknown>> {
  const res = await apiClient.get('/admin/ai/models');
  return res.data.data;
}

export async function fetchAdminAiEvaluation(): Promise<Record<string, unknown>> {
  const res = await apiClient.get('/admin/ai/evaluation');
  return res.data.data;
}

export async function fetchAdminAiHistory(): Promise<Array<Record<string, unknown>>> {
  const res = await apiClient.get('/admin/ai/history');
  return res.data.data;
}

export async function fetchAdminAiPerformance(): Promise<Record<string, unknown>> {
  const res = await apiClient.get('/admin/ai/performance');
  return res.data.data;
}

export async function fetchAdminNotificationsOverview(): Promise<Array<Record<string, unknown>>> {
  const res = await apiClient.get('/admin/notifications-overview');
  return res.data.data;
}

export async function fetchAdminEnquiries(): Promise<Array<{ id: string; fullName: string; email: string; subject: string; message: string; status: string; createdAt: string }>> {
  const res = await apiClient.get('/admin/enquiries');
  return res.data.data;
}

export async function updateEnquiryStatus(id: string, status: string): Promise<void> {
  await apiClient.patch(`/admin/enquiries/${id}/status`, { status });
}

export async function fetchAdminAnnouncements(): Promise<Array<Record<string, unknown>>> {
  const res = await apiClient.get('/admin/announcements');
  return res.data.data;
}

export async function createAdminAnnouncement(payload: Record<string, unknown>): Promise<void> {
  await apiClient.post('/admin/announcements', payload);
}

export async function updateAdminAnnouncement(id: string, payload: Record<string, unknown>): Promise<void> {
  await apiClient.put(`/admin/announcements/${id}`, payload);
}

export async function deleteAdminAnnouncement(id: string): Promise<void> {
  await apiClient.delete(`/admin/announcements/${id}`);
}

export async function withdrawAdminOffer(id: string): Promise<void> {
  await apiClient.delete(`/admin/offers/${id}`);
}

export async function deleteAdminEnquiry(id: string): Promise<void> {
  await apiClient.delete(`/admin/enquiries/${id}`);
}

export async function toggleAdminAnnouncement(id: string): Promise<void> {
  await apiClient.patch(`/admin/announcements/${id}/toggle`);
}

export async function fetchActiveAnnouncements(): Promise<Array<{ id: string; title: string; message: string; priority: string; targetRoles: string[]; createdAt: string }>> {
  const res = await apiClient.get('/announcements/active');
  return res.data.data;
}

export async function fetchAdminReportsSummary(): Promise<Record<string, unknown>> {
  const res = await apiClient.get('/admin/reports-summary');
  return res.data.data;
}

export async function fetchAdminActivityLogs(): Promise<Array<{ id: string; actorRole: string; action: string; entityType: string; details: string; createdAt: string }>> {
  const res = await apiClient.get('/admin/activity-logs');
  return res.data.data;
}

export async function fetchAdminSystemHealth(): Promise<Record<string, unknown>> {
  const res = await apiClient.get('/admin/system-health');
  return res.data.data;
}

export async function fetchAdminSettings(): Promise<Array<{ id: string; key: string; value: string; description: string }>> {
  const res = await apiClient.get('/admin/settings');
  return res.data.data;
}

export async function saveAdminSetting(payload: { key: string; value: string; description: string }): Promise<void> {
  await apiClient.put('/admin/settings', payload);
}
