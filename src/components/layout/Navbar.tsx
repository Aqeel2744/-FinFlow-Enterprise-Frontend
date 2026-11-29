import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Building2, ChevronDown, LogOut, User as UserIcon, Shield, Sparkles } from 'lucide-react';
import { api } from '../../api/client';

export const Navbar: React.FC<{ onMenuToggle: () => void }> = ({ onMenuToggle }) => {
  const { user, activeOrg, organizations, switchOrganization, logout, currentRole, login } = useAuth();
  const [showOrgDropdown, setShowOrgDropdown] = useState(false);
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const [showDemoRolePicker, setShowDemoRolePicker] = useState(false);

  // Demo accounts switch helper
  const demoAccounts = [
    { name: 'Aqeel Sheikh (Owner)', email: 'sarah.cfo@acme.com', role: 'ORG_OWNER' },
    { name: 'Adeel sheikh (Finance Mgr)', email: 'marcus.finance@acme.com', role: 'FINANCE_MANAGER' },
    { name: 'Alishba kafeel (Accountant)', email: 'elena.accountant@acme.com', role: 'ACCOUNTANT' },
    { name: 'Ahmed Khan (Employee)', email: 'alex.dev@acme.com', role: 'EMPLOYEE' },
    { name: 'ALi Raza (Auditor)', email: 'victor.auditor@auditfirm.com', role: 'AUDITOR' },
  ];

  const handleQuickSwitchDemoUser = async (email: string) => {
    try {
      const res = await api.post('/auth/login', {
        email,
        password: 'Password123!',
      });
      login(res.data.data.tokens.accessToken, res.data.data.user, res.data.data.organizations);
      setShowDemoRolePicker(false);
      window.location.reload();
    } catch (err: any) {
      alert(`Login failed: ${err.response?.data?.message || err.message}`);
    }
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-slate-200 bg-white px-4 md:px-6 shadow-sm">
      <div className="flex items-center gap-4">
        {/* Mobile menu button */}
        <button
          onClick={onMenuToggle}
          className="lg:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-lg"
          aria-label="Toggle navigation menu"
        >
          <svg aria-hidden="true" className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>

        {/* Organization Switcher */}
        <div className="relative">
          <button
            onClick={() => setShowOrgDropdown(!showOrgDropdown)}
            className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
            aria-expanded={showOrgDropdown}
            aria-haspopup="true"
          >
            <Building2 aria-hidden="true" className="w-4 h-4 text-emerald-600" />
            <span className="max-w-[140px] truncate">{activeOrg?.name || 'Select Organization'}</span>
            <ChevronDown aria-hidden="true" className="w-4 h-4 text-slate-400" />
          </button>

          {showOrgDropdown && (
            <div className="absolute left-0 mt-2 w-56 rounded-lg bg-white p-1 shadow-lg ring-1 ring-slate-900/5 z-50">
              <div className="px-3 py-2 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Your Organizations
              </div>
              {organizations.map((org) => (
                <button
                  key={org.id}
                  onClick={() => {
                    switchOrganization(org.id);
                    setShowOrgDropdown(false);
                  }}
                  className={`w-full text-left px-3 py-2 text-sm rounded-md transition-colors ${
                    activeOrg?.id === org.id
                      ? 'bg-emerald-50 text-emerald-800 font-semibold'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <div className="truncate">{org.name}</div>
                  <div className="text-xs text-slate-400 capitalize">{org.role?.toLowerCase().replace('_', ' ')}</div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Current Active Role Badge */}
        {currentRole && (
          <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200">
            <Shield aria-hidden="true" className="w-3.5 h-3.5 text-slate-500" />
            {currentRole.replace('_', ' ')}
          </span>
        )}
      </div>

      <div className="flex items-center gap-3">
        {/* Quick Demo Role Switcher Button */}
        <div className="relative">
          <button
            onClick={() => setShowDemoRolePicker(!showDemoRolePicker)}
            className="flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700 border border-emerald-200 hover:bg-emerald-100 transition-colors shadow-sm"
            title="Instant switch to any of the 6 roles to test authorization policies"
            aria-label="Test role switcher"
            aria-expanded={showDemoRolePicker}
            aria-haspopup="true"
          >
            <Sparkles aria-hidden="true" className="w-3.5 h-3.5 text-emerald-600" />
            <span className="hidden md:inline">Test Role Switcher</span>
          </button>

          {showDemoRolePicker && (
            <div className="absolute right-0 mt-2 w-64 rounded-xl bg-white p-2 shadow-xl ring-1 ring-slate-900/10 z-50 border border-slate-100">
              <div className="px-3 py-1.5 text-xs font-bold text-slate-700 border-b border-slate-100 mb-1">
                Instant Test Switch (All 6 Roles)
              </div>
              {demoAccounts.map((acc) => (
                <button
                  key={acc.email}
                  onClick={() => handleQuickSwitchDemoUser(acc.email)}
                  className="w-full text-left px-3 py-2 text-xs rounded-lg hover:bg-emerald-50 transition-colors text-slate-800 flex flex-col"
                >
                  <span className="font-semibold text-slate-900">{acc.name}</span>
                  <span className="text-slate-400 text-[11px]">{acc.email}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* User profile menu */}
        <div className="relative">
          <button
            onClick={() => setShowUserDropdown(!showUserDropdown)}
            className="flex items-center gap-2 rounded-full p-1 hover:bg-slate-100 transition-colors"
            aria-label={`User menu for ${user?.firstName || 'account'}`}
            aria-expanded={showUserDropdown}
            aria-haspopup="true"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-600 text-xs font-bold text-white shadow-sm">
              {user?.firstName?.[0] || 'U'}
            </div>
            <span className="hidden md:block text-sm font-medium text-slate-700">
              {user?.firstName} {user?.lastName}
            </span>
            <ChevronDown aria-hidden="true" className="w-3.5 h-3.5 text-slate-400 hidden md:block" />
          </button>

          {showUserDropdown && (
            <div className="absolute right-0 mt-2 w-48 rounded-lg bg-white p-1 shadow-lg ring-1 ring-slate-900/5 z-50">
              <div className="px-3 py-2 border-b border-slate-100 text-xs text-slate-500">
                Signed in as <br />
                <strong className="text-slate-800 truncate block">{user?.email}</strong>
              </div>
              <button
                onClick={logout}
                className="flex w-full items-center gap-2 px-3 py-2 text-sm text-rose-600 rounded-md hover:bg-rose-50 transition-colors"
              >
                <LogOut aria-hidden="true" className="w-4 h-4" />
                <span>Log out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
