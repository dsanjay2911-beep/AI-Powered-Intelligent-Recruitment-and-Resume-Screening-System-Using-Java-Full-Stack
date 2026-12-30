import { useEffect, useMemo, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  Download,
  ExternalLink,
  Eye,
  FileSpreadsheet,
  GraduationCap,
  History,
  Pencil,
  Plus,
  Search,
  Upload,
  X,
  XCircle,
} from 'lucide-react';
import {
  CollegeRecord,
  UniversityRecord,
  confirmCollegeCsvImport,
  createAdminCollege,
  createAdminCourse,
  createAdminUniversity,
  deactivateAdminCollege,
  fetchAdminCollegeRequests,
  fetchAdminColleges,
  fetchAdminCourses,
  fetchAdminUniversities,
  fetchCollegeExportCsv,
  fetchCollegeImportHistory,
  previewCollegeCsvImport,
  reviewAdminCollegeRequest,
  toggleAdminCourse,
  updateAdminCollege,
} from '../../services/collegeService';
import {
  createAdminQualification,
  fetchAdminQualifications,
  toggleAdminQualification,
  updateAdminQualification,
} from '../../services/adminService';
import { PageHeader } from '../../components/ui/PageHeader';
import { LoadingState } from '../../components/ui/LoadingState';
import { DetailModal } from '../../components/ui/DetailModal';

type TabId = 'colleges' | 'universities' | 'qualifications' | 'courses' | 'requests' | 'imports';

