import { formatDate } from './formatters';

function escapeCsvCell(value) {
  const str = String(value ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportTransactionsToCsv(transactions, currency = 'INR') {
  const headers = [
    'Date',
    'Title',
    'Type',
    'Category',
    'Payment Method',
    `Amount (${currency})`,
    'Recurring',
    'Notes',
  ];

  const rows = transactions.map((tx) => [
    formatDate(tx.date),
    tx.title,
    tx.type,
    tx.category,
    tx.paymentMethod,
    tx.amount,
    tx.isRecurring ? 'Yes' : 'No',
    tx.notes || '',
  ]);

  const csvContent = [headers, ...rows]
    .map((row) => row.map(escapeCsvCell).join(','))
    .join('\r\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const stamp = new Date().toISOString().slice(0, 10);

  link.setAttribute('href', url);
  link.setAttribute('download', `expenseflow-transactions-${stamp}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
