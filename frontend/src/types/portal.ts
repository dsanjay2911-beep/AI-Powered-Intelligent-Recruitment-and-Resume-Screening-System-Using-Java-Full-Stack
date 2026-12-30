export interface EducationEntry {
  id: string;
  institution: string;
  degree: string;
  specialization: string;
  startYear: string;
  endYear: string;
  grade?: string;
}

export interface ExperienceEntry {
  id: string;
  companyName: string;
  jobTitle: string;
  employmentType: string;
  startDate: string;
  endDate?: string;
  currentlyWorking: boolean;
  responsibilities: string;
}

export interface ProjectEntry {
  id: string;
  title: string;
  description: string;
  technologies: string[];
  projectUrl?: string;
}

export interface CertificationEntry {
  id: string;
  name: string;
  issuingOrganization: string;
  issueDate: string;
  credentialUrl?: string;
}

export interface CandidateProfile {
  id?: string;
  userId?: string;
  fullName: string;
  email: string;
  mobile: string;
  headline?: string;
  location?: string;
  summary?: string;
  skills: string[];
  education: EducationEntry[];
  experience: ExperienceEntry[];
  projects: ProjectEntry[];
  certifications: CertificationEntry[];
  githubUrl?: string;
  linkedinUrl?: string;
  portfolioUrl?: string;
  emailNotificationsEnabled?: boolean;
  applicationAlertsEnabled?: boolean;
}

export interface ResumeItem {
  id: string;
  ownerUserId?: string;
  submissionReference?: string;
  jobId?: string;
  title: string;
  originalFileName: string;
  contentType: string;
  fileSize: number;
  version: number;
  default: boolean;
  processingStatus: 'NOT_ANALYZED' | 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
  createdAt: string;
}

export type ApplicationStatus =
  | 'APPLIED'
  | 'UNDER_REVIEW'
  | 'SHORTLISTED'
  | 'INTERVIEW_SCHEDULED'
  | 'INTERVIEW_COMPLETED'
  | 'SELECTED'
  | 'REJECTED'
  | 'WITHDRAWN';

export interface ApplicationItem {
  id: string;
  candidateId?: string;
  candidateName?: string;
  candidateEmail?: string;
  jobId: string;
  jobTitle: string;
  companyName: string;
  location?: string;
  submittedResumeId: string;
  submittedResumeFileName: string;
  coverLetter?: string;
  status: ApplicationStatus;
  shortlistReason?: string;
  shortlistedAt?: string;
  shortlistedBy?: string;
  finalDecisionReason?: string;
  withdrawalReason?: string;
  privateNotes?: Array<{ authorName: string; note: string; createdAt: string }>;
  appliedAt: string;
  updatedAt: string;
}

export interface ApplicationHistoryItem {
  id: string;
  applicationId: string;
  previousStatus?: ApplicationStatus;
  newStatus: ApplicationStatus;
  changedByName: string;
  reason?: string;
  changedAt: string;
}

export interface InterviewItem {
  id: string;
  applicationId: string;
  jobId: string;
  jobTitle: string;
  companyName: string;
  candidateId?: string;
  candidateName?: string;
  title: string;
  scheduledAt: string;
  durationMinutes: number;
  mode: 'ONLINE' | 'IN_PERSON' | 'TELEPHONE';
  meetingInformation: string;
  candidateInstructions?: string;
  status: 'SCHEDULED' | 'RESCHEDULED' | 'COMPLETED' | 'CANCELLED';
  cancellationReason?: string;
  feedback?: {
    technicalKnowledge?: number;
    problemSolving?: number;
    communication?: number;
    relevantExperience?: number;
    strengths?: string;
    areasForImprovement?: string;
    comments?: string;
    recommendation?: string;
    submittedBy?: string;
    submittedAt?: string;
  };
}

export interface NotificationItem {
  id: string;
  type: string;
  title: string;
  message: string;
  relatedEntityType?: string;
  relatedEntityId?: string;
  read: boolean;
  createdAt: string;
}

export interface AiPendingResponse {
  status: string;
  feature: string;
  entityId?: string | null;
  available: boolean;
  message: string;
}
