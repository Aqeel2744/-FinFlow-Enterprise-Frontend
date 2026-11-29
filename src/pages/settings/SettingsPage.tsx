import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { Role } from '../../types';
import { UserPlus, Shield, Trash2, Building, CheckCircle2, Copy, KeyRound } from 'lucide-react';
import { Modal } from '../../components/common/Modal';

export const SettingsPage: React.FC = () => {
  const { activeOrg, hasRole, user } = useAuth();
  const queryClient = useQueryClient();

  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<Role>('EMPLOYEE');
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [createdCredentials, setCreatedCredentials] = useState<{ email: string; password: string } | null>(null);
  const [copyError, setCopyError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const isOwner = hasRole(['ORG_OWNER', 'OWNER', 'PLATFORM_ADMIN']);

  // Load Members
  const { data: members, isLoading } = useQuery({
    queryKey: ['orgMembers', activeOrg?.id],
    queryFn: async () => {
      const res = await api.get('/organizations/members');
      return res.data.data;
    },
    enabled: !!activeOrg?.id,
  });

  // Invite Mutation
  const inviteMutation = useMutation({
    mutationFn: async () => {
      const res = await api.post('/organizations/members/invite', {
        email: inviteEmail,
        role: inviteRole,
      });
      return res.data.data;
    },
    onSuccess: (result) => {
      const normalizedEmail = inviteEmail.trim().toLowerCase();
      const credentials = result.temporaryPassword
        ? { email: normalizedEmail, password: result.temporaryPassword }
        : null;

      setShowInviteModal(false);
      setInviteEmail('');
      setError(null);
      setCreatedCredentials(credentials);
      setCopyError(null);
      setCopied(false);
      setSuccessMsg(
        credentials
          ? null
          : `${normalizedEmail} was added to the organization. They can sign in with their existing password.`
      );
      queryClient.invalidateQueries({ queryKey: ['orgMembers'] });
      if (!credentials) setTimeout(() => setSuccessMsg(null), 4000);
    },
    onError: (err: any) => {
      setError(err.response?.data?.message || 'Failed to add team member.');
    },
  });

  const resetPasswordMutation = useMutation({
    mutationFn: async (memberId: string) => {
      const res = await api.post(`/organizations/members/${memberId}/reset-password`);
      return res.data;
    },
    onSuccess: (result) => {
      setCreatedCredentials({ email: result.email, password: result.newPassword });
      setCopyError(null);
      setCopied(false);
      setSuccessMsg(null);
    },
    onError: (err: any) => {
      alert(`Could not reset password: ${err.response?.data?.message || err.message}`);
    },
  });

  // Update Role Mutation
  const updateRoleMutation = useMutation({
    mutationFn: async ({ memberId, role }: { memberId: string; role: Role }) => {
      await api.patch(`/organizations/members/${memberId}/role`, { role });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orgMembers'] });
    },
    onError: (err: any) => {
      alert(`Could not update role: ${err.response?.data?.message || err.message}`);
    },
  });

  // Remove Member Mutation
  const removeMemberMutation = useMutation({
    mutationFn: async (memberId: string) => {
      await api.delete(`/organizations/members/${memberId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orgMembers'] });
    },
    onError: (err: any) => {
      alert(`Could not remove member: ${err.response?.data?.message || err.message}`);
    },
  });

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <div>
        <h1 className="text-2xl font-black text-slate-900 tracking-tight">Organization & Team Settings</h1>
        <p className="text-xs text-slate-500 mt-1">Configure company profile and role-based permissions</p>
      </div>

      {successMsg && (
        <div className="rounded-xl bg-emerald-50 p-3 text-xs text-emerald-800 border border-emerald-200 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {createdCredentials && (
        <div role="status" className="rounded-xl bg-emerald-50 p-4 text-sm text-emerald-900 border border-emerald-200">
          <div className="font-bold">Password ready for {createdCredentials.email}</div>
          <p className="mt-1 text-xs">
            Share this password with the member. It is only shown until you dismiss this message. If it is lost, reset it again.
          </p>
          <div className="mt-3 flex flex-col sm:flex-row gap-2">
            <input
              aria-label="Temporary password"
              readOnly
              value={createdCredentials.password}
              onFocus={(event) => event.currentTarget.select()}
              className="min-w-0 flex-1 rounded-lg border border-emerald-300 bg-white px-3 py-2 font-mono text-sm"
            />
            <button
              type="button"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(createdCredentials.password);
                  setCopyError(null);
                  setCopied(true);
                } catch {
                  setCopied(false);
                  setCopyError('Could not access the clipboard. Select the password above and copy it manually.');
                }
              }}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-700 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-600"
            >
              <Copy className="h-4 w-4" />
              {copied ? 'Copied' : 'Copy password'}
            </button>
            <button
              type="button"
              onClick={() => {
                setCreatedCredentials(null);
                setCopyError(null);
                setCopied(false);
              }}
              className="rounded-lg bg-white px-3 py-2 text-xs font-semibold text-slate-700 border border-slate-200 hover:bg-slate-50"
            >
              Done
            </button>
          </div>
          {copyError && <p className="mt-2 text-xs text-rose-700">{copyError}</p>}
        </div>
      )}

      {/* Organization Details Card */}
      <div className="rounded-xl bg-white p-6 shadow-sm border border-slate-200">
        <h2 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
          <Building className="w-4 h-4 text-emerald-600" />
          <span>Company Profile</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="rounded-lg bg-slate-50 p-3 border border-slate-100">
            <span className="text-slate-400 uppercase tracking-wider block mb-1">Company Name</span>
            <strong className="text-slate-900 text-sm">{activeOrg?.name}</strong>
          </div>
          <div className="rounded-lg bg-slate-50 p-3 border border-slate-100">
            <span className="text-slate-400 uppercase tracking-wider block mb-1">Functional Currency</span>
            <strong className="text-slate-900 text-sm">{activeOrg?.currency || 'USD'}</strong>
          </div>
          <div className="rounded-lg bg-slate-50 p-3 border border-slate-100">
            <span className="text-slate-400 uppercase tracking-wider block mb-1">Timezone</span>
            <strong className="text-slate-900 text-sm">{activeOrg?.timezone || 'UTC'}</strong>
          </div>
        </div>
      </div>

      {/* Team Management */}
      <div className="rounded-xl bg-white shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-6 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">Team Members of the Organization</h2>
            <p className="text-xs text-slate-400 mt-0.5">Define member responsibilities and approval authority</p>
          </div>

          {isOwner && (
            <button
              onClick={() => {
                setCreatedCredentials(null);
                setCopyError(null);
                setCopied(false);
                setShowInviteModal(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-500 transition-colors shadow-sm"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Add Member</span>
            </button>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-semibold">
              <tr>
                <th className="px-5 py-3.5">Member</th>
                <th className="px-5 py-3.5">Assigned Role</th>
                <th className="px-5 py-3.5">Status</th>
                {isOwner && <th className="px-5 py-3.5 text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
              {isLoading ? (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-slate-400">Loading members...</td>
                </tr>
              ) : (
                members?.map((m: any) => (
                  <tr key={m.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-5 py-3.5">
                      <div className="font-bold text-slate-900">
                        {m.user?.firstName} {m.user?.lastName}
                      </div>
                      <div className="text-[11px] text-slate-400">{m.user?.email}</div>
                    </td>
                    <td className="px-5 py-3.5">
                      {isOwner && m.userId !== user?.id ? (
                        <select
                          value={m.role}
                          aria-label={`Change role for ${m.user?.email || 'team member'}`}
                          onChange={(e) =>
                            updateRoleMutation.mutate({ memberId: m.id, role: e.target.value as Role })
                          }
                          className="rounded border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-slate-800 focus:border-emerald-500 focus:outline-none"
                        >
                          <option value="ORG_OWNER">Organization Owner</option>
                          <option value="FINANCE_MANAGER">Finance Manager</option>
                          <option value="ACCOUNTANT">Accountant</option>
                          <option value="EMPLOYEE">Employee</option>
                          <option value="AUDITOR">Auditor</option>
                        </select>
                      ) : (
                        <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-800">
                          {m.role.replace('_', ' ')}
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          m.status === 'ACTIVE'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}
                      >
                        {m.status}
                      </span>
                    </td>
                    {isOwner && (
                      <td className="px-5 py-3.5 text-right">
                        {m.userId !== user?.id && (
                          <div className="inline-flex items-center gap-2">
                            <button
                              onClick={() => {
                                if (confirm(`Reset the password for ${m.user?.email}? Their current password will stop working.`)) {
                                  setCreatedCredentials(null);
                                  resetPasswordMutation.mutate(m.id);
                                }
                              }}
                              disabled={resetPasswordMutation.isPending}
                              className="rounded p-1 text-slate-400 hover:text-amber-600 transition-colors disabled:opacity-50"
                              title="Reset Password"
                              aria-label={`Reset password for ${m.user?.email || 'team member'}`}
                            >
                              <KeyRound className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => {
                                if (confirm(`Are you sure you want to remove ${m.user?.email} from the organization?`)) {
                                  removeMemberMutation.mutate(m.id);
                                }
                              }}
                              className="rounded p-1 text-slate-400 hover:text-rose-600 transition-colors"
                              title="Remove Member"
                              aria-label={`Remove ${m.user?.email || 'team member'}`}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        )}
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Invite Member Modal */}
      <Modal isOpen={showInviteModal} onClose={() => setShowInviteModal(false)} title="Add Team Member">
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            inviteMutation.mutate();
          }}
        >
          {error && (
            <div className="rounded-lg bg-rose-50 p-2.5 text-xs text-rose-700 border border-rose-200">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="invite-email" className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
              Member Email Address <span className="text-rose-500">*</span>
            </label>
            <input
              id="invite-email"
              type="email"
              required
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              placeholder="colleague@company.com"
              className="w-full rounded-lg border border-slate-300 p-2 text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="invite-role" className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
              Assign Role <span className="text-rose-500">*</span>
            </label>
            <select
              id="invite-role"
              value={inviteRole}
              onChange={(e) => setInviteRole(e.target.value as Role)}
              className="w-full rounded-lg border border-slate-300 p-2 text-sm focus:border-emerald-500 focus:outline-none"
            >
              <option value="EMPLOYEE">Employee (Submit expenses, view own claims)</option>
              <option value="ACCOUNTANT">Accountant (Manage invoices, payments, customers)</option>
              <option value="FINANCE_MANAGER">Finance Manager (Full financial management & approvals)</option>
              <option value="AUDITOR">Auditor (Read-only access to all statements & logs)</option>
              <option value="ORG_OWNER">Organization Owner (Full administrative access)</option>
            </select>
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setShowInviteModal(false)}
              className="rounded-lg bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-200 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={inviteMutation.isPending || !inviteEmail}
              className="rounded-lg bg-emerald-600 px-5 py-2 text-xs font-bold text-white hover:bg-emerald-500 transition-colors disabled:opacity-50"
            >
              {inviteMutation.isPending ? 'Adding Member...' : 'Add Member'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
