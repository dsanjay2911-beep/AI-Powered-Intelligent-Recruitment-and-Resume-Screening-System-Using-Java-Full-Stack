import { apiClient } from './api';
import { ApiResponse } from '../types/api';
import { ResumeItem } from '../types/portal';

export async function fetchMyResumes(): Promise<ResumeItem[]> {
  const res = await apiClient.get<ApiResponse<ResumeItem[]>>('/resumes/me');
  return res.data.data;
}

export async function fetchRecruiterResumes(): Promise<ResumeItem[]> {
  const res = await apiClient.get<ApiResponse<ResumeItem[]>>('/resumes/recruiter');
  return res.data.data;
}

export async function uploadCandidateResume(file: File, title?: string): Promise<ResumeItem> {
  const form = new FormData();
  form.append('file', file);
  if (title) form.append('title', title);
  const res = await apiClient.post<ApiResponse<ResumeItem>>('/resumes/upload', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return res.data.data;
}

export async function replaceResumeVersion(resumeId: string, file: File, title?: string): Promise<ResumeItem> {
  const form = new FormData();
  form.append('file', file);
  if (title) form.append('title', title);
  const res = await apiClient.post<ApiResponse<ResumeItem>>(`/resumes/${resumeId}/versions`, form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return res.data.data;
}

export async function bulkUploadResumes(
  files: File[],
  jobId?: string,
  submissionReference?: string
): Promise<Array<{ fileName: string; success: boolean; resumeId?: string; message: string }>> {
  const form = new FormData();
  files.forEach((f) => form.append('files', f));
  if (jobId) form.append('jobId', jobId);
  if (submissionReference) form.append('submissionReference', submissionReference);
  const res = await apiClient.post<ApiResponse<Array<{ fileName: string; success: boolean; resumeId?: string; message: string }>>>(
    '/resumes/bulk-upload',
    form,
    { headers: { 'Content-Type': 'multipart/form-data' } }
  );
  return res.data.data;
}

export async function setDefaultResume(id: string): Promise<ResumeItem> {
  const res = await apiClient.patch<ApiResponse<ResumeItem>>(`/resumes/${id}/default`);
  return res.data.data;
}

export async function deleteResume(id: string): Promise<void> {
  await apiClient.delete(`/resumes/${id}`);
}

export async function downloadResumeBlob(id: string, mode: 'preview' | 'download' = 'download'): Promise<Blob> {
  const res = await apiClient.get(`/resumes/${id}/${mode}`, { responseType: 'blob' });
  return res.data as Blob;
}
