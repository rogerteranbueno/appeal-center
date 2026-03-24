// Utility functions for credit calculations

export function calculateOpportunityStatus(credit) {
  if (!credit.start_date || !credit.end_date || credit.status !== 'Autorizado') {
    return null;
  }

  const today = new Date();
  const startDate = new Date(credit.start_date);
  const endDate = new Date(credit.end_date);

  // Calculate months running
  const monthsRunning = Math.floor((today - startDate) / (1000 * 60 * 60 * 24 * 30));
  
  // Calculate months remaining
  const monthsRemaining = Math.floor((endDate - today) / (1000 * 60 * 60 * 24 * 30));

  if (monthsRemaining <= 12 && monthsRemaining > 0) {
    return { status: 'Pronto a liquidar', color: 'bg-amber-100 text-amber-800', priority: 1 };
  }
  if (monthsRunning >= 24) {
    return { status: '+24 meses pagando', color: 'bg-emerald-100 text-emerald-800', priority: 2 };
  }
  if (monthsRunning >= 6) {
    return { status: '+6 meses pagando', color: 'bg-blue-100 text-blue-800', priority: 3 };
  }
  
  return { status: 'Activo', color: 'bg-slate-100 text-slate-700', priority: 4 };
}

export function formatCurrency(amount) {
  if (!amount && amount !== 0) return '-';
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount);
}

export function formatDate(dateString) {
  if (!dateString) return '-';
  // Parse YYYY-MM-DD as local date to avoid UTC offset shifting the day
  const parts = String(dateString).split('T')[0].split('-');
  if (parts.length === 3) {
    const d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    return d.toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' });
  }
  return new Date(dateString).toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function getBirthdaysThisMonth(clients) {
  const currentMonth = new Date().getMonth();
  return clients.filter(client => {
    if (!client.birth_date) return false;
    const birthMonth = new Date(client.birth_date).getMonth();
    return birthMonth === currentMonth;
  });
}