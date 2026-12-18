import React, { useState, useEffect, useMemo } from 'react';
import {
  ShieldCheck,
  Search,
  CheckCircle2,
  Clock,
  AlertCircle,
  Loader2,
  ShieldAlert,
  Mail,
  RefreshCw,
  Users,
  UserCheck,
  UserX,
  Calendar,
  Trash2,
} from 'lucide-react';
import { userApi } from '../services/userApi';
import { useAuthStore } from '../store/authStore';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { PageHeader } from '../components/ui/PageHeader';

export const EmployeeManagementPage = () => {
  const currentUser = useAuthStore((state) => state.user);

  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedUserId, setSelectedUserId] = useState(null);

  const [confirmModal, setConfirmModal] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (type, message) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 3500);
  };

  const fetchUsers = async () => {
    setIsLoading(true);
    try {
      const response = await userApi.listUsers({ limit: 100 });
      const userList = response.data?.users || response.data || [];
      setUsers(Array.isArray(userList) ? userList : []);
    } catch (err) {
      showToast('error', err.userMessage || err.message || 'Failed to load employees');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      const matchesSearch =
        u.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        u.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        u.jobTitle?.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesRole = roleFilter === 'ALL' || u.role === roleFilter;

      let matchesStatus = true;
      if (statusFilter === 'ACTIVE') matchesStatus = u.isActive;
      if (statusFilter === 'INACTIVE') matchesStatus = !u.isActive;
      if (statusFilter === 'UNVERIFIED') matchesStatus = !u.emailVerifiedAt;

      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [users, searchQuery, roleFilter, statusFilter]);

  const handleRoleChangeConfirm = async () => {
    if (!confirmModal?.user) return;
    setActionLoading(true);
    try {
      await userApi.updateUserRole(confirmModal.user.id, confirmModal.newRole);
      showToast(
        'success',
        `Updated ${confirmModal.user.name}'s role to ${confirmModal.newRole}.`
      );
      setConfirmModal(null);
      await fetchUsers();
    } catch (err) {
      showToast('error', err.userMessage || err.message || 'Failed to update role.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleStatusChangeConfirm = async () => {
    if (!confirmModal?.user) return;
    setActionLoading(true);
    try {
      await userApi.updateUserStatus(confirmModal.user.id, confirmModal.newStatus);
      showToast(
        'success',
        `${confirmModal.user.name}'s account is now ${
          confirmModal.newStatus ? 'Active' : 'Suspended'
        }.`
      );
      setConfirmModal(null);
      await fetchUsers();
    } catch (err) {
      showToast('error', err.userMessage || err.message || 'Failed to update account status.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!confirmModal?.user) return;
    setActionLoading(true);
    try {
      await userApi.deleteUser(confirmModal.user.id);
      showToast(
        'success',
        `${confirmModal.user.name} has been removed from the organization.`
      );
      setConfirmModal(null);
      if (selectedUserId === confirmModal.user.id) {
        setSelectedUserId(null);
      }
      await fetchUsers();
    } catch (err) {
      showToast('error', err.userMessage || err.message || 'Failed to remove employee.');
    } finally {
      setActionLoading(false);
    }
  };

  const totalEmployees = users.length;
  const activeEmployees = users.filter((u) => u.isActive).length;
  const inactiveEmployees = users.filter((u) => !u.isActive).length;
  const adminCount = users.filter((u) => u.role === 'ADMIN').length;

  const activeUser =
    filteredUsers.find((u) => u.id === selectedUserId) || filteredUsers[0] || null;
  const activeIsSelf = activeUser ? activeUser.id === currentUser?.id : false;

  return (
    <div className="space-y-5 pb-12">
      {/* Toast */}
      {toast && (
        <div
          className={`fixed top-16 right-6 z-50 flex items-center gap-2.5 px-4 py-2.5 rounded-lg shadow-surface-md border text-xs font-medium animate-surface-in ${
            toast.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950 dark:border-emerald-800 dark:text-emerald-200'
              : 'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950 dark:border-rose-800 dark:text-rose-200'
          }`}
        >
          {toast.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400" />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Header */}
      <PageHeader
        title="Employee Management"
        subtitle="Manage employee accounts, roles and access."
        actions={
          <Button
            variant="outline"
            size="sm"
            onClick={fetchUsers}
            disabled={isLoading}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh Directory
          </Button>
        }
      />

      {/* Employee Overview Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <Card className="p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Total Employees
            </span>
            <Users className="w-4 h-4 text-slate-400 dark:text-slate-500" />
          </div>
          <div className="text-2xl font-display font-bold text-slate-900 dark:text-white tabular-nums">
            {totalEmployees}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            Registered accounts
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Active Employees
            </span>
            <UserCheck className="w-4 h-4 text-teal-enterprise dark:text-teal-400" />
          </div>
          <div className="text-2xl font-display font-bold text-slate-900 dark:text-white tabular-nums">
            {activeEmployees}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            Active platform access
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Inactive Employees
            </span>
            <UserX className="w-4 h-4 text-rose-600 dark:text-rose-400" />
          </div>
          <div className="text-2xl font-display font-bold text-slate-900 dark:text-white tabular-nums">
            {inactiveEmployees}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            Suspended accounts
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Administrators
            </span>
            <ShieldCheck className="w-4 h-4 text-brand-500 dark:text-brand-400" />
          </div>
          <div className="text-2xl font-display font-bold text-slate-900 dark:text-white tabular-nums">
            {adminCount}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            Governance privileges
          </div>
        </Card>
      </div>

      {/* Filters */}
      <Card className="p-3">
        <div className="flex flex-col md:flex-row items-stretch md:items-center gap-2.5">
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search team members by name, workspace email, or title..."
              className="w-full h-9 pl-9 pr-4 text-xs bg-slate-50 dark:bg-navy-900 border border-slate-200 dark:border-slate-700 rounded-md text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              aria-label="Filter by role"
              className="h-9 text-xs bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-700 rounded-md px-3 text-slate-700 dark:text-slate-300 font-medium focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            >
              <option value="ALL">All Roles</option>
              <option value="ADMIN">Admins</option>
              <option value="EMPLOYEE">Employees</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by account status"
              className="h-9 text-xs bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-700 rounded-md px-3 text-slate-700 dark:text-slate-300 font-medium focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            >
              <option value="ALL">All Statuses</option>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Suspended</option>
              <option value="UNVERIFIED">Pending OTP</option>
            </select>

            <span className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums px-1">
              {filteredUsers.length} of {users.length}
            </span>
          </div>
        </div>
      </Card>

      {/* Split-View Directory & Details */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Directory Table */}
        <Card className="xl:col-span-8 overflow-hidden">
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-600 dark:text-slate-300 border-collapse">
                <thead className="bg-slate-50/90 dark:bg-navy-900/60 text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-200/80 dark:border-slate-800">
                  <tr>
                    <th className="px-4 py-2.5 font-semibold">Employee</th>
                    <th className="px-3 py-2.5 font-semibold">Role</th>
                    <th className="px-3 py-2.5 font-semibold hidden md:table-cell">Verification</th>
                    <th className="px-3 py-2.5 font-semibold">Status</th>
                    <th className="px-4 py-2.5 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {isLoading ? (
                    <tr>
                      <td colSpan={5} className="px-5 py-12 text-center text-slate-400">
                        <Loader2 className="w-5 h-5 animate-spin mx-auto mb-2 text-brand-500" />
                        Loading company directory...
                      </td>
                    </tr>
                  ) : filteredUsers.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-5 py-12 text-center text-slate-400">
                        No employees match your filter criteria.
                      </td>
                    </tr>
                  ) : (
                    filteredUsers.map((emp) => {
                      const isSelf = emp.id === currentUser?.id;
                      const isVerified = Boolean(emp.emailVerifiedAt);
                      const isSelected = activeUser?.id === emp.id;

                      return (
                        <tr
                          key={emp.id}
                          onClick={() => setSelectedUserId(emp.id)}
                          className={`cursor-pointer transition-colors ${
                            isSelected
                              ? 'bg-navy-tint/80 dark:bg-brand-900/20 border-l-[3px] border-l-navy dark:border-l-brand-500'
                              : 'hover:bg-slate-50/60 dark:hover:bg-navy-800/30'
                          }`}
                        >
                          <td className="px-4 py-3.5">
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="w-8 h-8 rounded-md bg-navy-tint dark:bg-brand-900/30 border border-slate-200 dark:border-brand-800/60 text-navy dark:text-brand-300 font-semibold flex items-center justify-center text-[11px] shrink-0">
                                {emp.name?.slice(0, 2).toUpperCase() || 'MH'}
                              </div>
                              <div className="min-w-0">
                                <div className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                                  <span className="truncate">{emp.name}</span>
                                  {isSelf && (
                                    <span className="text-[10px] bg-slate-100 dark:bg-navy-800 px-1.5 py-0.5 rounded text-slate-500 font-medium shrink-0">
                                      You
                                    </span>
                                  )}
                                </div>
                                <div className="text-[11px] text-slate-400 font-mono flex items-center gap-1 mt-0.5 truncate">
                                  <Mail className="w-3 h-3 shrink-0" />
                                  <span className="truncate">{emp.email}</span>
                                </div>
                              </div>
                            </div>
                          </td>

                          <td className="px-3 py-3.5 whitespace-nowrap">
                            {emp.role === 'ADMIN' ? (
                              <Badge variant="brand">
                                <ShieldCheck className="w-3 h-3" />
                                <span>Admin</span>
                              </Badge>
                            ) : (
                              <Badge variant="default">
                                <span>Employee</span>
                              </Badge>
                            )}
                          </td>

                          <td className="px-3 py-3.5 hidden md:table-cell whitespace-nowrap">
                            {isVerified ? (
                              <div className="flex items-center gap-1.5 text-teal-enterprise dark:text-teal-400 font-medium">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>Verified</span>
                              </div>
                            ) : (
                              <div className="flex items-center gap-1.5 text-amber-600 dark:text-amber-400 font-medium">
                                <Clock className="w-3.5 h-3.5" />
                                <span>Pending OTP</span>
                              </div>
                            )}
                          </td>

                          <td className="px-3 py-3.5 whitespace-nowrap">
                            {emp.isActive ? (
                              <span className="inline-flex items-center gap-1.5 text-teal-enterprise dark:text-emerald-300 font-medium">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                Active
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1.5 text-rose-600 dark:text-rose-400 font-medium">
                                <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                                Suspended
                              </span>
                            )}
                          </td>

                          <td
                            className="px-4 py-3.5 text-right whitespace-nowrap"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <div className="flex items-center justify-end gap-1.5">
                              {emp.role === 'EMPLOYEE' ? (
                                <Button
                                  variant="brandLight"
                                  size="xs"
                                  disabled={isSelf}
                                  onClick={() =>
                                    setConfirmModal({
                                      type: 'role',
                                      user: emp,
                                      newRole: 'ADMIN',
                                    })
                                  }
                                >
                                  Promote to Admin
                                </Button>
                              ) : (
                                <Button
                                  variant="outline"
                                  size="xs"
                                  disabled={isSelf}
                                  onClick={() =>
                                    setConfirmModal({
                                      type: 'role',
                                      user: emp,
                                      newRole: 'EMPLOYEE',
                                    })
                                  }
                                >
                                  Demote
                                </Button>
                              )}

                              {emp.isActive ? (
                                <Button
                                  variant="dangerOutline"
                                  size="xs"
                                  disabled={isSelf}
                                  onClick={() =>
                                    setConfirmModal({
                                      type: 'status',
                                      user: emp,
                                      newStatus: false,
                                    })
                                  }
                                >
                                  Suspend
                                </Button>
                              ) : (
                                <Button
                                  variant="success"
                                  size="xs"
                                  disabled={isSelf}
                                  onClick={() =>
                                    setConfirmModal({
                                      type: 'status',
                                      user: emp,
                                      newStatus: true,
                                    })
                                  }
                                >
                                  Activate
                                </Button>
                              )}

                              <Button
                                variant="dangerOutline"
                                size="iconSm"
                                title={isSelf ? 'Cannot delete your own account' : 'Remove employee'}
                                aria-label={`Remove ${emp.name}`}
                                disabled={isSelf}
                                onClick={() =>
                                  setConfirmModal({
                                    type: 'delete',
                                    user: emp,
                                  })
                                }
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Right: Employee Details & Account Management Panel */}
        <Card className="xl:col-span-4 xl:sticky xl:top-20">
          {!activeUser ? (
            <CardContent className="py-12 text-center text-xs text-slate-400">
              Select an employee from the directory to view account details.
            </CardContent>
          ) : (
            <>
              <CardHeader className="py-3.5">
                <CardTitle>Account Details</CardTitle>
                <CardDescription>Selected employee profile & access controls</CardDescription>
              </CardHeader>

              <CardContent className="p-4 space-y-4">
                <div className="flex items-start gap-3">
                  <div className="w-11 h-11 rounded-md bg-navy dark:bg-brand-500 text-white font-display font-bold text-sm flex items-center justify-center shrink-0">
                    {activeUser.name?.slice(0, 2).toUpperCase() || 'MH'}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <h3 className="text-sm font-display font-bold text-slate-900 dark:text-white truncate">
                        {activeUser.name}
                      </h3>
                      {activeIsSelf && (
                        <span className="text-[10px] bg-slate-100 dark:bg-navy-800 px-1.5 py-0.5 rounded text-slate-500 font-medium">
                          You
                        </span>
                      )}
                    </div>
                    {activeUser.jobTitle && (
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {activeUser.jobTitle}
                      </p>
                    )}
                    <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400 truncate mt-0.5">
                      {activeUser.email}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  {activeUser.role === 'ADMIN' ? (
                    <Badge variant="brand">
                      <ShieldCheck className="w-3 h-3" />
                      <span>Admin</span>
                    </Badge>
                  ) : (
                    <Badge variant="default">
                      <span>Employee</span>
                    </Badge>
                  )}

                  {activeUser.isActive ? (
                    <Badge variant="success">Active</Badge>
                  ) : (
                    <Badge variant="danger">Suspended</Badge>
                  )}
                </div>

                <div className="rounded-lg border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-navy-900/60 divide-y divide-slate-200/70 dark:divide-slate-800 text-xs">
                  <div className="px-3.5 py-2.5 flex items-center justify-between gap-2">
                    <span className="text-slate-500 dark:text-slate-400">Email Verification</span>
                    {activeUser.emailVerifiedAt ? (
                      <span className="font-medium text-teal-enterprise dark:text-teal-400 inline-flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Verified
                      </span>
                    ) : (
                      <span className="font-medium text-amber-600 dark:text-amber-400 inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        Pending OTP
                      </span>
                    )}
                  </div>

                  {activeUser.createdAt && (
                    <div className="px-3.5 py-2.5 flex items-center justify-between gap-2">
                      <span className="text-slate-500 dark:text-slate-400">Joined Date</span>
                      <span className="font-medium text-slate-700 dark:text-slate-300 tabular-nums inline-flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-slate-400" />
                        {new Date(activeUser.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
                  {activeIsSelf && (
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Self-modification is disabled to protect your active administrator session.
                    </p>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-1 gap-2">
                    {activeUser.role === 'EMPLOYEE' ? (
                      <Button
                        variant="primary"
                        size="sm"
                        disabled={activeIsSelf}
                        onClick={() =>
                          setConfirmModal({
                            type: 'role',
                            user: activeUser,
                            newRole: 'ADMIN',
                          })
                        }
                        className="w-full"
                      >
                        <ShieldCheck className="w-3.5 h-3.5" />
                        Promote to Admin
                      </Button>
                    ) : (
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={activeIsSelf}
                        onClick={() =>
                          setConfirmModal({
                            type: 'role',
                            user: activeUser,
                            newRole: 'EMPLOYEE',
                          })
                        }
                        className="w-full"
                      >
                        Demote to Employee
                      </Button>
                    )}

                    {activeUser.isActive ? (
                      <Button
                        variant="dangerOutline"
                        size="sm"
                        disabled={activeIsSelf}
                        onClick={() =>
                          setConfirmModal({
                            type: 'status',
                            user: activeUser,
                            newStatus: false,
                          })
                        }
                        className="w-full"
                      >
                        Suspend Account
                      </Button>
                    ) : (
                      <Button
                        variant="success"
                        size="sm"
                        disabled={activeIsSelf}
                        onClick={() =>
                          setConfirmModal({
                            type: 'status',
                            user: activeUser,
                            newStatus: true,
                          })
                        }
                        className="w-full"
                      >
                        Activate Account
                      </Button>
                    )}

                    <Button
                      variant="danger"
                      size="sm"
                      disabled={activeIsSelf}
                      onClick={() =>
                        setConfirmModal({
                          type: 'delete',
                          user: activeUser,
                        })
                      }
                      className="w-full"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Remove Employee</span>
                    </Button>
                  </div>
                </div>
              </CardContent>
            </>
          )}
        </Card>
      </div>

      {/* Confirmation Modal */}
      {confirmModal && (
        <Modal
          isOpen={true}
          onClose={() => !actionLoading && setConfirmModal(null)}
          title={
            confirmModal.type === 'role'
              ? `Confirm Role Change: ${confirmModal.user.name}`
              : confirmModal.type === 'delete'
              ? `Remove Employee: ${confirmModal.user.name}`
              : `Confirm Status Change: ${confirmModal.user.name}`
          }
          maxWidth="max-w-lg"
        >
          <div className="space-y-4">
            <div className="p-3.5 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60 rounded-lg flex items-start gap-3 text-xs text-amber-800 dark:text-amber-300">
              <ShieldAlert className="w-4 h-4 shrink-0 text-amber-600 mt-0.5" />
              <div>
                {confirmModal.type === 'role' ? (
                  <>
                    Are you sure you want to change <strong>{confirmModal.user.name}</strong>'s
                    role to <strong>{confirmModal.newRole}</strong>?
                    <p className="mt-1 text-amber-700 dark:text-amber-400">
                      {confirmModal.newRole === 'ADMIN'
                        ? 'This user will gain administrative privileges, including content approval and employee management.'
                        : 'This user will be restricted to standard employee authoring permissions.'}
                    </p>
                  </>
                ) : confirmModal.type === 'delete' ? (
                  <>
                    Are you sure you want to permanently remove{' '}
                    <strong>{confirmModal.user.name}</strong> ({confirmModal.user.email}) from the
                    organization?
                    <p className="mt-1 text-amber-700 dark:text-amber-400">
                      Their account and login access will be permanently deleted. Any content or media
                      they created will be preserved under your Admin account.
                    </p>
                  </>
                ) : (
                  <>
                    Are you sure you want to{' '}
                    <strong>{confirmModal.newStatus ? 'Activate' : 'Suspend'}</strong>{' '}
                    <strong>{confirmModal.user.name}</strong>'s account?
                    <p className="mt-1 text-amber-700 dark:text-amber-400">
                      {confirmModal.newStatus
                        ? 'The employee will regain access to sign in and create content.'
                        : 'The employee will be blocked from signing into the platform.'}
                    </p>
                  </>
                )}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setConfirmModal(null)}
                disabled={actionLoading}
              >
                Cancel
              </Button>
              <Button
                variant={confirmModal.type === 'delete' ? 'danger' : 'primary'}
                size="sm"
                onClick={
                  confirmModal.type === 'role'
                    ? handleRoleChangeConfirm
                    : confirmModal.type === 'delete'
                    ? handleDeleteConfirm
                    : handleStatusChangeConfirm
                }
                isLoading={actionLoading}
              >
                {confirmModal.type === 'delete' ? 'Remove Employee' : 'Confirm Change'}
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
