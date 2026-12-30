import { useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { RefreshCw } from 'lucide-react';
import { fetchAdminAnalytics } from '../../services/adminService';
import { PageHeader } from '../../components/ui/PageHeader';
import { LoadingState } from '../../components/ui/LoadingState';
import { ErrorState } from '../../components/ui/ErrorState';

const COLORS = ['#3659E3', '#7C3AED', '#0D9488', '#16A34A', '#F59E0B', '#DC2626', '#64748B'];

export function AdminAnalyticsPage() {
  const [data, setData] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = () => {
    setLoading(true);
    setError(null);
    fetchAdminAnalytics()
      .then(setData)
      .catch(() => setError('Unable to load recruitment analytics.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  if (loading) return <LoadingState message="Loading recruitment analytics..." />;
  if (error || !data) return <ErrorState message={error || 'No analytics data'} onRetry={load} />;

  const candidateTrend = (data.candidateRegistrationTrend as Array<{ date: string; count: number }>) || [];
  const appTrend = (data.applicationTrend as Array<{ date: string; count: number }>) || [];
  const statusDist = ((data.statusDistribution as Array<{ name: string; value: number }>) || []).filter((s) => s.value > 0);
  const catAnalytics = (data.categoryAnalytics as Array<{ name: string; jobs: number }>) || [];
  const funnel = (data.funnel as Record<string, number>) || {};

  return (
    <div className="space-y-5">
      <PageHeader
        title="Recruitment Analytics"
        subtitle="Live MongoDB-aggregated trends, funnel conversions, and category distribution."
        actions={
          <button
            type="button"
            onClick={load}
            className="inline-flex items-center gap-2 rounded-lg border border-line bg-white px-3.5 py-2 text-sm font-medium text-ink hover:bg-slate-50"
          >
            <RefreshCw className="h-4 w-4" /> Refresh
          </button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
        {[
          { label: 'Applications', value: funnel.applications ?? 0, color: 'text-enterprise-blue' },
          { label: 'Interviewed', value: funnel.interviewed ?? 0, color: 'text-ai-purple' },
          { label: 'Offered', value: funnel.offered ?? 0, color: 'text-amber-600' },
          { label: 'Hired', value: funnel.hired ?? 0, color: 'text-emerald-600' },
          { label: 'Interview Conv.', value: `${funnel.interviewConversionRate ?? 0}%`, color: 'text-teal-600' },
          { label: 'Offer Accept.', value: `${funnel.offerAcceptanceRate ?? 0}%`, color: 'text-indigo-600' },
        ].map((item) => (
          <div key={item.label} className="rounded-xl border border-line bg-white p-4 shadow-sm">
            <p className="text-xs font-medium text-muted">{item.label}</p>
            <p className={`mt-1 text-2xl font-bold ${item.color}`}>{item.value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-xl border border-line bg-white p-5 shadow-sm">
          <h3 className="mb-3 text-sm font-semibold text-ink">Application Trend</h3>
          {appTrend.length === 0 ? (
            <p className="py-12 text-center text-sm text-muted">No application dates recorded yet.</p>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={appTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Line type="monotone" dataKey="count" stroke="#3659E3" strokeWidth={2.5} dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="rounded-xl border border-line bg-white p-5 shadow-sm">
          <h3 className="mb-3 text-sm font-semibold text-ink">Candidate Registration Trend</h3>
          {candidateTrend.length === 0 ? (
            <p className="py-12 text-center text-sm text-muted">No candidate registration history yet.</p>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={candidateTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#7C3AED" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="rounded-xl border border-line bg-white p-5 shadow-sm">
          <h3 className="mb-3 text-sm font-semibold text-ink">Application Status Distribution</h3>
          {statusDist.length === 0 ? (
            <p className="py-12 text-center text-sm text-muted">No applications available.</p>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={statusDist} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={3}>
                    {statusDist.map((entry, idx) => (
                      <Cell key={entry.name} fill={COLORS[idx % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="rounded-xl border border-line bg-white p-5 shadow-sm">
          <h3 className="mb-3 text-sm font-semibold text-ink">Jobs by Category</h3>
          {catAnalytics.length === 0 ? (
            <p className="py-12 text-center text-sm text-muted">No jobs categorized yet.</p>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={catAnalytics} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11 }} />
                  <YAxis dataKey="name" type="category" width={130} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="jobs" fill="#0D9488" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
