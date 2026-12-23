import { useCallback, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import TransactionModal from '../transactions/TransactionModal';

const PAGE_TITLES = {
  '/dashboard': 'Dashboard',
  '/transactions': 'Transactions',
  '/budgets': 'Budgets',
  '/analytics': 'Analytics',
  '/settings': 'Settings',
};

export default function AppLayout() {
  const { pathname } = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState(null);
  const [refreshTick, setRefreshTick] = useState(0);

  const triggerRefresh = useCallback(() => {
    setRefreshTick((t) => t + 1);
  }, []);

  const openAddModal = useCallback(() => {
    setEditingTx(null);
    setModalOpen(true);
  }, []);

  const openEditModal = useCallback((tx) => {
    setEditingTx(tx);
    setModalOpen(true);
  }, []);

  const pageTitle = PAGE_TITLES[pathname] || 'ExpenseFlow';

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Sidebar
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((prev) => !prev)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          title={pageTitle}
          onOpenMobileMenu={() => setMobileOpen(true)}
          onAddTransaction={openAddModal}
        />

        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6">
          <Outlet
            context={{
              refreshTick,
              triggerRefresh,
              openAddModal,
              openEditModal,
            }}
          />
        </main>
      </div>

      <TransactionModal
        isOpen={modalOpen}
        initialData={editingTx}
        onClose={() => {
          setModalOpen(false);
          setEditingTx(null);
        }}
        onSaved={() => {
          setModalOpen(false);
          setEditingTx(null);
          triggerRefresh();
        }}
      />
    </div>
  );
}
