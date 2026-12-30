import { useEffect, useState } from 'react';
import { CheckCircle2, Plus, Save, Trash2 } from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { ErrorState } from '../../components/ui/ErrorState';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { getApiErrorMessage } from '../../services/api';
import { fetchCandidateProfile, updateCandidateProfile } from '../../services/candidateService';
import { CollegeRecord, fetchMasterColleges, submitCandidateCollegeRequest } from '../../services/collegeService';
import { CandidateProfile } from '../../types/portal';

export function CandidateProfilePage() {
  const [profile, setProfile] = useState<CandidateProfile | null>(null);
  const [masterColleges, setMasterColleges] = useState<CollegeRecord[]>([]);
  const [showReqModal, setShowReqModal] = useState(false);
  const [reqForm, setReqForm] = useState({ collegeName: '', officialCode: '', universityName: 'Anna University', state: 'Tamil Nadu', district: '', city: '', website: '' });
  const [skillInput, setSkillInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchMasterColleges().then(setMasterColleges).catch(() => {});
    fetchCandidateProfile()
      .then((p) =>
        setProfile({
          ...p,
          skills: p.skills || [],
          education: p.education || [],
          experience: p.experience || [],
          projects: p.projects || [],
          certifications: p.certifications || [],
        })
      )
      .catch((err) => setError(getApiErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner label="Loading profile..." />;
  if (error || !profile) return <ErrorState message={error || 'Unable to load profile.'} />;

  const handleSave = async () => {
    setSaving(true);
    setMsg(null);
    setError(null);
    try {
      const updated = await updateCandidateProfile(profile);
      setProfile(updated);
      setMsg('Profile saved to MongoDB successfully.');
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const addSkill = () => {
    const trimmed = skillInput.trim();
    if (!trimmed || profile.skills.includes(trimmed)) return;
    setProfile({ ...profile, skills: [...profile.skills, trimmed] });
    setSkillInput('');
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Bold Identity Hero Banner */}
      <div className="premium-banner relative overflow-hidden rounded-3xl p-7 text-white shadow-lg">
        <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-purple-400/20 blur-2xl" />
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white/15 text-2xl font-extrabold text-white ring-2 ring-white/25 backdrop-blur">
              {(profile.fullName || 'C').slice(0, 1).toUpperCase()}
            </div>
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight">{profile.fullName || 'Candidate Profile'}</h1>
              <p className="text-sm text-blue-100">{profile.headline || 'Complete your headline & career summary'}</p>
              <div className="mt-2 flex flex-wrap gap-2 text-xs text-slate-200">
                {profile.location && <span className="rounded-full bg-white/10 px-2.5 py-0.5">{profile.location}</span>}
                <span className="rounded-full bg-white/10 px-2.5 py-0.5">{profile.skills.length} skills</span>
                <span className="rounded-full bg-white/10 px-2.5 py-0.5">{profile.education.length} education</span>
              </div>
            </div>
          </div>
          <Button variant="secondary" onClick={() => void handleSave()} disabled={saving}>
            <Save className="h-4 w-4" />
            {saving ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </div>

      {msg && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <CheckCircle2 className="h-4 w-4" />
          {msg}
        </div>
      )}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
      )}

      {/* Personal Info */}
      <Card className="space-y-4">
        <h2 className="text-base font-bold text-navy">Personal Information</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Full Name</label>
            <input
              value={profile.fullName || ''}
              onChange={(e) => setProfile({ ...profile, fullName: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Mobile</label>
            <input
              value={profile.mobile || ''}
              onChange={(e) => setProfile({ ...profile, mobile: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Headline</label>
            <input
              value={profile.headline || ''}
              onChange={(e) => setProfile({ ...profile, headline: e.target.value })}
              placeholder="e.g. Java Full Stack Developer"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Location</label>
            <input
              value={profile.location || ''}
              onChange={(e) => setProfile({ ...profile, location: e.target.value })}
              placeholder="e.g. Chennai"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-600">Career Objective / Summary</label>
          <textarea
            rows={3}
            value={profile.summary || ''}
            onChange={(e) => setProfile({ ...profile, summary: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
      </Card>

      {/* Skills */}
      <Card className="space-y-4">
        <h2 className="text-base font-bold text-navy">Technical Skills</h2>
        <div className="flex gap-2">
          <input
            value={skillInput}
            onChange={(e) => setSkillInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
            placeholder="Add a skill (e.g. Spring Boot)"
            className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <Button variant="secondary" type="button" onClick={addSkill}>
            <Plus className="h-4 w-4" />
            Add
          </Button>
        </div>
        <div className="flex flex-wrap gap-2">
          {profile.skills.map((skill) => (
            <span key={skill} className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-brand">
              {skill}
              <button
                type="button"
                onClick={() => setProfile({ ...profile, skills: profile.skills.filter((s) => s !== skill) })}
                aria-label={`Remove ${skill}`}
              >
                ×
              </button>
            </span>
          ))}
        </div>
      </Card>

      {/* Education */}
      <Card className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-navy">Education</h2>
            <p className="text-xs text-slate-500">Select from verified master colleges or type another institution.</p>
          </div>
          <div className="flex gap-2">
            <Button variant="ghost" size="sm" onClick={() => setShowReqModal(true)}>
              Request New College
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() =>
                setProfile({
                  ...profile,
                  education: [
                    ...profile.education,
                    { id: `edu-${Date.now()}`, institution: '', degree: '', specialization: '', startYear: '', endYear: '', grade: '' },
                  ],
                })
              }
            >
              <Plus className="h-4 w-4" /> Add Education
            </Button>
          </div>
        </div>
        <datalist id="verified-colleges-list">
          {masterColleges.map((c) => (
            <option key={c.id} value={c.name}>{c.district}, {c.state} ({c.universityName})</option>
          ))}
        </datalist>
        {profile.education.map((edu, idx) => (
          <div key={edu.id} className="grid gap-3 rounded-xl border border-slate-200 p-4 sm:grid-cols-3">
            <input
              list="verified-colleges-list"
              placeholder="Search or enter College / Institution"
              value={edu.institution}
              onChange={(e) => {
                const next = [...profile.education]; next[idx] = { ...edu, institution: e.target.value }; setProfile({ ...profile, education: next });
              }}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input placeholder="Degree" value={edu.degree} onChange={(e) => {
              const next = [...profile.education]; next[idx] = { ...edu, degree: e.target.value }; setProfile({ ...profile, education: next });
            }} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <input placeholder="Specialization" value={edu.specialization} onChange={(e) => {
              const next = [...profile.education]; next[idx] = { ...edu, specialization: e.target.value }; setProfile({ ...profile, education: next });
            }} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <input placeholder="Start Year" value={edu.startYear} onChange={(e) => {
              const next = [...profile.education]; next[idx] = { ...edu, startYear: e.target.value }; setProfile({ ...profile, education: next });
            }} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <input placeholder="End Year" value={edu.endYear} onChange={(e) => {
              const next = [...profile.education]; next[idx] = { ...edu, endYear: e.target.value }; setProfile({ ...profile, education: next });
            }} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <div className="flex gap-2">
              <input placeholder="Grade (opt)" value={edu.grade || ''} onChange={(e) => {
                const next = [...profile.education]; next[idx] = { ...edu, grade: e.target.value }; setProfile({ ...profile, education: next });
              }} className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              <Button variant="ghost" size="sm" onClick={() => setProfile({ ...profile, education: profile.education.filter((x) => x.id !== edu.id) })}>
                <Trash2 className="h-4 w-4 text-danger" />
              </Button>
            </div>
          </div>
        ))}
      </Card>

      {/* Experience */}
      <Card className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-navy">Work Experience</h2>
            <p className="text-xs text-slate-500">Freshers may leave this section empty.</p>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={() =>
              setProfile({
                ...profile,
                experience: [
                  ...profile.experience,
                  { id: `exp-${Date.now()}`, companyName: '', jobTitle: '', employmentType: 'FULL_TIME', startDate: '', endDate: '', currentlyWorking: false, responsibilities: '' },
                ],
              })
            }
          >
            <Plus className="h-4 w-4" /> Add Experience
          </Button>
        </div>
        {profile.experience.map((exp, idx) => (
          <div key={exp.id} className="space-y-3 rounded-xl border border-slate-200 p-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <input placeholder="Company Name" value={exp.companyName} onChange={(e) => {
                const next = [...profile.experience]; next[idx] = { ...exp, companyName: e.target.value }; setProfile({ ...profile, experience: next });
              }} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              <input placeholder="Job Title" value={exp.jobTitle} onChange={(e) => {
                const next = [...profile.experience]; next[idx] = { ...exp, jobTitle: e.target.value }; setProfile({ ...profile, experience: next });
              }} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            </div>
            <div className="flex items-center justify-between">
              <Badge variant="neutral">Declared Experience</Badge>
              <Button variant="ghost" size="sm" onClick={() => setProfile({ ...profile, experience: profile.experience.filter((x) => x.id !== exp.id) })}>
                <Trash2 className="h-4 w-4 text-danger" /> Remove
              </Button>
            </div>
          </div>
        ))}
      </Card>

      {/* Links */}
      <Card className="space-y-4">
        <h2 className="text-base font-bold text-navy">Professional Links</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <input placeholder="GitHub URL" value={profile.githubUrl || ''} onChange={(e) => setProfile({ ...profile, githubUrl: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          <input placeholder="LinkedIn URL" value={profile.linkedinUrl || ''} onChange={(e) => setProfile({ ...profile, linkedinUrl: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          <input placeholder="Portfolio URL" value={profile.portfolioUrl || ''} onChange={(e) => setProfile({ ...profile, portfolioUrl: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
        </div>
      </Card>

      {showReqModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await submitCandidateCollegeRequest(reqForm);
              setShowReqModal(false);
              setReqForm({ collegeName: '', officialCode: '', universityName: 'Anna University', state: 'Tamil Nadu', district: '', city: '', website: '' });
              setMsg('College addition request submitted to Admin for verification.');
            }}
            className="w-full max-w-lg space-y-3 rounded-2xl bg-white p-6 shadow-2xl"
          >
            <h3 className="text-lg font-bold text-navy">Request New College</h3>
            <p className="text-xs text-slate-500">Submit your college details. Once verified by Admin, it will appear in the master directory.</p>
            <input value={reqForm.collegeName} onChange={(e) => setReqForm({ ...reqForm, collegeName: e.target.value })} placeholder="College name *" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" required />
            <div className="grid grid-cols-2 gap-3">
              <input value={reqForm.officialCode} onChange={(e) => setReqForm({ ...reqForm, officialCode: e.target.value })} placeholder="College code (opt)" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              <input value={reqForm.universityName} onChange={(e) => setReqForm({ ...reqForm, universityName: e.target.value })} placeholder="Affiliated University" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              <input value={reqForm.state} onChange={(e) => setReqForm({ ...reqForm, state: e.target.value })} placeholder="State *" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" required />
              <input value={reqForm.district} onChange={(e) => setReqForm({ ...reqForm, district: e.target.value })} placeholder="District *" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" required />
            </div>
            <input value={reqForm.website} onChange={(e) => setReqForm({ ...reqForm, website: e.target.value })} placeholder="Official website (opt)" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="secondary" type="button" onClick={() => setShowReqModal(false)}>Cancel</Button>
              <Button type="submit">Submit Request</Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
