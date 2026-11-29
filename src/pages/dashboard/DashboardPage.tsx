import React, { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { formatCurrency } from '../../utils/formatters';
import {
  DollarSign,
  TrendingUp,
  Receipt,
  AlertCircle,
  FileText,
  Plus,
  Sparkles,
  ShieldCheck,
  Activity
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Modal } from '../../components/common/Modal';

const DashboardCharts = lazy(() =>
  import('./DashboardCharts').then(({ DashboardCharts }) => ({ default: DashboardCharts }))
);

const DeferredDashboardCharts: React.FC = () => {
  const [isNearViewport, setIsNearViewport] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !('IntersectionObserver' in window)) {
      setIsNearViewport(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsNearViewport(true);
          observer.disconnect();
        }
      },
      { rootMargin: '200px' }
    );
    observer.observe(container);

    return () => observer.disconnect();
  }, []);

  return (
    <div ref={containerRef} className="min-h-[800px] lg:min-h-[420px]">
      {isNearViewport ? (
        <Suspense
          fallback={
            <div
              className="min-h-[800px] lg:min-h-[420px] rounded-xl bg-slate-100 animate-pulse"
              aria-hidden="true"
            />
          }
        >
          <DashboardCharts />
        </Suspense>
      ) : (
        <div
          className="min-h-[800px] lg:min-h-[420px] rounded-xl bg-slate-100 animate-pulse"
          aria-hidden="true"
        />
      )}
    </div>
  );
};

