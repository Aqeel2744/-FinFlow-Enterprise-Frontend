import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { formatDateTime } from '../../utils/formatters';
import { ShieldCheck, History, Filter } from 'lucide-react';

export const AuditLogsPage: React.FC = () => {
  const { activeOrg } = useAuth();
  const [filterType, setFilterType] = useState('');

  const { data: logs, isLoading } = useQuery({
    queryKey: ['auditLogs', activeOrg?.id, filterType],
    queryFn: async () => {
      const res = await api.get('/audit', {
        params: {
          entityType: filterType || undefined,
          limit: 100,
        },
      });
      return res.data.data;
    },
    enabled: !!activeOrg?.id,
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Compliance & Audit Trail</h1>
          <p className="text-xs text-slate-500 mt-1">Immutable chronological records of all financial events</p>
        </div>

        <div className="flex items-center gap-2">
          {['', 'Invoice', 'Payment', 'Expense', 'Organization'].map((t) => (
            <button
              key={t}
              onClick={() => setFilterType(t)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                filterType === t ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {t || 'All Logs'}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-xl bg-white shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-semibold">
              <tr>
                <th className="px-5 py-3.5">Timestamp</th>
                <th className="px-5 py-3.5">Action Event</th>
                <th className="px-5 py-3.5">Entity</th>
                <th className="px-5 py-3.5">Actor</th>
                <th className="px-5 py-3.5">Target Record ID</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-400">Loading compliance audit trail...</td>
                </tr>
              ) : logs?.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-400">No audit events recorded yet.</td>
                </tr>
              ) : (
                logs?.map((l: any) => (
                  <tr key={l.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-5 py-3.5 text-slate-500 whitespace-nowrap">{formatDateTime(l.createdAt)}</td>
                    <td className="px-5 py-3.5">
                      <span className="rounded bg-slate-100 px-2.5 py-1 text-[11px] font-mono font-bold text-slate-800">
                        {l.action}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="rounded bg-emerald-50 text-emerald-800 font-bold px-2 py-0.5 text-[10px]">
                        {l.entityType}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-slate-800">
                      {l.user ? `${l.user.firstName} ${l.user.lastName}` : 'System'}
                      {l.user && <div className="text-[10px] text-slate-400">{l.user.email}</div>}
                    </td>
                    <td className="px-5 py-3.5 font-mono text-[11px] text-slate-400">{l.entityId}</td>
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
