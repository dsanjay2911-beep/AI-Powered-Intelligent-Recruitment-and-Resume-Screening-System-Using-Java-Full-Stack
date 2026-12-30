import { FormEvent, useEffect, useState } from 'react';
import { Calendar, CheckCircle2, Eye, MessageSquare, Pencil, Plus, X } from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { DetailModal } from '../../components/ui/DetailModal';
import { EmptyState } from '../../components/ui/EmptyState';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { getApiErrorMessage } from '../../services/api';
import { fetchRecruiterApplications } from '../../services/applicationService';
import {
  cancelInterview,
  completeInterview,
  fetchRecruiterInterviews,
  rescheduleInterview,
  scheduleInterview,
  submitInterviewFeedback,
} from '../../services/interviewService';
import { ApplicationItem, InterviewItem } from '../../types/portal';

export function RecruiterInterviewsPage() {
  const [interviews, setInterviews] = useState<InterviewItem[]>([]);
  const [shortlisted, setShortlisted] = useState<ApplicationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showSchedule, setShowSchedule] = useState(false);
  const [editTarget, setEditTarget] = useState<InterviewItem | null>(null);
  const [viewTarget, setViewTarget] = useState<InterviewItem | null>(null);
  const [feedbackTarget, setFeedbackTarget] = useState<InterviewItem | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [applicationId, setApplicationId] = useState('');
  const [title, setTitle] = useState('Technical Interview');
  const [dateTime, setDateTime] = useState('');
  const [durationMinutes, setDurationMinutes] = useState(45);
  const [mode, setMode] = useState<'ONLINE' | 'IN_PERSON' | 'TELEPHONE'>('ONLINE');
  const [meetingInformation, setMeetingInformation] = useState('');
  const [comments, setComments] = useState('');
  const [recommendation, setRecommendation] = useState('ADVANCE');

  const load = () => {
    setLoading(true);
    Promise.all([fetchRecruiterInterviews(), fetchRecruiterApplications({ status: 'SHORTLISTED' })])
      .then(([i, s]) => {
        setInterviews(i);
        setShortlisted(s);
        if (s[0] && !applicationId) setApplicationId(s[0].id);
      })
      .catch((err) => setError(getApiErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleSchedule = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await scheduleInterview({
        applicationId,
        title,
        scheduledAt: new Date(dateTime).toISOString(),
        durationMinutes,
        mode,
        meetingInformation,
      });
      setShowSchedule(false);
      load();
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  };

  const toLocalDateTimeInput = (iso: string) => {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };

  const openEdit = (iv: InterviewItem) => {
    setEditTarget(iv);
    setTitle(iv.title || 'Technical Interview');
    setMode(iv.mode || 'ONLINE');
    setDateTime(toLocalDateTimeInput(iv.scheduledAt));
    setDurationMinutes(iv.durationMinutes || 45);
    setMeetingInformation(iv.meetingInformation || '');
    setError(null);
  };

  const handleEditSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editTarget) return;
    setError(null);
    setNotice(null);
    try {
      await rescheduleInterview(editTarget.id, {
        title,
        mode,
        scheduledAt: new Date(dateTime).toISOString(),
        durationMinutes,
        meetingInformation,
      });
      setEditTarget(null);
      setNotice('Interview updated and candidate notified.');
      load();
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  };

  const handleFeedback = async (e: FormEvent) => {
    e.preventDefault();
    if (!feedbackTarget) return;
    try {
      await submitInterviewFeedback(feedbackTarget.id, {
        technicalKnowledge: 4,
        problemSolving: 4,
        communication: 4,
        relevantExperience: 4,
        comments,
        recommendation,
      });
      setFeedbackTarget(null);
      setComments('');
      load();
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <div className="premium-banner relative overflow-hidden rounded-3xl p-7 text-white shadow-lg">
        <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-purple-400/20 blur-2xl" />
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-purple-100">
              <Calendar className="h-3.5 w-3.5" /> {interviews.length} Interviews
            </span>
            <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight sm:text-3xl">Interview Management</h1>
            <p className="mt-1 text-sm text-slate-200">Schedule, complete, cancel, and record structured human-reviewed feedback.</p>
          </div>
          <Button variant="secondary" onClick={() => setShowSchedule(true)} disabled={shortlisted.length === 0}>
            <Plus className="h-4 w-4" /> Schedule Interview
          </Button>
        </div>
      </div>

      {notice && <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{notice}</div>}
      {error && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      {loading ? (
        <LoadingSpinner label="Loading interviews..." />
      ) : interviews.length === 0 ? (
        <EmptyState title="No interviews scheduled" description="Shortlist a candidate first, then schedule an interview." />
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {interviews.map((i) => {
            const accentBar =
              i.status === 'COMPLETED'
                ? 'from-emerald-500 to-teal-500'
                : i.status === 'CANCELLED'
                  ? 'from-rose-500 to-red-500'
                  : 'from-[#3659E3] via-[#7C3AED] to-[#06B6D4]';
            return (
              <div
                key={i.id}
                className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/85 bg-white shadow-[0_4px_16px_rgba(15,23,42,0.04)] transition-all duration-200 hover:-translate-y-1 hover:border-purple-300 hover:shadow-[0_14px_30px_rgba(124,58,237,0.1)]"
              >
                <div className={`h-1.5 w-full bg-gradient-to-r ${accentBar}`} />
                <div className="space-y-3.5 p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-purple-500 to-indigo-600 text-white shadow-sm">
                        <Calendar className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="text-base font-bold text-navy group-hover:text-ai-purple">{i.title}</h3>
                        <p className="text-xs font-medium text-slate-500">{i.candidateName} • {i.jobTitle}</p>
                      </div>
                    </div>
                    <Badge variant={i.status === 'COMPLETED' ? 'success' : i.status === 'CANCELLED' ? 'danger' : 'purple'}>
                      {i.status}
                    </Badge>
                  </div>
                  <div className="rounded-xl border border-slate-100 bg-slate-50/80 px-3.5 py-2.5 text-xs font-medium text-slate-700">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-indigo-brand" />
                      {new Date(i.scheduledAt).toLocaleString()} ({i.durationMinutes} min • {i.mode})
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-3">
                    <Button size="sm" variant="secondary" onClick={() => setViewTarget(i)}>
                      <Eye className="h-3.5 w-3.5" /> View
                    </Button>
                    <Button size="sm" variant="secondary" onClick={() => openEdit(i)}>
                      <Pencil className="h-3.5 w-3.5" /> Edit
                    </Button>
                    {(i.status === 'SCHEDULED' || i.status === 'RESCHEDULED') && (
                      <>
                        <Button size="sm" variant="secondary" onClick={() => void completeInterview(i.id).then(load).catch((err) => setError(getApiErrorMessage(err)))}>
                          <CheckCircle2 className="h-3.5 w-3.5" /> Complete
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => {
                          if (window.confirm(`Cancel interview "${i.title}"?`)) {
                            void cancelInterview(i.id, 'Cancelled by recruiter').then(load).catch((err) => setError(getApiErrorMessage(err)));
                          }
                        }}>Cancel</Button>
                      </>
                    )}
                    {i.status === 'COMPLETED' && (
                      <Button size="sm" variant="secondary" onClick={() => setFeedbackTarget(i)}>
                        <MessageSquare className="h-3.5 w-3.5" /> {i.feedback ? 'Update Feedback' : 'Add Feedback'}
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showSchedule && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <Card className="w-full max-w-md space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-navy">Schedule Interview</h2>
              <button type="button" onClick={() => setShowSchedule(false)}><X className="h-5 w-5 text-slate-400" /></button>
            </div>
            <form onSubmit={(e) => void handleSchedule(e)} className="space-y-3">
              <select value={applicationId} onChange={(e) => setApplicationId(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
                {shortlisted.map((s) => <option key={s.id} value={s.id}>{s.candidateName} — {s.jobTitle}</option>)}
              </select>
              <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Interview title" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              <input required type="datetime-local" value={dateTime} onChange={(e) => setDateTime(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              <div className="grid grid-cols-2 gap-3">
                <input type="number" min={15} max={240} value={durationMinutes} onChange={(e) => setDurationMinutes(Number(e.target.value))} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                <select value={mode} onChange={(e) => setMode(e.target.value as 'ONLINE' | 'IN_PERSON' | 'TELEPHONE')} className="rounded-lg border border-slate-300 px-3 py-2 text-sm">
                  <option value="ONLINE">Online</option>
                  <option value="IN_PERSON">In-person</option>
                  <option value="TELEPHONE">Telephone</option>
                </select>
              </div>
              <input required value={meetingInformation} onChange={(e) => setMeetingInformation(e.target.value)} placeholder="Meeting link / phone / room" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              <Button type="submit" className="w-full">Schedule</Button>
            </form>
          </Card>
        </div>
      )}

      {feedbackTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <Card className="w-full max-w-md space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-navy">Interview Feedback</h2>
              <button type="button" onClick={() => setFeedbackTarget(null)}><X className="h-5 w-5 text-slate-400" /></button>
            </div>
            <form onSubmit={(e) => void handleFeedback(e)} className="space-y-3">
              <textarea required rows={4} value={comments} onChange={(e) => setComments(e.target.value)} placeholder="Structured job-related comments..." className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              <select value={recommendation} onChange={(e) => setRecommendation(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
                <option value="ADVANCE">Recommend Advance</option>
                <option value="HOLD">Hold for Review</option>
                <option value="DO_NOT_ADVANCE">Do Not Advance</option>
              </select>
              <Button type="submit" className="w-full">Save Feedback</Button>
            </form>
          </Card>
        </div>
      )}

      <DetailModal
        open={Boolean(editTarget)}
        onClose={() => setEditTarget(null)}
        title="Edit / Reschedule Interview"
        subtitle={editTarget ? `${editTarget.candidateName} · ${editTarget.jobTitle}` : undefined}
        badge={editTarget?.status || 'SCHEDULED'}
        icon={<Pencil className="h-5 w-5 text-blue-100" />}
      >
        {editTarget && (
          <form onSubmit={(e) => void handleEditSubmit(e)} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                Interview Title
              </label>
              <input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Interview title"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                Date &amp; Time
              </label>
              <input
                required
                type="datetime-local"
                value={dateTime}
                onChange={(e) => setDateTime(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Duration (min)
                </label>
                <input
                  required
                  type="number"
                  min={15}
                  max={240}
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Mode
                </label>
                <select
                  value={mode}
                  onChange={(e) => setMode(e.target.value as 'ONLINE' | 'IN_PERSON' | 'TELEPHONE')}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm"
                >
                  <option value="ONLINE">Online</option>
                  <option value="IN_PERSON">In-person</option>
                  <option value="TELEPHONE">Telephone</option>
                </select>
              </div>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                Meeting Link / Phone / Location
              </label>
              <input
                required
                value={meetingInformation}
                onChange={(e) => setMeetingInformation(e.target.value)}
                placeholder="Meeting link / phone / room"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="secondary" onClick={() => setEditTarget(null)}>Cancel</Button>
              <Button type="submit">Save Changes</Button>
            </div>
          </form>
        )}
      </DetailModal>

      <DetailModal
        open={Boolean(viewTarget)}
        onClose={() => setViewTarget(null)}
        title={viewTarget?.title || 'Interview Details'}
        subtitle={viewTarget ? `${viewTarget.candidateName} · ${viewTarget.jobTitle}` : undefined}
        badge={viewTarget?.status || 'INTERVIEW'}
        icon={<Calendar className="h-5 w-5 text-blue-100" />}
      >
        {viewTarget && (
          <div className="space-y-4">
            <dl className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-100 bg-slate-50/80 p-4 text-xs sm:grid-cols-2">
              <div><dt className="text-slate-500">Candidate</dt><dd className="mt-0.5 font-semibold text-navy">{viewTarget.candidateName}</dd></div>
              <div><dt className="text-slate-500">Job Title</dt><dd className="mt-0.5 font-semibold text-navy">{viewTarget.jobTitle}</dd></div>
              <div><dt className="text-slate-500">Scheduled At</dt><dd className="mt-0.5 font-semibold text-navy">{new Date(viewTarget.scheduledAt).toLocaleString()}</dd></div>
              <div><dt className="text-slate-500">Duration &amp; Mode</dt><dd className="mt-0.5 font-semibold text-navy">{viewTarget.durationMinutes} min · {viewTarget.mode}</dd></div>
              <div className="sm:col-span-2"><dt className="text-slate-500">Meeting Info</dt><dd className="mt-0.5 font-semibold text-indigo-brand">{viewTarget.meetingInformation || '—'}</dd></div>
            </dl>
            {viewTarget.feedback && (
              <div className="rounded-2xl border border-slate-100 bg-white p-4 text-xs">
                <p className="font-semibold uppercase tracking-wide text-slate-500">Feedback ({viewTarget.feedback.recommendation})</p>
                <p className="mt-1.5 text-slate-700">{viewTarget.feedback.comments}</p>
              </div>
            )}
          </div>
        )}
      </DetailModal>
    </div>
  );
}
