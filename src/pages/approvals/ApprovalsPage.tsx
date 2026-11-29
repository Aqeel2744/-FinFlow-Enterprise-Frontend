import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { Expense } from '../../types';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { CheckCircle2, XCircle, RotateCcw, AlertTriangle, Paperclip } from 'lucide-react';
import { Modal } from '../../components/common/Modal';

export const ApprovalsPage: React.FC = () => {
  const { activeOrg, user } = useAuth();
  const queryClient = useQueryClient();

  const [selectedExpense, setSelectedExpense] = useState<Expense | null>(null);
  const [actionType, setActionType] = useState<'APPROVED' | 'REJECTED' | 'CHANGES_REQUESTED'>('APPROVED');
  const [comments, setComments] = useState('');
  const [error, setError] = useState<string | null>(null);

  const { data: pendingExpenses, isLoading } = useQuery({
    queryKey: ['pendingApprovals', activeOrg?.id],
    queryFn: async () => {
      const res = await api.get('/approvals/pending');
      return res.data.data;
    },
    enabled: !!activeOrg?.id,
  });

  const decideMutation = useMutation({
    mutationFn: async () => {
      if (!selectedExpense) return;
      await api.post(`/approvals/${selectedExpense.id}/decide`, {
        action: actionType,
        comments,
      });
    },
    onSuccess: () => {
      setSelectedExpense(null);
      setComments('');
      setError(null);
      queryClient.invalidateQueries({ queryKey: ['pendingApprovals'] });
      queryClient.invalidateQueries({ queryKey: ['expenses'] });
      queryClient.invalidateQueries({ queryKey: ['reportSummary'] });
    },
    onError: (err: any) => {
      setError(err.response?.data?.message || 'Failed to process decision.');
    },
  });

  const openDecisionModal = (expense: Expense, action: 'APPROVED' | 'REJECTED' | 'CHANGES_REQUESTED') => {
    if (expense.submittedByUserId === user?.id) {
      alert('Policy Restriction: You cannot approve your own expense claim. Another Finance Manager or Owner must review it.');
      return;
    }
    setSelectedExpense(expense);
    setActionType(action);
    setComments('');
    setError(null);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-slate-900 tracking-tight">Expense Approvals</h1>
        <p className="text-xs text-slate-500 mt-1">
          Review, approve, or reject employee business expenditure requests
        </p>
      </div>

      <div className="rounded-xl bg-white shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-semibold">
              <tr>
                <th className="px-5 py-3.5">Date</th>
                <th className="px-5 py-3.5">Submitter</th>
                <th className="px-5 py-3.5">Description</th>
                <th className="px-5 py-3.5">Category</th>
                <th className="px-5 py-3.5 text-right">Amount</th>
                <th className="px-5 py-3.5 text-center">Receipt</th>
                <th className="px-5 py-3.5 text-right">Decision Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">Loading pending requests...</td>
                </tr>
              ) : pendingExpenses?.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    <CheckCircle2 className="w-8 h-8 mx-auto text-emerald-400 mb-2" />
                    All expense requests have been decided! Queue is clean.
                  </td>
                </tr>
              ) : (
                pendingExpenses?.map((exp: Expense) => (
                  <tr key={exp.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-5 py-3.5 text-slate-500">{formatDate(exp.expenseDate)}</td>
                    <td className="px-5 py-3.5">
                      <span className="font-bold text-slate-900">
                        {exp.submittedByUser?.firstName} {exp.submittedByUser?.lastName}
                      </span>
                      <div className="text-[11px] text-slate-400">{exp.department || 'General'}</div>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-1.5">
                        <span className="font-semibold text-slate-800">{exp.description}</span>
                        {exp.aiFlagged && (
                          <span
                            className="rounded bg-rose-50 px-1.5 py-0.5 text-[10px] font-bold text-rose-700 border border-rose-200 inline-flex items-center gap-0.5"
                            title={exp.aiFlagReason || 'Large expenditure flagged by AI'}
                          >
                            <AlertTriangle className="w-2.5 h-2.5" />
                            AI Flag
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                        {exp.category}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right font-black text-slate-900 text-sm">
                      {formatCurrency(exp.amountCents, exp.currency)}
                    </td>
                    <td className="px-5 py-3.5 text-center">
                      {exp.receiptUrl ? (
                        <a
                          href={exp.receiptUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-emerald-600 hover:text-emerald-700 font-bold"
                        >
                          <Paperclip className="w-3.5 h-3.5" />
                          <span>View</span>
                        </a>
                      ) : (
                        <span className="text-slate-300">—</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => openDecisionModal(exp, 'APPROVED')}
                          className="rounded px-2.5 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 font-bold text-xs"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => openDecisionModal(exp, 'REJECTED')}
                          className="rounded px-2.5 py-1 bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 font-bold text-xs"
                        >
                          Reject
                        </button>
                        <button
                          onClick={() => openDecisionModal(exp, 'CHANGES_REQUESTED')}
                          className="rounded px-2.5 py-1 bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100 font-bold text-xs"
                        >
                          Revise
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Decision Confirmation Modal */}
      <Modal
        isOpen={!!selectedExpense}
        onClose={() => setSelectedExpense(null)}
        title={`${actionType === 'APPROVED' ? 'Approve' : actionType === 'REJECTED' ? 'Reject' : 'Request Changes on'} Expense`}
      >
        <div className="space-y-4">
          <div className="rounded-lg bg-slate-50 p-3 text-xs border border-slate-200">
            <div className="flex justify-between mb-1">
              <span className="text-slate-500">Expense:</span>
              <strong className="text-slate-900">{selectedExpense?.description}</strong>
            </div>
            <div className="flex justify-between mb-1">
              <span className="text-slate-500">Claimant:</span>
              <strong className="text-slate-900">
                {selectedExpense?.submittedByUser?.firstName} {selectedExpense?.submittedByUser?.lastName}
              </strong>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Amount:</span>
              <strong className="text-emerald-700">
                {selectedExpense && formatCurrency(selectedExpense.amountCents)}
              </strong>
            </div>
          </div>

          {error && (
            <div className="rounded-lg bg-rose-50 p-2.5 text-xs text-rose-700 border border-rose-200">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="approval-comments" className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
              Auditor Comments / Rationale
            </label>
            <textarea
              id="approval-comments"
              rows={3}
              value={comments}
              onChange={(e) => setComments(e.target.value)}
              placeholder="e.g. Approved within quarterly flight budget, or Reason for rejection..."
              className="w-full rounded-lg border border-slate-300 p-2 text-xs focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
            <button
              onClick={() => setSelectedExpense(null)}
              className="rounded-lg bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-200 transition-colors"
            >
              Cancel
            </button>
            <button
              disabled={decideMutation.isPending}
              onClick={() => decideMutation.mutate()}
              className={`rounded-lg px-5 py-2 text-xs font-bold text-white transition-colors ${
                actionType === 'APPROVED'
                  ? 'bg-emerald-600 hover:bg-emerald-500'
                  : actionType === 'REJECTED'
                  ? 'bg-rose-600 hover:bg-rose-500'
                  : 'bg-amber-600 hover:bg-amber-500'
              }`}
            >
              {decideMutation.isPending ? 'Saving...' : `Confirm ${actionType}`}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