export function AdminCollegeMasterPage() {
  const [tab, setTab] = useState<TabId>('colleges');
  const [colleges, setColleges] = useState<CollegeRecord[]>([]);
  const [universities, setUniversities] = useState<UniversityRecord[]>([]);
  const [qualifications, setQualifications] = useState<Array<Record<string, unknown>>>([]);
  const [courses, setCourses] = useState<Array<Record<string, unknown>>>([]);
  const [requests, setRequests] = useState<Array<Record<string, unknown>>>([]);
  const [imports, setImports] = useState<Array<Record<string, unknown>>>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<string | null>(null);

  // Filters
  const [search, setSearch] = useState('');
  const [stateFilter, setStateFilter] = useState('ALL');
  const [districtFilter, setDistrictFilter] = useState('ALL');
  const [verFilter, setVerFilter] = useState('ALL');

  // Detail drawer & modal
  const [selectedCollege, setSelectedCollege] = useState<CollegeRecord | null>(null);
  const [showCollegeForm, setShowCollegeForm] = useState(false);
  const [editingCollegeId, setEditingCollegeId] = useState<string | null>(null);
  const [collegeForm, setCollegeForm] = useState<Partial<CollegeRecord>>({
    name: '', officialCode: '', aisheCode: '', collegeType: 'SELF_FINANCING',
    universityName: 'Anna University', state: 'Tamil Nadu', district: '', city: '',
    website: '', sourceUrl: '', verificationStatus: 'PENDING', autonomous: false,
  });

  // Bulk CSV modal
  const [showImportModal, setShowImportModal] = useState(false);
  const [importFileName, setImportFileName] = useState('colleges_import.csv');
  const [csvText, setCsvText] = useState('');
  const [preview, setPreview] = useState<{
    totalRows: number;
    validRows: Array<Record<string, unknown>>;
    invalidRows: Array<Record<string, unknown>>;
    duplicateRows: Array<Record<string, unknown>>;
  } | null>(null);

  // Simple sub-tab forms
  const [uniForm, setUniForm] = useState({ name: '', shortCode: '', type: 'STATE', state: 'Tamil Nadu', city: '', website: '' });
  const [qualForm, setQualForm] = useState({ id: '', name: '', level: 'BACHELOR', description: '' });
  const [courseForm, setCourseForm] = useState({ name: '', shortCode: '', qualificationLevel: 'BACHELOR', departmentName: 'Engineering', durationYears: 4 });

  const showNotice = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 4000);
  };

  const loadAll = async () => {
    setLoading(true);
    try {
      const [c, u, q, cr, rq, im] = await Promise.all([
        fetchAdminColleges(),
        fetchAdminUniversities(),
        fetchAdminQualifications(),
        fetchAdminCourses(),
        fetchAdminCollegeRequests(),
        fetchCollegeImportHistory(),
      ]);
      setColleges(c);
      setUniversities(u);
      setQualifications(q);
      setCourses(cr);
      setRequests(rq);
      setImports(im);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void loadAll(); }, []);

  const states = useMemo(() => Array.from(new Set(colleges.map((c) => c.state).filter(Boolean))), [colleges]);
  const districts = useMemo(() => Array.from(new Set(colleges.map((c) => c.district).filter(Boolean))), [colleges]);

  const filteredColleges = useMemo(() => colleges.filter((c) => {
    if (stateFilter !== 'ALL' && c.state !== stateFilter) return false;
    if (districtFilter !== 'ALL' && c.district !== districtFilter) return false;
    if (verFilter !== 'ALL' && c.verificationStatus !== verFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return `${c.name} ${c.officialCode || ''} ${c.universityName || ''} ${c.district}`.toLowerCase().includes(q);
    }
    return true;
  }), [colleges, stateFilter, districtFilter, verFilter, search]);

  const pendingReqCount = requests.filter((r) => r.status === 'PENDING').length;

  const handleExport = async () => {
    const csv = await fetchCollegeExportCsv();
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'talentiq-colleges-export.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const downloadTemplate = () => {
    const header = 'name,officialCode,collegeType,universityName,state,district,city,website,sourceUrl\n';
    const sample = 'Sample Engineering College,9999,SELF_FINANCING,Anna University,Tamil Nadu,Salem,Salem,https://example.edu,https://www.annauniv.edu/cai/index.php\n';
    const blob = new Blob([header + sample], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'talentiq-college-import-template.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSaveCollege = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!collegeForm.name?.trim()) return;
    if (editingCollegeId) {
      await updateAdminCollege(editingCollegeId, collegeForm);
      showNotice('College record updated.');
    } else {
      await createAdminCollege(collegeForm);
      showNotice('College record added to MongoDB.');
    }
    setShowCollegeForm(false);
    setEditingCollegeId(null);
    await loadAll();
  };

  if (loading) return <LoadingState message="Loading Education & College Master workspace..." />;

  return (
    <div className="space-y-5">
      <PageHeader
        title="Qualification & College Master Data"
        subtitle="Manage verified colleges, universities, qualifications, courses, candidate college requests, and CSV bulk imports."
        actions={
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={handleExport} className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-3 py-2 text-xs font-semibold text-ink hover:bg-slate-50">
              <Download className="h-3.5 w-3.5" /> Export CSV
            </button>
            <button type="button" onClick={() => { setShowImportModal(true); setPreview(null); }} className="inline-flex items-center gap-1.5 rounded-lg border border-enterprise-blue bg-blue-50 px-3 py-2 text-xs font-semibold text-enterprise-blue hover:bg-blue-100">
              <Upload className="h-3.5 w-3.5" /> Bulk Import
            </button>
            <button
              type="button"
              onClick={() => {
                setEditingCollegeId(null);
                setCollegeForm({
                  name: '', officialCode: '', aisheCode: '', collegeType: 'SELF_FINANCING',
                  universityName: 'Anna University', state: 'Tamil Nadu', district: '', city: '',
                  website: '', sourceUrl: '', verificationStatus: 'PENDING', autonomous: false,
                });
                setShowCollegeForm(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-enterprise-blue px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
            >
              <Plus className="h-3.5 w-3.5" /> Add College
            </button>
          </div>
        }
      />

      {toast && <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-medium text-emerald-800">{toast}</div>}

      {/* KPI Summary Strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Total Colleges', value: colleges.length, color: 'text-enterprise-blue', icon: Building2 },
          { label: 'Active Colleges', value: colleges.filter((c) => c.active).length, color: 'text-teal-600', icon: CheckCircle2 },
          { label: 'Verified Colleges', value: colleges.filter((c) => c.verificationStatus === 'VERIFIED').length, color: 'text-emerald-600', icon: GraduationCap },
          { label: 'Pending College Requests', value: pendingReqCount, color: 'text-amber-600', icon: History },
        ].map((k) => {
          const Icon = k.icon;
          return (
            <div key={k.label} className="flex items-center justify-between rounded-xl border border-line bg-white p-4 shadow-sm">
              <div>
                <p className="text-xs font-medium text-muted">{k.label}</p>
                <p className={`mt-1 text-2xl font-bold ${k.color}`}>{k.value}</p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-50 text-slate-500">
                <Icon className="h-5 w-5" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-1.5 border-b border-line pb-2">
        {[
          { id: 'colleges', label: `Colleges (${colleges.length})` },
          { id: 'universities', label: `Universities (${universities.length})` },
          { id: 'qualifications', label: `Qualifications (${qualifications.length})` },
          { id: 'courses', label: `Courses (${courses.length})` },
          { id: 'requests', label: `College Requests (${pendingReqCount} pending)` },
          { id: 'imports', label: `Import History (${imports.length})` },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as TabId)}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
              tab === t.id ? 'bg-enterprise-blue text-white shadow-sm' : 'bg-white text-muted hover:bg-slate-100 hover:text-ink'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* COLLEGES TAB */}
      {tab === 'colleges' && (
        <div className="space-y-4">
          <div className="grid gap-3 rounded-xl border border-line bg-white p-3.5 shadow-sm md:grid-cols-4">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted" />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search college or code..." className="w-full rounded-lg border border-line py-2 pl-9 pr-3 text-sm focus:border-enterprise-blue focus:outline-none" />
            </div>
            <select value={stateFilter} onChange={(e) => setStateFilter(e.target.value)} className="rounded-lg border border-line bg-white px-3 py-2 text-sm">
              <option value="ALL">All States</option>
              {states.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <select value={districtFilter} onChange={(e) => setDistrictFilter(e.target.value)} className="rounded-lg border border-line bg-white px-3 py-2 text-sm">
              <option value="ALL">All Districts</option>
              {districts.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
            <select value={verFilter} onChange={(e) => setVerFilter(e.target.value)} className="rounded-lg border border-line bg-white px-3 py-2 text-sm">
              <option value="ALL">All Verification</option>
              <option value="VERIFIED">VERIFIED</option>
              <option value="PENDING">PENDING</option>
              <option value="REJECTED">REJECTED</option>
            </select>
          </div>

          <div className="overflow-x-auto rounded-xl border border-line bg-white shadow-sm">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line bg-slate-50 text-xs font-semibold uppercase text-muted">
                <tr>
                  <th className="px-4 py-3">College Name</th>
                  <th className="px-4 py-3">Code</th>
                  <th className="px-4 py-3">University</th>
                  <th className="px-4 py-3">District / State</th>
                  <th className="px-4 py-3">Verification</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filteredColleges.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-ink">{c.name}</p>
                      <p className="text-xs text-muted">{c.collegeType || '—'}{c.autonomous ? ' · Autonomous' : ''}</p>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-muted">{c.officialCode || '—'}</td>
                    <td className="px-4 py-3 text-xs text-muted">{c.universityName || '—'}</td>
                    <td className="px-4 py-3 text-xs text-muted">{c.district}, {c.state}</td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        c.verificationStatus === 'VERIFIED' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                      }`}>{c.verificationStatus}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${c.active ? 'bg-blue-50 text-enterprise-blue' : 'bg-slate-100 text-slate-500'}`}>
                        {c.active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button type="button" onClick={() => setSelectedCollege(c)} className="text-slate-600 hover:text-enterprise-blue" title="View details"><Eye className="h-4 w-4" /></button>
                        <button type="button" onClick={() => { setEditingCollegeId(c.id); setCollegeForm(c); setShowCollegeForm(true); }} className="text-slate-600 hover:text-enterprise-blue" title="Edit"><Pencil className="h-4 w-4" /></button>
                        {c.active && (
                          <button
                            type="button"
                            onClick={() => {
                              if (window.confirm(`Deactivate "${c.name}"? Historical candidate education records will be preserved.`)) {
                                void deactivateAdminCollege(c.id).then(() => { showNotice('College deactivated.'); return loadAll(); });
                              }
                            }}
                            className="text-xs font-medium text-red-600 hover:underline"
                          >
                            Deactivate
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* UNIVERSITIES TAB */}
      {tab === 'universities' && (
        <div className="space-y-4">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await createAdminUniversity({ ...uniForm, verificationStatus: 'PENDING' });
              setUniForm({ name: '', shortCode: '', type: 'STATE', state: 'Tamil Nadu', city: '', website: '' });
              showNotice('University added.');
              await loadAll();
            }}
            className="grid gap-3 rounded-xl border border-line bg-white p-4 shadow-sm md:grid-cols-6"
          >
            <input value={uniForm.name} onChange={(e) => setUniForm({ ...uniForm, name: e.target.value })} placeholder="University name *" className="rounded-lg border border-line px-3 py-2 text-sm md:col-span-2" required />
            <input value={uniForm.shortCode} onChange={(e) => setUniForm({ ...uniForm, shortCode: e.target.value })} placeholder="Short code" className="rounded-lg border border-line px-3 py-2 text-sm" />
            <input value={uniForm.city} onChange={(e) => setUniForm({ ...uniForm, city: e.target.value })} placeholder="City" className="rounded-lg border border-line px-3 py-2 text-sm" />
            <input value={uniForm.website} onChange={(e) => setUniForm({ ...uniForm, website: e.target.value })} placeholder="Website" className="rounded-lg border border-line px-3 py-2 text-sm" />
            <button type="submit" className="rounded-lg bg-enterprise-blue px-4 py-2 text-sm font-medium text-white">Add University</button>
          </form>
          <div className="grid gap-4 md:grid-cols-2">
            {universities.map((u) => (
              <div key={u.id} className="rounded-xl border border-line bg-white p-4 shadow-sm">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold text-ink">{u.name}</h3>
                    <p className="text-xs text-muted">{u.shortCode || '—'} · {u.type || 'STATE'} · {u.city}, {u.state}</p>
                  </div>
                  <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">{u.verificationStatus}</span>
                </div>
                {u.website && (
                  <a href={u.website} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1 text-xs text-enterprise-blue hover:underline">
                    {u.website} <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* QUALIFICATIONS TAB */}
      {tab === 'qualifications' && (
        <div className="space-y-4">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (qualForm.id) {
                await updateAdminQualification(qualForm.id, qualForm);
              } else {
                await createAdminQualification(qualForm);
              }
              setQualForm({ id: '', name: '', level: 'BACHELOR', description: '' });
              showNotice('Qualification saved.');
              await loadAll();
            }}
            className="grid gap-3 rounded-xl border border-line bg-white p-4 shadow-sm md:grid-cols-4"
          >
            <input value={qualForm.name} onChange={(e) => setQualForm({ ...qualForm, name: e.target.value })} placeholder="Qualification name *" className="rounded-lg border border-line px-3 py-2 text-sm" required />
            <select value={qualForm.level} onChange={(e) => setQualForm({ ...qualForm, level: e.target.value })} className="rounded-lg border border-line px-3 py-2 text-sm">
              <option value="DIPLOMA">DIPLOMA</option><option value="BACHELOR">BACHELOR</option><option value="MASTER">MASTER</option><option value="DOCTORATE">DOCTORATE</option><option value="CERTIFICATION">CERTIFICATION</option>
            </select>
            <input value={qualForm.description} onChange={(e) => setQualForm({ ...qualForm, description: e.target.value })} placeholder="Description" className="rounded-lg border border-line px-3 py-2 text-sm" />
            <button type="submit" className="rounded-lg bg-enterprise-blue px-4 py-2 text-sm font-medium text-white">{qualForm.id ? 'Update' : 'Add Qualification'}</button>
          </form>
          <div className="overflow-x-auto rounded-xl border border-line bg-white shadow-sm">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line bg-slate-50 text-xs uppercase text-muted">
                <tr><th className="px-4 py-3">Qualification</th><th className="px-4 py-3">Level</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Actions</th></tr>
              </thead>
              <tbody className="divide-y divide-line">
                {qualifications.map((q) => (
                  <tr key={String(q.id)}>
                    <td className="px-4 py-3 font-medium">{String(q.name)}</td>
                    <td className="px-4 py-3 text-xs text-muted">{String(q.level)}</td>
                    <td className="px-4 py-3"><span className={`rounded-full px-2 py-0.5 text-xs ${q.active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>{q.active ? 'Active' : 'Inactive'}</span></td>
                    <td className="flex gap-3 px-4 py-3">
                      <button type="button" onClick={() => setQualForm({ id: String(q.id), name: String(q.name), level: String(q.level), description: String(q.description || '') })} className="text-xs font-medium text-ink hover:underline">Edit</button>
                      <button type="button" onClick={() => toggleAdminQualification(String(q.id)).then(loadAll)} className="text-xs font-medium text-enterprise-blue hover:underline">{q.active ? 'Deactivate' : 'Activate'}</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* COURSES TAB */}
      {tab === 'courses' && (
        <div className="space-y-4">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await createAdminCourse(courseForm);
              setCourseForm({ name: '', shortCode: '', qualificationLevel: 'BACHELOR', departmentName: 'Engineering', durationYears: 4 });
              showNotice('Course added.');
              await loadAll();
            }}
            className="grid gap-3 rounded-xl border border-line bg-white p-4 shadow-sm md:grid-cols-5"
          >
            <input value={courseForm.name} onChange={(e) => setCourseForm({ ...courseForm, name: e.target.value })} placeholder="Course name *" className="rounded-lg border border-line px-3 py-2 text-sm md:col-span-2" required />
            <input value={courseForm.shortCode} onChange={(e) => setCourseForm({ ...courseForm, shortCode: e.target.value })} placeholder="Code (e.g. BE-CSE)" className="rounded-lg border border-line px-3 py-2 text-sm" />
            <input value={courseForm.departmentName} onChange={(e) => setCourseForm({ ...courseForm, departmentName: e.target.value })} placeholder="Department" className="rounded-lg border border-line px-3 py-2 text-sm" />
            <button type="submit" className="rounded-lg bg-enterprise-blue px-4 py-2 text-sm font-medium text-white">Add Course</button>
          </form>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {courses.map((cr) => (
              <div key={String(cr.id)} className="flex items-center justify-between rounded-xl border border-line bg-white p-3.5 shadow-sm">
                <div>
                  <p className="text-sm font-semibold text-ink">{String(cr.name)}</p>
                  <p className="text-xs text-muted">{String(cr.shortCode || '')} · {String(cr.qualificationLevel)} · {String(cr.durationYears)} yrs</p>
                </div>
                <button type="button" onClick={() => toggleAdminCourse(String(cr.id)).then(loadAll)} className="text-xs font-semibold text-enterprise-blue">
                  {cr.active ? 'Active' : 'Inactive'}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* COLLEGE REQUESTS TAB */}
      {tab === 'requests' && (
        <div className="overflow-x-auto rounded-xl border border-line bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-line bg-slate-50 text-xs uppercase text-muted">
              <tr><th className="px-4 py-3">Requested College</th><th className="px-4 py-3">Location</th><th className="px-4 py-3">Requested By</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Actions</th></tr>
            </thead>
            <tbody className="divide-y divide-line">
              {requests.map((r) => (
                <tr key={String(r.id)}>
                  <td className="px-4 py-3"><p className="font-semibold text-ink">{String(r.collegeName)}</p><p className="text-xs text-muted">{String(r.universityName || '—')} · Code: {String(r.officialCode || '—')}</p></td>
                  <td className="px-4 py-3 text-xs text-muted">{String(r.district)}, {String(r.state)}</td>
                  <td className="px-4 py-3 text-xs text-muted">{String(r.requestedByName)}<br />{String(r.requestedByEmail)}</td>
                  <td className="px-4 py-3"><span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${r.status === 'APPROVED' ? 'bg-emerald-50 text-emerald-700' : r.status === 'REJECTED' ? 'bg-red-50 text-red-700' : 'bg-amber-50 text-amber-700'}`}>{String(r.status)}</span></td>
                  <td className="px-4 py-3">
                    {r.status === 'PENDING' && (
                      <div className="flex gap-1.5">
                        <button type="button" onClick={() => reviewAdminCollegeRequest(String(r.id), 'APPROVED', 'Verified and added to master data').then(() => { showNotice('College approved and added.'); return loadAll(); })} className="inline-flex items-center gap-1 rounded bg-emerald-600 px-2.5 py-1 text-xs font-medium text-white"><CheckCircle2 className="h-3 w-3" /> Approve</button>
                        <button type="button" onClick={() => reviewAdminCollegeRequest(String(r.id), 'REJECTED', 'Insufficient institutional details').then(() => { showNotice('Request rejected.'); return loadAll(); })} className="inline-flex items-center gap-1 rounded bg-red-600 px-2.5 py-1 text-xs font-medium text-white"><XCircle className="h-3 w-3" /> Reject</button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* IMPORT HISTORY TAB */}
      {tab === 'imports' && (
        <div className="overflow-x-auto rounded-xl border border-line bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-line bg-slate-50 text-xs uppercase text-muted">
              <tr><th className="px-4 py-3">File Name</th><th className="px-4 py-3">Imported By</th><th className="px-4 py-3">Total</th><th className="px-4 py-3">Imported</th><th className="px-4 py-3">Duplicates</th><th className="px-4 py-3">Status</th></tr>
            </thead>
            <tbody className="divide-y divide-line">
              {imports.map((im) => (
                <tr key={String(im.id)}>
                  <td className="px-4 py-3 font-medium text-ink"><FileSpreadsheet className="mr-1.5 inline h-4 w-4 text-teal-600" />{String(im.fileName)}</td>
                  <td className="px-4 py-3 text-xs text-muted">{String(im.importedByEmail)}</td>
                  <td className="px-4 py-3">{String(im.totalRows)}</td>
                  <td className="px-4 py-3 font-semibold text-emerald-700">{String(im.importedCount)}</td>
                  <td className="px-4 py-3 text-amber-700">{String(im.skippedDuplicateCount)}</td>
                  <td className="px-4 py-3"><span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">{String(im.status)}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* College Detail Popup */}
      <DetailModal
        open={Boolean(selectedCollege)}
        onClose={() => setSelectedCollege(null)}
        title={selectedCollege?.name || 'College Profile Details'}
        subtitle={selectedCollege ? `${selectedCollege.universityName || 'Unassigned University'} · ${selectedCollege.collegeType}` : undefined}
        badge={selectedCollege?.verificationStatus || 'College Master'}
        icon={<GraduationCap className="h-5 w-5 text-blue-100" />}
        footer={
          selectedCollege?.sourceUrl ? (
            <a
              href={selectedCollege.sourceUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-enterprise-blue transition hover:bg-blue-50"
            >
              Official Source <ExternalLink className="h-3.5 w-3.5" />
            </a>
          ) : undefined
        }
      >
        {selectedCollege && (
          <div className="space-y-5">
            <dl className="grid grid-cols-2 gap-3 rounded-2xl border border-slate-100 bg-slate-50/80 p-4 text-xs">
              <div><dt className="text-muted">Official Code</dt><dd className="mt-0.5 font-semibold text-ink">{selectedCollege.officialCode || '—'}</dd></div>
              <div><dt className="text-muted">AISHE Code</dt><dd className="mt-0.5 font-semibold text-ink">{selectedCollege.aisheCode || 'Not yet verified'}</dd></div>
              <div><dt className="text-muted">State</dt><dd className="mt-0.5 font-semibold text-ink">{selectedCollege.state}</dd></div>
              <div><dt className="text-muted">District</dt><dd className="mt-0.5 font-semibold text-ink">{selectedCollege.district}</dd></div>
              <div><dt className="text-muted">City</dt><dd className="mt-0.5 font-semibold text-ink">{selectedCollege.city || '—'}</dd></div>
              <div><dt className="text-muted">Autonomous</dt><dd className="mt-0.5 font-semibold text-ink">{selectedCollege.autonomous ? 'Yes' : 'No'}</dd></div>
              <div><dt className="text-muted">Verification</dt><dd className="mt-0.5 font-semibold text-emerald-700">{selectedCollege.verificationStatus}</dd></div>
              <div><dt className="text-muted">Website</dt><dd className="mt-0.5 truncate font-semibold text-ink">{selectedCollege.website || '—'}</dd></div>
            </dl>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-muted">Available Courses</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {(selectedCollege.courses || []).length > 0 ? (
                  (selectedCollege.courses || []).map((c) => (
                    <span key={c} className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-enterprise-blue">{c}</span>
                  ))
                ) : (
                  <span className="text-xs text-muted">No courses mapped yet.</span>
                )}
              </div>
            </div>
          </div>
        )}
      </DetailModal>

      {/* Add/Edit College Modal */}
      {showCollegeForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <form onSubmit={(e) => void handleSaveCollege(e)} className="w-full max-w-2xl space-y-4 rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-ink">{editingCollegeId ? 'Edit College' : 'Add College Record'}</h3>
              <button type="button" onClick={() => setShowCollegeForm(false)}><X className="h-5 w-5 text-muted" /></button>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              <input value={collegeForm.name || ''} onChange={(e) => setCollegeForm({ ...collegeForm, name: e.target.value })} placeholder="College name *" className="rounded-lg border border-line px-3 py-2 text-sm md:col-span-2" required />
              <input value={collegeForm.officialCode || ''} onChange={(e) => setCollegeForm({ ...collegeForm, officialCode: e.target.value })} placeholder="Official College Code" className="rounded-lg border border-line px-3 py-2 text-sm" />
              <input value={collegeForm.aisheCode || ''} onChange={(e) => setCollegeForm({ ...collegeForm, aisheCode: e.target.value })} placeholder="AISHE Code (only if verified)" className="rounded-lg border border-line px-3 py-2 text-sm" />
              <input value={collegeForm.universityName || ''} onChange={(e) => setCollegeForm({ ...collegeForm, universityName: e.target.value })} placeholder="Affiliated University" className="rounded-lg border border-line px-3 py-2 text-sm" />
              <select value={collegeForm.collegeType || 'SELF_FINANCING'} onChange={(e) => setCollegeForm({ ...collegeForm, collegeType: e.target.value })} className="rounded-lg border border-line px-3 py-2 text-sm">
                <option value="GOVERNMENT">GOVERNMENT</option><option value="AIDED">AIDED</option><option value="SELF_FINANCING">SELF_FINANCING</option><option value="UNIVERSITY_CAMPUS">UNIVERSITY_CAMPUS</option>
              </select>
              <input value={collegeForm.state || ''} onChange={(e) => setCollegeForm({ ...collegeForm, state: e.target.value })} placeholder="State *" className="rounded-lg border border-line px-3 py-2 text-sm" required />
              <input value={collegeForm.district || ''} onChange={(e) => setCollegeForm({ ...collegeForm, district: e.target.value })} placeholder="District *" className="rounded-lg border border-line px-3 py-2 text-sm" required />
              <input value={collegeForm.city || ''} onChange={(e) => setCollegeForm({ ...collegeForm, city: e.target.value })} placeholder="City" className="rounded-lg border border-line px-3 py-2 text-sm" />
              <input value={collegeForm.website || ''} onChange={(e) => setCollegeForm({ ...collegeForm, website: e.target.value })} placeholder="Official Website" className="rounded-lg border border-line px-3 py-2 text-sm" />
              <select value={collegeForm.verificationStatus || 'PENDING'} onChange={(e) => setCollegeForm({ ...collegeForm, verificationStatus: e.target.value })} className="rounded-lg border border-line px-3 py-2 text-sm">
                <option value="PENDING">PENDING</option><option value="VERIFIED">VERIFIED</option><option value="REJECTED">REJECTED</option>
              </select>
              <label className="flex items-center gap-2 text-sm text-ink">
                <input type="checkbox" checked={Boolean(collegeForm.autonomous)} onChange={(e) => setCollegeForm({ ...collegeForm, autonomous: e.target.checked })} />
                Autonomous Institution
              </label>
            </div>
            <div className="flex justify-end gap-2 border-t border-line pt-4">
              <button type="button" onClick={() => setShowCollegeForm(false)} className="rounded-lg border border-line px-4 py-2 text-sm font-medium">Cancel</button>
              <button type="submit" className="rounded-lg bg-enterprise-blue px-4 py-2 text-sm font-semibold text-white">Save College</button>
            </div>
          </form>
        </div>
      )}

      {/* CSV Bulk Import Modal */}
      {showImportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="w-full max-w-2xl space-y-4 rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-ink">Bulk College CSV Import</h3>
              <button type="button" onClick={() => setShowImportModal(false)}><X className="h-5 w-5 text-muted" /></button>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-50 p-3 text-xs">
              <span>Columns: <code>name,officialCode,collegeType,universityName,state,district,city,website,sourceUrl</code></span>
              <button type="button" onClick={downloadTemplate} className="font-semibold text-enterprise-blue hover:underline">Download Template</button>
            </div>
            <input
              type="file"
              accept=".csv,text/csv"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                setImportFileName(file.name);
                file.text().then(setCsvText);
              }}
              className="w-full text-sm"
            />
            <textarea
              value={csvText}
              onChange={(e) => setCsvText(e.target.value)}
              rows={5}
              placeholder="Or paste CSV content here..."
              className="w-full rounded-lg border border-line p-3 font-mono text-xs"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={async () => {
                  const p = await previewCollegeCsvImport(csvText);
                  setPreview(p);
                }}
                className="rounded-lg border border-enterprise-blue bg-blue-50 px-4 py-2 text-xs font-semibold text-enterprise-blue"
              >
                Preview &amp; Validate
              </button>
              {preview && preview.validRows.length > 0 && (
                <button
                  type="button"
                  onClick={async () => {
                    await confirmCollegeCsvImport(importFileName, preview.validRows);
                    setShowImportModal(false);
                    setCsvText('');
                    setPreview(null);
                    showNotice(`Imported ${preview.validRows.length} colleges into MongoDB.`);
                    await loadAll();
                  }}
                  className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white"
                >
                  Confirm Import ({preview.validRows.length} valid)
                </button>
              )}
            </div>
            {preview && (
              <div className="grid grid-cols-3 gap-3 rounded-lg bg-slate-50 p-3 text-center text-xs">
                <div><p className="text-muted">Valid</p><p className="text-lg font-bold text-emerald-700">{preview.validRows.length}</p></div>
                <div><p className="text-muted">Duplicates Skipped</p><p className="text-lg font-bold text-amber-700">{preview.duplicateRows.length}</p></div>
                <div><p className="text-muted">Invalid</p><p className="text-lg font-bold text-red-700">{preview.invalidRows.length}</p></div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
