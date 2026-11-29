import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

type Trend = {
  month: string;
  invoiced: number;
  collected: number;
  expenses: number;
};

type Category = {
  name: string;
  value: number;
};

const PIE_COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#8b5cf6', '#ec4899', '#64748b'];

export const DashboardCharts: React.FC = () => {
  const { activeOrg } = useAuth();
  const { data: trends, isLoading: isTrendsLoading } = useQuery<Trend[]>({
    queryKey: ['dashboardTrends', activeOrg?.id],
    queryFn: async () => {
      const response = await api.get('/reports/trends');
      return response.data.data;
    },
    enabled: !!activeOrg?.id,
  });
  const { data: breakdown } = useQuery<{ byCategory?: Category[] }>({
    queryKey: ['dashboardExpensesBreakdown', activeOrg?.id],
    queryFn: async () => {
      const response = await api.get('/reports/expenses-breakdown');
      return response.data.data;
    },
    enabled: !!activeOrg?.id,
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" aria-label="Dashboard financial charts">
    <div className="lg:col-span-2 rounded-xl bg-white p-6 shadow-sm border border-slate-200">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-base font-bold text-slate-900">Monthly Cash Flow & Revenue Trends</h3>
          <p className="text-xs text-slate-400">Comparing Invoiced Revenue, Collected Cash, and Expenses</p>
        </div>
        <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2 py-1 rounded">Past 6 Months</span>
      </div>

      <div className="h-72 w-full" role="group" aria-label="Monthly cash flow and revenue chart">
        {isTrendsLoading ? (
          <div className="flex h-full items-center justify-center text-xs text-slate-400" role="status">
            Loading chart...
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              accessibilityLayer
              data={trends || []}
              margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
            >
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip
                formatter={(val: number) => `$${val.toLocaleString()}`}
                contentStyle={{ borderRadius: 8, fontSize: 12 }}
              />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Bar dataKey="invoiced" name="Invoiced Revenue ($)" fill="#94a3b8" radius={[4, 4, 0, 0]} />
              <Bar dataKey="collected" name="Collected Cash ($)" fill="#10b981" radius={[4, 4, 0, 0]} />
              <Bar dataKey="expenses" name="Approved Expenses ($)" fill="#f43f5e" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>

    <div className="rounded-xl bg-white p-6 shadow-sm border border-slate-200 flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-bold text-slate-900">Expense Allocation</h3>
          <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2 py-1 rounded">By Category</span>
        </div>

        <div className="h-52 w-full" role="group" aria-label="Expense allocation by category chart">
          {breakdown?.byCategory?.length ? (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart accessibilityLayer>
                <Pie
                  data={breakdown.byCategory}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={75}
                  paddingAngle={3}
                >
                  {breakdown.byCategory.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(val: number) => `$${val.toLocaleString()}`} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-full items-center justify-center text-xs text-slate-400">
              No expense records yet
            </div>
          )}
        </div>
      </div>

      <div className="space-y-1.5 border-t border-slate-100 pt-3">
        {breakdown?.byCategory?.slice(0, 4).map((category, index) => (
          <div key={category.name} className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className="w-2.5 h-2.5 rounded-full"
                style={{ backgroundColor: PIE_COLORS[index % PIE_COLORS.length] }}
              />
              <span className="text-slate-600 truncate max-w-[120px]">{category.name}</span>
            </div>
            <span className="font-bold text-slate-900">${category.value.toLocaleString()}</span>
          </div>
        ))}
      </div>
    </div>
    </div>
  );
};
