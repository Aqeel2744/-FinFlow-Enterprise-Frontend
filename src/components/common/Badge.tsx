import React from 'react';
import {
  CheckCircle2,
  Clock,
  AlertTriangle,
  XCircle,
  FileText,
  HelpCircle,
} from 'lucide-react';
import { InvoiceStatus, ExpenseStatus } from '../../types';

interface BadgeProps {
  status: InvoiceStatus | ExpenseStatus | string;
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({ status, className = '' }) => {
  const getBadgeConfig = (s: string) => {
    switch (s.toUpperCase()) {
      case 'PAID':
      case 'APPROVED':
      case 'REIMBURSED':
        return {
          bg: 'bg-emerald-50 text-emerald-700 border-emerald-200',
          icon: <CheckCircle2 className="w-3.5 h-3.5 mr-1" />,
          label: s.replace('_', ' '),
        };
      case 'PARTIALLY_PAID':
        return {
          bg: 'bg-blue-50 text-blue-700 border-blue-200',
          icon: <Clock className="w-3.5 h-3.5 mr-1" />,
          label: 'Partially Paid',
        };
      case 'ISSUED':
      case 'SUBMITTED':
        return {
          bg: 'bg-amber-50 text-amber-700 border-amber-200',
          icon: <Clock className="w-3.5 h-3.5 mr-1" />,
          label: s === 'ISSUED' ? 'Issued (Unpaid)' : 'Pending Approval',
        };
      case 'OVERDUE':
        return {
          bg: 'bg-rose-50 text-rose-700 border-rose-200',
          icon: <AlertTriangle className="w-3.5 h-3.5 mr-1" />,
          label: 'Overdue',
        };
      case 'CANCELLED':
      case 'REJECTED':
        return {
          bg: 'bg-slate-100 text-slate-700 border-slate-300',
          icon: <XCircle className="w-3.5 h-3.5 mr-1" />,
          label: s,
        };
      case 'DRAFT':
        return {
          bg: 'bg-slate-100 text-slate-600 border-slate-200',
          icon: <FileText className="w-3.5 h-3.5 mr-1" />,
          label: 'Draft',
        };
      default:
        return {
          bg: 'bg-slate-50 text-slate-600 border-slate-200',
          icon: <HelpCircle className="w-3.5 h-3.5 mr-1" />,
          label: s,
        };
    }
  };

  const config = getBadgeConfig(status);

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${config.bg} ${className}`}
    >
      {config.icon}
      <span>{config.label}</span>
    </span>
  );
};
