import User from '../models/User.js';
import Transaction from '../models/Transaction.js';
import Budget from '../models/Budget.js';

function makeDate(monthsAgo, day) {
  const now = new Date();
  const target = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - monthsAgo, 1)
  );
  const maxDay = new Date(
    Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)
  ).getUTCDate();
  const safeDay = Math.min(day, maxDay);
  return new Date(
    Date.UTC(target.getUTCFullYear(), target.getUTCMonth(), safeDay, 12, 0, 0)
  );
}

function getCurrentMonthStr() {
  const now = new Date();
  return `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, '0')}`;
}

export async function seedDemoData({ resetExisting = false } = {}) {
  const demoEmail = 'demo@expenseflow.app';
  let user = await User.findOne({ email: demoEmail });

  if (user && !resetExisting) {
    return { seeded: false, email: demoEmail };
  }

  if (user && resetExisting) {
    await Promise.all([
      Transaction.deleteMany({ userId: user._id }),
      Budget.deleteMany({ userId: user._id }),
      User.deleteOne({ _id: user._id }),
    ]);
  }

  user = await User.create({
    name: 'Aarav Sharma',
    email: demoEmail,
    password: 'Password123!',
    currency: 'INR',
    monthlyBudget: 50000,
    theme: 'light',
  });

  const transactions = [];
  const todayDay = Math.min(new Date().getUTCDate(), 28);

  for (let m = 5; m >= 0; m -= 1) {
    const isCurrentMonth = m === 0;
    const capDay = (d) => (isCurrentMonth ? Math.min(d, todayDay) : d);

    transactions.push(
      {
        userId: user._id,
        title: 'Monthly Tech Salary',
        amount: 95000,
        type: 'income',
        category: 'Salary',
        paymentMethod: 'Bank Transfer',
        date: makeDate(m, 1),
        notes: 'Primary monthly paycheck',
        isRecurring: true,
      },
      {
        userId: user._id,
        title: 'Apartment Rent',
        amount: 18000,
        type: 'expense',
        category: 'Rent',
        paymentMethod: 'Bank Transfer',
        date: makeDate(m, capDay(2)),
        notes: 'Monthly flat rent',
        isRecurring: true,
      },
      {
        userId: user._id,
        title: 'Broadband & Mobile Bill',
        amount: 1499,
        type: 'expense',
        category: 'Utilities',
        paymentMethod: 'UPI',
        date: makeDate(m, capDay(4)),
        notes: 'Fiber + postpaid plan',
        isRecurring: true,
      },
      {
        userId: user._id,
        title: 'Electricity Bill',
        amount: 1850 + m * 90,
        type: 'expense',
        category: 'Utilities',
        paymentMethod: 'UPI',
        date: makeDate(m, capDay(7)),
        notes: 'Monthly power bill',
        isRecurring: true,
      },
      {
        userId: user._id,
        title: 'Fresh Groceries & Produce',
        amount: 3400 + (m % 3) * 450,
        type: 'expense',
        category: 'Food',
        paymentMethod: 'UPI',
        date: makeDate(m, capDay(6)),
        notes: 'Supermarket weekly haul',
        isRecurring: false,
      },
      {
        userId: user._id,
        title: 'Metro Pass & Cab Rides',
        amount: 2400 + (m % 2) * 550,
        type: 'expense',
        category: 'Transport',
        paymentMethod: 'Debit Card',
        date: makeDate(m, capDay(9)),
        notes: 'Commute expenses',
        isRecurring: false,
      },
      {
        userId: user._id,
        title: 'Weekend Dining & Coffee',
        amount: 2800 + (m % 4) * 350,
        type: 'expense',
        category: 'Food',
        paymentMethod: 'Credit Card',
        date: makeDate(m, capDay(12)),
        notes: 'Cafe & dinner with friends',
        isRecurring: false,
      },
      {
        userId: user._id,
        title: 'UI Consulting Retainer',
        amount: m % 2 === 0 ? 18500 : 12000,
        type: 'income',
        category: 'Freelance',
        paymentMethod: 'Bank Transfer',
        date: makeDate(m, capDay(15)),
        notes: 'Side design sprint',
        isRecurring: false,
      },
      {
        userId: user._id,
        title: 'Streaming & Cloud Subscriptions',
        amount: 1299,
        type: 'expense',
        category: 'Entertainment',
        paymentMethod: 'Credit Card',
        date: makeDate(m, capDay(16)),
        notes: 'Music, OTT & storage',
        isRecurring: true,
      },
      {
        userId: user._id,
        title: 'Apparel & Home Essentials',
        amount: 3200 + (m % 3) * 800,
        type: 'expense',
        category: 'Shopping',
        paymentMethod: 'Credit Card',
        date: makeDate(m, capDay(19)),
        notes: 'Online order',
        isRecurring: false,
      },
      {
        userId: user._id,
        title: 'Mutual Fund Dividend',
        amount: 4200,
        type: 'income',
        category: 'Investment',
        paymentMethod: 'Bank Transfer',
        date: makeDate(m, capDay(21)),
        notes: 'Quarterly index payout',
        isRecurring: false,
      },
      {
        userId: user._id,
        title: 'Pharmacy & Misc',
        amount: 950 + m * 120,
        type: 'expense',
        category: 'Other',
        paymentMethod: 'Cash',
        date: makeDate(m, capDay(24)),
        notes: 'Household misc items',
        isRecurring: false,
      }
    );
  }

  // Extra current-month food expense so Food budget shows >80% warning threshold cleanly
  transactions.push({
    userId: user._id,
    title: 'Team Lunch & Bakery',
    amount: 1150,
    type: 'expense',
    category: 'Food',
    paymentMethod: 'UPI',
    date: makeDate(0, todayDay),
    notes: 'Office celebration lunch',
    isRecurring: false,
  });

  await Transaction.insertMany(transactions);

  const currentMonth = getCurrentMonthStr();
  const budgets = [
    { userId: user._id, category: 'Food', limitAmount: 8000, month: currentMonth },
    { userId: user._id, category: 'Rent', limitAmount: 18000, month: currentMonth },
    { userId: user._id, category: 'Utilities', limitAmount: 4000, month: currentMonth },
    { userId: user._id, category: 'Transport', limitAmount: 4500, month: currentMonth },
    { userId: user._id, category: 'Shopping', limitAmount: 3000, month: currentMonth },
    { userId: user._id, category: 'Entertainment', limitAmount: 2500, month: currentMonth },
  ];

  await Budget.insertMany(budgets);

  return {
    seeded: true,
    email: demoEmail,
    password: 'Password123!',
    transactionCount: transactions.length,
    budgetCount: budgets.length,
  };
}

export async function seedIfEmpty() {
  const count = await User.countDocuments();
  if (count === 0) {
    const result = await seedDemoData({ resetExisting: false });
    console.log(
      `[Seed] Auto-seeded demo user (${result.email} / ${result.password}) with ${result.transactionCount} transactions`
    );
  }
}
