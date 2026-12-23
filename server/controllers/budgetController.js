import Budget from '../models/Budget.js';
import Transaction from '../models/Transaction.js';
import ApiError from '../utils/ApiError.js';

function getCurrentMonthString() {
  const now = new Date();
  return `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, '0')}`;
}

function getMonthBounds(monthStr) {
  const [year, month] = monthStr.split('-').map(Number);
  const start = new Date(Date.UTC(year, month - 1, 1, 0, 0, 0, 0));
  const end = new Date(Date.UTC(year, month, 0, 23, 59, 59, 999));
  return { start, end };
}

function computeBudgetStatus(spentAmount, limitAmount) {
  const percentage =
    limitAmount > 0 ? Math.round((spentAmount / limitAmount) * 1000) / 10 : 0;
  let status = 'ok';
  if (percentage >= 100) status = 'exceeded';
  else if (percentage >= 80) status = 'warning';

  return {
    spentAmount: Math.round(spentAmount * 100) / 100,
    remainingAmount: Math.round((limitAmount - spentAmount) * 100) / 100,
    percentage,
    status,
  };
}

export async function getBudgets(req, res, next) {
  try {
    const month = req.validatedQuery?.month || getCurrentMonthString();
    const { start, end } = getMonthBounds(month);
    const userId = req.user._id;

    const [budgets, spendingAgg] = await Promise.all([
      Budget.find({ userId, month }).sort({ category: 1 }).lean(),
      Transaction.aggregate([
        {
          $match: {
            userId,
            type: 'expense',
            date: { $gte: start, $lte: end },
          },
        },
        {
          $group: {
            _id: '$category',
            spent: { $sum: '$amount' },
          },
        },
      ]),
    ]);

    const spendingMap = new Map(spendingAgg.map((s) => [s._id, s.spent]));
    const totalSpent = spendingAgg.reduce((sum, s) => sum + s.spent, 0);

    const enrichedBudgets = budgets.map((budget) => ({
      ...budget,
      ...computeBudgetStatus(
        spendingMap.get(budget.category) || 0,
        budget.limitAmount
      ),
    }));

    const budgetedCategories = new Set(budgets.map((b) => b.category));
    const unbudgetedSpending = spendingAgg
      .filter((s) => !budgetedCategories.has(s._id))
      .map((s) => ({
        category: s._id,
        spentAmount: Math.round(s.spent * 100) / 100,
      }))
      .sort((a, b) => b.spentAmount - a.spentAmount);

    const overallLimit = req.user.monthlyBudget || 0;
    const overallBudget = {
      limitAmount: overallLimit,
      ...computeBudgetStatus(totalSpent, overallLimit),
    };

    return res.json({
      success: true,
      month,
      overallBudget,
      budgets: enrichedBudgets,
      unbudgetedSpending,
    });
  } catch (err) {
    return next(err);
  }
}

export async function upsertBudget(req, res, next) {
  try {
    const { category, limitAmount, month } = req.body;

    const budget = await Budget.findOneAndUpdate(
      { userId: req.user._id, category, month },
      { limitAmount },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );

    return res.status(200).json({
      success: true,
      budget,
    });
  } catch (err) {
    return next(err);
  }
}

export async function deleteBudget(req, res, next) {
  try {
    const deleted = await Budget.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!deleted) {
      throw new ApiError(404, 'Budget not found.');
    }

    return res.json({
      success: true,
      message: 'Budget deleted successfully.',
    });
  } catch (err) {
    return next(err);
  }
}
