import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Repeat,
  Trash2,
} from 'lucide-react';
import { CATEGORY_BADGE_CLASSES } from '../../constants/categories';
import { formatCurrency, formatDate } from '../../utils/formatters';

function SortIcon({ field, sortBy, sortOrder }) {
  if (sortBy !== field) {
    return <ArrowUpDown className="h-3.5 w-3.5 text-slate-400" />;
  }
  return sortOrder === 'asc' ? (
    <ArrowUp className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
  ) : (
    <ArrowDown className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
  );
}

export default function TransactionTable({
  transactions,
  currency,
  pagination,
  sortBy,
  sortOrder,
  onSort,
  onPageChange,
  onEdit,
  onDelete,
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-card dark:border-slate-800 dark:bg-slate-900">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200/80 bg-slate-50/70 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400">
              <th className="px-5 py-3.5">
                <button
                  type="button"
                  onClick={() => onSort('date')}
                  className="inline-flex items-center gap-1.5 hover:text-slate-900 dark:hover:text-white"
                >
                  Date
                  <SortIcon field="date" sortBy={sortBy} sortOrder={sortOrder} />
                </button>
              </th>
              <th className="px-5 py-3.5">
                <button
                  type="button"
                  onClick={() => onSort('title')}
                  className="inline-flex items-center gap-1.5 hover:text-slate-900 dark:hover:text-white"
                >
                  Transaction
                  <SortIcon field="title" sortBy={sortBy} sortOrder={sortOrder} />
                </button>
              </th>
              <th className="px-5 py-3.5">
                <button
                  type="button"
                  onClick={() => onSort('category')}
                  className="inline-flex items-center gap-1.5 hover:text-slate-900 dark:hover:text-white"
                >
                  Category
                  <SortIcon field="category" sortBy={sortBy} sortOrder={sortOrder} />
                </button>
              </th>
              <th className="px-5 py-3.5">Method</th>
              <th className="px-5 py-3.5 text-right">
                <button
                  type="button"
                  onClick={() => onSort('amount')}
                  className="inline-flex items-center gap-1.5 hover:text-slate-900 dark:hover:text-white"
                >
                  Amount
                  <SortIcon field="amount" sortBy={sortBy} sortOrder={sortOrder} />
                </button>
              </th>
              <th className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {transactions.map((tx) => (
              <tr
                key={tx._id}
                className="transition hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
              >
                <td className="whitespace-nowrap px-5 py-3.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                  {formatDate(tx.date)}
                </td>
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-slate-900 dark:text-slate-100">
                      {tx.title}
                    </span>
                    {tx.isRecurring && (
                      <span
                        title="Recurring"
                        className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-medium text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300"
                      >
                        <Repeat className="h-2.5 w-2.5" />
                        Recurring
                      </span>
                    )}
                  </div>
                  {tx.notes && (
                    <p className="mt-0.5 max-w-xs truncate text-xs text-slate-500 dark:text-slate-400">
                      {tx.notes}
                    </p>
                  )}
                </td>
                <td className="whitespace-nowrap px-5 py-3.5">
                  <span
                    className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                      CATEGORY_BADGE_CLASSES[tx.category] ||
                      CATEGORY_BADGE_CLASSES.Other
                    }`}
                  >
                    {tx.category}
                  </span>
                </td>
                <td className="whitespace-nowrap px-5 py-3.5 text-xs text-slate-600 dark:text-slate-400">
                  {tx.paymentMethod}
                </td>
                <td
                  className={`whitespace-nowrap px-5 py-3.5 text-right font-semibold tabular-nums ${
                    tx.type === 'income'
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-rose-600 dark:text-rose-400'
                  }`}
                >
                  {tx.type === 'income' ? '+' : '-'}
                  {formatCurrency(tx.amount, currency)}
                </td>
                <td className="whitespace-nowrap px-5 py-3.5 text-right">
                  <div className="inline-flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onEdit(tx)}
                      className="rounded-lg p-1.5 text-slate-400 transition hover:bg-indigo-50 hover:text-indigo-600 dark:hover:bg-indigo-950/60 dark:hover:text-indigo-400"
                      aria-label="Edit transaction"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(tx)}
                      className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/60 dark:hover:text-rose-400"
                      aria-label="Delete transaction"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {pagination && pagination.total > 0 && (
        <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-200/80 px-5 py-3.5 text-xs text-slate-500 sm:flex-row dark:border-slate-800 dark:text-slate-400">
          <span>
            Showing{' '}
            <strong className="text-slate-900 dark:text-slate-100">
              {(pagination.page - 1) * pagination.limit + 1}
            </strong>
            –
            <strong className="text-slate-900 dark:text-slate-100">
              {Math.min(pagination.page * pagination.limit, pagination.total)}
            </strong>{' '}
            of{' '}
            <strong className="text-slate-900 dark:text-slate-100">
              {pagination.total}
            </strong>{' '}
            transactions
          </span>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={pagination.page <= 1}
              onClick={() => onPageChange(pagination.page - 1)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Prev
            </button>
            <span className="px-2 font-medium text-slate-700 dark:text-slate-300">
              Page {pagination.page} of {pagination.totalPages}
            </span>
            <button
              type="button"
              disabled={pagination.page >= pagination.totalPages}
              onClick={() => onPageChange(pagination.page + 1)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Next
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
