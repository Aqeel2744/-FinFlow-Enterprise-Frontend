import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { Payment } from '../../types';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { CreditCard, Download, Search, CheckCircle2 } from 'lucide-react';

export const PaymentsPage: React.FC = () => {
  const { activeOrg } = useAuth();
  const [methodFilter, setMethodFilter] = useState('');
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ['payments', activeOrg?.id, methodFilter, page],
    queryFn: async () => {
      const res = await api.get('/payments', {
        params: {
          paymentMethod: methodFilter || undefined,
          page,
          limit: 20,
        },
      });
      return res.data;
    },
    enabled: !!activeOrg?.id,
  });

  const handleExportCsv = async () => {
    try {
      const res = await api.get('/reports/export/payments', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data], { type: 'text/csv' }));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `payments-${Date.now()}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch {
      alert('Failed to export CSV.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Payments Ledger</h1>
          <p className="text-xs text-slate-500 mt-1">Authoritative history of all settled payments</p>
        </div>

        <button
          onClick={handleExportCsv}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors shadow-sm"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export Payments CSV</span>
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2">
        {['', 'BANK_TRANSFER', 'CREDIT_CARD', 'CHEQUE', 'CASH'].map((m) => (
          <button
            key={m}
            onClick={() => setMethodFilter(m)}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
              methodFilter === m ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            {m ? m.replace('_', ' ') : 'All Methods'}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="rounded-xl bg-white shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-semibold">
              <tr>
                <th className="px-5 py-3.5">Payment Date</th>
                <th className="px-5 py-3.5">Invoice #</th>
                <th className="px-5 py-3.5">Customer</th>
                <th className="px-5 py-3.5">Method</th>
                <th className="px-5 py-3.5">Reference / TX</th>
                <th className="px-5 py-3.5 text-right">Amount</th>
                <th className="px-5 py-3.5">Recorded By</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">Loading payment ledger...</td>
                </tr>
              ) : data?.items?.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">No payment records found.</td>
                </tr>
              ) : (
                data?.items?.map((p: Payment) => (
                  <tr key={p.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-5 py-3.5 font-bold text-slate-900">{formatDate(p.paymentDate)}</td>
                    <td className="px-5 py-3.5 text-emerald-700 font-bold">{p.invoice?.invoiceNumber}</td>
                    <td className="px-5 py-3.5">{p.customer?.name}</td>
                    <td className="px-5 py-3.5">
                      <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700 uppercase">
                        {p.paymentMethod.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-slate-500 font-mono text-[11px]">{p.referenceNumber || '—'}</td>
                    <td className="px-5 py-3.5 text-right font-black text-emerald-600">
                      +{formatCurrency(p.amountCents, p.currency)}
                    </td>
                    <td className="px-5 py-3.5 text-slate-500">
                      {p.recordedByUser ? `${p.recordedByUser.firstName} ${p.recordedByUser.lastName}` : 'System'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
