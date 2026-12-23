import { Link } from 'react-router-dom';
import { ArrowRight, Pencil, Trash2, Receipt } from 'lucide-react';
import { CATEGORY_BADGE_CLASSES } from '../../constants/categories';
import { formatCurrency, formatDate } from '../../utils/formatters';
import EmptyState from '../common/EmptyState';

export default function RecentTransactions({
  transactions = [],
  currency = 'INR',
  onEdit,
  onDelete,
  onAdd,
}) {
  return (
    <div className="flex h-full flex-col rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">
            Recent Transactions
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Latest 5 financial records
          </p>
        </div>

        <Link
          to="/transactions"
          className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
        >
          View all
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {transactions.length === 0 ? (
        <EmptyState
          icon={Receipt}
          title="No transactions yet"
          description="Add your first income or expense to start tracking your cash flow."
          actionLabel="+ Add Transaction"
          onAction={onAdd}
        />
      ) : (
        <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
          {transactions.map((tx) => (
            <div
              key={tx._id}
              className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-1"
            >
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                  {tx.title}
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span
                    className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-medium ${
                      CATEGORY_BADGE_CLASSES[tx.category] ||
                      CATEGORY_BADGE_CLASSES.Other
                    }`}
                  >
                    {tx.category}
                  </span>
                  <span>{formatDate(tx.date)}</span>
                  <span>•</span>
                  <span>{tx.paymentMethod}</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span
                  className={`text-sm font-semibold tabular-nums ${
                    tx.type === 'income'
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-rose-600 dark:text-rose-400'
                  }`}
                >
                  {tx.type === 'income' ? '+' : '-'}
                  {formatCurrency(tx.amount, currency)}
                </span>

                <div className="flex items-center gap-0.5">
                  <button
                    type="button"
                    onClick={() => onEdit(tx)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-indigo-50 hover:text-indigo-600 dark:hover:bg-indigo-950/60 dark:hover:text-indigo-400"
                    aria-label="Edit transaction"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(tx)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/60 dark:hover:text-rose-400"
                    aria-label="Delete transaction"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
