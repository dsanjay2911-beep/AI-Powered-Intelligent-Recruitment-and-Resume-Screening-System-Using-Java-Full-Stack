import { useEffect, useState } from 'react';
import { Calendar, Clock, Download, ExternalLink, Eye, Video } from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { DetailModal } from '../../components/ui/DetailModal';
import { EmptyState } from '../../components/ui/EmptyState';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { fetchMyInterviews } from '../../services/interviewService';
import { InterviewItem } from '../../types/portal';

function downloadIcs(interview: InterviewItem) {
  const start = new Date(interview.scheduledAt);
  const end = new Date(start.getTime() + interview.durationMinutes * 60000);
  const fmt = (d: Date) => d.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'BEGIN:VEVENT',
    `SUMMARY:${interview.title}`,
    `DTSTART:${fmt(start)}`,
    `DTEND:${fmt(end)}`,
    `LOCATION:${interview.meetingInformation}`,
    `DESCRIPTION:${interview.candidateInstructions || ''}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
  const blob = new Blob([ics], { type: 'text/calendar' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `interview-${interview.id}.ics`;
  a.click();
  URL.revokeObjectURL(url);
}

export function CandidateInterviewsPage() {
  const [interviews, setInterviews] = useState<InterviewItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewItem, setViewItem] = useState<InterviewItem | null>(null);

  useEffect(() => {
    fetchMyInterviews().then(setInterviews).catch(() => setInterviews([])).finally(() => setLoading(false));
  }, []);

  const upcoming = interviews.filter((i) => i.status === 'SCHEDULED' || i.status === 'RESCHEDULED').length;

  return (
    <div className="space-y-6">
      <div className="premium-banner relative overflow-hidden rounded-3xl p-7 text-white shadow-lg">
        <div className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-purple-400/20 blur-2xl" />
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-purple-100">
              <Calendar className="h-3.5 w-3.5" /> {upcoming} Upcoming
            </span>
            <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight sm:text-3xl">My Interviews</h1>
            <p className="mt-1 text-sm text-slate-200">
              Join online sessions, download calendar invites (.ics), and track interview statuses in one place.
            </p>
          </div>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading interviews..." />
      ) : interviews.length === 0 ? (
        <EmptyState title="No interviews scheduled yet" description="Once a recruiter schedules an interview, it will appear here." />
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
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div className="space-y-3.5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-purple-500 to-indigo-600 text-white shadow-sm">
                          <Video className="h-5 w-5" />
                        </div>
                        <div>
                          <h3 className="text-base font-bold text-ink transition group-hover:text-ai-purple">{i.title}</h3>
                          <p className="mt-0.5 text-xs font-medium text-muted">{i.jobTitle} · {i.companyName}</p>
                        </div>
                      </div>
                      <Badge variant={i.status === 'CANCELLED' ? 'danger' : i.status === 'COMPLETED' ? 'success' : 'purple'}>
                        {i.status}
                      </Badge>
                    </div>

                    <div className="grid grid-cols-1 gap-2 rounded-xl border border-slate-100 bg-slate-50/80 p-3.5 text-xs text-slate-700 sm:grid-cols-2">
                      <span className="inline-flex items-center gap-1.5 font-semibold">
                        <Calendar className="h-3.5 w-3.5 text-enterprise-blue" /> {new Date(i.scheduledAt).toLocaleString()}
                      </span>
                      <span className="inline-flex items-center gap-1.5 font-medium">
                        <Clock className="h-3.5 w-3.5 text-ai-purple" /> {i.durationMinutes} min · {i.mode}
                      </span>
                    </div>

                    {i.candidateInstructions && (
                      <p className="rounded-xl border border-blue-100 bg-blue-50/50 px-3.5 py-2 text-xs text-slate-700">
                        {i.candidateInstructions}
                      </p>
                    )}
                    {i.cancellationReason && (
                      <p className="rounded-xl border border-red-100 bg-red-50 px-3.5 py-2 text-xs font-medium text-red-700">
                        Cancelled: {i.cancellationReason}
                      </p>
                    )}
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-3.5">
                    <Button size="sm" variant="secondary" onClick={() => setViewItem(i)}>
                      <Eye className="h-3.5 w-3.5" /> View
                    </Button>
                    {i.mode === 'ONLINE' && i.meetingInformation.startsWith('http') && (
                      <a href={i.meetingInformation} target="_blank" rel="noreferrer">
                        <Button size="sm"><ExternalLink className="h-3.5 w-3.5" /> Join Meeting</Button>
                      </a>
                    )}
                    {i.status !== 'CANCELLED' && (
                      <Button size="sm" variant="secondary" onClick={() => downloadIcs(i)}>
                        <Download className="h-3.5 w-3.5" /> Calendar (.ics)
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <DetailModal
        open={Boolean(viewItem)}
        onClose={() => setViewItem(null)}
        title={viewItem?.title || 'Interview Details'}
        subtitle={viewItem ? `${viewItem.jobTitle} · ${viewItem.companyName}` : undefined}
        badge={viewItem?.status || 'INTERVIEW'}
        icon={<Video className="h-5 w-5 text-blue-100" />}
        footer={
          viewItem?.mode === 'ONLINE' && viewItem.meetingInformation.startsWith('http') ? (
            <a href={viewItem.meetingInformation} target="_blank" rel="noreferrer">
              <Button size="sm"><ExternalLink className="h-3.5 w-3.5" /> Join Meeting</Button>
            </a>
          ) : undefined
        }
      >
        {viewItem && (
          <div className="space-y-4">
            <dl className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-100 bg-slate-50/80 p-4 text-xs sm:grid-cols-2">
              <div><dt className="text-slate-500">Job Title</dt><dd className="mt-0.5 font-semibold text-navy">{viewItem.jobTitle}</dd></div>
              <div><dt className="text-slate-500">Company</dt><dd className="mt-0.5 font-semibold text-navy">{viewItem.companyName}</dd></div>
              <div><dt className="text-slate-500">Scheduled At</dt><dd className="mt-0.5 font-semibold text-navy">{new Date(viewItem.scheduledAt).toLocaleString()}</dd></div>
              <div><dt className="text-slate-500">Duration &amp; Mode</dt><dd className="mt-0.5 font-semibold text-navy">{viewItem.durationMinutes} min · {viewItem.mode}</dd></div>
              <div className="sm:col-span-2"><dt className="text-slate-500">Meeting Link / Location</dt><dd className="mt-0.5 break-all font-semibold text-indigo-brand">{viewItem.meetingInformation || '—'}</dd></div>
            </dl>
            {viewItem.candidateInstructions && (
              <div className="rounded-2xl border border-slate-100 bg-white p-4 text-xs text-slate-700">
                <p className="mb-1 font-semibold uppercase tracking-wide text-slate-500">Instructions</p>
                <p>{viewItem.candidateInstructions}</p>
              </div>
            )}
          </div>
        )}
      </DetailModal>
    </div>
  );
}
