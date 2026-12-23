# ExpenseFlow — Full-Stack MERN Expense Tracker

A production-ready **Expense Tracker & Personal Finance Management System** built with MongoDB, Express.js, React 19 (Vite + Tailwind CSS + Recharts), and Node.js.

## Features
- **Authentication & Profile:** JWT Access + Refresh tokens (HTTP-only cookie + Bearer header), `bcryptjs` password hashing, currency selection (`INR`, `USD`, `EUR`, `GBP`), overall monthly budget limit, and Light/Dark theme persistence.
- **Transactions (CRUD):** Expense & Income tracking with categories, payment methods, recurring flag, keyword search, date range & multi-facet filtering, server-side sorting & pagination, and one-click **Export to CSV**.
- **Budgets & Threshold Alerts:** Overall monthly budget and category-specific budgets with progress bars turning amber at 80% and red when exceeded.
- **Analytics Dashboard:** KPI summary cards (Total Balance, Monthly Income, Monthly Expenses, Savings Rate), Category Breakdown Donut chart, 6-Month Cash Flow Trend bar chart, Daily Spending Burn Rate line chart, and Recent Transactions widget.

## Getting Started

1. **Install dependencies:**
   ```bash
   npm run install:all
   ```

2. **Configure environment:**
   Copy `server/.env.example` to `server/.env` and set `MONGO_URI` and JWT secrets.
   *(In development, if no local MongoDB instance is running at `MONGO_URI` and `USE_MEMORY_DB_FALLBACK=true`, the server automatically starts an in-memory MongoDB instance and seeds demo data.)*

3. **Seed sample data (when using persistent MongoDB):**
   ```bash
   npm run seed
   ```
   Demo login: `demo@expenseflow.app` / `Password123!`

4. **Run both servers concurrently:**
   ```bash
   npm run dev
   ```
   - Frontend: `http://localhost:5173`
   - Backend API: `http://localhost:5000`
