import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../api/client';
import { Sparkles, AlertCircle } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const demoAccounts = [
    { name: 'Aqeel Sheikh', role: 'Organization Owner', email: 'sarah.cfo@acme.com', desc: 'Full admin, billing & team control' },
    { name: 'Adeel sheikh', role: 'Finance Manager', email: 'marcus.finance@acme.com', desc: 'Approvals & financial oversight' },
    { name: 'Alishba kafeel', role: 'Accountant', email: 'elena.accountant@acme.com', desc: 'Drafts, issues & records payments' },
    { name: 'Ahmed Khan', role: 'Employee', email: 'alex.dev@acme.com', desc: 'Expense submission only (no self-approval)' },
    { name: 'ALi Raza', role: 'Auditor', email: 'victor.auditor@auditfirm.com', desc: 'Read-only access to all reports & logs' },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await api.post('/auth/login', { email, password });
      login(res.data.data.tokens.accessToken, res.data.data.user, res.data.data.organizations);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = async (demoEmail: string) => {
    setEmail(demoEmail);
    setPassword('Password123!');
    setError(null);
    setLoading(true);

    try {
      const res = await api.post('/auth/login', {
        email: demoEmail,
        password: 'Password123!',
      });
      login(res.data.data.tokens.accessToken, res.data.data.user, res.data.data.organizations);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Quick login failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-900 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500 font-black text-slate-950 text-xl shadow-lg shadow-emerald-500/20 mb-3">
          FF
        </div>
        <h1 className="text-2xl font-black text-white tracking-tight">FinFlow Enterprise</h1>
        <p className="mt-1 text-xs text-slate-400">Sign in to your financial management workspace</p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4 sm:px-0">
        <div className="bg-white py-8 px-6 shadow-2xl rounded-2xl sm:px-10 border border-slate-200">
          {error && (
            <div className="mb-4 rounded-lg bg-rose-50 p-3 text-xs text-rose-700 flex items-center gap-2 border border-rose-200">
              <AlertCircle aria-hidden="true" className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form className="space-y-4" onSubmit={handleSubmit}>
            <div>
              <label htmlFor="login-email" className="block text-xs font-bold uppercase tracking-wider text-slate-700">Email Address</label>
              <input
                id="login-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                placeholder="name@company.com"
              />
            </div>

            <div>
              <label htmlFor="login-password" className="block text-xs font-bold uppercase tracking-wider text-slate-700">Password</label>
              <input
                id="login-password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                placeholder="••••••••"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-emerald-600 py-2.5 px-4 text-sm font-bold text-white shadow-md hover:bg-emerald-500 focus:outline-none transition-colors disabled:opacity-50"
            >
              {loading ? 'Authenticating...' : 'Sign In'}
            </button>
          </form>

          {/* Quick Demo Role Picker Cards */}
          <div className="mt-6 border-t border-slate-100 pt-5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-600 mb-3">
              <Sparkles aria-hidden="true" className="w-3.5 h-3.5 text-emerald-600" />
              <span>One-Click Demo Role Logins (Pre-seeded)</span>
            </div>
            <div className="space-y-2">
              {demoAccounts.map((acc) => (
                <button
                  key={acc.email}
                  type="button"
                  onClick={() => handleQuickLogin(acc.email)}
                  className="w-full text-left p-2.5 rounded-lg border border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/50 transition-all flex items-center justify-between group"
                >
                  <div>
                    <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                      <span>{acc.name}</span>
                      <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-100 px-1.5 py-0.2 rounded">
                        {acc.role}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500">{acc.desc}</div>
                  </div>
                  <span className="text-[11px] font-bold text-emerald-600 opacity-0 group-hover:opacity-100 transition-opacity">
                    Login →
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="mt-5 text-center text-xs text-slate-500">
            Don't have an organization?{' '}
            <Link to="/register" className="font-semibold text-emerald-600 hover:underline">
              Register here
            </Link>
          </div>
        </div>
    </div>
    </main>
  );
};
