import { useEffect, useState } from 'react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { getApiErrorMessage } from '../../services/api';
import { fetchRecruiterApplications, updateApplicationStatus } from '../../services/applicationService';
import { ApplicationItem, ApplicationStatus } from '../../types/portal';

const COLUMNS: ApplicationStatus[] = [
  'APPLIED',
  'UNDER_REVIEW',
  'SHORTLISTED',
  'INTERVIEW_SCHEDULED',
  'INTERVIEW_COMPLETED',
  'SELECTED',
  'REJECTED',
];

export function RecruiterPipelinePage() {
  const [apps, setApps] = useState<ApplicationItem[]>([]);
  const [view, setView] = useState<'kanban' | 'table'>('kanban');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = () => {
    setLoading(true);
    fetchRecruiterApplications().then(setApps).catch((err) => setError(getApiErrorMessage(err))).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const move = async (app: ApplicationItem, nextStatus: ApplicationStatus) => {
    setError(null);
    try {
      await updateApplicationStatus(app.id, nextStatus, `Moved to ${nextStatus.replace(/_/g, ' ')} by Recruiter`);
      load();
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <div className="premium-banner relative overflow-hidden rounded-3xl p-7 text-white shadow-lg">
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-blue-100">
              {apps.length} Applications in Pipeline
            </span>
            <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight sm:text-3xl">Recruitment Pipeline</h1>
            <p className="mt-1 text-sm text-slate-200">Move any candidate directly to any stage — synced immediately with MongoDB.</p>
          </div>
          <div className="flex gap-2">
            <Button size="sm" variant={view === 'kanban' ? 'secondary' : 'ghost'} className={view === 'kanban' ? '' : 'text-white hover:bg-white/15 hover:text-white'} onClick={() => setView('kanban')}>Kanban</Button>
            <Button size="sm" variant={view === 'table' ? 'secondary' : 'ghost'} className={view === 'table' ? '' : 'text-white hover:bg-white/15 hover:text-white'} onClick={() => setView('table')}>Table</Button>
          </div>
        </div>
      </div>

      {error && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      {loading ? (
        <LoadingSpinner label="Loading pipeline..." />
      ) : view === 'kanban' ? (
        <div className="flex gap-4 overflow-x-auto pb-4">
          {COLUMNS.map((col) => {
            const colApps = apps.filter((a) => a.status === col);
            return (
              <div key={col} className="w-72 shrink-0 rounded-2xl border border-slate-200 bg-slate-50 p-3">
                <div className="mb-3 flex items-center justify-between px-1">
                  <span className="text-xs font-bold text-navy">{col.replace('_', ' ')}</span>
                  <Badge variant="neutral">{colApps.length}</Badge>
                </div>
                <div className="space-y-2.5">
                  {colApps.map((app) => (
                    <Card key={app.id} className="space-y-2 p-3.5">
                      <p className="text-sm font-bold text-navy">{app.candidateName || 'Candidate'}</p>
                      <p className="text-xs text-slate-500">{app.jobTitle}</p>
                      <select
                        value={app.status}
                        onChange={(e) => void move(app, e.target.value as ApplicationStatus)}
                        className="mt-1 w-full rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-semibold text-enterprise-blue"
                      >
                        {COLUMNS.map((s) => (
                          <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>
                        ))}
                      </select>
                    </Card>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Candidate</th>
                <th className="px-4 py-3">Job</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Next Stage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {apps.map((app) => (
                <tr key={app.id}>
                  <td className="px-4 py-3 font-semibold text-navy">{app.candidateName || 'Candidate'}</td>
                  <td className="px-4 py-3 text-slate-600">{app.jobTitle}</td>
                  <td className="px-4 py-3"><Badge variant="indigo">{app.status.replace('_', ' ')}</Badge></td>
                  <td className="px-4 py-3">
                    <select
                      value={app.status}
                      onChange={(e) => void move(app, e.target.value as ApplicationStatus)}
                      className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-enterprise-blue"
                    >
                      {COLUMNS.map((s) => (
                        <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
