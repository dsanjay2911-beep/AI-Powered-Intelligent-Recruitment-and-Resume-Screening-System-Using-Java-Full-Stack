import { Card } from '../../components/ui/Card';

export function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-14 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-extrabold text-navy">Terms &amp; Conditions</h1>
      <p className="text-sm text-slate-500">Academic Demonstration Terms — TalentIQ AI</p>
      <Card className="space-y-5 text-sm leading-relaxed text-slate-600">
        <section>
          <h2 className="text-base font-bold text-navy">1. Purpose</h2>
          <p className="mt-1">TalentIQ AI is a final-year academic project intended for demonstration, learning, and evaluation. No real employment contracts are created on this platform.</p>
        </section>
        <section>
          <h2 className="text-base font-bold text-navy">2. Accurate Information</h2>
          <p className="mt-1">Users should provide truthful profile details and use synthetic data during testing and demonstrations.</p>
        </section>
        <section>
          <h2 className="text-base font-bold text-navy">3. AI Advisory Limitation</h2>
          <p className="mt-1">Any AI-generated category predictions, semantic similarity scores, or skill gap reports are experimental aids and not guaranteed predictions of hiring outcomes.</p>
        </section>
      </Card>
    </div>
  );
}
