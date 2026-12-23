import { useCallback, useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import {
  ArrowDownRight,
  ArrowUpRight,
  PiggyBank,
  Wallet,
} from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  formatCurrency,
  formatMonthLabel,
  getCurrentMonth,
} from '../utils/formatters';
import { DashboardSkeleton } from '../components/common/SkeletonLoader';
import ConfirmModal from '../components/common/ConfirmModal';
import KpiCard from '../components/dashboard/KpiCard';
import CategoryPieChart from '../components/dashboard/CategoryPieChart';
import CashFlowChart from '../components/dashboard/CashFlowChart';
import DailySpendingChart from '../components/dashboard/DailySpendingChart';
import RecentTransactions from '../components/dashboard/RecentTransactions';

export default function DashboardPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const { refreshTick, triggerRefresh, openAddModal, openEditModal } =
    useOutletContext();

  const [month, setMonth] = useState(getCurrentMonth);
  const [summary, setSummary] = useState(null);
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const [summaryRes, txRes] = await Promise.all([
        api.get('/analytics/summary', { params: { month } }),
        api.get('/transactions', {
          params: { page: 1, limit: 5, sortBy: 'date', sortOrder: 'desc' },
        }),
      ]);
      setSummary(summaryRes.data);
      setRecentTransactions(txRes.data.transactions || []);
    } catch (err) {
      toast.error(
        err.response?.data?.message || 'Failed to load dashboard data.'
      );
    } finally {
      setLoading(false);
    }
  }, [month, toast]);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard, refreshTick]);

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/transactions/${deleteTarget._id}`);
      toast.success('Transaction deleted');
      setDeleteTarget(null);
      triggerRefresh();
    } catch (err) {
      toast.error(
        err.response?.data?.message || 'Failed to delete transaction.'
      );
    } finally {
      setDeleting(false);
    }
  };

  const currency = user?.currency || 'INR';

  if (loading && !summary) {
    return <DashboardSkeleton />;
  }

  const kpis = summary?.kpis || {
    totalBalance: 0,
    monthlyIncome: 0,
    monthlyExpenses: 0,
    savingsRate: 0,
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Financial Overview — {formatMonthLabel(month)}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Real-time snapshot of balances, cash flow, and monthly burn rate
          </p>
        </div>

        <div className="flex items-center gap-2">
          <label
            htmlFor="dashboard-month"
            className="text-xs font-medium text-slate-500 dark:text-slate-400"
          >
            Active Month
          </label>
          <input
            id="dashboard-month"
            type="month"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          title="Total Balance"
          value={formatCurrency(kpis.totalBalance, currency)}
          subtitle="All-time net cash position"
          icon={Wallet}
          accent="indigo"
        />
        <KpiCard
          title="Monthly Income"
          value={formatCurrency(kpis.monthlyIncome, currency)}
          subtitle={`Inflows for ${formatMonthLabel(month)}`}
          icon={ArrowUpRight}
          accent="emerald"
        />
        <KpiCard
          title="Monthly Expenses"
          value={formatCurrency(kpis.monthlyExpenses, currency)}
          subtitle={`Outflows for ${formatMonthLabel(month)}`}
          icon={ArrowDownRight}
          accent="rose"
        />
        <KpiCard
          title="Savings Rate"
          value={`${kpis.savingsRate}%`}
          subtitle={
            kpis.savingsRate >= 20
              ? 'Healthy savings velocity'
              : 'Target ≥ 20% monthly savings'
          }
          icon={PiggyBank}
          accent={kpis.savingsRate >= 20 ? 'emerald' : 'amber'}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <CashFlowChart
            data={summary?.cashFlowTrend || []}
            currency={currency}
          />
        </div>
        <div>
          <CategoryPieChart
            data={summary?.categoryBreakdown || []}
            currency={currency}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <DailySpendingChart
            data={summary?.dailySpending || []}
            currency={currency}
          />
        </div>
        <div className="lg:col-span-2">
          <RecentTransactions
            transactions={recentTransactions}
            currency={currency}
            onEdit={openEditModal}
            onDelete={setDeleteTarget}
            onAdd={openAddModal}
          />
        </div>
      </div>

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Transaction"
        message={`Are you sure you want to delete "${deleteTarget?.title}"? This action cannot be undone.`}
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
