import { useEffect, useState } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Download } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { exportReportCsv, fetchRecruitmentReport, RecruitmentReport } from '../../services/reportService';

export function RecruiterReportsPage() {
  const [report, setReport] = useState<RecruitmentReport | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRecruitmentReport().then(setReport).catch(() => setReport(null)).finally(() => setLoading(false));
  }, []);

  const handleExport = async () => {
    const blob = await exportReportCsv();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'talentiq-recruitment-report.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) return <LoadingSpinner label="Generating recruitment reports..." />;

  return (
    <div className="space-y-6">
      <div className="premium-banner relative overflow-hidden rounded-3xl p-7 text-white shadow-lg">
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-blue-100">
              Live Analytics
            </span>
            <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight sm:text-3xl">Recruitment Reports</h1>
            <p className="mt-1 text-sm text-slate-200">Live MongoDB-aggregated metrics, skill demand charts, and formula-safe CSV export.</p>
          </div>
          <Button variant="secondary" onClick={() => void handleExport()}>
            <Download className="h-4 w-4" /> Export CSV
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <h2 className="mb-4 font-bold text-navy">Top Required Skill Demand</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={report?.skillDemand || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="skill" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" fill="#7C3AED" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <h2 className="mb-4 font-bold text-navy">Job-wise Applications</h2>
          <div className="space-y-2 text-sm">
            {(report?.jobWiseApplications || []).map((row) => (
              <div key={row.jobId} className="flex items-center justify-between border-b border-slate-100 py-2">
                <span className="font-medium text-navy">{row.title}</span>
                <span className="font-bold text-indigo-brand">{row.applications}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
