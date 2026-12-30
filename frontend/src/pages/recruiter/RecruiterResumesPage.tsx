import { ChangeEvent, useEffect, useState } from 'react';
import { Download, Eye, FileText, Upload } from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { getApiErrorMessage } from '../../services/api';
import { bulkUploadResumes, downloadResumeBlob, fetchRecruiterResumes } from '../../services/resumeService';
import { ResumeItem } from '../../types/portal';

export function RecruiterResumesPage() {
  const [resumes, setResumes] = useState<ResumeItem[]>([]);
  const [uploadResults, setUploadResults] = useState<Array<{ fileName: string; success: boolean; message: string }>>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = () => {
    setLoading(true);
    fetchRecruiterResumes().then(setResumes).catch((err) => setError(getApiErrorMessage(err))).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleBulkUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setError(null);
    try {
      const results = await bulkUploadResumes(files);
      setUploadResults(results);
      load();
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      e.target.value = '';
    }
  };

  const openFile = async (r: ResumeItem, mode: 'preview' | 'download') => {
    const blob = await downloadResumeBlob(r.id, mode);
    const url = URL.createObjectURL(blob);
    if (mode === 'preview') window.open(url, '_blank', 'noopener,noreferrer');
    else {
      const a = document.createElement('a'); a.href = url; a.download = r.originalFileName; a.click();
    }
  };

  return (
    <div className="space-y-6">
      <div className="premium-banner relative overflow-hidden rounded-3xl p-7 text-white shadow-lg">
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-blue-100">
              {resumes.length} Stored Resumes
            </span>
            <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight sm:text-3xl">Resume Repository</h1>
            <p className="mt-1 text-sm text-slate-200">Secure access to authorized application resumes and consented bulk uploads.</p>
          </div>
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-white px-4 py-2 text-xs font-bold text-ink shadow-sm transition hover:bg-slate-100">
            <Upload className="h-4 w-4 text-enterprise-blue" /> Bulk Upload
            <input type="file" multiple accept=".pdf,.docx" className="hidden" onChange={(e) => void handleBulkUpload(e)} />
          </label>
        </div>
      </div>

      {error && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      {uploadResults.length > 0 && (
        <Card className="space-y-2">
          <h2 className="text-sm font-bold text-navy">Bulk Upload Results</h2>
          {uploadResults.map((res, idx) => (
            <div key={idx} className="flex items-center justify-between text-xs">
              <span className="font-medium text-navy">{res.fileName}</span>
              <Badge variant={res.success ? 'success' : 'danger'}>{res.message}</Badge>
            </div>
          ))}
        </Card>
      )}

      {loading ? (
        <LoadingSpinner label="Loading repository..." />
      ) : resumes.length === 0 ? (
        <EmptyState title="No resumes available" description="Resumes from applicants or authorized uploads will appear here." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {resumes.map((r) => (
            <Card key={r.id} className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <FileText className="h-5 w-5 shrink-0 text-indigo-brand" />
                <div className="min-w-0">
                  <p className="truncate font-bold text-navy">{r.title}</p>
                  <p className="truncate text-xs text-slate-500">{r.originalFileName} • {r.processingStatus}</p>
                </div>
              </div>
              <div className="flex gap-1.5">
                <Button size="sm" variant="secondary" onClick={() => void openFile(r, 'preview')}><Eye className="h-3.5 w-3.5" /></Button>
                <Button size="sm" variant="secondary" onClick={() => void openFile(r, 'download')}><Download className="h-3.5 w-3.5" /></Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
