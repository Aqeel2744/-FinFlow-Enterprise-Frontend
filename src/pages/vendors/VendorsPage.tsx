import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { Vendor } from '../../types';
import { Plus, Store } from 'lucide-react';
import { Modal } from '../../components/common/Modal';

export const VendorsPage: React.FC = () => {
  const { activeOrg, hasRole } = useAuth();
  const queryClient = useQueryClient();

  const [showAddModal, setShowAddModal] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [category, setCategory] = useState('Software');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState<string | null>(null);

  const canEdit = hasRole(['ORG_OWNER', 'OWNER', 'FINANCE_MANAGER', 'ACCOUNTANT', 'PLATFORM_ADMIN']);

  const { data, isLoading } = useQuery({
    queryKey: ['vendors', activeOrg?.id],
    queryFn: async () => {
      const res = await api.get('/vendors');
      return res.data;
    },
    enabled: !!activeOrg?.id,
  });

  const createMutation = useMutation({
    mutationFn: async () => {
      await api.post('/vendors', {
        name,
        email: email || undefined,
        category,
        phone: phone || undefined,
      });
    },
    onSuccess: () => {
      setShowAddModal(false);
      setName('');
      setEmail('');
      setPhone('');
      setError(null);
      queryClient.invalidateQueries({ queryKey: ['vendors'] });
    },
    onError: (err: any) => {
      setError(err.response?.data?.message || 'Failed to create vendor.');
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Suppliers & Vendors</h1>
          <p className="text-xs text-slate-500 mt-1">Manage corporate service providers and vendors</p>
        </div>

        {canEdit && (
          <button
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-500 transition-colors shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Vendor</span>
          </button>
        )}
      </div>

      <div className="rounded-xl bg-white shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-semibold">
              <tr>
                <th className="px-5 py-3.5">Vendor Name</th>
                <th className="px-5 py-3.5">Category</th>
                <th className="px-5 py-3.5">Contact Email</th>
                <th className="px-5 py-3.5">Phone</th>
                <th className="px-5 py-3.5 text-right">Expenses Filed</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-400">Loading vendors...</td>
                </tr>
              ) : data?.items?.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-400">No vendors registered yet.</td>
                </tr>
              ) : (
                data?.items?.map((v: Vendor) => (
                  <tr key={v.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-5 py-3.5 font-bold text-slate-900">{v.name}</td>
                    <td className="px-5 py-3.5">
                      <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                        {v.category || 'General'}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">{v.email || '—'}</td>
                    <td className="px-5 py-3.5 text-slate-500">{v.phone || '—'}</td>
                    <td className="px-5 py-3.5 text-right font-bold text-slate-900">
                      {v._count?.expenses || 0}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Vendor Modal */}
      <Modal isOpen={showAddModal} onClose={() => setShowAddModal(false)} title="Register New Vendor">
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
            <label htmlFor="vendor-name" className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
              Vendor / Supplier Name <span className="text-rose-500">*</span>
            </label>
            <input
              id="vendor-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Amazon Web Services, Delta Air Lines"
              className="w-full rounded-lg border border-slate-300 p-2 text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="vendor-category" className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">Category</label>
              <select
                id="vendor-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-lg border border-slate-300 p-2 text-sm focus:border-emerald-500 focus:outline-none"
              >
                <option value="Software">Software</option>
                <option value="Travel">Travel</option>
                <option value="Office Supplies">Office Supplies</option>
                <option value="Hardware">Hardware</option>
                <option value="Legal & Professional">Legal & Professional</option>
                <option value="Marketing">Marketing</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label htmlFor="vendor-email" className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                Contact Email
              </label>
              <input
                id="vendor-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="billing@vendor.com"
                className="w-full rounded-lg border border-slate-300 p-2 text-sm focus:border-emerald-500 focus:outline-none"
              />
            </div>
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
              {createMutation.isPending ? 'Saving...' : 'Add Vendor'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
