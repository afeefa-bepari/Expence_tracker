import { useCallback, useEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { Plus, Target, AlertTriangle, CheckCircle2 } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  formatCurrency,
  formatMonthLabel,
  getCurrentMonth,
} from '../utils/formatters';
import BudgetCard from '../components/budgets/BudgetCard';
import BudgetModal from '../components/budgets/BudgetModal';
import ConfirmModal from '../components/common/ConfirmModal';
import EmptyState from '../components/common/EmptyState';
import { SkeletonBox } from '../components/common/SkeletonLoader';

export default function BudgetsPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const { refreshTick } = useOutletContext();

  const [month, setMonth] = useState(getCurrentMonth);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchBudgets = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/budgets', { params: { month } });
      setData(res.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load budgets.');
    } finally {
      setLoading(false);
    }
  }, [month, toast]);

  useEffect(() => {
    fetchBudgets();
  }, [fetchBudgets, refreshTick]);

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/budgets/${deleteTarget._id}`);
      toast.success(`Removed budget for ${deleteTarget.category}`);
      setDeleteTarget(null);
      fetchBudgets();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete budget.');
    } finally {
      setDeleting(false);
    }
  };

  const currency = user?.currency || 'INR';
  const overall = data?.overallBudget;
  const budgets = data?.budgets || [];
  const unbudgeted = data?.unbudgetedSpending || [];

  const overallBarColor =
    overall?.status === 'exceeded'
      ? 'bg-rose-500'
      : overall?.status === 'warning'
      ? 'bg-amber-500'
      : 'bg-emerald-500';

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Budgets & Spending Limits — {formatMonthLabel(month)}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Bars turn amber at 80% utilization and red when exceeded
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <input
            type="month"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            aria-label="Budget month"
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          />
          <button
            type="button"
            onClick={() => {
              setEditingBudget(null);
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" />
            Set Category Budget
          </button>
        </div>
      </div>

      {loading && !data ? (
        <div className="space-y-4">
          <SkeletonBox className="h-32 w-full rounded-2xl" />
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            <SkeletonBox className="h-40 rounded-2xl" />
            <SkeletonBox className="h-40 rounded-2xl" />
            <SkeletonBox className="h-40 rounded-2xl" />
          </div>
        </div>
      ) : (
        <>
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                    Overall Monthly Budget
                  </h3>
                  {overall?.limitAmount > 0 && (
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        overall.status === 'exceeded'
                          ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                          : overall.status === 'warning'
                          ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
                          : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                      }`}
                    >
                      {overall.status === 'ok' ? (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      ) : (
                        <AlertTriangle className="h-3.5 w-3.5" />
                      )}
                      {overall.percentage}% used
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Combined spending across all categories for{' '}
                  {formatMonthLabel(month)}
                </p>
              </div>

              <Link
                to="/settings"
                className="text-xs font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
              >
                Edit overall limit in Settings →
              </Link>
            </div>

            {overall?.limitAmount > 0 ? (
              <div className="mt-4">
                <div className="flex items-baseline justify-between text-sm">
                  <span className="font-bold tabular-nums text-slate-900 dark:text-white">
                    {formatCurrency(overall.spentAmount, currency)}{' '}
                    <span className="font-normal text-slate-500 dark:text-slate-400">
                      spent of {formatCurrency(overall.limitAmount, currency)}
                    </span>
                  </span>
                  <span
                    className={`text-xs font-semibold tabular-nums ${
                      overall.remainingAmount < 0
                        ? 'text-rose-600 dark:text-rose-400'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {overall.remainingAmount < 0
                      ? `Over by ${formatCurrency(
                          Math.abs(overall.remainingAmount),
                          currency
                        )}`
                      : `${formatCurrency(
                          overall.remainingAmount,
                          currency
                        )} left`}
                  </span>
                </div>
                <div className="mt-2.5 h-3 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${overallBarColor}`}
                    style={{
                      width: `${Math.min(100, Math.max(0, overall.percentage))}%`,
                    }}
                  />
                </div>
              </div>
            ) : (
              <div className="mt-4 rounded-xl border border-dashed border-slate-200 px-4 py-3 text-xs text-slate-500 dark:border-slate-700 dark:text-slate-400">
                You haven&apos;t set an overall monthly budget limit yet. Spent
                this month:{' '}
                <strong className="text-slate-900 dark:text-white">
                  {formatCurrency(overall?.spentAmount || 0, currency)}
                </strong>
                . Configure a limit in{' '}
                <Link
                  to="/settings"
                  className="font-medium text-indigo-600 underline dark:text-indigo-400"
                >
                  Settings
                </Link>
                .
              </div>
            )}
          </div>

          {budgets.length === 0 ? (
            <EmptyState
              icon={Target}
              title="No category budgets for this month"
              description="Create category-level spending caps (e.g., Food, Shopping, Transport) to monitor progress with smart threshold alerts."
              actionLabel="+ Set Category Budget"
              onAction={() => {
                setEditingBudget(null);
                setModalOpen(true);
              }}
            />
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {budgets.map((budget) => (
                <BudgetCard
                  key={budget._id}
                  budget={budget}
                  currency={currency}
                  onEdit={(b) => {
                    setEditingBudget(b);
                    setModalOpen(true);
                  }}
                  onDelete={setDeleteTarget}
                />
              ))}
            </div>
          )}

          {unbudgeted.length > 0 && (
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-slate-900">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                Unbudgeted Spending This Month
              </h3>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Categories with recorded expenses that don&apos;t have a limit
                yet
              </p>

              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {unbudgeted.map((item) => (
                  <div
                    key={item.category}
                    className="flex items-center justify-between rounded-xl border border-slate-200/80 px-4 py-3 dark:border-slate-800"
                  >
                    <div>
                      <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                        {item.category}
                      </p>
                      <p className="text-xs tabular-nums text-slate-500 dark:text-slate-400">
                        {formatCurrency(item.spentAmount, currency)} spent
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingBudget({
                          category: item.category,
                          limitAmount: Math.ceil(item.spentAmount / 500) * 500 || 2000,
                        });
                        setModalOpen(true);
                      }}
                      className="rounded-lg bg-indigo-50 px-2.5 py-1.5 text-xs font-medium text-indigo-700 transition hover:bg-indigo-100 dark:bg-indigo-950/60 dark:text-indigo-300 dark:hover:bg-indigo-900/60"
                    >
                      + Set Cap
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      <BudgetModal
        isOpen={modalOpen}
        month={month}
        initialBudget={editingBudget}
        onClose={() => {
          setModalOpen(false);
          setEditingBudget(null);
        }}
        onSaved={() => {
          setModalOpen(false);
          setEditingBudget(null);
          fetchBudgets();
        }}
      />

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Category Budget"
        message={`Remove the ${deleteTarget?.category} budget for ${month}?`}
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
