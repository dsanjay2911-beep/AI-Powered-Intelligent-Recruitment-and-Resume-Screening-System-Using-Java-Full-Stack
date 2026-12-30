import { useEffect, useState } from 'react';
import { Activity, Briefcase, Info, Mail, Users } from 'lucide-react';
import { DashboardEntryLayout } from '../../layouts/DashboardEntryLayout';
import { Card } from '../../components/ui/Card';
import { ErrorState } from '../../components/ui/ErrorState';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { getApiErrorMessage } from '../../services/api';
import { fetchAdminEntry } from '../../services/authService';
import { DashboardEntry } from '../../types/auth';

export function AdminDashboardEntry() {
  const [data, setData] = useState<DashboardEntry | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchAdminEntry()
      .then(setData)
      .catch((err) => setError(getApiErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardEntryLayout
      title={`Welcome, ${data?.user.fullName || 'Admin'}`}
      subtitle="Admin Portal entry page (Phase 02)"
      roleLabel="ADMIN"
    >
      {loading ? (
        <LoadingSpinner label="Loading admin dashboard..." />
      ) : error ? (
        <ErrorState message={error} />
      ) : data ? (
        <div className="space-y-6">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <Card className="flex items-center gap-3.5">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-brand">
                <Users className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500">Total Users</p>
                <p className="text-xl font-extrabold text-navy">{String(data.summary.totalUsers ?? 0)}</p>
              </div>
            </Card>
            <Card className="flex items-center gap-3.5">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-50 text-ai-purple">
                <Briefcase className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500">Total Jobs</p>
                <p className="text-xl font-extrabold text-navy">{String(data.summary.totalJobs ?? 0)}</p>
              </div>
            </Card>
            <Card className="flex items-center gap-3.5">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-50 text-cyan-700">
                <Mail className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500">Enquiries</p>
                <p className="text-xl font-extrabold text-navy">{String(data.summary.totalEnquiries ?? 0)}</p>
              </div>
            </Card>
            <Card className="flex items-center gap-3.5">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-success">
                <Activity className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500">System Health</p>
                <p className="text-lg font-extrabold text-navy">{String(data.summary.systemStatus ?? 'UNKNOWN')}</p>
              </div>
            </Card>
          </div>

          <Card className="border-indigo-100 bg-indigo-50/50">
            <div className="flex items-start gap-3">
              <Info className="mt-0.5 h-5 w-5 shrink-0 text-indigo-brand" />
              <p className="text-sm text-slate-700">{data.note}</p>
            </div>
          </Card>
        </div>
      ) : null}
    </DashboardEntryLayout>
  );
}
