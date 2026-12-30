import { useEffect, useState } from 'react';
import { Activity, Sparkles } from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Card } from '../../components/ui/Card';
import { ErrorState } from '../../components/ui/ErrorState';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { getApiErrorMessage } from '../../services/api';
import { fetchAdminAiEvaluation, fetchAdminAiModels } from '../../services/adminService';

export function AdminAiMonitoringPage() {
  const [models, setModels] = useState<Record<string, unknown> | null>(null);
  const [evaluation, setEvaluation] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([fetchAdminAiModels(), fetchAdminAiEvaluation()])
      .then(([m, e]) => { setModels(m); setEvaluation(e); })
      .catch((err) => setError(getApiErrorMessage(err, 'FastAPI AI service is unreachable.')))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner label="Loading AI monitoring & evaluation metrics..." />;
  if (error) return <ErrorState message={error} />;

  const metrics = (evaluation?.metrics || {}) as Record<string, number>;

  return (
    <div className="space-y-6">
      <div className="premium-banner relative overflow-hidden rounded-3xl p-7 text-white shadow-lg">
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-purple-100">
              <Activity className="h-3.5 w-3.5" /> Real Evaluation Artifacts
            </span>
            <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight sm:text-3xl">AI Monitoring &amp; Model Health</h1>
            <p className="mt-1 text-sm text-slate-200">Live FastAPI model readiness, version metadata, and honest held-out evaluation metrics.</p>
          </div>
        </div>
      </div>

      <Card className="space-y-2">
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-ai-purple" />
          <h2 className="font-bold text-navy">{String(models?.model_name || 'Resume Classifier')}</h2>
          <Badge variant="success">{String(models?.classifier_status || 'READY')}</Badge>
        </div>
        <p className="text-sm text-slate-600">
          Algorithm: <strong>{String(models?.algorithm || '')}</strong> • Version: <strong>{String(models?.model_version || '')}</strong>
        </p>
        <p className="text-xs text-slate-500">
          Dataset size: {String(evaluation?.dataset_size ?? 0)} (train={String(evaluation?.training_samples ?? 0)}, test={String(evaluation?.testing_samples ?? 0)})
        </p>
        <p className="text-xs text-amber-700">{String(evaluation?.limitations || '')}</p>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Accuracy (Synthetic)', value: metrics.accuracy },
          { label: 'Precision (Weighted)', value: metrics.precision_weighted },
          { label: 'Recall (Weighted)', value: metrics.recall_weighted },
          { label: 'F1 Score (Weighted)', value: metrics.f1_weighted },
        ].map((m) => (
          <Card key={m.label}>
            <p className="text-xs font-medium text-slate-500">{m.label}</p>
            <p className="mt-1 text-2xl font-extrabold text-navy">
              {m.value !== undefined ? `${(m.value * 100).toFixed(1)}%` : 'N/A'}
            </p>
          </Card>
        ))}
      </div>
    </div>
  );
}
