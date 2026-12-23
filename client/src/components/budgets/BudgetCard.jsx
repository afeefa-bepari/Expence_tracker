import { AlertTriangle, CheckCircle2, Pencil, Trash2 } from 'lucide-react';
import { CATEGORY_BADGE_CLASSES } from '../../constants/categories';
import { formatCurrency } from '../../utils/formatters';

export default function BudgetCard({ budget, currency, onEdit, onDelete }) {
  const { category, limitAmount, spentAmount, remainingAmount, percentage, status } =
    budget;

  const clampedWidth = Math.min(100, Math.max(0, percentage));

  const barColor =
    status === 'exceeded'
      ? 'bg-rose-500'
      : status === 'warning'
      ? 'bg-amber-500'
      : 'bg-emerald-500';

  const statusBadge =
    status === 'exceeded'
      ? {
          cls: 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300',
          label: 'Exceeded',
          icon: <AlertTriangle className="h-3.5 w-3.5" />,
        }
      : status === 'warning'
      ? {
          cls: 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300',
          label: 'Near Limit',
          icon: <AlertTriangle className="h-3.5 w-3.5" />,
        }
      : {
          cls: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300',
          label: 'On Track',
          icon: <CheckCircle2 className="h-3.5 w-3.5" />,
        };

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card transition hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
              CATEGORY_BADGE_CLASSES[category] || CATEGORY_BADGE_CLASSES.Other
            }`}
          >
            {category}
          </span>
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ${statusBadge.cls}`}
          >
            {statusBadge.icon}
            {statusBadge.label}
          </span>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onEdit(budget)}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-indigo-600 dark:hover:bg-slate-800 dark:hover:text-indigo-400"
            aria-label="Edit budget"
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(budget)}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/60 dark:hover:text-rose-400"
            aria-label="Delete budget"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="mt-4 flex items-baseline justify-between">
        <div>
          <p className="text-xl font-bold tabular-nums text-slate-900 dark:text-white">
            {formatCurrency(spentAmount, currency)}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            of {formatCurrency(limitAmount, currency)} limit
          </p>
        </div>
        <span className="text-sm font-semibold tabular-nums text-slate-700 dark:text-slate-300">
          {percentage}%
        </span>
      </div>

      <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
        <div
          className={`h-full rounded-full transition-all duration-500 ${barColor}`}
          style={{ width: `${clampedWidth}%` }}
        />
      </div>

      <div className="mt-3 flex items-center justify-between text-xs">
        <span
          className={
            remainingAmount < 0
              ? 'font-medium text-rose-600 dark:text-rose-400'
              : 'text-slate-500 dark:text-slate-400'
          }
        >
          {remainingAmount < 0
            ? `Exceeded by ${formatCurrency(Math.abs(remainingAmount), currency)}`
            : `${formatCurrency(remainingAmount, currency)} remaining`}
        </span>
      </div>
    </div>
  );
}
