import { apiClient } from './api';
import { ApiResponse } from '../types/api';

export interface ResumeAnalysisResult {
  success?: boolean;
  message?: string;
  modelVersion?: string;
  data?: {
    file_type: string;
    readable: boolean;
    warning?: string | null;
    sections_detected: string[];
    completeness_pct: number;
    skills: {
      skills: string[];
      negated_skills: string[];
      evidence: Array<{ skill: string; status: string; evidence: string }>;
      dictionary_version: string;
    };
    education: Array<{ summary: string; years: string[] }>;
    experience: {
      entries: string[];
      estimated_years: number | null;
      note: string;
    };
    classification: {
      available: boolean;
      predicted_category: string | null;
      confidence: number | null;
      probabilities: Array<{ category: string; probability: number }>;
      model_version: string | null;
      explanation: string;
    };
    improvement_suggestions: string[];
  };
}

export interface StoredAnalysisResponse {
  available: boolean;
  status?: string;
  message?: string;
  analysis?: {
    id: string;
    resumeId: string;
    status: string;
    extractedSkills: string[];
    predictedCategory: string | null;
    explanation: string | null;
    modelVersion: string | null;
    createdAt: string;
  };
}

export interface SkillGapResult {
  data: {
    matched_required_skills: string[];
    missing_or_unverified_required_skills: string[];
    matched_preferred_skills: string[];
    missing_or_unverified_preferred_skills: string[];
    additional_skills: string[];
    required_skill_coverage_pct: number | null;
    note: string;
    career_roadmap: Array<{
      stage: number;
      skill: string;
      type: string;
      objective: string;
      topics: string[];
      mini_project: string;
    }>;
  };
}

export interface JobMatchResult {
  data: {
    relevance_estimate: number;
    score_components: Record<string, number | null>;
    configured_weights: Record<string, number>;
    scoring_config_version: string;
    similarity_backend: string;
    skill_gap: SkillGapResult['data'];
    explanation: string;
  };
}

export interface JobRecommendationItem {
  job_id: string;
  title: string;
  company_name: string;
  location: string;
  employment_type: string;
  relevance_estimate: number;
  matched_skills: string[];
  missing_or_unverified_skills: string[];
  explanation: string;
  similarity_backend: string;
}

export async function analyzeResume(resumeId: string): Promise<ResumeAnalysisResult> {
  const res = await apiClient.post<ApiResponse<ResumeAnalysisResult>>(`/ai/resumes/${resumeId}/analyze`);
  return res.data.data;
}

export async function getLatestAnalysis(resumeId: string): Promise<StoredAnalysisResponse> {
  const res = await apiClient.get<ApiResponse<StoredAnalysisResponse>>(`/ai/resumes/${resumeId}/analysis`);
  return res.data.data;
}

export async function analyzeSkillGap(jobId: string, extractedSkills: string[]): Promise<SkillGapResult> {
  const res = await apiClient.post<ApiResponse<SkillGapResult>>('/ai/skill-gap', {
    jobId,
    extractedSkills,
  });
  return res.data.data;
}

export async function matchResumeToJob(
  jobId: string,
  resumeText: string,
  extractedSkills: string[]
): Promise<JobMatchResult> {
  const res = await apiClient.post<ApiResponse<JobMatchResult>>('/ai/matching', {
    jobId,
    resumeText,
    extractedSkills,
  });
  return res.data.data;
}

export async function getJobRecommendations(): Promise<{ data: JobRecommendationItem[] }> {
  const res = await apiClient.get<ApiResponse<{ data: JobRecommendationItem[] }>>('/ai/recommendations');
  return res.data.data;
}
