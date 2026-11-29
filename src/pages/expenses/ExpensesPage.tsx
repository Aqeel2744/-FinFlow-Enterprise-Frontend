import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { Expense, Vendor } from '../../types';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import {
  Plus,
  Receipt,
  Sparkles,
  Paperclip,
  ExternalLink,
  AlertTriangle,
  Upload,
} from 'lucide-react';

export const ExpensesPage: React.FC = () => {
  const { activeOrg, user } = useAuth();
  const queryClient = useQueryClient();

  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Software');
  const [department, setDepartment] = useState('Engineering');
  const [vendorId, setVendorId] = useState('');
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [aiSuggesting, setAiSuggesting] = useState(false);
  const [aiReasoning, setAiReasoning] = useState<string | null>(null);

  // Load Expenses
  const { data, isLoading } = useQuery({
    queryKey: ['expenses', activeOrg?.id],
    queryFn: async () => {
      const res = await api.get('/expenses');
      return res.data;
    },
    enabled: !!activeOrg?.id,
  });

  // Load Vendors
  const { data: vendorData } = useQuery({
    queryKey: ['vendors', activeOrg?.id],
    queryFn: async () => {
      const res = await api.get('/vendors');
      return res.data;
    },
    enabled: !!activeOrg?.id,
  });

  // AI Suggestion Handler
  const handleAiSuggest = async () => {
    if (!description) {
      alert('Please enter a description first to get an AI category recommendation.');
      return;
    }
    setAiSuggesting(true);
    setAiReasoning(null);
    try {
      const res = await api.post('/ai/suggest-category', {
        description,
        amount: parseFloat(amount) || undefined,
      });
      if (res.data.data.category) {
        setCategory(res.data.data.category);
        setAiReasoning(res.data.data.reasoning);
      }
    } catch {
      alert('Could not retrieve AI suggestion.');
    } finally {
      setAiSuggesting(false);
    }
  };

  // Submit Mutation
  const submitMutation = useMutation({
    mutationFn: async () => {
      const formData = new FormData();
      formData.append('description', description);
      formData.append('amount', amount);
      formData.append('category', category);
      formData.append('department', department);
      if (vendorId) formData.append('vendorId', vendorId);
      if (receiptFile) formData.append('receipt', receiptFile);

      await api.post('/expenses', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
    },
    onSuccess: () => {
      setShowSubmitModal(false);
      setDescription('');
      setAmount('');
      setReceiptFile(null);
      setAiReasoning(null);
      queryClient.invalidateQueries({ queryKey: ['expenses'] });
      queryClient.invalidateQueries({ queryKey: ['reportSummary'] });
    },
    onError: (err: any) => {
      alert(`Submission failed: ${err.response?.data?.message || err.message}`);
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Business Expenses</h1>
          <p className="text-xs text-slate-500 mt-1">Submit claims, attach receipts, and track approval status</p>
        </div>

        <button
          onClick={() => setShowSubmitModal(true)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-500 transition-colors shadow-sm"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Submit Expense Claim</span>
        </button>
      </div>

      {/* Expenses Table */}
      <div className="rounded-xl bg-white shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-semibold">
              <tr>
                <th className="px-5 py-3.5">Expense Date</th>
                <th className="px-5 py-3.5">Description</th>
                <th className="px-5 py-3.5">Category</th>
                <th className="px-5 py-3.5">Department</th>
                <th className="px-5 py-3.5">Submitted By</th>
                <th className="px-5 py-3.5 text-right">Amount</th>
                <th className="px-5 py-3.5 text-center">Receipt</th>
                <th className="px-5 py-3.5 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
              {isLoading ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">Loading expenses...</td>
                </tr>
              ) : data?.items?.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">No expense claims filed yet.</td>
                </tr>
              ) : (
                data?.items?.map((e: Expense) => (
                  <tr key={e.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-5 py-3.5 font-bold text-slate-900">{formatDate(e.expenseDate)}</td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-1.5">
                        <span className="font-semibold text-slate-900">{e.description}</span>
                        {e.aiFlagged && (
                          <span
                            className="rounded bg-rose-50 px-1.5 py-0.5 text-[10px] font-bold text-rose-700 border border-rose-200 inline-flex items-center gap-0.5"
                            title={e.aiFlagReason || 'Flagged for review'}
                          >
                            <AlertTriangle className="w-2.5 h-2.5" />
                            Flagged
                          </span>
                        )}
                      </div>
                      {e.vendor && <div className="text-[11px] text-slate-400">Vendor: {e.vendor.name}</div>}
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                        {e.category}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-slate-500">{e.department || 'General'}</td>
                    <td className="px-5 py-3.5 text-slate-600">
                      {e.submittedByUser
                        ? `${e.submittedByUser.firstName} ${e.submittedByUser.lastName}`
                        : 'Self'}
                    </td>
                    <td className="px-5 py-3.5 text-right font-black text-slate-900">
                      {formatCurrency(e.amountCents, e.currency)}
                    </td>
                    <td className="px-5 py-3.5 text-center">
                      {e.receiptUrl ? (
                        <a
                          href={e.receiptUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-emerald-600 hover:text-emerald-700 font-bold text-[11px]"
                        >
                          <Paperclip className="w-3.5 h-3.5" />
                          <span>View</span>
                        </a>
                      ) : (
                        <span className="text-slate-300">—</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-center">
                      <Badge status={e.status} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Submit Expense Modal */}
      <Modal isOpen={showSubmitModal} onClose={() => setShowSubmitModal(false)} title="Submit Expense Claim">
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            submitMutation.mutate();
          }}
        >
          <div>
            <label htmlFor="expense-description" className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
              Description <span className="text-rose-500">*</span>
            </label>
            <input
              id="expense-description"
              type="text"
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. Flight to Chicago Client Meeting, GitHub Enterprise Team Seats"
              className="w-full rounded-lg border border-slate-300 p-2 text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="expense-amount" className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                Amount ($) <span className="text-rose-500">*</span>
              </label>
              <input
                id="expense-amount"
                type="number"
                step="0.01"
                min="0.01"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                className="w-full rounded-lg border border-slate-300 p-2 text-sm focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label htmlFor="expense-category" className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                  Category <span className="text-rose-500">*</span>
                </label>
                <button
                  type="button"
                  onClick={handleAiSuggest}
                  disabled={aiSuggesting || !description}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 hover:text-emerald-800 disabled:opacity-40"
                >
                  <Sparkles className="w-3 h-3" />
                  <span>{aiSuggesting ? 'Thinking...' : 'AI Auto-Detect'}</span>
                </button>
              </div>
              <select
                id="expense-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-lg border border-slate-300 p-2 text-sm focus:border-emerald-500 focus:outline-none"
              >
                <option value="Software">Software</option>
                <option value="Travel">Travel</option>
                <option value="Meals">Meals</option>
                <option value="Office Supplies">Office Supplies</option>
                <option value="Hardware">Hardware</option>
                <option value="Marketing">Marketing</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          {aiReasoning && (
            <div className="rounded-lg bg-emerald-50 p-2.5 text-xs text-emerald-800 border border-emerald-200">
              <strong>Gemini AI Advisory:</strong> {aiReasoning}
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="expense-department" className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">Department</label>
              <select
                id="expense-department"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full rounded-lg border border-slate-300 p-2 text-sm focus:border-emerald-500 focus:outline-none"
              >
                <option value="Engineering">Engineering</option>
                <option value="Sales">Sales</option>
                <option value="Marketing">Marketing</option>
                <option value="Finance">Finance</option>
                <option value="Operations">Operations</option>
              </select>
            </div>

            <div>
              <label htmlFor="expense-vendor" className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">Vendor (Optional)</label>
              <select
                id="expense-vendor"
                value={vendorId}
                onChange={(e) => setVendorId(e.target.value)}
                className="w-full rounded-lg border border-slate-300 p-2 text-sm focus:border-emerald-500 focus:outline-none"
              >
                <option value="">-- None / Direct --</option>
                {vendorData?.items?.map((v: Vendor) => (
                  <option key={v.id} value={v.id}>
                    {v.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="expense-receipt" className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
              Receipt Attachment (JPG, PNG, PDF)
            </label>
            <input
              id="expense-receipt"
              type="file"
              accept="image/*,application/pdf"
              onChange={(e) => setReceiptFile(e.target.files?.[0] || null)}
              className="w-full rounded-lg border border-slate-300 p-2 text-xs focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setShowSubmitModal(false)}
              className="rounded-lg bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-200 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitMutation.isPending || !description || !amount}
              className="rounded-lg bg-emerald-600 px-5 py-2 text-xs font-bold text-white hover:bg-emerald-500 transition-colors disabled:opacity-50"
            >
              {submitMutation.isPending ? 'Submitting...' : 'File Claim'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
