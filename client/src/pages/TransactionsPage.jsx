import { useCallback, useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Download, Plus, Receipt } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { exportTransactionsToCsv } from '../utils/csvExport';
import TransactionFilters from '../components/transactions/TransactionFilters';
import TransactionTable from '../components/transactions/TransactionTable';
import { TableSkeleton } from '../components/common/SkeletonLoader';
import EmptyState from '../components/common/EmptyState';
import ConfirmModal from '../components/common/ConfirmModal';

const INITIAL_FILTERS = {
  search: '',
  type: 'all',
  category: 'all',
  paymentMethod: 'all',
  startDate: '',
  endDate: '',
};

export default function TransactionsPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const { refreshTick, triggerRefresh, openAddModal, openEditModal } =
    useOutletContext();

  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);
  const [sortBy, setSortBy] = useState('date');
  const [sortOrder, setSortOrder] = useState('desc');

  const [transactions, setTransactions] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(filters.search);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [filters.search]);

  const buildQueryParams = useCallback(
    (overrideLimit = 10, overridePage = page) => {
      const params = {
        page: overridePage,
        limit: overrideLimit,
        sortBy,
        sortOrder,
      };
      if (filters.type !== 'all') params.type = filters.type;
      if (filters.category !== 'all') params.category = filters.category;
      if (filters.paymentMethod !== 'all') {
        params.paymentMethod = filters.paymentMethod;
      }
      if (filters.startDate) params.startDate = filters.startDate;
      if (filters.endDate) params.endDate = filters.endDate;
      if (debouncedSearch.trim()) params.search = debouncedSearch.trim();
      return params;
    },
    [
      page,
      sortBy,
      sortOrder,
      filters.type,
      filters.category,
      filters.paymentMethod,
      filters.startDate,
      filters.endDate,
      debouncedSearch,
    ]
  );

  const fetchTransactions = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/transactions', {
        params: buildQueryParams(10, page),
      });
      setTransactions(data.transactions || []);
      setPagination(data.pagination || null);
    } catch (err) {
      toast.error(
        err.response?.data?.message || 'Failed to load transactions.'
      );
    } finally {
      setLoading(false);
    }
  }, [buildQueryParams, page, toast]);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions, refreshTick]);

  const handleFilterChange = (field, value) => {
    setFilters((prev) => ({ ...prev, [field]: value }));
    if (field !== 'search') {
      setPage(1);
    }
  };

  const handleResetFilters = () => {
    setFilters(INITIAL_FILTERS);
    setDebouncedSearch('');
    setPage(1);
  };

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(field);
      setSortOrder('desc');
    }
    setPage(1);
  };

  const handleExportCsv = async () => {
    setExporting(true);
    try {
      const { data } = await api.get('/transactions', {
        params: buildQueryParams(500, 1),
      });
      const records = data.transactions || [];
      if (records.length === 0) {
        toast.warning('No transactions match the current filters.');
        return;
      }
      exportTransactionsToCsv(records, user?.currency || 'INR');
      toast.success(`Exported ${records.length} transactions to CSV`);
    } catch {
      toast.error('Failed to export CSV.');
    } finally {
      setExporting(false);
    }
  };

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

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            All Transactions
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Search, filter, sort, and export your complete financial ledger
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={exporting}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Download className="h-4 w-4" />
            {exporting ? 'Exporting...' : 'Export to CSV'}
          </button>
          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" />
            Add New
          </button>
        </div>
      </div>

      <TransactionFilters
        filters={filters}
        onChange={handleFilterChange}
        onReset={handleResetFilters}
      />

      {loading ? (
        <div className="rounded-2xl border border-slate-200/80 bg-white shadow-card dark:border-slate-800 dark:bg-slate-900">
          <TableSkeleton rows={6} />
        </div>
      ) : transactions.length === 0 ? (
        <EmptyState
          icon={Receipt}
          title="No transactions found"
          description="Try adjusting your filters or add a new transaction to see it here."
          actionLabel="+ Add Transaction"
          onAction={openAddModal}
        />
      ) : (
        <TransactionTable
          transactions={transactions}
          currency={currency}
          pagination={pagination}
          sortBy={sortBy}
          sortOrder={sortOrder}
          onSort={handleSort}
          onPageChange={setPage}
          onEdit={openEditModal}
          onDelete={setDeleteTarget}
        />
      )}

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Transaction"
        message={`Are you sure you want to delete "${deleteTarget?.title}"?`}
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
