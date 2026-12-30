import { FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BrainCircuit,
  Briefcase,
  Building2,
  CheckCircle2,
  Compass,
  FileSearch,
  FileText,
  Layers,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
  UserCheck,
  Users,
  ChevronDown,
  Lock,
  Eye,
  Cpu,
} from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { ErrorState } from '../../components/ui/ErrorState';
import { SkeletonCard } from '../../components/ui/SkeletonCard';
import { JobCard } from '../../components/jobs/JobCard';
import { getApiErrorMessage } from '../../services/api';
import {
  fetchFeaturedJobs,
  fetchJobCategories,
  fetchPublicStatistics,
} from '../../services/publicService';
import { JobCardItem, JobCategory, PublicStatistics } from '../../types/job';

const aiFeatures = [
  {
    icon: FileSearch,
    title: 'Intelligent Resume Parsing',
    description: 'Extract skills, education, experience, and projects from PDF and DOCX resumes using PyMuPDF and spaCy.',
  },
  {
    icon: Layers,
    title: 'Resume Category Prediction',
    description: 'Classify resumes into technical domains using a trained TF-IDF and Logistic Regression model.',
  },
  {
    icon: BrainCircuit,
    title: 'Semantic Job Matching',
    description: 'Compare resume content against job descriptions using pretrained embeddings and cosine similarity.',
  },
  {
    icon: Target,
    title: 'Skill Gap Analysis',
    description: 'Highlight matched skills alongside missing or unverified requirements with clear learning suggestions.',
  },
  {
    icon: Compass,
    title: 'Smart Job Recommendations',
    description: 'Surface active published roles aligned with candidate skills and career preferences.',
  },
  {
    icon: Sparkles,
    title: 'Explainable AI Reports',
    description: 'Transparent, evidence-based reports with limitations documented — humans make the final hiring call.',
  },
];

const steps = [
  { number: '01', title: 'Create your account', desc: 'Register quickly as a candidate and access your personal portal.' },
  { number: '02', title: 'Upload your resume', desc: 'Add your PDF or DOCX resume to build a structured talent profile.' },
  { number: '03', title: 'Discover relevant jobs', desc: 'Search and filter active opportunities by role, skill, and location.' },
  { number: '04', title: 'Apply & track progress', desc: 'Follow your recruitment journey from review to final decision.' },
];

const responsibleAiPillars = [
  {
    icon: ShieldCheck,
    title: 'Human-in-the-Loop Decisions',
    desc: 'AI only assists with structured insights. Recruiters always review evidence before shortlisting, selecting, or rejecting any candidate.',
  },
  {
    icon: Lock,
    title: 'Privacy & PII Stripping',
    desc: 'Emails and phone numbers are stripped before semantic matching. Protected personal attributes are never used in any score.',
  },
  {
    icon: Eye,
    title: 'Explainable Evidence',
    desc: 'Every extracted skill, category prediction, and relevance estimate includes clear rationale and distinguishes missing evidence from lack of skill.',
  },
];

const techStack = [
  { name: 'React + TypeScript', role: 'Responsive Portals & Recharts', badge: 'Port 5173' },
  { name: 'Java Spring Boot', role: 'REST API, JWT & RBAC Security', badge: 'Port 8080' },
  { name: 'MongoDB', role: '15 Document Collections', badge: 'talentiq_ai' },
  { name: 'Python FastAPI', role: 'NLP, TF-IDF + Logistic Regression', badge: 'Port 8000' },
];

const faqs = [
  {
    q: 'Does TalentIQ AI automatically reject candidates?',
    a: 'No. Every AI output is strictly advisory. Only human recruiters can shortlist, advance, select, or reject applications with documented reasons.',
  },
  {
    q: 'How are uploaded resumes protected?',
    a: 'Resumes are validated by file signature (PDF/DOCX, max 10 MB), stored privately outside public web directories with UUID filenames, and served only to authorized owners or recruiters.',
  },
  {
    q: 'Does the project require paid AI APIs?',
    a: 'No. TalentIQ AI runs 100% locally on a student laptop using FastAPI, scikit-learn, and MongoDB without OpenAI or other paid API keys.',
  },
  {
    q: 'What does the Smart Career Roadmap show?',
    a: 'It uses a transparent rule-based mapping to turn missing job skills into structured learning objectives, key topics, and practical mini-project ideas.',
  },
];

