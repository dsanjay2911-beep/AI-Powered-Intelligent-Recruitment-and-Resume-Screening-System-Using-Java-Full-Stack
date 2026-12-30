import { BrainCircuit, ShieldCheck, Target, Users } from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Card } from '../../components/ui/Card';

export function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-10 px-4 py-14 sm:px-6 lg:px-8">
      <div>
        <Badge variant="indigo">About TalentIQ AI</Badge>
        <h1 className="mt-3 text-3xl font-extrabold text-navy sm:text-4xl">
          AI-Powered Intelligent Recruitment and Resume Screening System
        </h1>
        <p className="mt-4 text-base leading-relaxed text-slate-600">
          TalentIQ AI is a final-year academic project designed to demonstrate how Natural Language
          Processing and Machine Learning can assist recruiters and job seekers while keeping
          recruitment decisions transparent, explainable, and human-led.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <Target className="h-6 w-6 text-indigo-brand" />
          <h2 className="mt-3 text-lg font-bold text-navy">Project Objectives</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Reduce manual resume screening effort, highlight relevant skills clearly, provide skill
            gap feedback to candidates, and streamline recruitment workflows from application to
            interview decision.
          </p>
        </Card>

        <Card>
          <ShieldCheck className="h-6 w-6 text-success" />
          <h2 className="mt-3 text-lg font-bold text-navy">Responsible AI Principles</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            AI in TalentIQ AI is strictly advisory. It never automatically hires or rejects
            candidates, never uses protected personal attributes for matching, and always pairs
            outputs with human review.
          </p>
        </Card>
      </div>

      <Card>
        <div className="flex items-center gap-2">
          <BrainCircuit className="h-5 w-5 text-ai-purple" />
          <h2 className="text-lg font-bold text-navy">Technology Stack</h2>
        </div>
        <div className="mt-4 grid gap-4 text-sm sm:grid-cols-3">
          <div>
            <h3 className="font-bold text-navy">Frontend</h3>
            <p className="mt-1 text-slate-600">React, TypeScript, Vite, Tailwind CSS, Axios, Recharts</p>
          </div>
          <div>
            <h3 className="font-bold text-navy">Backend &amp; Database</h3>
            <p className="mt-1 text-slate-600">Java Spring Boot, Spring Security, JWT, BCrypt, MongoDB</p>
          </div>
          <div>
            <h3 className="font-bold text-navy">AI Service (Phase 05)</h3>
            <p className="mt-1 text-slate-600">Python FastAPI, Scikit-learn, spaCy, Sentence Transformers</p>
          </div>
        </div>
      </Card>

      <Card className="bg-indigo-50/60 border-indigo-100">
        <div className="flex items-start gap-3">
          <Users className="mt-0.5 h-5 w-5 text-indigo-brand" />
          <p className="text-sm text-slate-700">
            <strong>Academic Note:</strong> This platform runs locally with synthetic seed data and
            requires no paid cloud APIs. AI parsing, classification, and matching modules are being
            implemented in Phase 05.
          </p>
        </div>
      </Card>
    </div>
  );
}
