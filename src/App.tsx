import React, { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider, useAuth } from './context/AuthContext';

import { LandingPage } from './pages/landing/LandingPage';

const AppLayout = lazy(() =>
  import('./components/layout/AppLayout').then(({ AppLayout }) => ({ default: AppLayout }))
);
const LoginPage = lazy(() =>
  import('./pages/auth/LoginPage').then(({ LoginPage }) => ({ default: LoginPage }))
);
const RegisterPage = lazy(() =>
  import('./pages/auth/RegisterPage').then(({ RegisterPage }) => ({ default: RegisterPage }))
);
const DashboardPage = lazy(() =>
  import('./pages/dashboard/DashboardPage').then(({ DashboardPage }) => ({ default: DashboardPage }))
);
const InvoicesPage = lazy(() =>
  import('./pages/invoices/InvoicesPage').then(({ InvoicesPage }) => ({ default: InvoicesPage }))
);
const CreateInvoicePage = lazy(() =>
  import('./pages/invoices/CreateInvoicePage').then(({ CreateInvoicePage }) => ({ default: CreateInvoicePage }))
);
const PaymentsPage = lazy(() =>
  import('./pages/payments/PaymentsPage').then(({ PaymentsPage }) => ({ default: PaymentsPage }))
);
const ExpensesPage = lazy(() =>
  import('./pages/expenses/ExpensesPage').then(({ ExpensesPage }) => ({ default: ExpensesPage }))
);
const ApprovalsPage = lazy(() =>
  import('./pages/approvals/ApprovalsPage').then(({ ApprovalsPage }) => ({ default: ApprovalsPage }))
);
const CustomersPage = lazy(() =>
  import('./pages/customers/CustomersPage').then(({ CustomersPage }) => ({ default: CustomersPage }))
);
const VendorsPage = lazy(() =>
  import('./pages/vendors/VendorsPage').then(({ VendorsPage }) => ({ default: VendorsPage }))
);
const ReportsPage = lazy(() =>
  import('./pages/reports/ReportsPage').then(({ ReportsPage }) => ({ default: ReportsPage }))
);
const AuditLogsPage = lazy(() =>
  import('./pages/audit/AuditLogsPage').then(({ AuditLogsPage }) => ({ default: AuditLogsPage }))
);
const SettingsPage = lazy(() =>
  import('./pages/settings/SettingsPage').then(({ SettingsPage }) => ({ default: SettingsPage }))
);

const publicPageMetadata: Record<string, { title: string; description: string }> = {
  '/': {
    title: 'FinFlow — Enterprise Financial Management Platform',
    description:
      'Manage invoicing, payments, expenses, approvals, and financial reporting with FinFlow’s secure financial operations platform.',
  },
  '/login': {
    title: 'Sign In | FinFlow',
    description: 'Sign in to your FinFlow financial management workspace.',
  },
  '/register': {
    title: 'Create Your Organization | FinFlow',
    description: 'Create a FinFlow organization to manage invoices, expenses, and approvals.',
  },
};

const privatePageTitles: Record<string, string> = {
  '/dashboard': 'Financial Dashboard',
  '/invoices': 'Invoices',
  '/invoices/new': 'Create Invoice',
  '/payments': 'Payments',
  '/expenses': 'Expenses',
  '/approvals': 'Expense Approvals',
  '/customers': 'Customers',
  '/vendors': 'Vendors',
  '/reports': 'Financial Reports',
  '/audit': 'Audit Logs',
  '/settings': 'Organization Settings',
};

const RouteMetadata: React.FC = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    const publicMetadata = publicPageMetadata[pathname];
    const privateTitle = privatePageTitles[pathname];
    const title = publicMetadata?.title || `${privateTitle || 'Workspace'} | FinFlow`;
    const description =
      publicMetadata?.description || 'Authenticated FinFlow financial management workspace.';
    const robots = pathname === '/' ? 'index,follow' : 'noindex,nofollow';

    document.title = title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', description);
    document.querySelector('meta[name="robots"]')?.setAttribute('content', robots);
    document.querySelector('meta[property="og:title"]')?.setAttribute('content', title);
    document.querySelector('meta[property="og:description"]')?.setAttribute('content', description);

    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) {
      canonical.setAttribute('href', `https://finflow.io${pathname}`);
    }
    document.querySelector('meta[property="og:url"]')?.setAttribute(
      'content',
      `https://finflow.io${pathname}`
    );
  }, [pathname]);

  return null;
};

const PageLoading: React.FC = () => (
  <div
    className="min-h-screen flex items-center justify-center bg-slate-900 text-slate-400 text-xs font-semibold"
    role="status"
    aria-live="polite"
  >
    <span className="animate-spin inline-block w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full mr-3" />
    Loading FinFlow...
  </div>
);

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      staleTime: 1000 * 60 * 2, // 2 minutes
      retry: 1,
    },
  },
});

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900 text-slate-400 text-xs font-semibold">
        <div className="animate-spin inline-block w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full mr-3" />
        Loading FinFlow Workspace...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

export const App: React.FC = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <RouteMetadata />
          <Suspense fallback={<PageLoading />}>
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />

              <Route
                element={
                  <ProtectedRoute>
                    <AppLayout />
                  </ProtectedRoute>
                }
              >
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/invoices" element={<InvoicesPage />} />
                <Route path="/invoices/new" element={<CreateInvoicePage />} />
                <Route path="/payments" element={<PaymentsPage />} />
                <Route path="/expenses" element={<ExpensesPage />} />
                <Route path="/approvals" element={<ApprovalsPage />} />
                <Route path="/customers" element={<CustomersPage />} />
                <Route path="/vendors" element={<VendorsPage />} />
                <Route path="/reports" element={<ReportsPage />} />
                <Route path="/audit" element={<AuditLogsPage />} />
                <Route path="/settings" element={<SettingsPage />} />
              </Route>

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
};

export default App;
