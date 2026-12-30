import { FormEvent, useEffect, useState } from 'react';
import { Eye, Pencil, Plus, Trash2 } from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { DetailModal } from '../../components/ui/DetailModal';
import {
  createAdminCategory,
  createAdminSkill,
  deleteAdminSkill,
  fetchAdminCategories,
  fetchAdminSkills,
  toggleAdminCategoryArchive,
  updateAdminCategory,
  updateAdminSkill,
} from '../../services/adminService';
import { AdminDepartmentsPanel } from './AdminOperationsPages';

export function AdminCatalogPage() {
  const [categories, setCategories] = useState<Array<{ id: string; name: string; description: string; archived: boolean }>>([]);
  const [skills, setSkills] = useState<Array<{ id: string; name: string; category: string; aliases: string[] }>>([]);
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [skillName, setSkillName] = useState('');
  const [skillAliases, setSkillAliases] = useState('');
  const [editingSkillId, setEditingSkillId] = useState<string | null>(null);
  const [viewCat, setViewCat] = useState<{ id: string; name: string; description: string; archived: boolean } | null>(null);
  const [viewSkill, setViewSkill] = useState<{ id: string; name: string; category: string; aliases: string[] } | null>(null);

  const load = () => {
    fetchAdminCategories().then(setCategories).catch(() => {});
    fetchAdminSkills().then(setSkills).catch(() => {});
  };

  useEffect(() => { load(); }, []);

  const submitCategory = async (e: FormEvent) => {
    e.preventDefault();
    if (!catName.trim()) return;
    if (editingCatId) {
      await updateAdminCategory(editingCatId, { name: catName.trim(), description: catDesc || 'Job category' });
      setEditingCatId(null);
    } else {
      await createAdminCategory({ name: catName.trim(), description: catDesc || 'Job category' });
    }
    setCatName(''); setCatDesc('');
    load();
  };

  const submitSkill = async (e: FormEvent) => {
    e.preventDefault();
    if (!skillName.trim()) return;
    const payload = {
      name: skillName.trim(),
      category: 'Technical',
      aliases: skillAliases.split(',').map((a) => a.trim()).filter(Boolean),
    };
    if (editingSkillId) {
      await updateAdminSkill(editingSkillId, payload);
      setEditingSkillId(null);
    } else {
      await createAdminSkill(payload);
    }
    setSkillName(''); setSkillAliases('');
    load();
  };

  return (
    <div className="space-y-6">
      <div className="premium-banner relative overflow-hidden rounded-3xl p-7 text-white shadow-lg">
        <div className="relative">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-blue-100">
            {categories.length} Categories · {skills.length} Skills
          </span>
          <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight sm:text-3xl">Job Categories, Departments &amp; Skill Master</h1>
          <p className="mt-1 text-sm text-slate-200">Create, edit, archive, or delete master catalog items synchronized across all portals.</p>
        </div>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="space-y-4">
          <h2 className="font-bold text-navy">Job Categories ({categories.length})</h2>
          <form onSubmit={(e) => void submitCategory(e)} className="space-y-2">
            <input value={catName} onChange={(e) => setCatName(e.target.value)} placeholder="Category name *" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" required />
            <div className="flex gap-2">
              <input value={catDesc} onChange={(e) => setCatDesc(e.target.value)} placeholder="Description" className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              <Button size="sm" type="submit"><Plus className="h-4 w-4" /> {editingCatId ? 'Save' : 'Add'}</Button>
              {editingCatId && (
                <button type="button" onClick={() => { setEditingCatId(null); setCatName(''); setCatDesc(''); }} className="rounded-lg border border-line px-2.5 py-1 text-xs">Cancel</button>
              )}
            </div>
          </form>
          <div className="max-h-72 space-y-2 overflow-y-auto">
            {categories.map((c) => (
              <div key={c.id} className="flex items-center justify-between gap-2 rounded-lg border border-line bg-slate-50 px-3 py-2 text-sm">
                <div className="flex items-center gap-2">
                  <Badge variant={c.archived ? 'neutral' : 'indigo'}>{c.name}</Badge>
                  {c.archived && <span className="text-[11px] text-muted">(Archived)</span>}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setViewCat(c)}
                    className="text-slate-600 hover:text-enterprise-blue"
                    title="View category"
                  >
                    <Eye className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => { setEditingCatId(c.id); setCatName(c.name); setCatDesc(c.description || ''); }}
                    className="text-slate-600 hover:text-enterprise-blue"
                    title="Edit category"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void toggleAdminCategoryArchive(c.id).then(load)}
                    className="text-xs font-medium text-enterprise-blue hover:underline"
                  >
                    {c.archived ? 'Restore' : 'Archive'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="space-y-4">
          <h2 className="font-bold text-navy">Skill Master ({skills.length})</h2>
          <form onSubmit={(e) => void submitSkill(e)} className="space-y-2">
            <input value={skillName} onChange={(e) => setSkillName(e.target.value)} placeholder="Skill name *" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" required />
            <div className="flex gap-2">
              <input value={skillAliases} onChange={(e) => setSkillAliases(e.target.value)} placeholder="Aliases (comma-separated)" className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              <Button size="sm" type="submit"><Plus className="h-4 w-4" /> {editingSkillId ? 'Save' : 'Add'}</Button>
              {editingSkillId && (
                <button type="button" onClick={() => { setEditingSkillId(null); setSkillName(''); setSkillAliases(''); }} className="rounded-lg border border-line px-2.5 py-1 text-xs">Cancel</button>
              )}
            </div>
          </form>
          <div className="max-h-72 space-y-1.5 overflow-y-auto">
            {skills.map((s) => (
              <div key={s.id} className="flex items-center justify-between gap-2 rounded-lg border border-line bg-slate-50 px-3 py-1.5 text-sm">
                <div className="min-w-0">
                  <Badge variant="neutral">{s.name}</Badge>
                  {s.aliases?.length > 0 && <span className="ml-2 text-[11px] text-muted">{s.aliases.join(', ')}</span>}
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setViewSkill(s)}
                    className="text-slate-600 hover:text-enterprise-blue"
                    title="View skill"
                  >
                    <Eye className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => { setEditingSkillId(s.id); setSkillName(s.name); setSkillAliases((s.aliases || []).join(', ')); }}
                    className="text-slate-600 hover:text-enterprise-blue"
                    title="Edit skill"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm(`Delete skill "${s.name}"?`)) {
                        void deleteAdminSkill(s.id).then(load);
                      }
                    }}
                    className="text-red-500 hover:text-red-700"
                    title="Delete skill"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
      <AdminDepartmentsPanel />

      <DetailModal
        open={Boolean(viewCat)}
        onClose={() => setViewCat(null)}
        title={viewCat?.name || 'Category Details'}
        badge={viewCat?.archived ? 'ARCHIVED' : 'ACTIVE'}
        icon={<Eye className="h-5 w-5 text-blue-100" />}
      >
        {viewCat && (
          <dl className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-100 bg-slate-50/80 p-4 text-xs sm:grid-cols-2">
            <div><dt className="text-muted">Category Name</dt><dd className="mt-0.5 font-semibold text-ink">{viewCat.name}</dd></div>
            <div><dt className="text-muted">Status</dt><dd className="mt-0.5 font-semibold text-emerald-700">{viewCat.archived ? 'Archived' : 'Active'}</dd></div>
            <div className="sm:col-span-2"><dt className="text-muted">Description</dt><dd className="mt-0.5 text-slate-700">{viewCat.description || 'No description provided.'}</dd></div>
            <div className="sm:col-span-2"><dt className="text-muted">Category ID</dt><dd className="mt-0.5 font-mono text-[11px] text-slate-600">{viewCat.id}</dd></div>
          </dl>
        )}
      </DetailModal>

      <DetailModal
        open={Boolean(viewSkill)}
        onClose={() => setViewSkill(null)}
        title={viewSkill?.name || 'Skill Details'}
        badge={viewSkill?.category || 'SKILL'}
        icon={<Eye className="h-5 w-5 text-blue-100" />}
      >
        {viewSkill && (
          <div className="space-y-4">
            <dl className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-100 bg-slate-50/80 p-4 text-xs sm:grid-cols-2">
              <div><dt className="text-muted">Skill Name</dt><dd className="mt-0.5 font-semibold text-ink">{viewSkill.name}</dd></div>
              <div><dt className="text-muted">Category</dt><dd className="mt-0.5 font-semibold text-ink">{viewSkill.category || 'Technical'}</dd></div>
              <div className="sm:col-span-2"><dt className="text-muted">Skill ID</dt><dd className="mt-0.5 font-mono text-[11px] text-slate-600">{viewSkill.id}</dd></div>
            </dl>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-muted">Aliases</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {viewSkill.aliases?.length > 0 ? (
                  viewSkill.aliases.map((a) => <Badge key={a} variant="indigo">{a}</Badge>)
                ) : (
                  <span className="text-xs text-muted">No aliases configured.</span>
                )}
              </div>
            </div>
          </div>
        )}
      </DetailModal>
    </div>
  );
}
