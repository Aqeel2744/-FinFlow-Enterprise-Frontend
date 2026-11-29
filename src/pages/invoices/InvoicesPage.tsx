import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { api } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { Invoice, InvoiceStatus } from '../../types';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { Badge } from '../../components/common/Badge';
import {
  Plus,
  Search,
  Download,
  Send,
  XCircle,
  FileText,
  CreditCard,
  AlertCircle,
} from 'lucide-react';
import { Modal } from '../../components/common/Modal';

export const InvoicesPage: React.FC = () => {
  const { activeOrg, hasRole } = useAuth();
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [page, setPage] = useState<number>(1);
  const [selectedInvoiceForPayment, setSelectedInvoiceForPayment] = useState<Invoice | null>(null);
  const [paymentAmount, setPaymentAmount] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<string>('BANK_TRANSFER');
  const [paymentReference, setPaymentReference] = useState<string>('');
  const [paymentNotes, setPaymentNotes] = useState<string>('');
  const [paymentError, setPaymentError] = useState<string | null>(null);

  const canEdit = hasRole(['ORG_OWNER', 'OWNER', 'FINANCE_MANAGER', 'ACCOUNTANT', 'PLATFORM_ADMIN']);

  const { data, isLoading, isError } = useQuery({
    queryKey: ['invoices', activeOrg?.id, statusFilter, searchQuery, page],
    queryFn: async () => {
      const res = await api.get('/invoices', {
        params: {
          status: statusFilter || undefined,
          search: searchQuery || undefined,
          page,
          limit: 15,
        },
      });
      return res.data;
    },
    enabled: !!activeOrg?.id,
  });

  // Issue Invoice Mutation
  const issueMutation = useMutation({
    mutationFn: async (invoiceId: string) => {
      await api.post(`/invoices/${invoiceId}/issue`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
      queryClient.invalidateQueries({ queryKey: ['reportSummary'] });
    },
    onError: (err: any) => {
      alert(`Could not issue invoice: ${err.response?.data?.message || err.message}`);
    },
  });

  // Cancel Invoice Mutation
  const cancelMutation = useMutation({
    mutationFn: async ({ id, reason }: { id: string; reason: string }) => {
      await api.post(`/invoices/${id}/cancel`, { reason });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
      queryClient.invalidateQueries({ queryKey: ['reportSummary'] });
    },
    onError: (err: any) => {
      alert(`Could not cancel invoice: ${err.response?.data?.message || err.message}`);
    },
  });

  // Record Payment Mutation
  const recordPaymentMutation = useMutation({
    mutationFn: async () => {
      if (!selectedInvoiceForPayment) return;
      const idempotencyKey = `idem-pay-${selectedInvoiceForPayment.id}-${Date.now()}`;
      await api.post(
        '/payments',
        {
          invoiceId: selectedInvoiceForPayment.id,
          amount: parseFloat(paymentAmount),
          paymentMethod,
          referenceNumber: paymentReference || undefined,
          notes: paymentNotes || undefined,
        },
        {
          headers: { 'Idempotency-Key': idempotencyKey },
        }
      );
    },
    onSuccess: () => {
      setSelectedInvoiceForPayment(null);
      setPaymentAmount('');
      setPaymentReference('');
      setPaymentNotes('');
      setPaymentError(null);
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
      queryClient.invalidateQueries({ queryKey: ['payments'] });
      queryClient.invalidateQueries({ queryKey: ['reportSummary'] });
    },
    onError: (err: any) => {
      setPaymentError(err.response?.data?.message || 'Payment recording failed.');
    },
  });

  const handleDownloadPdf = async (invoiceId: string, invoiceNumber: string) => {
    try {
      const res = await api.get(`/invoices/${invoiceId}/pdf`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${invoiceNumber}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err: any) {
      alert('Failed to download invoice PDF.');
    }
  };

  const statuses = [
    { label: 'All', value: '' },
    { label: 'Draft', value: 'DRAFT' },
    { label: 'Issued', value: 'ISSUED' },
    { label: 'Partially Paid', value: 'PARTIALLY_PAID' },
    { label: 'Paid', value: 'PAID' },
    { label: 'Overdue', value: 'OVERDUE' },
    { label: 'Cancelled', value: 'CANCELLED' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Invoices</h1>
          <p className="text-xs text-slate-500 mt-1">Manage draft, issued, and settled corporate invoices</p>
        </div>

        {canEdit && (
          <Link
            to="/invoices/new"
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-500 transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Create New Invoice</span>
          </Link>
        )}
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 rounded-xl bg-white p-4 shadow-sm border border-slate-200">
        <div className="flex flex-wrap items-center gap-1.5 w-full md:w-auto">
          {statuses.map((s) => (
            <button
              key={s.label}
              onClick={() => setStatusFilter(s.value)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                statusFilter === s.value
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-64">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Search invoices by invoice number or customer"
            placeholder="Search by invoice # or customer..."
            className="w-full rounded-lg border border-slate-200 pl-9 pr-3 py-1.5 text-xs focus:border-emerald-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Invoices Table */}
      <div className="rounded-xl bg-white shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-semibold">
              <tr>
                <th className="px-5 py-3.5">Invoice #</th>
                <th className="px-5 py-3.5">Customer</th>
                <th className="px-5 py-3.5">Issue Date</th>
                <th className="px-5 py-3.5">Due Date</th>
                <th className="px-5 py-3.5 text-right">Total</th>
                <th className="px-5 py-3.5 text-right">Balance Due</th>
                <th className="px-5 py-3.5 text-center">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
              {isLoading ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">Loading invoice records...</td>
                </tr>
              ) : data?.items?.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    <FileText className="w-8 h-8 mx-auto text-slate-300 mb-2" />
                    No invoices matching the selected criteria.
                  </td>
                </tr>
              ) : (
                data?.items?.map((inv: Invoice) => (
                  <tr key={inv.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-5 py-3.5 font-bold text-slate-900">{inv.invoiceNumber}</td>
                    <td className="px-5 py-3.5">{inv.customer?.name}</td>
                    <td className="px-5 py-3.5 text-slate-500">{formatDate(inv.issueDate)}</td>
                    <td className="px-5 py-3.5 text-slate-500">{formatDate(inv.dueDate)}</td>
                    <td className="px-5 py-3.5 text-right font-semibold text-slate-900">
                      {formatCurrency(inv.totalCents, inv.currency)}
                    </td>
                    <td className="px-5 py-3.5 text-right font-bold text-slate-900">
                      {formatCurrency(inv.balanceCents, inv.currency)}
                    </td>
                    <td className="px-5 py-3.5 text-center">
                      <Badge status={inv.status} />
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {/* Download PDF button */}
                        <button
                          onClick={() => handleDownloadPdf(inv.id, inv.invoiceNumber)}
                          className="rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-700 transition-colors"
                          title="Download PDF"
                          aria-label={`Download invoice ${inv.invoiceNumber} PDF`}
                        >
                          <Download className="w-4 h-4" />
                        </button>

                        {/* Issue Invoice action */}
                        {inv.status === 'DRAFT' && canEdit && (
                          <button
                            onClick={() => issueMutation.mutate(inv.id)}
                            className="rounded px-2 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 transition-colors font-bold text-[11px]"
                            title="Issue Invoice"
                          >
                            Issue
                          </button>
                        )}

                        {/* Record Payment action */}
                        {(inv.status === 'ISSUED' || inv.status === 'PARTIALLY_PAID' || inv.status === 'OVERDUE') &&
                          canEdit && (
                            <button
                              onClick={() => {
                                setSelectedInvoiceForPayment(inv);
                                setPaymentAmount((Number(inv.balanceCents) / 100).toFixed(2));
                              }}
                              className="rounded px-2 py-1 bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 transition-colors font-bold text-[11px] flex items-center gap-1"
                            >
                              <CreditCard className="w-3 h-3" />
                              <span>Pay</span>
                            </button>
                          )}

                        {/* Cancel Invoice action */}
                        {inv.status !== 'PAID' && inv.status !== 'CANCELLED' && canEdit && (
                          <button
                            onClick={() => {
                              const reason = prompt('Please enter cancellation reason:');
                              if (reason) cancelMutation.mutate({ id: inv.id, reason });
                            }}
                            className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors"
                            title="Cancel Invoice"
                            aria-label={`Cancel invoice ${inv.invoiceNumber}`}
                          >
                            <XCircle className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Record Payment Modal */}
      <Modal
        isOpen={!!selectedInvoiceForPayment}
        onClose={() => setSelectedInvoiceForPayment(null)}
        title={`Record Payment for ${selectedInvoiceForPayment?.invoiceNumber}`}
      >
        <div className="space-y-4">
          <div className="rounded-lg bg-slate-50 p-3 text-xs border border-slate-200">
            <div className="flex justify-between mb-1">
              <span className="text-slate-500">Customer:</span>
              <strong className="text-slate-800">{selectedInvoiceForPayment?.customer?.name}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Remaining Balance:</span>
              <strong className="text-emerald-700">
                {selectedInvoiceForPayment && formatCurrency(selectedInvoiceForPayment.balanceCents)}
              </strong>
            </div>
          </div>

          {paymentError && (
            <div className="rounded-lg bg-rose-50 p-3 text-xs text-rose-700 border border-rose-200 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{paymentError}</span>
            </div>
          )}

          <div>
            <label htmlFor="payment-amount" className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
              Payment Amount ($)
            </label>
            <input
              id="payment-amount"
              type="number"
              step="0.01"
              value={paymentAmount}
              onChange={(e) => setPaymentAmount(e.target.value)}
              className="w-full rounded-lg border border-slate-300 p-2.5 text-sm focus:border-emerald-500 focus:outline-none"
              placeholder="0.00"
            />
          </div>

          <div>
            <label htmlFor="payment-method" className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
              Payment Method
            </label>
            <select
              id="payment-method"
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
              className="w-full rounded-lg border border-slate-300 p-2 text-sm focus:border-emerald-500 focus:outline-none"
            >
              <option value="BANK_TRANSFER">Bank Transfer (Wire / ACH)</option>
              <option value="CREDIT_CARD">Credit Card</option>
              <option value="CHEQUE">Corporate Cheque</option>
              <option value="CASH">Cash</option>
              <option value="OTHER">Other</option>
            </select>
          </div>

          <div>
            <label htmlFor="payment-reference" className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
              Reference / Transaction ID
            </label>
            <input
              id="payment-reference"
              type="text"
              value={paymentReference}
              onChange={(e) => setPaymentReference(e.target.value)}
              className="w-full rounded-lg border border-slate-300 p-2 text-sm focus:border-emerald-500 focus:outline-none"
              placeholder="e.g. WIRE-84920"
            />
          </div>

          <div>
            <label htmlFor="payment-notes" className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">Notes</label>
            <textarea
              id="payment-notes"
              rows={2}
              value={paymentNotes}
              onChange={(e) => setPaymentNotes(e.target.value)}
              className="w-full rounded-lg border border-slate-300 p-2 text-sm focus:border-emerald-500 focus:outline-none"
              placeholder="Optional payment notes..."
            />
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setSelectedInvoiceForPayment(null)}
              className="rounded-lg bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-200 transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={recordPaymentMutation.isPending || !paymentAmount}
              onClick={() => recordPaymentMutation.mutate()}
              className="rounded-lg bg-emerald-600 px-5 py-2 text-xs font-bold text-white hover:bg-emerald-500 transition-colors disabled:opacity-50"
            >
              {recordPaymentMutation.isPending ? 'Processing...' : 'Confirm Payment'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
