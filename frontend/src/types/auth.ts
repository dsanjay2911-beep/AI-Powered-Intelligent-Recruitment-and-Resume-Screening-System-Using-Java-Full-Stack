export type Role = 'ADMIN' | 'RECRUITER' | 'CANDIDATE';

export interface UserSummary {
  id: string;
  fullName: string;
  email: string;
  mobile: string;
  companyName?: string;
  role: Role;
  status: 'ACTIVE' | 'DISABLED';
  createdAt: string;
}

export interface AuthResponse {
  accessToken: string;
  tokenType: string;
  expiresInMs: number;
  user: UserSummary;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  fullName: string;
  email: string;
  mobile: string;
  password: string;
  confirmPassword: string;
  acceptedTerms: boolean;
}

export interface DashboardEntry {
  user: UserSummary;
  summary: Record<string, string | number | boolean>;
  note: string;
}
