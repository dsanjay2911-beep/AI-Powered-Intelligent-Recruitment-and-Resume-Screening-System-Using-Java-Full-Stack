import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { PasswordInput } from '../../components/forms/PasswordInput';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { getApiErrorMessage } from '../../services/api';
import { resetPasswordRequest } from '../../services/authService';

interface ResetForm {
  token: string;
  newPassword: string;
  confirmPassword: string;
}

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const [message, setMessage] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ResetForm>({
    defaultValues: { token: searchParams.get('token') || '' },
  });

  const newPasswordValue = watch('newPassword');

  const onSubmit = async (data: ResetForm) => {
    setMessage(null);
    setErrorMsg(null);
    try {
      const msg = await resetPasswordRequest(data.token, data.newPassword, data.confirmPassword);
      setMessage(msg);
    } catch (err) {
      setErrorMsg(getApiErrorMessage(err, 'Invalid or expired reset token.'));
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas px-4 py-12">
      <Card className="w-full max-w-md p-8">
        <Link to="/login" className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-indigo-brand">
          <ArrowLeft className="h-4 w-4" />
          Back to Sign In
        </Link>
        <h1 className="mt-5 text-2xl font-extrabold text-navy">Reset Password</h1>
        <p className="mt-1.5 text-sm text-slate-600">
          Enter your single-use reset token and choose a new password.
        </p>

        {message && (
          <div className="mt-4 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{message}</span>
          </div>
        )}

        {errorMsg && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-4" noValidate>
          <div>
            <label htmlFor="token" className="mb-1.5 block text-sm font-medium text-navy">
              Reset Token
            </label>
            <input
              id="token"
              type="text"
              {...register('token', { required: 'Reset token is required' })}
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-brand focus:outline-none focus:ring-2 focus:ring-indigo-brand/20"
              placeholder="Paste your reset token"
            />
            {errors.token && <p className="mt-1 text-xs text-danger">{errors.token.message}</p>}
          </div>

          <PasswordInput
            label="New Password"
            placeholder="Minimum 8 characters"
            error={errors.newPassword?.message}
            {...register('newPassword', {
              required: 'New password is required',
              minLength: { value: 8, message: 'Password must be at least 8 characters' },
            })}
          />

          <PasswordInput
            label="Confirm New Password"
            placeholder="Re-enter your new password"
            error={errors.confirmPassword?.message}
            {...register('confirmPassword', {
              required: 'Please confirm your new password',
              validate: (val) => val === newPasswordValue || 'Passwords do not match',
            })}
          />

          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? 'Resetting password...' : 'Reset Password'}
          </Button>
        </form>
      </Card>
    </div>
  );
}
