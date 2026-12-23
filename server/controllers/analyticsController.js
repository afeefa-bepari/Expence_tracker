import Transaction from '../models/Transaction.js';
import ApiError from '../utils/ApiError.js';

const MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

function resolveMonthRange(monthParam) {
  let year;
  let monthIdx;

  if (monthParam) {
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(monthParam)) {
      throw new ApiError(400, 'Month parameter must be in YYYY-MM format.');
    }
    const [y, m] = monthParam.split('-').map(Number);
    year = y;
    monthIdx = m - 1;
  } else {
    const now = new Date();
    year = now.getUTCFullYear();
    monthIdx = now.getUTCMonth();
  }

  const activeMonth = `${year}-${String(monthIdx + 1).padStart(2, '0')}`;
  const monthStart = new Date(Date.UTC(year, monthIdx, 1, 0, 0, 0, 0));
  const monthEnd = new Date(Date.UTC(year, monthIdx + 1, 0, 23, 59, 59, 999));
  const daysInMonth = monthEnd.getUTCDate();
  const sixMonthsStart = new Date(Date.UTC(year, monthIdx - 5, 1, 0, 0, 0, 0));

  return {
    year,
    monthIdx,
    activeMonth,
    monthStart,
    monthEnd,
    daysInMonth,
    sixMonthsStart,
  };
}

export async function getAnalyticsSummary(req, res, next) {
  try {
    const {
      year,
      monthIdx,
      activeMonth,
      monthStart,
      monthEnd,
      daysInMonth,
      sixMonthsStart,
    } = resolveMonthRange(req.query.month);

    const userId = req.user._id;

    const [
      allTimeAgg,
      activeMonthTotalsAgg,
      categoryAgg,
      cashFlowAgg,
      dailyAgg,
      paymentMethodAgg,
    ] = await Promise.all([
      Transaction.aggregate([
        { $match: { userId } },
        { $group: { _id: '$type', total: { $sum: '$amount' } } },
      ]),
      Transaction.aggregate([
        { $match: { userId, date: { $gte: monthStart, $lte: monthEnd } } },
        { $group: { _id: '$type', total: { $sum: '$amount' } } },
      ]),
      Transaction.aggregate([
        {
          $match: {
            userId,
            type: 'expense',
            date: { $gte: monthStart, $lte: monthEnd },
          },
        },
        {
          $group: {
            _id: '$category',
            amount: { $sum: '$amount' },
            count: { $sum: 1 },
          },
        },
        { $sort: { amount: -1 } },
      ]),
      Transaction.aggregate([
        {
          $match: {
            userId,
            date: { $gte: sixMonthsStart, $lte: monthEnd },
          },
        },
        {
          $group: {
            _id: {
              year: { $year: '$date' },
              month: { $month: '$date' },
              type: '$type',
            },
            total: { $sum: '$amount' },
          },
        },
      ]),
      Transaction.aggregate([
        {
          $match: {
            userId,
            type: 'expense',
            date: { $gte: monthStart, $lte: monthEnd },
          },
        },
        {
          $group: {
            _id: { $dayOfMonth: '$date' },
            amount: { $sum: '$amount' },
          },
        },
        { $sort: { _id: 1 } },
      ]),
      Transaction.aggregate([
        {
          $match: {
            userId,
            type: 'expense',
            date: { $gte: monthStart, $lte: monthEnd },
          },
        },
        {
          $group: {
            _id: '$paymentMethod',
            amount: { $sum: '$amount' },
            count: { $sum: 1 },
          },
        },
        { $sort: { amount: -1 } },
      ]),
    ]);

    const toTypeMap = (rows) =>
      rows.reduce(
        (acc, row) => {
          acc[row._id] = row.total;
          return acc;
        },
        { income: 0, expense: 0 }
      );

    const allTime = toTypeMap(allTimeAgg);
    const currentMonth = toTypeMap(activeMonthTotalsAgg);

    const totalBalance = Math.round((allTime.income - allTime.expense) * 100) / 100;
    const monthlyIncome = Math.round(currentMonth.income * 100) / 100;
    const monthlyExpenses = Math.round(currentMonth.expense * 100) / 100;
    const savingsRate =
      monthlyIncome > 0
        ? Math.round(((monthlyIncome - monthlyExpenses) / monthlyIncome) * 1000) / 10
        : 0;

    const categoryBreakdown = categoryAgg.map((item) => ({
      category: item._id,
      amount: Math.round(item.amount * 100) / 100,
      count: item.count,
      percentage:
        monthlyExpenses > 0
          ? Math.round((item.amount / monthlyExpenses) * 1000) / 10
          : 0,
    }));

    const cashFlowMap = new Map();
    for (const row of cashFlowAgg) {
      const key = `${row._id.year}-${String(row._id.month).padStart(2, '0')}`;
      const current = cashFlowMap.get(key) || { income: 0, expense: 0 };
      current[row._id.type] = row.total;
      cashFlowMap.set(key, current);
    }

    const cashFlowTrend = [];
    for (let offset = 5; offset >= 0; offset -= 1) {
      const d = new Date(Date.UTC(year, monthIdx - offset, 1));
      const y = d.getUTCFullYear();
      const m = d.getUTCMonth() + 1;
      const key = `${y}-${String(m).padStart(2, '0')}`;
      const entry = cashFlowMap.get(key) || { income: 0, expense: 0 };
      const income = Math.round(entry.income * 100) / 100;
      const expense = Math.round(entry.expense * 100) / 100;
      cashFlowTrend.push({
        month: key,
        label: `${MONTH_NAMES[m - 1]} ${String(y).slice(-2)}`,
        income,
        expense,
        net: Math.round((income - expense) * 100) / 100,
      });
    }

    const dailyMap = new Map(dailyAgg.map((d) => [d._id, d.amount]));
    const dailySpending = [];
    for (let day = 1; day <= daysInMonth; day += 1) {
      const amount = Math.round((dailyMap.get(day) || 0) * 100) / 100;
      dailySpending.push({
        day,
        label: `${MONTH_NAMES[monthIdx]} ${day}`,
        amount,
      });
    }

    const paymentMethodBreakdown = paymentMethodAgg.map((item) => ({
      paymentMethod: item._id,
      amount: Math.round(item.amount * 100) / 100,
      count: item.count,
    }));

    return res.json({
      success: true,
      month: activeMonth,
      kpis: {
        totalBalance,
        monthlyIncome,
        monthlyExpenses,
        savingsRate,
        monthlyBudget: req.user.monthlyBudget || 0,
      },
      categoryBreakdown,
      cashFlowTrend,
      dailySpending,
      paymentMethodBreakdown,
    });
  } catch (err) {
    return next(err);
  }
}
