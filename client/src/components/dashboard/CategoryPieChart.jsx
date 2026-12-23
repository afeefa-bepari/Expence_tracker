import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { PieChart as PieIcon } from 'lucide-react';
import { CATEGORY_COLORS } from '../../constants/categories';
import { formatCurrency } from '../../utils/formatters';

export default function CategoryPieChart({ data = [], currency = 'INR' }) {
  return (
    <div className="flex h-full flex-col rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">
            Category Breakdown
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Expenses by category this month
          </p>
        </div>
      </div>

      {data.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center py-10 text-center">
          <PieIcon className="h-8 w-8 text-slate-300 dark:text-slate-700" />
          <p className="mt-2 text-sm font-medium text-slate-500 dark:text-slate-400">
            No expense data for this month
          </p>
        </div>
      ) : (
        <div className="flex flex-1 flex-col justify-between gap-4">
          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  dataKey="amount"
                  nameKey="category"
                  cx="50%"
                  cy="50%"
                  innerRadius={56}
                  outerRadius={82}
                  paddingAngle={3}
                  stroke="none"
                >
                  {data.map((entry) => (
                    <Cell
                      key={entry.category}
                      fill={CATEGORY_COLORS[entry.category] || '#64748b'}
                    />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) => formatCurrency(value, currency)}
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #e2e8f0',
                    fontSize: '12px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-2">
            {data.slice(0, 5).map((item) => (
              <div
                key={item.category}
                className="flex items-center justify-between text-xs"
              >
                <div className="flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{
                      backgroundColor:
                        CATEGORY_COLORS[item.category] || '#64748b',
                    }}
                  />
                  <span className="font-medium text-slate-700 dark:text-slate-300">
                    {item.category}
                  </span>
                </div>
                <div className="flex items-center gap-2 tabular-nums">
                  <span className="font-semibold text-slate-900 dark:text-slate-100">
                    {formatCurrency(item.amount, currency)}
                  </span>
                  <span className="w-10 text-right text-slate-400">
                    {item.percentage}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
