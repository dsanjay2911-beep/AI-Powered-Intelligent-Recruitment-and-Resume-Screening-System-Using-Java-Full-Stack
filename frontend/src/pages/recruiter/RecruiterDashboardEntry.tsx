import { useEffect, useState } from 'react';
import { Briefcase, Info, Layers } from 'lucide-react';
import { DashboardEntryLayout } from '../../layouts/DashboardEntryLayout';
import { Card } from '../../components/ui/Card';
import { ErrorState } from '../../components/ui/ErrorState';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { getApiErrorMessage } from '../../services/api';
import { fetchRecruiterEntry } from '../../services/authService';
import { DashboardEntry } from '../../types/auth';

export function RecruiterDashboardEntry() {
  const [data, setData] = useState<DashboardEntry | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchRecruiterEntry()
      .then(setData)
      .catch((err) => setError(getApiErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardEntryLayout
      title={`Welcome, ${data?.user.fullName || 'Recruiter'}`}
      subtitle="Recruiter Portal entry page (Phase 02)"
      roleLabel="RECRUITER"
    >
      {loading ? (
        <LoadingSpinner label="Loading recruiter dashboard..." />
      ) : error ? (
        <ErrorState message={error} />
      ) : data ? (
        <div className="space-y-6">
          <div className="grid gap-5 sm:grid-cols-2">
            <Card className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-brand">
                <Layers className="h-6 w-6" />
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500">Total Jobs in Database</p>
                <p className="text-xl font-extrabold text-navy">
                  {String(data.summary.totalJobsInSystem ?? 0)}
                </p>
              </div>
            </Card>
            <Card className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-success">
                <Briefcase className="h-6 w-6" />
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500">Active Published Jobs</p>
                <p className="text-xl font-extrabold text-navy">
                  {String(data.summary.activePublishedJobs ?? 0)}
                </p>
              </div>
            </Card>
          </div>

          <Card className="border-purple-100 bg-purple-50/50">
            <div className="flex items-start gap-3">
              <Info className="mt-0.5 h-5 w-5 shrink-0 text-ai-purple" />
              <p className="text-sm text-slate-700">{data.note}</p>
            </div>
          </Card>
        </div>
      ) : null}
    </DashboardEntryLayout>
  );
}