export const DashboardPage: React.FC = () => {
  const { activeOrg, hasRole } = useAuth();
  const [showAiModal, setShowAiModal] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiReport, setAiReport] = useState<string | null>(null);

  // Fetch Dashboard Summary
  const { data: summary, isLoading: isSummaryLoading } = useQuery({
    queryKey: ['reportSummary', activeOrg?.id],
    queryFn: async () => {
      const res = await api.get('/reports/summary');
      return res.data.data;
    },
    enabled: !!activeOrg?.id,
  });

  // Handle AI CFO Briefing
  const handleGenerateAiBriefing = async () => {
    setShowAiModal(true);
    if (!aiReport) {
      setAiLoading(true);
      try {
        const res = await api.get('/ai/insights');
        setAiReport(res.data.data.insights);
      } catch (err: any) {
        setAiReport('Failed to generate AI insights. Please check API keys.');
      } finally {
        setAiLoading(false);
      }
    }
  };

  const isOwnerOrFinance = hasRole(['ORG_OWNER', 'OWNER', 'FINANCE_MANAGER', 'PLATFORM_ADMIN']);

  return (
    <div className="space-y-6">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Executive Financial Dashboard</h1>
          <p className="text-xs text-slate-500 mt-1">
            Real-time financial positions, cash-flow velocity, and deterministic ledger totals for{' '}
            <strong>{activeOrg?.name}</strong>.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {isOwnerOrFinance && (
            <button
              onClick={handleGenerateAiBriefing}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-800 border border-emerald-300 hover:bg-emerald-100 transition-colors shadow-sm"
            >
              <Sparkles aria-hidden="true" className="w-3.5 h-3.5 text-emerald-600" />
              <span>AI Assistant</span>
            </button>
          )}

          <Link
            to="/invoices/new"
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-500 transition-colors shadow-sm"
          >
            <Plus aria-hidden="true" className="w-3.5 h-3.5" />
            <span>Create Invoice</span>
          </Link>
        </div>
      </div>

      {/* 5 KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Card 1: Invoiced Revenue */}
        <div className="rounded-xl bg-white p-5 shadow-sm border border-slate-200">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Invoiced Revenue</span>
            <FileText aria-hidden="true" className="w-4 h-4 text-slate-400" />
          </div>
          <div className="text-2xl font-black text-slate-900">
            {isSummaryLoading ? '...' : formatCurrency(summary?.invoicedRevenueCents || 0)}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">Accrual Basis ({summary?.totalInvoicesCount || 0} Invoices)</div>
        </div>

        {/* Card 2: Collected Cash */}
        <div className="rounded-xl bg-white p-5 shadow-sm border border-slate-200">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">Collected Cash</span>
            <DollarSign aria-hidden="true" className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-emerald-600">
            {isSummaryLoading ? '...' : formatCurrency(summary?.collectedCashCents || 0)}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">Settled payments in hand</div>
        </div>

        {/* Card 3: Approved Expenses */}
        <div className="rounded-xl bg-white p-5 shadow-sm border border-slate-200">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Total Expenses</span>
            <Receipt aria-hidden="true" className="w-4 h-4 text-slate-400" />
          </div>
          <div className="text-2xl font-black text-slate-900">
            {isSummaryLoading ? '...' : formatCurrency(summary?.totalExpensesCents || 0)}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">Approved & settled outlays</div>
        </div>

        {/* Card 4: Outstanding Receivables */}
        <div className="rounded-xl bg-white p-5 shadow-sm border border-slate-200">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Unpaid Balance</span>
            <AlertCircle aria-hidden="true" className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-black text-slate-900">
            {isSummaryLoading ? '...' : formatCurrency(summary?.outstandingCents || 0)}
          </div>
          <div className="text-[11px] text-rose-600 font-semibold mt-1">
            {formatCurrency(summary?.overdueCents || 0)} Overdue
          </div>
        </div>

        {/* Card 5: Net Profit (Cash Basis) */}
        <div className="rounded-xl bg-white p-5 shadow-sm border border-slate-200">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Net Cash Position</span>
            <TrendingUp aria-hidden="true" className="w-4 h-4 text-emerald-600" />
          </div>
          <div
            className={`text-2xl font-black ${
              (summary?.cashNetProfitCents || 0) >= 0 ? 'text-emerald-700' : 'text-rose-600'
            }`}
          >
            {isSummaryLoading ? '...' : formatCurrency(summary?.cashNetProfitCents || 0)}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">Cash Inflows - Approved Outflows</div>
        </div>
      </div>

      <DeferredDashboardCharts />

      {/* AI CFO Briefing Modal */}
      {/* <Modal isOpen={showAiModal} onClose={() => setShowAiModal(false)} title="AI CFO Financial Advisory Briefing">
        <div className="space-y-4">
          <div className="rounded-lg bg-emerald-50 p-3 text-xs text-emerald-800 border border-emerald-200 flex items-start gap-2">
            <Sparkles aria-hidden="true" className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
            <div>
              <strong>Advisory Notice:</strong> This summary is generated algorithmically by Google Gemini 1.5 Flash using authoritative database records. It serves as strategic advisory guidance and does not replace certified public accounting audit.
            </div>
          </div>

          {aiLoading ? (
            <div className="py-12 text-center text-sm text-slate-500">
              <div className="animate-spin inline-block w-6 h-6 border-2 border-emerald-600 border-t-transparent rounded-full mb-2" />
              <p>Analyzing company ledger velocity, cash flow, and AR aging...</p>
            </div>
          ) : (
            <div className="prose prose-sm max-w-none text-slate-700 whitespace-pre-line bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs leading-relaxed max-h-96 overflow-y-auto">
              {aiReport}
            </div>
          )}

          <div className="flex justify-end pt-2">
            <button
              onClick={() => setShowAiModal(false)}
              className="rounded-lg bg-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-300 transition-colors"
            >
              Close Briefing
            </button>
          </div>
        </div>
      </Modal> */}


<Modal
  isOpen={showAiModal}
  onClose={() => setShowAiModal(false)}
  title="AI Financial Advisory"
>
  <div className="w-full max-w-3xl space-y-5">

    {/* Header */}
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950 p-5 sm:p-6 text-white">
      <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-emerald-400/10 blur-3xl" />

      <div className="relative flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-400/15 ring-1 ring-emerald-300/20">
            <Sparkles className="h-6 w-6 text-emerald-300" />
          </div>

          <div>
            <p className="text-lg font-bold tracking-tight">
              Financial Intelligence
            </p>
            <p className="mt-1 text-xs text-slate-300">
              AI-powered executive financial analysis
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1.5 text-[10px] font-semibold text-emerald-300">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          AI Assistant
        </span>
      </div>

      <div className="relative mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-white/10 bg-white/5 p-3">
          <p className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
            Analysis engine
          </p>
          <p className="mt-1 text-sm font-semibold text-white">
            Google Gemini
          </p>
        </div>

        <div className="rounded-xl border border-white/10 bg-white/5 p-3">
          <p className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
            Analysis scope
          </p>
          <p className="mt-1 text-sm font-semibold text-white">
            Financial performance & cash flow
          </p>
        </div>
      </div>
    </div>

    {/* Advisory notice */}
    <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
      <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-amber-100">
        <ShieldCheck className="h-4 w-4 text-amber-700" />
      </div>

      <div>
        <p className="text-xs font-bold text-amber-900">
          Financial Advisory Disclaimer
        </p>
        <p className="mt-1 text-xs leading-relaxed text-amber-800">
          AI-generated insights are based on available organizational
          financial records. They are intended to support management
          decisions and do not replace professional accounting,
          financial, or audit advice.
        </p>
      </div>
    </div>

    {/* Report section */}
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 sm:px-5">
        <div>
          <h3 className="text-sm font-bold text-slate-900">
            Executive Briefing
          </h3>
          <p className="mt-0.5 text-[11px] text-slate-500">
            Strategic insights from your financial data
          </p>
        </div>

        <div className="flex items-center gap-1.5 text-[10px] font-medium text-emerald-700">
          <Activity className="h-3.5 w-3.5" />
          Financial analysis
        </div>
      </div>

      {aiLoading ? (
        <div className="flex min-h-[280px] flex-col items-center justify-center px-6 py-12 text-center">
          <div className="relative flex h-16 w-16 items-center justify-center">
            <div className="absolute inset-0 animate-ping rounded-full bg-emerald-100 opacity-60" />
            <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 ring-1 ring-emerald-100">
              <Sparkles className="h-7 w-7 animate-pulse text-emerald-600" />
            </div>
          </div>

          <h4 className="mt-5 text-sm font-bold text-slate-900">
            Analyzing financial performance
          </h4>

          <p className="mt-2 max-w-sm text-xs leading-relaxed text-slate-500">
            Reviewing ledger activity, cash flow, expenses, revenue,
            and outstanding receivables to prepare your executive briefing.
          </p>

          <div className="mt-6 h-1.5 w-48 overflow-hidden rounded-full bg-slate-100">
            <div className="h-full w-1/2 animate-pulse rounded-full bg-emerald-500" />
          </div>

          <p className="mt-2 text-[10px] font-medium text-slate-400">
            Please wait while the analysis is generated...
          </p>
        </div>
      ) : aiReport ? (
        <div className="max-h-[420px] overflow-y-auto bg-slate-50/70 p-4 sm:p-6">
          <div className="whitespace-pre-wrap break-words text-[13px] leading-7 text-slate-700">
            {aiReport}
          </div>
        </div>
      ) : (
        <div className="flex min-h-[220px] flex-col items-center justify-center px-6 py-10 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100">
            <FileText className="h-5 w-5 text-slate-400" />
          </div>
          <p className="mt-3 text-sm font-semibold text-slate-800">
            No briefing available
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Generate your financial analysis to view executive insights here.
          </p>
        </div>
      )}
    </div>

    {/* Footer */}
    <div className="flex flex-col-reverse items-center justify-between gap-3 border-t border-slate-100 pt-4 sm:flex-row">
      <p className="text-[10px] text-slate-400">
        Confidential · Internal financial advisory
      </p>

      <button
        type="button"
        onClick={() => setShowAiModal(false)}
        className="w-full rounded-xl bg-slate-900 px-6 py-2.5 text-xs font-semibold text-white shadow-sm transition-all hover:bg-slate-800 active:scale-[0.98] sm:w-auto"
      >
        Close Briefing
      </button>
    </div>
  </div>
</Modal>

    </div>
  );
};
