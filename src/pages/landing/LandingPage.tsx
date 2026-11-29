import React from 'react';
import { Link } from 'react-router-dom';
import {
  TrendingUp,
  FileSpreadsheet,
  CheckCircle2,
  Lock,
  ArrowRight,
  Sparkles,
} from 'lucide-react';

export const LandingPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 selection:bg-emerald-500 selection:text-slate-950">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-slate-900"
      >
        Skip to main content
      </a>

      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-950/80 backdrop-blur sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500 font-black text-slate-950 shadow-lg shadow-emerald-500/20 text-lg">
              FF
            </div>
            <div>
              <span className="text-xl font-black tracking-wider text-white">FINFLOW</span>
              <span className="block text-[10px] uppercase font-bold text-emerald-400 tracking-widest">
                Enterprise SaaS
              </span>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-400">
            <a href="#features" className="hover:text-emerald-400 transition-colors">Features</a>
            {/* <a href="#security" className="hover:text-emerald-400 transition-colors">Security & Invariants</a>
            <a href="#pricing" className="hover:text-emerald-400 transition-colors">Pricing</a> */}
          </nav>

          <div className="flex items-center gap-4">
            <Link
              to="/login"
              className="text-sm font-semibold text-slate-300 hover:text-white px-4 py-2 transition-colors"
            >
              Sign In
            </Link>
            <Link
              to="/login"
              className="rounded-lg bg-emerald-500 px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-emerald-400 transition-all shadow-lg shadow-emerald-500/25"
            >
              Launch Demo
            </Link>
          </div>
        </div>
      </header>

      <main id="main-content">
      {/* Hero Section */}
      <section className="relative pt-24 pb-20 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-emerald-900/20 via-slate-950 to-slate-950 pointer-events-none" />

        <div className="max-w-5xl mx-auto px-6 text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold uppercase tracking-wider mb-8">
            <Sparkles aria-hidden="true" className="w-3.5 h-3.5" />
            Enterprise Financial Operating System
          </div>

          <h1 className="text-5xl md:text-6xl font-black text-white tracking-tight leading-tight md:leading-none mb-6">
            Ai Powered Financial Management with <br className="hidden md:block" />
            <span className="bg-gradient-to-r from-emerald-400 to-teal-300 bg-clip-text text-transparent">
              Mathematical Precision.
            </span>
          </h1>

          <p className="text-lg md:text-xl text-slate-400 max-w-3xl mx-auto mb-10 leading-relaxed">
            Eliminate IEEE floating-point drift, prevent race conditions with server-side idempotency, enforce multi-tenant isolation, and streamline invoice-to-cash workflows with AI-assisted advisory insights.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
            <Link
              to="/login"
              className="w-full sm:w-auto flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-8 py-4 text-base font-bold text-slate-950 hover:bg-emerald-400 transition-all shadow-xl shadow-emerald-500/20"
            >
              <span>Explore Demo Workspace</span>
              <ArrowRight aria-hidden="true" className="w-4 h-4" />
            </Link>
            <Link
              to="/register"
              className="w-full sm:w-auto rounded-xl border border-slate-700 bg-slate-900/80 px-8 py-4 text-base font-bold text-slate-300 hover:bg-slate-800 transition-all"
            >
              Create Organization
            </Link>
          </div>

          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-6 rounded-2xl bg-slate-900/60 border border-slate-800 backdrop-blur-md">
            <div>
              <div className="text-2xl font-black text-white">100%</div>
              <div className="text-xs text-slate-400 uppercase tracking-wider mt-1">Exact Cents Math</div>
            </div>
            <div>
              <div className="text-2xl font-black text-emerald-400">6 Roles</div>
              <div className="text-xs text-slate-400 uppercase tracking-wider mt-1">RBAC & Isolation</div>
            </div>
            <div>
              <div className="text-2xl font-black text-white">Idempotent</div>
              <div className="text-xs text-slate-400 uppercase tracking-wider mt-1">Payment Mutations</div>
            </div>
            <div>
              <div className="text-2xl font-black text-teal-400">Gemini AI</div>
              <div className="text-xs text-slate-400 uppercase tracking-wider mt-1">Advisory Categorization</div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Architectural Pillars */}
      <section id="features" className="py-20 border-t border-slate-800 bg-slate-900/30">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl font-black text-white mb-4">Enterprise Capabilities Built for Scale</h2>
            <p className="text-slate-400 text-sm">
              Designed according to GAAP-aligned principles, strict tenant boundaries, and immutable audit logs.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-8 hover:border-slate-700 transition-all">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400 mb-6">
                <FileSpreadsheet aria-hidden="true" className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white mb-3">Invoice & Payment Engine</h3>
              <p className="text-slate-400 text-sm leading-relaxed mb-4">
                Draft, issue, and settle invoices with dynamic line items, taxes, discounts, and partial payments. Automatic server-side sequence generation per organization.
              </p>
              <ul className="text-xs text-slate-300 space-y-2">
                <li className="flex items-center gap-2"><CheckCircle2 aria-hidden="true" className="w-4 h-4 text-emerald-400" /> Downloadable PDF invoices</li>
                <li className="flex items-center gap-2"><CheckCircle2 aria-hidden="true" className="w-4 h-4 text-emerald-400" /> Overpayment rejection invariants</li>
                <li className="flex items-center gap-2"><CheckCircle2 aria-hidden="true" className="w-4 h-4 text-emerald-400" /> Optimistic concurrency controls</li>
              </ul>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-8 hover:border-slate-700 transition-all">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-500/10 text-teal-400 mb-6">
                <Lock aria-hidden="true" className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white mb-3">Expenses & Approval Chains</h3>
              <p className="text-slate-400 text-sm leading-relaxed mb-4">
                Employee expense claims with receipt attachments, customizable approval limits, and multi-tier approval actions. Strict policy checks prevent self-approval.
              </p>
              <ul className="text-xs text-slate-300 space-y-2">
                <li className="flex items-center gap-2"><CheckCircle2 aria-hidden="true" className="w-4 h-4 text-teal-400" /> Receipt storage via Cloudinary</li>
                <li className="flex items-center gap-2"><CheckCircle2 aria-hidden="true" className="w-4 h-4 text-teal-400" /> Self-approval prevention policy</li>
                <li className="flex items-center gap-2"><CheckCircle2 aria-hidden="true" className="w-4 h-4 text-teal-400" /> Anomaly & threshold detection</li>
              </ul>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-8 hover:border-slate-700 transition-all">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-400 mb-6">
                <TrendingUp aria-hidden="true" className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white mb-3">CFO Analytics & Reporting</h3>
              <p className="text-slate-400 text-sm leading-relaxed mb-4">
                Authoritative financial reports: Cash vs Accrual P&L, Accounts Receivable Aging brackets (1-30d, 31-60d, 61-90d, 90+d), and monthly trend visualizations.
              </p>
              <ul className="text-xs text-slate-300 space-y-2">
                <li className="flex items-center gap-2"><CheckCircle2 aria-hidden="true" className="w-4 h-4 text-indigo-400" /> Interactive Recharts diagrams</li>
                <li className="flex items-center gap-2"><CheckCircle2 aria-hidden="true" className="w-4 h-4 text-indigo-400" /> One-click CSV export streams</li>
                <li className="flex items-center gap-2"><CheckCircle2 aria-hidden="true" className="w-4 h-4 text-indigo-400" /> AI Executive briefing generation</li>
              </ul>
            </div>
          </div>
        </div>
      </section>
      </main>

      {/* Interactive Pricing Estimator */}
      

      {/* Footer */}
      <footer className="border-t border-slate-800 py-12 bg-slate-950 text-slate-400 text-xs text-center">
        <p className="max-w-7xl mx-auto px-6">
          © {new Date().getFullYear()} FinFlow Financial Technologies Inc. Designed with production-grade engineering principles.
        </p>
      </footer>
    </div>
  );
};
