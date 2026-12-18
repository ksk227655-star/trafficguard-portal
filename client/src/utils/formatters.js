export const formatCurrency = (amount = 0) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2
  }).format(Number(amount) || 0);
};

export const formatDate = (dateStr) => {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
};

export const formatDateTime = (dateStr) => {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

export const resolveMediaUrl = (url = '') => {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('blob:')) {
    return url;
  }
  const apiUrl = import.meta.env.VITE_API_URL || '';
  if (apiUrl.startsWith('http')) {
    const origin = apiUrl.replace(/\/api\/?$/, '');
    return `${origin}${url}`;
  }
  return url;
};

export const STATUS_CONFIG = {
  // Report statuses
  submitted: { label: 'Submitted', variant: 'info' },
  under_review: { label: 'Under Review', variant: 'warning' },
  info_requested: { label: 'Info Requested', variant: 'warning' },
  verified: { label: 'Verified', variant: 'success' },
  rejected: { label: 'Rejected', variant: 'danger' },
  // Fine statuses
  unpaid: { label: 'Unpaid', variant: 'danger' },
  paid: { label: 'Paid', variant: 'success' },
  disputed: { label: 'Disputed', variant: 'warning' },
  refunded: { label: 'Refunded', variant: 'info' },
  cancelled: { label: 'Cancelled', variant: 'secondary' },
  // Dispute statuses
  pending: { label: 'Pending Review', variant: 'warning' },
  approved: { label: 'Approved', variant: 'success' },
  // Severity
  low: { label: 'Low Severity', variant: 'secondary' },
  medium: { label: 'Moderate', variant: 'info' },
  high: { label: 'High Severity', variant: 'warning' },
  critical: { label: 'Critical', variant: 'danger' },
};
