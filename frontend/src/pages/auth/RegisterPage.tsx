import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, BrainCircuit, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { PasswordInput } from '../../components/forms/PasswordInput';
import { Button } from '../../components/ui/Button';
import { getApiErrorMessage } from '../../services/api';
import { RegisterPayload } from '../../types/auth';

export function RegisterPage() {
  const { register: registerCandidate } = useAuth();
  const navigate = useNavigate();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<RegisterPayload>();

  const passwordValue = watch('password');

  const onSubmit = async (data: RegisterPayload) => {
    setErrorMsg(null);
    try {
      await registerCandidate(data);
      navigate('/candidate/dashboard', { replace: true });
    } catch (err) {
      setErrorMsg(getApiErrorMessage(err, 'Registration failed. Please check your details.'));
    }
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="hero-surface hidden flex-col justify-between p-12 text-white lg:flex">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="brand-gradient flex h-10 w-10 items-center justify-center rounded-xl">
            <BrainCircuit className="h-5 w-5" />
          </div>
          <span className="text-xl font-extrabold tracking-tight">TalentIQ AI</span>
        </Link>

        <div>
          <h2 className="text-3xl font-extrabold leading-tight">Start Your Candidate Journey</h2>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-300">
            Create your free candidate account. Recruiter and Admin accounts are managed exclusively
            by the platform administrator.
          </p>
          <ul className="mt-6 space-y-2.5 text-sm text-slate-200">
            {['Initial candidate profile created automatically', 'BCrypt password hashing in MongoDB', 'Browse active published opportunities'].map((item) => (
              <li key={item} className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-success" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="text-xs text-slate-400">Final-Year Academic Project — TalentIQ AI</p>
      </div>

      <div className="flex flex-col justify-center bg-white px-6 py-10 sm:px-12">
        <div className="mx-auto w-full max-w-md">
          <Link to="/" className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-indigo-brand">
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Link>

          <h1 className="mt-5 text-2xl font-extrabold text-navy sm:text-3xl">Create Candidate Account</h1>
          <p className="mt-1 text-sm text-slate-600">Register to explore opportunities with TalentIQ AI.</p>

          {errorMsg && (
            <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-4" noValidate>
            <div>
              <label htmlFor="fullName" className="mb-1 block text-sm font-medium text-navy">
                Full Name
              </label>
              <input
                id="fullName"
                type="text"
                {...register('fullName', {
                  required: 'Full name is required',
                  minLength: { value: 2, message: 'Enter at least 2 characters' },
                })}
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-brand focus:outline-none focus:ring-2 focus:ring-indigo-brand/20"
                placeholder="Your full name"
              />
              {errors.fullName && <p className="mt-1 text-xs text-danger">{errors.fullName.message}</p>}
            </div>

            <div>
              <label htmlFor="email" className="mb-1 block text-sm font-medium text-navy">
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
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-brand focus:outline-none focus:ring-2 focus:ring-indigo-brand/20"
                placeholder="you@example.com"
              />
              {errors.email && <p className="mt-1 text-xs text-danger">{errors.email.message}</p>}
            </div>

            <div>
              <label htmlFor="mobile" className="mb-1 block text-sm font-medium text-navy">
                Mobile Number
              </label>
              <input
                id="mobile"
                type="tel"
                {...register('mobile', {
                  required: 'Mobile number is required',
                  pattern: { value: /^[0-9+\-\s]{8,15}$/, message: 'Enter a valid mobile number' },
                })}
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-brand focus:outline-none focus:ring-2 focus:ring-indigo-brand/20"
                placeholder="9876543210"
              />
              {errors.mobile && <p className="mt-1 text-xs text-danger">{errors.mobile.message}</p>}
            </div>

            <PasswordInput
              label="Password"
              placeholder="Minimum 8 characters"
              error={errors.password?.message}
              {...register('password', {
                required: 'Password is required',
                minLength: { value: 8, message: 'Password must be at least 8 characters' },
              })}
            />

            <PasswordInput
              label="Confirm Password"
              placeholder="Re-enter your password"
              error={errors.confirmPassword?.message}
              {...register('confirmPassword', {
                required: 'Please confirm your password',
                validate: (val) => val === passwordValue || 'Passwords do not match',
              })}
            />

            <label className="flex items-start gap-2.5 text-xs text-slate-600">
              <input
                type="checkbox"
                className="mt-0.5 rounded border-slate-300 text-indigo-brand focus:ring-indigo-brand"
                {...register('acceptedTerms', {
                  required: 'You must accept the Terms and Privacy Policy',
                })}
              />
              <span>
                I accept the{' '}
                <Link to="/terms" className="font-semibold text-indigo-brand hover:underline">
                  Terms &amp; Conditions
                </Link>{' '}
                and{' '}
                <Link to="/privacy" className="font-semibold text-indigo-brand hover:underline">
                  Privacy Policy
                </Link>
                .
              </span>
            </label>
            {errors.acceptedTerms && <p className="text-xs text-danger">{errors.acceptedTerms.message}</p>}

            <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? 'Creating account...' : 'Create Account'}
            </Button>
          </form>

          <p className="mt-5 text-center text-sm text-slate-600">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-indigo-brand hover:underline">
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
