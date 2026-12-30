import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, BrainCircuit, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { PasswordInput } from '../../components/forms/PasswordInput';
import { Button } from '../../components/ui/Button';
import { getApiErrorMessage } from '../../services/api';
import { LoginPayload } from '../../types/auth';
import { getDashboardPath } from '../../utils/formatters';

const DEMO_ACCOUNTS = [
  { label: 'Admin', email: 'admin@talentiq.test', password: 'Admin@12345', color: 'border-indigo-200 bg-indigo-50 text-indigo-brand hover:bg-indigo-100' },
  { label: 'Recruiter', email: 'recruiter@talentiq.test', password: 'Recruiter@123', color: 'border-purple-200 bg-purple-50 text-ai-purple hover:bg-purple-100' },
  { label: 'Candidate', email: 'candidate@talentiq.test', password: 'Candidate@123', color: 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100' },
];

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [demoLoading, setDemoLoading] = useState<string | null>(null);

  const fromPath = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname;

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginPayload>();

  const onSubmit = async (data: LoginPayload) => {
    setErrorMsg(null);
    try {
      const user = await login(data);
      const target = fromPath && fromPath.startsWith('/jobs/') && user.role === 'CANDIDATE'
        ? fromPath
        : getDashboardPath(user.role);
      navigate(target, { replace: true });
    } catch (err) {
      setErrorMsg(getApiErrorMessage(err, 'Invalid email or password.'));
    }
  };

  const handleDemoLogin = async (account: (typeof DEMO_ACCOUNTS)[number]) => {
    setErrorMsg(null);
    setValue('email', account.email);
    setValue('password', account.password);
    setDemoLoading(account.label);
    try {
      const user = await login({ email: account.email, password: account.password });
      const target = fromPath && fromPath.startsWith('/jobs/') && user.role === 'CANDIDATE'
        ? fromPath
        : getDashboardPath(user.role);
      navigate(target, { replace: true });
    } catch (err) {
      setErrorMsg(getApiErrorMessage(err, 'Demo login failed. Verify backend and MongoDB are running.'));
    } finally {
      setDemoLoading(null);
    }
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Left branding panel */}
      <div className="hero-surface hidden flex-col justify-between p-12 text-white lg:flex">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="brand-gradient flex h-10 w-10 items-center justify-center rounded-xl">
            <BrainCircuit className="h-5 w-5" />
          </div>
          <span className="text-xl font-extrabold tracking-tight">TalentIQ AI</span>
        </Link>

        <div>
          <h2 className="text-3xl font-extrabold leading-tight">
            Smarter Recruitment. Better Opportunities.
          </h2>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-300">
            Sign in to access your role-specific dashboard. Your role is determined securely by the
            backend — no manual role selection required.
          </p>
          <ul className="mt-6 space-y-2.5 text-sm text-slate-200">
            {['Role-based security with JWT & BCrypt', 'Live MongoDB-backed job postings', 'Transparent AI-assisted workflow'].map((item) => (
              <li key={item} className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-success" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="text-xs text-slate-400">Final-Year Academic Project — TalentIQ AI</p>
      </div>

      {/* Right form panel */}
      <div className="flex flex-col justify-center bg-white px-6 py-12 sm:px-12">
        <div className="mx-auto w-full max-w-md">
          <Link to="/" className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-indigo-brand">
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Link>

          <h1 className="mt-6 text-2xl font-extrabold text-navy sm:text-3xl">Welcome Back</h1>
          <p className="mt-1.5 text-sm text-slate-600">Sign in to your TalentIQ AI account.</p>

          {errorMsg && (
            <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-5" noValidate>
            <div>
              <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-navy">
                Email Address
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                {...register('email', {
                  required: 'Email is required',
                  pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Enter a valid email address' },
                })}
                className={`w-full rounded-lg border px-3.5 py-2.5 text-sm text-navy placeholder:text-slate-400 focus:border-indigo-brand focus:outline-none focus:ring-2 focus:ring-indigo-brand/20 ${
                  errors.email ? 'border-danger' : 'border-slate-300'
                }`}
                placeholder="you@example.com"
              />
              {errors.email && <p className="mt-1 text-xs font-medium text-danger">{errors.email.message}</p>}
            </div>

            <PasswordInput
              label="Password"
              autoComplete="current-password"
              placeholder="Enter your password"
              error={errors.password?.message}
              {...register('password', { required: 'Password is required' })}
            />

            <div className="flex justify-end">
              <Link to="/forgot-password" className="text-sm font-medium text-indigo-brand hover:underline">
                Forgot password?
              </Link>
            </div>

            <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? 'Signing in...' : 'Sign In'}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-600">
            New candidate?{' '}
            <Link to="/register" className="font-semibold text-indigo-brand hover:underline">
              Create Account
            </Link>
          </p>

          {/* Quick Demo Login Buttons (Development Only) */}
          <div className="mt-8 border-t border-slate-200 pt-6">
            <p className="mb-3 text-center text-xs font-semibold uppercase tracking-wide text-slate-500">
              Quick Demo Login (Development Only)
            </p>
            <div className="grid gap-2.5 sm:grid-cols-3">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.label}
                  type="button"
                  disabled={demoLoading !== null || isSubmitting}
                  onClick={() => void handleDemoLogin(acc)}
                  className={`rounded-xl border px-3 py-2.5 text-left transition disabled:opacity-60 ${acc.color}`}
                >
                  <span className="block text-xs font-bold">
                    {demoLoading === acc.label ? 'Signing in...' : acc.label}
                  </span>
                  <span className="mt-0.5 block truncate text-[11px] opacity-80">{acc.email}</span>
                  <span className="block text-[10px] opacity-70">{acc.password}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
