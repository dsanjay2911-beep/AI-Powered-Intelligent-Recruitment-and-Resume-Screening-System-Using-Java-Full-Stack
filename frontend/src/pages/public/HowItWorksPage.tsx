import { ArrowRight } from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Card } from '../../components/ui/Card';

const candidateFlow = [
  'Registration',
  'Profile',
  'Resume Upload',
  'Job Search',
  'Application',
  'Interview',
  'Final Status',
];

const recruiterFlow = [
  'Login',
  'Job Posting',
  'Applications',
  'Resume Review',
  'AI Assistance',
  'Interview',
  'Human Decision',
];

export function HowItWorksPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-14 sm:px-6 lg:px-8">
      <div>
        <Badge variant="cyan">Platform Workflow</Badge>
        <h1 className="mt-3 text-3xl font-extrabold text-navy sm:text-4xl">How TalentIQ AI Works</h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-600">
          Clear, step-by-step journeys designed for both candidates and recruiters.
        </p>
      </div>

      <Card>
        <h2 className="text-xl font-bold text-navy">Candidate Journey</h2>
        <div className="mt-5 flex flex-wrap items-center gap-2">
          {candidateFlow.map((step, index) => (
            <div key={step} className="flex items-center gap-2">
              <span className="rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-sm font-semibold text-indigo-brand">
                {index + 1}. {step}
              </span>
              {index < candidateFlow.length - 1 && <ArrowRight className="h-4 w-4 text-slate-400" />}
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <h2 className="text-xl font-bold text-navy">Recruiter Journey</h2>
        <div className="mt-5 flex flex-wrap items-center gap-2">
          {recruiterFlow.map((step, index) => (
            <div key={step} className="flex items-center gap-2">
              <span className="rounded-xl border border-purple-200 bg-purple-50 px-3.5 py-2 text-sm font-semibold text-ai-purple">
                {index + 1}. {step}
              </span>
              {index < recruiterFlow.length - 1 && <ArrowRight className="h-4 w-4 text-slate-400" />}
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
