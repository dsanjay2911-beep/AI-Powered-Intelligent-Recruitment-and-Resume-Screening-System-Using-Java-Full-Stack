import { apiClient } from './api';

export interface CollegeRecord {
  id: string;
  name: string;
  officialCode?: string;
  aisheCode?: string;
  collegeType?: string;
  universityId?: string;
  universityName?: string;
  autonomous?: boolean;
  state: string;
  district: string;
  city?: string;
  address?: string;
  postalCode?: string;
  website?: string;
  publicContact?: string;
  courses?: string[];
  verificationStatus: string;
  active: boolean;
  source?: string;
  sourceUrl?: string;
  lastVerifiedDate?: string;
}

export interface UniversityRecord {
  id: string;
  name: string;
  shortCode?: string;
  type?: string;
  state?: string;
  city?: string;
  website?: string;
  sourceUrl?: string;
  verificationStatus: string;
  active: boolean;
}

export async function fetchMasterColleges(params?: { state?: string; district?: string; q?: string }): Promise<CollegeRecord[]> {
  const res = await apiClient.get('/master/colleges', { params });
  return res.data.data;
}

export async function fetchMasterUniversities(): Promise<UniversityRecord[]> {
  const res = await apiClient.get('/master/universities');
  return res.data.data;
}

export async function fetchAdminColleges(): Promise<CollegeRecord[]> {
  const res = await apiClient.get('/admin/colleges');
  return res.data.data;
}

export async function createAdminCollege(payload: Partial<CollegeRecord>): Promise<CollegeRecord> {
  const res = await apiClient.post('/admin/colleges', payload);
  return res.data.data;
}

export async function updateAdminCollege(id: string, payload: Partial<CollegeRecord>): Promise<CollegeRecord> {
  const res = await apiClient.patch(`/admin/colleges/${id}`, payload);
  return res.data.data;
}

export async function deactivateAdminCollege(id: string): Promise<void> {
  await apiClient.delete(`/admin/colleges/${id}`);
}

export async function previewCollegeCsvImport(csvContent: string): Promise<{
  totalRows: number;
  validRows: Array<Record<string, unknown>>;
  invalidRows: Array<Record<string, unknown>>;
  duplicateRows: Array<Record<string, unknown>>;
}> {
  const res = await apiClient.post('/admin/colleges/import/preview', { csvContent });
  return res.data.data;
}

export async function confirmCollegeCsvImport(fileName: string, validRows: Array<Record<string, unknown>>): Promise<void> {
  await apiClient.post('/admin/colleges/import/confirm', { fileName, validRows });
}

export async function fetchCollegeExportCsv(): Promise<string> {
  const res = await apiClient.get('/admin/colleges/export', { responseType: 'text' });
  return res.data;
}

export async function fetchAdminUniversities(): Promise<UniversityRecord[]> {
  const res = await apiClient.get('/admin/universities');
  return res.data.data;
}

export async function createAdminUniversity(payload: Partial<UniversityRecord>): Promise<void> {
  await apiClient.post('/admin/universities', payload);
}

export async function fetchAdminCourses(): Promise<Array<Record<string, unknown>>> {
  const res = await apiClient.get('/admin/courses');
  return res.data.data;
}

export async function createAdminCourse(payload: Record<string, unknown>): Promise<void> {
  await apiClient.post('/admin/courses', payload);
}

export async function toggleAdminCourse(id: string): Promise<void> {
  await apiClient.patch(`/admin/courses/${id}/toggle`);
}

export async function fetchAdminCollegeRequests(): Promise<Array<Record<string, unknown>>> {
  const res = await apiClient.get('/admin/college-requests');
  return res.data.data;
}

export async function reviewAdminCollegeRequest(id: string, status: 'APPROVED' | 'REJECTED', reviewReason: string): Promise<void> {
  await apiClient.patch(`/admin/college-requests/${id}/review`, { status, reviewReason });
}

export async function fetchCollegeImportHistory(): Promise<Array<Record<string, unknown>>> {
  const res = await apiClient.get('/admin/college-import-history');
  return res.data.data;
}

export async function submitCandidateCollegeRequest(payload: Record<string, unknown>): Promise<void> {
  await apiClient.post('/candidate/college-requests', payload);
}

export async function fetchCandidateCollegeRequests(): Promise<Array<Record<string, unknown>>> {
  const res = await apiClient.get('/candidate/college-requests');
  return res.data.data;
}
