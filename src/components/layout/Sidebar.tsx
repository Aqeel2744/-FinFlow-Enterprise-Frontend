import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  FileText,
  CreditCard,
  Receipt,
  CheckSquare,
  Users,
  Store,
  BarChart3,
  History,
  Settings,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const { hasRole } = useAuth();

  const isOwnerOrFinance = hasRole(['ORG_OWNER', 'OWNER', 'FINANCE_MANAGER', 'PLATFORM_ADMIN']);
  const isAccountingStaff = hasRole(['ORG_OWNER', 'OWNER', 'FINANCE_MANAGER', 'ACCOUNTANT', 'PLATFORM_ADMIN']);

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard, show: true },
    { name: 'Invoices', path: '/invoices', icon: FileText, show: true },
    { name: 'Payments', path: '/payments', icon: CreditCard, show: true },
    { name: 'Expenses', path: '/expenses', icon: Receipt, show: true },
    {
      name: 'Approvals',
      path: '/approvals',
      icon: CheckSquare,
      show: isOwnerOrFinance,
      badge: 'Review',
    },
    { name: 'Customers', path: '/customers', icon: Users, show: true },
    { name: 'Vendors', path: '/vendors', icon: Store, show: true },
    { name: 'Financial Reports', path: '/reports', icon: BarChart3, show: isAccountingStaff || hasRole(['AUDITOR']) },
    { name: 'Audit Logs', path: '/audit', icon: History, show: isOwnerOrFinance || hasRole(['AUDITOR']) },
    { name: 'Organization Settings', path: '/settings', icon: Settings, show: isOwnerOrFinance },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        aria-label="Workspace sidebar"
        className={`fixed top-0 bottom-0 left-0 z-40 w-64 border-r border-slate-200 bg-slate-900 text-slate-300 transition-transform duration-200 ease-in-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between px-6 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500 font-black text-slate-950 shadow-md">
              FF
            </div>
            <div>
              <span className="text-lg font-black tracking-wider text-white">FINFLOW</span>
              <span className="block text-[10px] uppercase font-bold text-emerald-400 tracking-widest">
                Enterprise
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-white lg:hidden"
            aria-label="Close navigation menu"
          >
            <X aria-hidden="true" className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-4 overflow-y-auto">
          <div className="px-3 pb-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Financial Management
          </div>
          {navItems
            .filter((item) => item.show)
            .map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-emerald-500/10 text-emerald-400 font-semibold border-l-2 border-emerald-400'
                      : 'text-slate-400 hover:bg-slate-800/60 hover:text-white'
                  }`
                }
              >
                <div className="flex items-center gap-3">
                  <item.icon aria-hidden="true" className="w-4 h-4 flex-shrink-0" />
                  <span>{item.name}</span>
                </div>
                {item.badge && (
                  <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-bold text-emerald-300">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            ))}
        </nav>

        <div className="p-4 border-t border-slate-800 text-xs text-slate-500 flex items-center justify-between">
          <span>FinFlow v1.0 Enterprise</span>
          <span className="inline-block w-2 h-2 rounded-full bg-emerald-500" title="System Operational" />
        </div>
      </aside>
    </>
  );
};
