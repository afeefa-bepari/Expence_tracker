import { useCallback, useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  formatCompactCurrency,
  formatCurrency,
  formatMonthLabel,
  getCurrentMonth,
} from '../utils/formatters';
import { CATEGORY_COLORS } from '../constants/categories';
import { DashboardSkeleton } from '../components/common/SkeletonLoader';
import CashFlowChart from '../components/dashboard/CashFlowChart';
import CategoryPieChart from '../components/dashboard/CategoryPieChart';
import DailySpendingChart from '../components/dashboard/DailySpendingChart';

export default function AnalyticsPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const { refreshTick } = useOutletContext();

  const [month, setMonth] = useState(getCurrentMonth);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchAnalytics = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/analytics/summary', {
        params: { month },
      });
      setSummary(data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load analytics.');
    } finally {
      setLoading(false);
    }
  }, [month, toast]);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics, refreshTick]);

  const currency = user?.currency || 'INR';

  if (loading && !summary) {
    return <DashboardSkeleton />;
  }

  const categoryRows = summary?.categoryBreakdown || [];
  const paymentRows = summary?.paymentMethodBreakdown || [];
  const kpis = summary?.kpis || {
    monthlyIncome: 0,
    monthlyExpenses: 0,
    savingsRate: 0,
  };
  const netMonthly = kpis.monthlyIncome - kpis.monthlyExpenses;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Deep-Dive Analytics — {formatMonthLabel(month)}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Category distribution, payment channel insights, and multi-month
            cash flow
          </p>
        </div>

        <input
          type="month"
          value={month}
          onChange={(e) => setMonth(e.target.value)}
          aria-label="Analytics month"
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Net Monthly Cash Flow
          </p>
          <p
            className={`mt-2 text-2xl font-bold tabular-nums ${
              netMonthly >= 0
                ? 'text-emerald-600 dark:text-emerald-400'
                : 'text-rose-600 dark:text-rose-400'
            }`}
          >
            {netMonthly >= 0 ? '+' : ''}
            {formatCurrency(netMonthly, currency)}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Top Expense Category
          </p>
          <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
            {categoryRows[0]?.category || '—'}
          </p>
          {categoryRows[0] && (
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {formatCurrency(categoryRows[0].amount, currency)} (
              {categoryRows[0].percentage}% of spend)
            </p>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Top Payment Channel
          </p>
          <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
            {paymentRows[0]?.paymentMethod || '—'}
          </p>
          {paymentRows[0] && (
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {formatCurrency(paymentRows[0].amount, currency)} across{' '}
              {paymentRows[0].count} transactions
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <CashFlowChart
            data={summary?.cashFlowTrend || []}
            currency={currency}
          />
        </div>
        <div>
          <CategoryPieChart data={categoryRows} currency={currency} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <DailySpendingChart
          data={summary?.dailySpending || []}
          currency={currency}
        />

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-4">
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">
              Spending by Payment Method
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Expense distribution across cards, UPI, cash, and transfers
            </p>
          </div>

          {paymentRows.length === 0 ? (
            <div className="flex h-64 items-center justify-center text-sm text-slate-500 dark:text-slate-400">
              No payment method data for this month
            </div>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={paymentRows}
                  layout="vertical"
                  margin={{ top: 4, right: 16, left: 20, bottom: 4 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    horizontal={false}
                    stroke="#e2e8f0"
                    strokeOpacity={0.5}
                  />
                  <XAxis
                    type="number"
                    tickFormatter={(v) => formatCompactCurrency(v, currency)}
                    tick={{ fontSize: 11, fill: '#64748b' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    type="category"
                    dataKey="paymentMethod"
                    tick={{ fontSize: 12, fill: '#64748b' }}
                    axisLine={false}
                    tickLine={false}
                    width={96}
                  />
                  <Tooltip
                    formatter={(value) => [
                      formatCurrency(value, currency),
                      'Spent',
                    ]}
                    contentStyle={{
                      borderRadius: '12px',
                      border: '1px solid #e2e8f0',
                      fontSize: '12px',
                    }}
                  />
                  <Bar
                    dataKey="amount"
                    fill="#6366f1"
                    radius={[0, 6, 6, 0]}
                    barSize={24}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {categoryRows.length > 0 && (
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-card dark:border-slate-800 dark:bg-slate-900">
          <div className="border-b border-slate-200/80 px-5 py-4 dark:border-slate-800">
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">
              Category Ledger Summary
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400">
                  <th className="px-5 py-3">Category</th>
                  <th className="px-5 py-3 text-right">Transactions</th>
                  <th className="px-5 py-3 text-right">Share</th>
                  <th className="px-5 py-3 text-right">Total Spent</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {categoryRows.map((row) => (
                  <tr key={row.category}>
                    <td className="px-5 py-3 font-medium text-slate-900 dark:text-slate-100">
                      <span className="inline-flex items-center gap-2">
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{
                            backgroundColor:
                              CATEGORY_COLORS[row.category] || '#64748b',
                          }}
                        />
                        {row.category}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-right tabular-nums text-slate-600 dark:text-slate-400">
                      {row.count}
                    </td>
                    <td className="px-5 py-3 text-right tabular-nums text-slate-600 dark:text-slate-400">
                      {row.percentage}%
                    </td>
                    <td className="px-5 py-3 text-right font-semibold tabular-nums text-slate-900 dark:text-white">
                      {formatCurrency(row.amount, currency)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
