import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, Organization, Role } from '../types';
import { api } from '../api/client';

interface AuthContextType {
  user: User | null;
  organizations: Organization[];
  activeOrg: Organization | null;
  currentRole: Role | null;
  token: string | null;
  isLoading: boolean;
  login: (token: string, user: User, orgs: Organization[]) => void;
  logout: () => void;
  switchOrganization: (orgId: string) => void;
  hasRole: (roles: Role[]) => boolean;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [activeOrg, setActiveOrg] = useState<Organization | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('finflow_token'));
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const currentRole = activeOrg?.role || null;

  const refreshUser = async () => {
    try {
      const res = await api.get('/auth/me');
      const userData = res.data.data;
      setUser({
        id: userData.id,
        email: userData.email,
        firstName: userData.firstName,
        lastName: userData.lastName,
        isVerified: userData.isVerified,
        avatarUrl: userData.avatarUrl,
        mfaEnabled: userData.mfaEnabled,
      });

      const orgs: Organization[] = userData.organizations || [];
      setOrganizations(orgs);

      const savedOrgId = localStorage.getItem('finflow_active_org_id');
      const found = orgs.find((o) => o.id === savedOrgId) || orgs[0] || null;
      setActiveOrg(found);
      if (found) {
        localStorage.setItem('finflow_active_org_id', found.id);
      }
    } catch {
      logout();
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      refreshUser();
    } else {
      setIsLoading(false);
    }
  }, [token]);

  const login = (newToken: string, newUser: User, newOrgs: Organization[]) => {
    localStorage.setItem('finflow_token', newToken);
    setToken(newToken);
    setUser(newUser);
    setOrganizations(newOrgs);

    const firstOrg = newOrgs[0] || null;
    setActiveOrg(firstOrg);
    if (firstOrg) {
      localStorage.setItem('finflow_active_org_id', firstOrg.id);
    }
  };

  const logout = () => {
    localStorage.removeItem('finflow_token');
    localStorage.removeItem('finflow_active_org_id');
    setToken(null);
    setUser(null);
    setOrganizations([]);
    setActiveOrg(null);
  };

  const switchOrganization = (orgId: string) => {
    const org = organizations.find((o) => o.id === orgId);
    if (org) {
      setActiveOrg(org);
      localStorage.setItem('finflow_active_org_id', org.id);
      // reload or invalidate queries
      window.location.reload();
    }
  };

  const hasRole = (allowedRoles: Role[]): boolean => {
    if (!currentRole) return false;
    const normalized = [...allowedRoles];
    if (normalized.includes('ORG_OWNER') && !normalized.includes('OWNER')) normalized.push('OWNER');
    if (normalized.includes('OWNER') && !normalized.includes('ORG_OWNER')) normalized.push('ORG_OWNER');
    return normalized.includes(currentRole);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        organizations,
        activeOrg,
        currentRole,
        token,
        isLoading,
        login,
        logout,
        switchOrganization,
        hasRole,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
