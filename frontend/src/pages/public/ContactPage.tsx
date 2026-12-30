import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { CheckCircle2, Mail, Send } from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { getApiErrorMessage } from '../../services/api';
import { submitContactEnquiry } from '../../services/publicService';
import { EnquiryPayload } from '../../types/job';

export function ContactPage() {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<EnquiryPayload>();

  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const onSubmit = async (data: EnquiryPayload) => {
    setSuccessMsg(null);
    setErrorMsg(null);
    try {
      const msg = await submitContactEnquiry(data);
      setSuccessMsg(msg);
      reset();
    } catch (err) {
      setErrorMsg(getApiErrorMessage(err, 'Unable to submit your enquiry. Please try again.'));
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="mb-8">
        <Badge variant="indigo">Get in Touch</Badge>
        <h1 className="mt-3 text-3xl font-extrabold text-navy">Contact TalentIQ AI</h1>
        <p className="mt-2 text-sm text-slate-600">
          Have a question about the platform or academic project? Send us an enquiry and it will be
          saved directly in MongoDB.
        </p>
      </div>

      <Card>
        {successMsg && (
          <div className="mb-6 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {errorMsg && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="fullName" className="mb-1.5 block text-sm font-medium text-navy">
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
              <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-navy">
                Email Address
              </label>
              <input
                id="email"
                type="email"
                {...register('email', {
                  required: 'Email is required',
                  pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Enter a valid email' },
                })}
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-brand focus:outline-none focus:ring-2 focus:ring-indigo-brand/20"
                placeholder="you@example.com"
              />
              {errors.email && <p className="mt-1 text-xs text-danger">{errors.email.message}</p>}
            </div>
          </div>

          <div>
            <label htmlFor="subject" className="mb-1.5 block text-sm font-medium text-navy">
              Subject
            </label>
            <input
              id="subject"
              type="text"
              {...register('subject', {
                required: 'Subject is required',
                minLength: { value: 3, message: 'Enter at least 3 characters' },
              })}
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-brand focus:outline-none focus:ring-2 focus:ring-indigo-brand/20"
              placeholder="How can we help?"
            />
            {errors.subject && <p className="mt-1 text-xs text-danger">{errors.subject.message}</p>}
          </div>

          <div>
            <label htmlFor="message" className="mb-1.5 block text-sm font-medium text-navy">
              Message
            </label>
            <textarea
              id="message"
              rows={5}
              {...register('message', {
                required: 'Message is required',
                minLength: { value: 10, message: 'Please write at least 10 characters' },
              })}
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-brand focus:outline-none focus:ring-2 focus:ring-indigo-brand/20"
              placeholder="Write your message here..."
            />
            {errors.message && <p className="mt-1 text-xs text-danger">{errors.message.message}</p>}
          </div>

          <Button type="submit" disabled={isSubmitting}>
            <Send className="h-4 w-4" />
            {isSubmitting ? 'Submitting...' : 'Submit Enquiry'}
          </Button>
        </form>
      </Card>

      <div className="mt-6 flex items-center gap-2 text-sm text-slate-500">
        <Mail className="h-4 w-4 text-indigo-brand" />
        <span>Academic project demonstration — enquiries are persisted locally in MongoDB.</span>
      </div>
    </div>
  );
}
