import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Briefcase, Info, UserCheck } from 'lucide-react';
import { DashboardEntryLayout } from '../../layouts/DashboardEntryLayout';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { ErrorState } from '../../components/ui/ErrorState';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { getApiErrorMessage } from '../../services/api';
import { fetchCandidateEntry } from '../../services/authService';
import { DashboardEntry } from '../../types/auth';

export function CandidateDashboardEntry() {
  const [data, setData] = useState<DashboardEntry | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchCandidateEntry()
      .then(setData)
      .catch((err) => setError(getApiErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardEntryLayout
      title={`Welcome, ${data?.user.fullName || 'Candidate'}`}
      subtitle="Candidate Portal entry page (Phase 02)"
      roleLabel="CANDIDATE"
    >
      {loading ? (
        <LoadingSpinner label="Loading candidate dashboard..." />
      ) : error ? (
        <ErrorState message={error} />
      ) : data ? (
        <div className="space-y-6">
          <div className="grid gap-5 sm:grid-cols-2">
            <Card className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-success">
                <UserCheck className="h-6 w-6" />
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500">Profile Initialized</p>
                <p className="text-xl font-extrabold text-navy">
                  {data.summary.profileInitialized ? 'Yes' : 'Pending'}
                </p>
              </div>
            </Card>
            <Card className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-brand">
                <Briefcase className="h-6 w-6" />
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500">Available Published Jobs</p>
                <p className="text-xl font-extrabold text-navy">
                  {String(data.summary.availablePublishedJobs ?? 0)}
                </p>
              </div>
            </Card>
          </div>

          <Card className="border-indigo-100 bg-indigo-50/50">
            <div className="flex items-start gap-3">
              <Info className="mt-0.5 h-5 w-5 shrink-0 text-indigo-brand" />
              <div className="space-y-3">
                <p className="text-sm text-slate-700">{data.note}</p>
                <Link to="/jobs">
                  <Button size="sm">
                    Browse Jobs
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </div>
          </Card>
        </div>
      ) : null}
    </DashboardEntryLayout>
  );
}
