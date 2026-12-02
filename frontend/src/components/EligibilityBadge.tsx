import React from 'react';
import { CheckCircle2, AlertTriangle, AlertCircle, HelpCircle } from 'lucide-react';
import { getStatusColor } from '../utils/formatters';

interface EligibilityBadgeProps {
  classification: string;
  size?: 'sm' | 'md' | 'lg';
  showIcon?: boolean;
}

export const EligibilityBadge: React.FC<EligibilityBadgeProps> = ({
  classification,
  size = 'md',
  showIcon = true,
}) => {
  const colors = getStatusColor(classification);

  const getIcon = () => {
    switch (classification) {
      case 'Strong Candidate':
      case 'Passed':
      case 'Low':
        return <CheckCircle2 className={size === 'lg' ? 'w-5 h-5' : size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4'} />;
      case 'Conditional Candidate':
      case 'Review':
      case 'Moderate':
        return <AlertTriangle className={size === 'lg' ? 'w-5 h-5' : size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4'} />;
      case 'Further Review Required':
      case 'Failed':
      case 'High':
        return <AlertCircle className={size === 'lg' ? 'w-5 h-5' : size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4'} />;
      default:
        return <HelpCircle className={size === 'lg' ? 'w-5 h-5' : size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4'} />;
    }
  };

  const sizeClasses = {
    sm: 'text-xs px-2.5 py-0.5 gap-1',
    md: 'text-sm px-3.5 py-1 gap-1.5 font-medium',
    lg: 'text-base px-4 py-1.5 gap-2 font-semibold',
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border shadow-xs ${colors.bg} ${colors.text} ${colors.border} ${sizeClasses[size]}`}
    >
      {showIcon && getIcon()}
      <span>{classification}</span>
    </span>
  );
};
