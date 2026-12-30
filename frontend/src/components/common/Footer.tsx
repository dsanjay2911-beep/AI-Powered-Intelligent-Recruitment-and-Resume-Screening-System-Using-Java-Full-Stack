import { Link } from 'react-router-dom';
import { BrainCircuit } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-navy text-slate-300">
      <div className="mx-auto grid max-w-[1440px] gap-10 px-3 py-12 sm:px-4 md:grid-cols-4 lg:px-5">
        <div className="md:col-span-1">
          <Link to="/" className="flex items-center gap-2.5 text-white">
            <div className="brand-gradient flex h-9 w-9 items-center justify-center rounded-xl">
              <BrainCircuit className="h-5 w-5" />
            </div>
            <span className="text-lg font-extrabold tracking-tight">TalentIQ AI</span>
          </Link>
          <p className="mt-3 text-sm leading-relaxed text-slate-400">
            Smarter Recruitment. Better Opportunities. Final-year academic project built with React,
            Spring Boot, MongoDB, and Python FastAPI.
          </p>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-white">Quick Links</h3>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link to="/" className="transition hover:text-white">
                Home
              </Link>
            </li>
            <li>
              <Link to="/jobs" className="transition hover:text-white">
                Find Jobs
              </Link>
            </li>
            <li>
              <Link to="/how-it-works" className="transition hover:text-white">
                How It Works
              </Link>
            </li>
            <li>
              <Link to="/about" className="transition hover:text-white">
                About Us
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-white">For Candidates</h3>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link to="/register" className="transition hover:text-white">
                Create Account
              </Link>
            </li>
            <li>
              <Link to="/login" className="transition hover:text-white">
                Sign In
              </Link>
            </li>
            <li>
              <Link to="/forgot-password" className="transition hover:text-white">
                Forgot Password
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-white">Information</h3>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link to="/contact" className="transition hover:text-white">
                Contact Us
              </Link>
            </li>
            <li>
              <Link to="/privacy" className="transition hover:text-white">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link to="/terms" className="transition hover:text-white">
                Terms &amp; Conditions
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-2 px-3 py-5 text-xs text-slate-400 sm:flex-row sm:px-4 lg:px-5">
          <span>&copy; {new Date().getFullYear()} TalentIQ AI. Academic Demonstration Project.</span>
          <span>AI assists recruitment decisions — humans make the final call.</span>
        </div>
      </div>
    </footer>
  );
}
