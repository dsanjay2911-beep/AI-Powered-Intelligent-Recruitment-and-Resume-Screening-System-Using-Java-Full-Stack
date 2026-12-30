import { FormEvent, useEffect, useState } from 'react';
import { Bell, CheckCircle2, Lock, Save, Shield } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { getApiErrorMessage } from '../../services/api';
import {
  changePassword,
  fetchAccountSettings,
  submitDataRequest,
  updateAccountSettings,
} from '../../services/candidateService';

export function CandidateSettingsPage() {
  const [emailEnabled, setEmailEnabled] = useState(true);
  const [appAlerts, setAppAlerts] = useState(true);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [msg, setMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchAccountSettings().then((s) => {
      setEmailEnabled(s.emailNotificationsEnabled);
      setAppAlerts(s.applicationAlertsEnabled);
    }).catch(() => {});
  }, []);

  const handleSavePrefs = async () => {
    setError(null); setMsg(null);
    try {
      await updateAccountSettings({ emailNotificationsEnabled: emailEnabled, applicationAlertsEnabled: appAlerts });
      setMsg('Notification preferences saved.');
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  };

  const handlePasswordChange = async (e: FormEvent) => {
    e.preventDefault();
    setError(null); setMsg(null);
    try {
      const m = await changePassword({ currentPassword, newPassword, confirmPassword });
      setMsg(m);
      setCurrentPassword(''); setNewPassword(''); setConfirmPassword('');
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="premium-banner relative overflow-hidden rounded-3xl p-7 text-white shadow-lg">
        <div className="relative">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-blue-100">
            <Shield className="h-3.5 w-3.5" /> Security &amp; Preferences
          </span>
          <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight sm:text-3xl">Account Settings</h1>
          <p className="mt-1 text-sm text-slate-200">
            Manage your password, notification alerts, and data privacy requests.
          </p>
        </div>
      </div>

      {msg && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
          <CheckCircle2 className="h-4 w-4" />{msg}
        </div>
      )}
      {error && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-enterprise-blue">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-bold text-ink">Change Password</h2>
              <p className="text-xs text-muted">Keep your account secure with a strong password.</p>
            </div>
          </div>
          <form onSubmit={(e) => void handlePasswordChange(e)} className="space-y-3">
            <input type="password" required placeholder="Current password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm" />
            <input type="password" required minLength={8} placeholder="New password (min 8 chars)" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm" />
            <input type="password" required placeholder="Confirm new password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm" />
            <Button type="submit" className="w-full">Update Password</Button>
          </form>
        </Card>

        <div className="space-y-6">
          <Card className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50 text-ai-purple">
                <Bell className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-bold text-ink">Notification Preferences</h2>
                <p className="text-xs text-muted">Choose how TalentIQ AI notifies you.</p>
              </div>
            </div>
            <label className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-700">
              <input type="checkbox" checked={emailEnabled} onChange={(e) => setEmailEnabled(e.target.checked)} />
              Receive email notifications (when SMTP is enabled)
            </label>
            <label className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-700">
              <input type="checkbox" checked={appAlerts} onChange={(e) => setAppAlerts(e.target.checked)} />
              Receive in-app application &amp; interview alerts
            </label>
            <Button variant="secondary" className="w-full" onClick={() => void handleSavePrefs()}>
              <Save className="h-4 w-4" /> Save Preferences
            </Button>
          </Card>

          <Card className="space-y-3">
            <h2 className="font-bold text-ink">Privacy &amp; Data Requests</h2>
            <p className="text-xs text-muted">Request profile correction or account deactivation review by an administrator.</p>
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" size="sm" onClick={() => void submitDataRequest({ type: 'DATA_CORRECTION', details: 'Requested profile data review' }).then(setMsg)}>
                Request Data Correction
              </Button>
              <Button variant="danger" size="sm" onClick={() => void submitDataRequest({ type: 'DEACTIVATION', details: 'Requested account deactivation' }).then(setMsg)}>
                Request Deactivation
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
