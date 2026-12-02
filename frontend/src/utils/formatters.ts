export const formatINR = (val: number): string => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(val);
};

export const formatPercent = (val: number): string => {
  return `${val.toFixed(1)}%`;
};

export const getStatusColor = (status: string) => {
  switch (status) {
    case 'Strong Candidate':
    case 'Passed':
    case 'Low':
      return {
        bg: 'bg-emerald-50',
        text: 'text-emerald-700',
        border: 'border-emerald-200',
        badge: 'bg-emerald-100 text-emerald-800',
        fill: '#10b981',
      };
    case 'Conditional Candidate':
    case 'Review':
    case 'Moderate':
      return {
        bg: 'bg-amber-50',
        text: 'text-amber-700',
        border: 'border-amber-200',
        badge: 'bg-amber-100 text-amber-800',
        fill: '#f59e0b',
      };
    case 'Further Review Required':
    case 'Failed':
    case 'High':
    default:
      return {
        bg: 'bg-rose-50',
        text: 'text-rose-700',
        border: 'border-rose-200',
        badge: 'bg-rose-100 text-rose-800',
        fill: '#ef4444',
      };
  }
};
