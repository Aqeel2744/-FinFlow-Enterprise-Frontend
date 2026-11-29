import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { formatCurrency } from '../../utils/formatters';
import { Download, FileSpreadsheet, Calendar, AlertTriangle } from 'lucide-react';

export const ReportsPage: React.FC = () => {
  const { activeOrg } = useAuth();

  const { data: summary, isLoading: isSummaryLoading } = useQuery({
    queryKey: ['reportSummary', activeOrg?.id],
    queryFn: async () => {
      const res = await api.get('/reports/summary');
      return res.data.data;
    },
    enabled: !!activeOrg?.id,
  });

  const { data: arAging, isLoading: isAgingLoading } = useQuery({
    queryKey: ['reportArAging', activeOrg?.id],
    queryFn: async () => {
      const res = await api.get('/reports/ar-aging');
      return res.data.data;
    },
    enabled: !!activeOrg?.id,
  });

  const downloadCsv = async (type: string) => {
    try {
      const res = await api.get(`/reports/export/${type}`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data], { type: 'text/csv' }));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${type}-report-${Date.now()}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch {
      alert(`Could not export ${type} CSV.`);
    }
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Financial Reports & Statements</h1>
          <p className="text-xs text-slate-500 mt-1">Authoritative accounting reports and aging balances</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => downloadCsv('invoices')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 shadow-sm"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Invoices CSV</span>
          </button>
          <button
            onClick={() => downloadCsv('payments')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 shadow-sm"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Payments CSV</span>
          </button>
          <button
            onClick={() => downloadCsv('expenses')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 shadow-sm"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Expenses CSV</span>
          </button>
        </div>
      </div>

      {/* Profit & Loss Statement (Cash vs Accrual) */}
      <div className="rounded-xl bg-white p-6 shadow-sm border border-slate-200">
        <div className="border-b border-slate-100 pb-4 mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-black text-slate-900">Profit & Loss Summary</h2>
            <p className="text-xs text-slate-400">Comparing Cash Inflow vs Accrued Invoice Revenue</p>
          </div>
          <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200">
            Authoritative Ledger
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-200">
              <tr>
                <th className="p-3 w-1/2">Accounting Line</th>
                <th className="p-3 text-right">Cash Basis ($)</th>
                <th className="p-3 text-right">Accrual Basis ($)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
              <tr>
                <td className="p-3 font-semibold text-slate-900">Gross Inflow / Revenue</td>
                <td className="p-3 text-right text-emerald-600 font-bold">
                  +{formatCurrency(summary?.collectedCashCents || 0)}
                </td>
                <td className="p-3 text-right text-slate-900 font-bold">
                  +{formatCurrency(summary?.invoicedRevenueCents || 0)}
                </td>
              </tr>
              <tr>
                <td className="p-3 text-slate-600 pl-6">Less: Approved Operational Expenses</td>
                <td className="p-3 text-right text-rose-600">
                  -{formatCurrency(summary?.totalExpensesCents || 0)}
                </td>
                <td className="p-3 text-right text-rose-600">
                  -{formatCurrency(summary?.totalExpensesCents || 0)}
                </td>
              </tr>
              <tr className="bg-slate-50 font-black text-slate-900 text-sm border-t-2 border-slate-200">
                <td className="p-3">Net Operating Position</td>
                <td
                  className={`p-3 text-right ${
                    (summary?.cashNetProfitCents || 0) >= 0 ? 'text-emerald-700' : 'text-rose-600'
                  }`}
                >
                  {formatCurrency(summary?.cashNetProfitCents || 0)}
                </td>
                <td
                  className={`p-3 text-right ${
                    (summary?.accrualNetProfitCents || 0) >= 0 ? 'text-emerald-700' : 'text-rose-600'
                  }`}
                >
                  {formatCurrency(summary?.accrualNetProfitCents || 0)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Accounts Receivable (AR) Aging Brackets */}
      <div className="rounded-xl bg-white p-6 shadow-sm border border-slate-200">
        <div className="border-b border-slate-100 pb-4 mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-black text-slate-900">Accounts Receivable Aging</h2>
            <p className="text-xs text-slate-400">Aging schedule of outstanding customer invoices</p>
          </div>
          <span className="text-xs font-bold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-md">
            Total AR: ${arAging?.totalUnpaid?.toLocaleString() || 0}
          </span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-center">
            <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Current (Not Due)</div>
            <div className="text-xl font-black text-slate-900">${arAging?.current?.toLocaleString() || 0}</div>
            <div className="text-[10px] text-slate-400 mt-1">Within payment terms</div>
          </div>

          <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-4 text-center">
            <div className="text-xs font-bold text-amber-700 uppercase tracking-wider mb-1">1 - 30 Days</div>
            <div className="text-xl font-black text-amber-800">${arAging?.days1To30?.toLocaleString() || 0}</div>
            <div className="text-[10px] text-amber-600 mt-1">Initial follow-up</div>
          </div>

          <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-center">
            <div className="text-xs font-bold text-amber-800 uppercase tracking-wider mb-1">31 - 60 Days</div>
            <div className="text-xl font-black text-amber-900">${arAging?.days31To60?.toLocaleString() || 0}</div>
            <div className="text-[10px] text-amber-700 mt-1">Second reminder</div>
          </div>

          <div className="rounded-xl border border-rose-200 bg-rose-50/60 p-4 text-center">
            <div className="text-xs font-bold text-rose-700 uppercase tracking-wider mb-1">61 - 90 Days</div>
            <div className="text-xl font-black text-rose-800">${arAging?.days61To90?.toLocaleString() || 0}</div>
            <div className="text-[10px] text-rose-600 mt-1">Delinquent review</div>
          </div>

          <div className="rounded-xl border border-rose-300 bg-rose-100/70 p-4 text-center">
            <div className="text-xs font-bold text-rose-900 uppercase tracking-wider mb-1">90+ Days</div>
            <div className="text-xl font-black text-rose-950">${arAging?.days90Plus?.toLocaleString() || 0}</div>
            <div className="text-[10px] text-rose-700 font-bold mt-1">Escalated collections</div>
          </div>
        </div>
      </div>
    </div>
  );
};
