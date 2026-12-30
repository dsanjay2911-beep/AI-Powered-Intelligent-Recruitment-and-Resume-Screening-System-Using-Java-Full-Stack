import { EmploymentType } from '../types/job';
import { Role } from '../types/auth';

export function getDashboardPath(role: Role): string {
  switch (role) {
    case 'ADMIN':
      return '/admin/dashboard';
    case 'RECRUITER':
      return '/recruiter/dashboard';
    default:
      return '/candidate/dashboard';
  }
}

export function formatEmploymentType(type: EmploymentType): string {
  switch (type) {
    case 'FULL_TIME':
      return 'Full Time';
    case 'PART_TIME':
      return 'Part Time';
    case 'INTERNSHIP':
      return 'Internship';
    case 'CONTRACT':
      return 'Contract';
    default:
      return type;
  }
}

export function getCompanyInitials(companyName: string): string {
  return companyName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() || '')
    .join('');
}

export function formatExperience(min?: number, max?: number): string {
  const low = min ?? 0;
  if (max === undefined || max === null || max === low) {
    return low === 0 ? 'Fresher' : `${low}+ yrs`;
  }
  return `${low}–${max} yrs`;
}

export function formatSalary(min?: number, max?: number, currency = 'INR'): string | null {
  if (!min && !max) return null;
  const fmt = (val: number) => {
    if (currency === 'INR' && val >= 100000) {
      return `₹${(val / 100000).toFixed(1).replace(/\.0$/, '')}L`;
    }
    return `${currency} ${val.toLocaleString()}`;
  };
  if (min && max) return `${fmt(min)} – ${fmt(max)} / yr`;
  if (min) return `From ${fmt(min)} / yr`;
  return `Up to ${fmt(max!)} / yr`;
}

export function formatShortDate(dateValue?: string): string {
  if (!dateValue) return 'Unavailable';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return 'Unavailable';
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}
