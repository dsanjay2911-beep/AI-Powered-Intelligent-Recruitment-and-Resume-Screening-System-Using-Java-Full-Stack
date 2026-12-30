import { Card } from '../../components/ui/Card';

export function PrivacyPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-14 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-extrabold text-navy">Privacy Policy</h1>
      <p className="text-sm text-slate-500">Academic Demonstration Policy — TalentIQ AI</p>
      <Card className="space-y-5 text-sm leading-relaxed text-slate-600">
        <section>
          <h2 className="text-base font-bold text-navy">1. Data Collection</h2>
          <p className="mt-1">We collect account details (name, email, mobile number), candidate profile data, contact enquiries, and uploaded resumes solely to demonstrate recruitment workflows in a local academic environment.</p>
        </section>
        <section>
          <h2 className="text-base font-bold text-navy">2. Resume Storage</h2>
          <p className="mt-1">Uploaded resumes are stored privately on the local server disk and served only through authorized backend API endpoints.</p>
        </section>
        <section>
          <h2 className="text-base font-bold text-navy">3. AI Processing &amp; Human Decisions</h2>
          <p className="mt-1">AI processing (Phase 05) extracts job-relevant skills and calculates experimental relevance indicators. Protected personal characteristics such as age, gender, caste, religion, or disability are never used. All hiring decisions are made by humans.</p>
        </section>
        <section>
          <h2 className="text-base font-bold text-navy">4. Account Security</h2>
          <p className="mt-1">Passwords are stored exclusively as BCrypt hashes. API access is protected using JWT authentication and role-based authorization.</p>
        </section>
      </Card>
    </div>
  );
}
