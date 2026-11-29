import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { Customer } from '../../types';
import { Plus, Users, Search, Building } from 'lucide-react';
import { Modal } from '../../components/common/Modal';

export const CustomersPage: React.FC = () => {
  const { activeOrg, hasRole } = useAuth();
  const queryClient = useQueryClient();

  const [showAddModal, setShowAddModal] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [taxNumber, setTaxNumber] = useState('');
  const [billingAddress, setBillingAddress] = useState('');
  const [paymentTermsDays, setPaymentTermsDays] = useState(30);
  const [error, setError] = useState<string | null>(null);

  const canEdit = hasRole(['ORG_OWNER', 'OWNER', 'FINANCE_MANAGER', 'ACCOUNTANT', 'PLATFORM_ADMIN']);

  const { data, isLoading } = useQuery({
    queryKey: ['customers', activeOrg?.id],
    queryFn: async () => {
      const res = await api.get('/customers');
      return res.data;
    },
    enabled: !!activeOrg?.id,
  });

  const createMutation = useMutation({
    mutationFn: async () => {
      await api.post('/customers', {
        name,
        email,
        phone,
        taxNumber,
        billingAddress,
        paymentTermsDays,
      });
    },
    onSuccess: () => {
      setShowAddModal(false);
      setName('');
      setEmail('');
      setPhone('');
      setTaxNumber('');
      setBillingAddress('');
      setError(null);
      queryClient.invalidateQueries({ queryKey: ['customers'] });
    },
    onError: (err: any) => {
      setError(err.response?.data?.message || 'Failed to create customer.');
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Customer Accounts</h1>
          <p className="text-xs text-slate-500 mt-1">Manage billing contacts and payment terms</p>
        </div>

        {canEdit && (
          <button
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-500 transition-colors shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Customer</span>
          </button>
        )}
      </div>

      <div className="rounded-xl bg-white shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-semibold">
              <tr>
                <th className="px-5 py-3.5">Customer Name</th>
                <th className="px-5 py-3.5">Email</th>
                <th className="px-5 py-3.5">Phone</th>
                <th className="px-5 py-3.5">Tax Number</th>
                <th className="px-5 py-3.5">Payment Terms</th>
                <th className="px-5 py-3.5 text-right">Invoices</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">Loading customers...</td>
                </tr>
              ) : data?.items?.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">No customers registered yet.</td>
                </tr>
              ) : (
                data?.items?.map((c: Customer) => (
                  <tr key={c.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-5 py-3.5 font-bold text-slate-900">{c.name}</td>
                    <td className="px-5 py-3.5 text-slate-600">{c.email}</td>
                    <td className="px-5 py-3.5 text-slate-500">{c.phone || '—'}</td>
                    <td className="px-5 py-3.5 text-slate-500">{c.taxNumber || '—'}</td>
                    <td className="px-5 py-3.5">
                      <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                        Net {c.paymentTermsDays} Days
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right font-bold text-slate-900">
                      {c._count?.invoices || 0}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Customer Modal */}
      <Modal isOpen={showAddModal} onClose={() => setShowAddModal(false)} title="Register New Customer">
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            createMutation.mutate();
          }}
        >
          {error && (
            <div className="rounded-lg bg-rose-50 p-2.5 text-xs text-rose-700 border border-rose-200">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="customer-name" className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
              Customer / Company Name <span className="text-rose-500">*</span>
            </label>
            <input
              id="customer-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Wayne Enterprises"
              className="w-full rounded-lg border border-slate-300 p-2 text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="customer-email" className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                Billing Email <span className="text-rose-500">*</span>
              </label>
              <input
                id="customer-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="billing@wayne.com"
                className="w-full rounded-lg border border-slate-300 p-2 text-sm focus:border-emerald-500 focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="customer-phone" className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                Phone Number
              </label>
              <input
                id="customer-phone"
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 (555) 000-0000"
                className="w-full rounded-lg border border-slate-300 p-2 text-sm focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="customer-tax-number" className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                Tax Number / VAT
              </label>
              <input
                id="customer-tax-number"
                type="text"
                value={taxNumber}
                onChange={(e) => setTaxNumber(e.target.value)}
                placeholder="US-12345678"
                className="w-full rounded-lg border border-slate-300 p-2 text-sm focus:border-emerald-500 focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="customer-payment-terms" className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                Payment Terms (Days)
              </label>
              <input
                id="customer-payment-terms"
                type="number"
                value={paymentTermsDays}
                onChange={(e) => setPaymentTermsDays(parseInt(e.target.value) || 30)}
                className="w-full rounded-lg border border-slate-300 p-2 text-sm focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="customer-billing-address" className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
              Billing Address
            </label>
            <textarea
              id="customer-billing-address"
              rows={2}
              value={billingAddress}
              onChange={(e) => setBillingAddress(e.target.value)}
              placeholder="100 Innovation Way, Suite 400..."
              className="w-full rounded-lg border border-slate-300 p-2 text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setShowAddModal(false)}
              className="rounded-lg bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-200 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={createMutation.isPending}
              className="rounded-lg bg-emerald-600 px-5 py-2 text-xs font-bold text-white hover:bg-emerald-500 transition-colors disabled:opacity-50"
            >
              {createMutation.isPending ? 'Saving...' : 'Add Customer'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
