import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { Customer } from '../../types';
import { Plus, Trash2, ArrowLeft, AlertCircle } from 'lucide-react';

interface FormItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
  taxPercent: number;
  discountPercent: number;
}

export const CreateInvoicePage: React.FC = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { activeOrg } = useAuth();

  const [customerId, setCustomerId] = useState<string>('');
  const [dueDate, setDueDate] = useState<string>(
    new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  );
  const [notes, setNotes] = useState<string>('Payment due within 30 days of invoice issue date.');
  const [terms, setTerms] = useState<string>('Standard commercial terms apply.');
  const [items, setItems] = useState<FormItem[]>([
    {
      id: '1',
      description: 'Professional Financial Consulting Services',
      quantity: 1,
      unitPrice: 1200,
      taxPercent: 5,
      discountPercent: 0,
    },
  ]);
  const [error, setError] = useState<string | null>(null);

  // Load Customers
  const { data: customerData } = useQuery({
    queryKey: ['customers', activeOrg?.id],
    queryFn: async () => {
      const res = await api.get('/customers');
      return res.data;
    },
    enabled: !!activeOrg?.id,
  });

  const handleAddItem = () => {
    setItems([
      ...items,
      {
        id: Date.now().toString(),
        description: '',
        quantity: 1,
        unitPrice: 0,
        taxPercent: 0,
        discountPercent: 0,
      },
    ]);
  };

  const handleRemoveItem = (index: number) => {
    if (items.length <= 1) return;
    setItems(items.filter((_, i) => i !== index));
  };

  const handleItemChange = (index: number, field: keyof FormItem, val: any) => {
    const updated = [...items];
    (updated[index] as any)[field] = val;
    setItems(updated);
  };

  // Real-time calculation in exact cents
  let calculatedSubtotal = 0;
  let calculatedDiscount = 0;
  let calculatedTax = 0;
  let calculatedTotal = 0;

  items.forEach((item) => {
    const sub = item.quantity * item.unitPrice;
    const disc = sub * (item.discountPercent / 100);
    const taxable = sub - disc;
    const tax = taxable * (item.taxPercent / 100);
    const tot = taxable + tax;

    calculatedSubtotal += sub;
    calculatedDiscount += disc;
    calculatedTax += tax;
    calculatedTotal += tot;
  });

  // Mutation
  const createMutation = useMutation({
    mutationFn: async ({ shouldIssue }: { shouldIssue: boolean }) => {
      if (!customerId) throw new Error('Please select a customer.');
      if (items.some((it) => !it.description || it.unitPrice < 0)) {
        throw new Error('All line items must have a valid description and non-negative price.');
      }

      const res = await api.post('/invoices', {
        customerId,
        dueDate,
        notes,
        terms,
        currency: activeOrg?.currency || 'USD',
        items: items.map((it) => ({
          description: it.description,
          quantity: it.quantity,
          unitPrice: it.unitPrice,
          taxPercent: it.taxPercent,
          discountPercent: it.discountPercent,
        })),
      });

      if (shouldIssue) {
        await api.post(`/invoices/${res.data.data.id}/issue`);
      }
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
      queryClient.invalidateQueries({ queryKey: ['reportSummary'] });
      navigate('/invoices');
    },
    onError: (err: any) => {
      setError(err.response?.data?.message || err.message);
    },
  });

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex items-center gap-3">
        <Link
          to="/invoices"
          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 transition-colors"
          aria-label="Back to invoices"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Create Invoice</h1>
          <p className="text-xs text-slate-500 mt-0.5">Build and issue exact financial invoices</p>
        </div>
      </div>

      {error && (
        <div className="rounded-xl bg-rose-50 p-4 text-xs text-rose-700 border border-rose-200 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="rounded-xl bg-white p-6 shadow-sm border border-slate-200 space-y-6">
        {/* Customer & Due Date */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="invoice-customer" className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
              Select Customer <span className="text-rose-500">*</span>
            </label>
            <select
              id="invoice-customer"
              value={customerId}
              onChange={(e) => setCustomerId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 p-2.5 text-sm focus:border-emerald-500 focus:outline-none"
            >
              <option value="">-- Choose a customer --</option>
              {customerData?.items?.map((cust: Customer) => (
                <option key={cust.id} value={cust.id}>
                  {cust.name} ({cust.email})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="invoice-due-date" className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
              Due Date <span className="text-rose-500">*</span>
            </label>
            <input
              id="invoice-due-date"
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full rounded-lg border border-slate-300 p-2.5 text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Line Items Table */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Line Items</h3>
            <button
              type="button"
              onClick={handleAddItem}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700 border border-emerald-200 hover:bg-emerald-100 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Item</span>
            </button>
          </div>

          <div className="overflow-x-auto border border-slate-200 rounded-lg">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-200">
                <tr>
                  <th className="p-3 w-1/2">Description</th>
                  <th className="p-3 w-20 text-right">Qty</th>
                  <th className="p-3 w-28 text-right">Unit Price ($)</th>
                  <th className="p-3 w-20 text-right">Tax (%)</th>
                  <th className="p-3 w-20 text-right">Disc (%)</th>
                  <th className="p-3 w-28 text-right">Total ($)</th>
                  <th className="p-3 w-10 text-center"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((it, idx) => {
                  const sub = it.quantity * it.unitPrice;
                  const disc = sub * (it.discountPercent / 100);
                  const tot = (sub - disc) * (1 + it.taxPercent / 100);

                  return (
                    <tr key={it.id}>
                      <td className="p-2">
                        <input
                          type="text"
                          required
                          aria-label={`Line item ${idx + 1} description`}
                          value={it.description}
                          onChange={(e) => handleItemChange(idx, 'description', e.target.value)}
                          placeholder="Item description..."
                          className="w-full rounded border border-slate-200 p-1.5 text-xs focus:border-emerald-500 focus:outline-none"
                        />
                      </td>
                      <td className="p-2">
                        <input
                          type="number"
                          min="1"
                          aria-label={`Line item ${idx + 1} quantity`}
                          value={it.quantity}
                          onChange={(e) => handleItemChange(idx, 'quantity', parseInt(e.target.value) || 1)}
                          className="w-full rounded border border-slate-200 p-1.5 text-xs text-right focus:border-emerald-500 focus:outline-none"
                        />
                      </td>
                      <td className="p-2">
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          aria-label={`Line item ${idx + 1} unit price`}
                          value={it.unitPrice}
                          onChange={(e) => handleItemChange(idx, 'unitPrice', parseFloat(e.target.value) || 0)}
                          className="w-full rounded border border-slate-200 p-1.5 text-xs text-right focus:border-emerald-500 focus:outline-none"
                        />
                      </td>
                      <td className="p-2">
                        <input
                          type="number"
                          step="0.5"
                          min="0"
                          max="100"
                          aria-label={`Line item ${idx + 1} tax percentage`}
                          value={it.taxPercent}
                          onChange={(e) => handleItemChange(idx, 'taxPercent', parseFloat(e.target.value) || 0)}
                          className="w-full rounded border border-slate-200 p-1.5 text-xs text-right focus:border-emerald-500 focus:outline-none"
                        />
                      </td>
                      <td className="p-2">
                        <input
                          type="number"
                          step="0.5"
                          min="0"
                          max="100"
                          aria-label={`Line item ${idx + 1} discount percentage`}
                          value={it.discountPercent}
                          onChange={(e) =>
                            handleItemChange(idx, 'discountPercent', parseFloat(e.target.value) || 0)
                          }
                          className="w-full rounded border border-slate-200 p-1.5 text-xs text-right focus:border-emerald-500 focus:outline-none"
                        />
                      </td>
                      <td className="p-2 text-right font-bold text-slate-800">
                        ${tot.toFixed(2)}
                      </td>
                      <td className="p-2 text-center">
                        <button
                          type="button"
                          disabled={items.length <= 1}
                          onClick={() => handleRemoveItem(idx)}
                          className="text-slate-400 hover:text-rose-600 disabled:opacity-30"
                          aria-label={`Remove line item ${idx + 1}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Totals Summary */}
        <div className="flex justify-end pt-4 border-t border-slate-100">
          <div className="w-72 space-y-2 text-xs">
            <div className="flex justify-between text-slate-500">
              <span>Subtotal:</span>
              <strong className="text-slate-800">${calculatedSubtotal.toFixed(2)}</strong>
            </div>
            {calculatedDiscount > 0 && (
              <div className="flex justify-between text-slate-500">
                <span>Discount:</span>
                <strong className="text-emerald-600">-${calculatedDiscount.toFixed(2)}</strong>
              </div>
            )}
            <div className="flex justify-between text-slate-500">
              <span>Estimated Tax:</span>
              <strong className="text-slate-800">${calculatedTax.toFixed(2)}</strong>
            </div>
            <div className="flex justify-between text-sm font-black text-slate-900 border-t border-slate-200 pt-2">
              <span>Grand Total:</span>
              <span className="text-emerald-700">${calculatedTotal.toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* Notes and Terms */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-slate-100 pt-4">
          <div>
            <label htmlFor="invoice-payment-notes" className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
              Payment Notes
            </label>
            <textarea
              id="invoice-payment-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full rounded-lg border border-slate-300 p-2 text-xs focus:border-emerald-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="invoice-terms" className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
              Terms & Conditions
            </label>
            <textarea
              id="invoice-terms"
              rows={2}
              value={terms}
              onChange={(e) => setTerms(e.target.value)}
              className="w-full rounded-lg border border-slate-300 p-2 text-xs focus:border-emerald-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
          <button
            type="button"
            disabled={createMutation.isPending}
            onClick={() => createMutation.mutate({ shouldIssue: false })}
            className="rounded-lg bg-slate-100 px-5 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-200 transition-colors"
          >
            Save as Draft
          </button>
          <button
            type="button"
            disabled={createMutation.isPending}
            onClick={() => createMutation.mutate({ shouldIssue: true })}
            className="rounded-lg bg-emerald-600 px-6 py-2.5 text-xs font-bold text-white hover:bg-emerald-500 transition-colors shadow-md"
          >
            {createMutation.isPending ? 'Processing...' : 'Save & Issue Invoice'}
          </button>
        </div>
      </div>
    </div>
  );
};
