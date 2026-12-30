import { Link } from 'react-router-dom';
import { Briefcase, Calendar, MapPin } from 'lucide-react';
import { JobCardItem } from '../../types/job';
import {
  formatEmploymentType,
  formatExperience,
  formatShortDate,
  getCompanyInitials,
} from '../../utils/formatters';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';

interface JobCardProps {
  job: JobCardItem;
  onSaveClick?: (job: JobCardItem) => void;
  onApplyClick?: (job: JobCardItem) => void;
}

export function JobCard({ job, onSaveClick, onApplyClick }: JobCardProps) {
  return (
    <article className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md">
      <div className="flex items-start gap-3.5">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-sm font-bold text-indigo-brand">
          {getCompanyInitials(job.companyName)}
        </div>
        <div className="min-w-0 flex-1">
          <Link
            to={`/jobs/${job.id}`}
            className="block truncate text-base font-bold text-navy transition hover:text-indigo-brand"
          >
            {job.title}
          </Link>
          <p className="truncate text-sm font-medium text-slate-500">{job.companyName}</p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-600">
        <span className="inline-flex items-center gap-1">
          <MapPin className="h-3.5 w-3.5 text-slate-400" />
          {job.location}
        </span>
        <span className="inline-flex items-center gap-1">
          <Briefcase className="h-3.5 w-3.5 text-slate-400" />
          {formatExperience(job.minimumExperience, job.maximumExperience)}
        </span>
        <span className="inline-flex items-center gap-1">
          <Calendar className="h-3.5 w-3.5 text-slate-400" />
          {formatShortDate(job.publishedAt)}
        </span>
      </div>

      <div className="mt-3">
        <Badge variant="indigo">{formatEmploymentType(job.employmentType)}</Badge>
      </div>

      <div className="mt-4 flex flex-wrap gap-1.5">
        {job.requiredSkills.slice(0, 4).map((skill) => (
          <span
            key={skill}
            className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700"
          >
            {skill}
          </span>
        ))}
        {job.requiredSkills.length > 4 && (
          <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-500">
            +{job.requiredSkills.length - 4}
          </span>
        )}
      </div>

      <div className="mt-auto flex flex-wrap items-center gap-2 pt-5">
        <Link to={`/jobs/${job.id}`} className="flex-1">
          <Button variant="secondary" size="sm" className="w-full">
            View Details
          </Button>
        </Link>
        {onSaveClick && (
          <Button variant="ghost" size="sm" onClick={() => onSaveClick(job)}>
            Save
          </Button>
        )}
        {onApplyClick && (
          <Button size="sm" onClick={() => onApplyClick(job)}>
            Apply Now
          </Button>
        )}
      </div>
    </article>
  );
}