export function HomePage() {
  const navigate = useNavigate();
  const [keyword, setKeyword] = useState('');
  const [location, setLocation] = useState('');

  const [stats, setStats] = useState<PublicStatistics | null>(null);
  const [featuredJobs, setFeaturedJobs] = useState<JobCardItem[]>([]);
  const [categories, setCategories] = useState<JobCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [statsRes, jobsRes, catsRes] = await Promise.all([
        fetchPublicStatistics(),
        fetchFeaturedJobs(),
        fetchJobCategories(),
      ]);
      setStats(statsRes);
      setFeaturedJobs(jobsRes);
      setCategories(catsRes);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to load public recruitment data.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (keyword.trim()) params.set('q', keyword.trim());
    if (location.trim()) params.set('location', location.trim());
    navigate(`/jobs${params.toString() ? `?${params.toString()}` : ''}`);
  };

  return (
    <div>
      {/* Section 01: Hero */}
      <section className="hero-surface text-white">
        <div className="mx-auto grid max-w-[1440px] items-center gap-12 px-3 py-16 sm:px-4 lg:grid-cols-2 lg:py-24 lg:px-5">
          <div>
            <Badge variant="cyan">
              <Sparkles className="h-3.5 w-3.5" />
              Smarter Recruitment. Better Opportunities.
            </Badge>
            <h1 className="mt-5 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
              Find Your Next Opportunity with Intelligent Recruitment
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-300">
              Discover relevant jobs, understand your skills, and experience transparent
              AI-assisted recruitment with TalentIQ AI.
            </p>

            {/* Interactive Search Bar */}
            <form
              onSubmit={handleSearch}
              className="mt-8 flex flex-col gap-2 rounded-2xl bg-white p-2 shadow-lg sm:flex-row sm:items-center"
            >
              <div className="flex flex-1 items-center gap-2 px-3">
                <Search className="h-4 w-4 shrink-0 text-slate-400" />
                <input
                  type="text"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  placeholder="Job title, skill, or company"
                  className="w-full py-2 text-sm text-navy placeholder:text-slate-400 focus:outline-none"
                />
              </div>
              <div className="hidden h-6 w-px bg-slate-200 sm:block" />
              <div className="flex flex-1 items-center gap-2 px-3">
                <MapPin className="h-4 w-4 shrink-0 text-slate-400" />
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Location (e.g. Chennai)"
                  className="w-full py-2 text-sm text-navy placeholder:text-slate-400 focus:outline-none"
                />
              </div>
              <Button type="submit" className="shrink-0">
                Search Jobs
              </Button>
            </form>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/jobs">
                <Button size="lg">
                  Explore Jobs
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link to="/register">
                <Button
                  size="lg"
                  variant="secondary"
                  className="border-white/20 bg-white/10 text-white hover:bg-white/20"
                >
                  Get Started
                </Button>
              </Link>
            </div>
          </div>

          {/* Right side: Lightweight SVG recruitment illustration */}
          <div className="hidden justify-center lg:flex">
            <div className="relative w-full max-w-md rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur">
              <svg viewBox="0 0 400 320" className="h-auto w-full" aria-label="Recruitment platform illustration">
                <rect x="24" y="24" width="210" height="272" rx="18" fill="#1E293B" stroke="#334155" strokeWidth="2" />
                <rect x="46" y="48" width="90" height="14" rx="7" fill="#4F46E5" />
                <rect x="46" y="74" width="150" height="10" rx="5" fill="#475569" />
                <rect x="46" y="94" width="120" height="10" rx="5" fill="#475569" />
                <rect x="46" y="130" width="60" height="22" rx="11" fill="#06B6D4" fillOpacity="0.25" stroke="#06B6D4" />
                <rect x="114" y="130" width="68" height="22" rx="11" fill="#7C3AED" fillOpacity="0.25" stroke="#7C3AED" />
                <rect x="46" y="162" width="84" height="22" rx="11" fill="#10B981" fillOpacity="0.25" stroke="#10B981" />
                <rect x="46" y="206" width="166" height="10" rx="5" fill="#334155" />
                <rect x="46" y="226" width="140" height="10" rx="5" fill="#334155" />
                <rect x="46" y="246" width="156" height="10" rx="5" fill="#334155" />

                <rect x="210" y="64" width="168" height="92" rx="16" fill="#0F172A" stroke="#4F46E5" strokeWidth="2" />
                <circle cx="246" cy="110" r="22" fill="none" stroke="#334155" strokeWidth="6" />
                <circle cx="246" cy="110" r="22" fill="none" stroke="#10B981" strokeWidth="6" strokeDasharray="96 138" strokeLinecap="round" transform="rotate(-90 246 110)" />
                <rect x="282" y="92" width="76" height="10" rx="5" fill="#E2E8F0" />
                <rect x="282" y="110" width="58" height="8" rx="4" fill="#64748B" />
                <rect x="282" y="126" width="44" height="8" rx="4" fill="#06B6D4" />

                <rect x="210" y="180" width="168" height="96" rx="16" fill="#0F172A" stroke="#7C3AED" strokeWidth="2" />
                <rect x="230" y="202" width="128" height="8" rx="4" fill="#475569" />
                <rect x="230" y="224" width="32" height="34" rx="6" fill="#4F46E5" />
                <rect x="272" y="214" width="32" height="44" rx="6" fill="#7C3AED" />
                <rect x="314" y="230" width="32" height="28" rx="6" fill="#06B6D4" />
              </svg>
              <p className="mt-3 text-center text-xs text-slate-400">
                Illustrative concept preview — actual AI resume analysis is scheduled for Phase 05.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Section 02: Platform Statistics */}
      <section className="mx-auto -mt-8 max-w-[1440px] px-3 sm:px-4 lg:px-5">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: 'Published Jobs', value: stats?.publishedJobs, icon: Briefcase, color: 'text-indigo-brand bg-indigo-50' },
            { label: 'Registered Candidates', value: stats?.registeredCandidates, icon: Users, color: 'text-ai-purple bg-purple-50' },
            { label: 'Active Recruiters', value: stats?.activeRecruiters, icon: Building2, color: 'text-cyan-700 bg-cyan-50' },
            { label: 'Applications Submitted', value: stats?.applicationsSubmitted, icon: FileText, color: 'text-emerald-700 bg-emerald-50' },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Card key={item.label} className="flex items-center gap-4 p-5">
                <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${item.color}`}>
                  <Icon className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-2xl font-extrabold tabular-nums text-navy">
                    {loading ? '—' : (item.value ?? 0)}
                  </p>
                  <p className="text-xs font-medium text-slate-500">{item.label}</p>
                </div>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Section 03: Featured Jobs */}
      <section className="mx-auto max-w-[1440px] px-3 py-16 sm:px-4 lg:px-5">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <Badge variant="indigo">Live from MongoDB</Badge>
            <h2 className="mt-2 text-2xl font-extrabold text-navy sm:text-3xl">Featured Jobs</h2>
            <p className="mt-1 text-sm text-slate-600">
              Latest published opportunities across technology and engineering.
            </p>
          </div>
          <Link to="/jobs">
            <Button variant="secondary">
              View All Jobs
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>

        {error ? (
          <ErrorState message={error} onRetry={() => void loadData()} />
        ) : loading ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <SkeletonCard key={n} />
            ))}
          </div>
        ) : featuredJobs.length === 0 ? (
          <EmptyState
            title="No published jobs yet"
            description="Once recruiters publish jobs, they will automatically appear here."
          />
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {featuredJobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        )}
      </section>

      {/* Section 04: AI Features */}
      <section className="border-y border-slate-200 bg-white py-16">
        <div className="mx-auto max-w-[1440px] px-3 sm:px-4 lg:px-5">
          <div className="max-w-2xl">
            <Badge variant="purple">Powered by Python FastAPI + ML</Badge>
            <h2 className="mt-2 text-2xl font-extrabold text-navy sm:text-3xl">
              AI-Assisted Recruitment Capabilities
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Six modular NLP and machine learning capabilities running locally inside FastAPI.
              They assist humans — they never automatically hire or reject candidates.
            </p>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {aiFeatures.map((feature) => {
              const Icon = feature.icon;
              return (
                <Card key={feature.title} className="transition hover:-translate-y-0.5 hover:border-purple-200 hover:shadow-md">
                  <div className="flex items-start justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-50 text-ai-purple">
                      <Icon className="h-5 w-5" />
                    </div>
                    <Badge variant="success">AI Ready</Badge>
                  </div>
                  <h3 className="mt-4 text-base font-bold text-navy">{feature.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{feature.description}</p>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 05: How It Works */}
      <section className="mx-auto max-w-[1440px] px-3 py-16 sm:px-4 lg:px-5">
        <div className="text-center">
          <Badge variant="cyan">Simple Workflow</Badge>
          <h2 className="mt-2 text-2xl font-extrabold text-navy sm:text-3xl">How It Works</h2>
        </div>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step) => (
            <Card key={step.number} className="relative">
              <span className="text-3xl font-extrabold text-indigo-brand/20">{step.number}</span>
              <h3 className="mt-2 text-base font-bold text-navy">{step.title}</h3>
              <p className="mt-1.5 text-sm text-slate-600">{step.desc}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Section 06: Popular Job Categories */}
      <section className="border-t border-slate-200 bg-white py-16">
        <div className="mx-auto max-w-[1440px] px-3 sm:px-4 lg:px-5">
          <div className="mb-8 flex items-end justify-between">
            <div>
              <h2 className="text-2xl font-extrabold text-navy sm:text-3xl">Popular Job Categories</h2>
              <p className="mt-1 text-sm text-slate-600">
                Browse active roles grouped by category with live job counts.
              </p>
            </div>
          </div>

          {categories.length === 0 && !loading ? (
            <EmptyState title="No categories found" description="Job categories will appear here once configured." />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  to={`/jobs?category=${encodeURIComponent(cat.slug)}`}
                  className="group rounded-2xl border border-slate-200 bg-canvas p-5 transition hover:border-indigo-300 hover:bg-white hover:shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-navy group-hover:text-indigo-brand">{cat.name}</h3>
                    <ArrowRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-indigo-brand" />
                  </div>
                  <p className="mt-1.5 line-clamp-2 text-xs text-slate-500">{cat.description}</p>
                  <p className="mt-3 text-xs font-semibold text-indigo-brand">
                    {cat.publishedJobCount} published {cat.publishedJobCount === 1 ? 'job' : 'jobs'}
                  </p>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Section 07: Benefits */}
      <section className="mx-auto max-w-[1440px] px-3 py-16 sm:px-4 lg:px-5">
        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="p-8">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-brand">
              <UserCheck className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-xl font-bold text-navy">For Candidates</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-600">
              {['Resume insights and section completeness guidance', 'Skill gap awareness and learning direction', 'Relevant published job discovery', 'Clear end-to-end application tracking'].map((b) => (
                <li key={b} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </Card>

          <Card className="p-8">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-50 text-ai-purple">
              <TrendingUp className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-xl font-bold text-navy">For Recruiters</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-600">
              {['Organized job postings and applications', 'Evidence-based resume analysis assistance', 'Structured candidate review and shortlisting', 'Visual recruitment pipeline management'].map((b) => (
                <li key={b} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </section>

      {/* Section 07.5: Responsible AI & Architecture */}
      <section className="border-y border-slate-200 bg-white py-16">
        <div className="mx-auto max-w-[1440px] space-y-14 px-3 sm:px-4 lg:px-5">
          <div>
            <div className="max-w-2xl">
              <Badge variant="success">Responsible AI</Badge>
              <h2 className="mt-2 text-2xl font-extrabold text-navy sm:text-3xl">
                Built for Fairness, Privacy &amp; Transparency
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                TalentIQ AI separates machine learning assistance from human decision-making across every stage of recruitment.
              </p>
            </div>
            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {responsibleAiPillars.map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <Card key={pillar.title} className="bg-canvas transition hover:border-emerald-200 hover:bg-white hover:shadow-md">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-success">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-4 text-base font-bold text-navy">{pillar.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">{pillar.desc}</p>
                  </Card>
                );
              })}
            </div>
          </div>

          <div>
            <div className="mb-6 flex items-center gap-2">
              <Cpu className="h-5 w-5 text-indigo-brand" />
              <h2 className="text-xl font-extrabold text-navy">Three-Service Full Stack Architecture</h2>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {techStack.map((item) => (
                <div key={item.name} className="rounded-2xl border border-slate-200 bg-canvas p-5 transition hover:border-indigo-200 hover:bg-white">
                  <Badge variant="indigo">{item.badge}</Badge>
                  <h3 className="mt-3 text-base font-bold text-navy">{item.name}</h3>
                  <p className="mt-1 text-xs text-slate-500">{item.role}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Section 07.8: FAQ Accordion */}
      <section className="mx-auto max-w-4xl px-3 py-16 sm:px-4 lg:px-5">
        <div className="mb-8 text-center">
          <Badge variant="cyan">Got Questions?</Badge>
          <h2 className="mt-2 text-2xl font-extrabold text-navy sm:text-3xl">Frequently Asked Questions</h2>
        </div>
        <div className="space-y-3">
          {faqs.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={item.q} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-bold text-navy hover:bg-slate-50"
                >
                  <span>{item.q}</span>
                  <ChevronDown className={`h-4 w-4 shrink-0 text-slate-500 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                </button>
                {isOpen && (
                  <div className="border-t border-slate-100 px-5 py-3.5 text-sm leading-relaxed text-slate-600">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Section 08: Call to Action */}
      <section className="mx-auto max-w-[1440px] px-3 pb-16 sm:px-4 lg:px-5">
        <div className="brand-gradient rounded-3xl px-6 py-14 text-center text-white shadow-lg sm:px-12">
          <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            Your Next Career Opportunity Starts Here
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-indigo-100 sm:text-base">
            Join TalentIQ AI to explore active openings and experience smarter, transparent hiring.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              to="/register"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-white px-6 py-3 text-sm font-bold text-indigo-brand shadow-sm transition hover:bg-indigo-50"
            >
              Create Account
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/jobs"
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/40 bg-white/10 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/20"
            >
              Explore Jobs
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
