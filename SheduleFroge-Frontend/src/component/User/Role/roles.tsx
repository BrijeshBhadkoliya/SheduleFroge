import { useState, useMemo, useEffect } from 'react';
import { Header } from '../Header/Header';
import { SideBar } from '../Sidebar/Sidebar';
import {
  ShieldPlus,
  Search,
  Filter,
  MoreVertical,
  Pencil,
  Trash2,
  Ban,
  CheckCircle2,
  ShieldCheck,
  Eye,
  X,
} from 'lucide-react';

const API_BASE = 'http://localhost:8080/role';

export const RoleManage = () => {
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [openMenuId, setOpenMenuId] = useState(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRole, setEditingRole] = useState(null);
  const [selectedRole, setSelectedRole] = useState(null);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    role_name: '',
    role_access: '',
    active_status: true,
    creator_id: 1,
  });

  const getHeaders = () => {
    const token = localStorage.getItem('authToken');
    return {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    };
  };

  // GET: Fetch all roles
  const fetchRoles = async () => {
    try {
      setLoading(true);
      setError('');

      const res = await fetch(`${API_BASE}/all`, {
        method: 'GET',
        headers: getHeaders(),
      });

      const result = await res.json();
      if (!res.ok) throw new Error(result.message || 'Failed to load roles');

      setRoles(
        Array.isArray(result.data)
          ? result.data
          : Array.isArray(result)
            ? result
            : []
      );
    } catch (err) {
      setError(err.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoles();
  }, []);

  // GET: Single role by ID
  const fetchRoleById = async (id) => {
    try {
      const res = await fetch(`${API_BASE}/${id}`, {
        method: 'GET',
        headers: getHeaders(),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || 'Failed to fetch role details');
      return result.data || result;
    } catch (err) {
      console.error(err);
      return null;
    }
  };

  const formatAccess = (access) => {
    if (!access) return '-';
    if (typeof access === 'string') return access;
    try {
      return JSON.stringify(access);
    } catch {
      return String(access);
    }
  };

  const filteredRoles = useMemo(() => {
    if (!Array.isArray(roles) || roles.length === 0) return [];

    const q = searchQuery.toLowerCase();
    return roles.filter((r) => {
      const name = (r.role_name || '').toLowerCase();
      const access = formatAccess(r.role_access).toLowerCase();

      const matchesSearch = name.includes(q) || access.includes(q);
      const isActive = Boolean(r.active_status);
      const matchesStatus =
        statusFilter === 'All' ||
        (statusFilter === 'Active' && isActive) ||
        (statusFilter === 'Inactive' && !isActive);

      return matchesSearch && matchesStatus;
    });
  }, [roles, searchQuery, statusFilter]);

  const handleOpenCreate = () => {
    setEditingRole(null);
    setFormData({
      role_name: '',
      role_access: '',
      active_status: true,
      creator_id: 1,
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = async (role) => {
    setOpenMenuId(null);
    const latest = (await fetchRoleById(role.id)) || role;

    setEditingRole(latest);
    setFormData({
      role_name: latest.role_name || '',
      role_access:
        latest.role_access !== null && latest.role_access !== undefined
          ? typeof latest.role_access === 'string'
            ? latest.role_access
            : JSON.stringify(latest.role_access)
          : '',
      active_status: Boolean(latest.active_status),
      creator_id: latest.creator_id ?? 1,
    });
    setIsModalOpen(true);
  };

  const handleOpenDetails = async (role) => {
    setOpenMenuId(null);
    const latest = (await fetchRoleById(role.id)) || role;
    setSelectedRole(latest);
  };

  // POST: Add / PUT: Update role (owner_id backend handle karega)
  const handleSaveRole = async (e) => {
    e.preventDefault();
    if (!formData.role_name.trim()) return;

    try {
      setSaving(true);

      if (editingRole) {
        const updatePayload = {
          role_name: formData.role_name.trim(),
          role_access: formData.role_access.trim() || null,
          active_status: Boolean(formData.active_status),
        };

        const res = await fetch(`${API_BASE}/update/${editingRole.id}`, {
          method: 'PUT',
          headers: getHeaders(),
          body: JSON.stringify(updatePayload),
        });

        const result = await res.json();
        if (!res.ok) throw new Error(result.message || 'Failed to update role');
      } else {
        const addPayload = {
          role_name: formData.role_name.trim(),
          role_access: formData.role_access.trim() || null,
          active_status: Boolean(formData.active_status),
          creator_id: Number(formData.creator_id) || 1,
        };

        const res = await fetch(`${API_BASE}/add`, {
          method: 'POST',
          headers: getHeaders(),
          body: JSON.stringify(addPayload),
        });

        const result = await res.json();
        if (!res.ok) throw new Error(result.message || 'Failed to create role');
      }

      setIsModalOpen(false);
      await fetchRoles();
    } catch (err) {
      alert(err.message || 'Action failed');
    } finally {
      setSaving(false);
    }
  };

  // PUT: Activate / Deactivate role
  const handleToggleStatus = async (role) => {
    setOpenMenuId(null);
    try {
      const payload = {
        role_name: role.role_name || '',
        role_access: role.role_access ?? null,
        active_status: !role.active_status,
      };

      const res = await fetch(`${API_BASE}/update/${role.id}`, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify(payload),
      });

      const result = await res.json();
      if (!res.ok) throw new Error(result.message || 'Failed to update status');

      await fetchRoles();
    } catch (err) {
      alert(err.message || 'Could not update status');
    }
  };

  // DELETE: Remove role
  const handleDelete = async (id) => {
    setOpenMenuId(null);
    if (!window.confirm('Are you sure you want to delete this role?')) return;

    try {
      const res = await fetch(`${API_BASE}/delete/${id}`, {
        method: 'DELETE',
        headers: getHeaders(),
      });

      const result = await res.json();
      if (!res.ok) throw new Error(result.message || 'Failed to delete role');

      setRoles((prev) => prev.filter((r) => r.id !== id));
    } catch (err) {
      alert(err.message || 'Could not delete role');
    }
  };

  return (
    <>
      <Header />
      <div className="mt-[80px] ml-[90px] mr-[20px] pb-6">
        <div className="w-full min-h-[780px] bg-[#fff] rounded-lg shadow-md p-6 flex flex-col gap-5">
          {/* Top Header */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-200 pb-4">
            <div>
              <h1 className="text-xl font-bold text-zinc-900">Roles Management</h1>
              <p className="text-sm text-zinc-500">
                Create, edit, activate/deactivate, and delete user roles
              </p>
            </div>
            <button
              type="button"
              onClick={handleOpenCreate}
              className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 transition-colors"
            >
              <ShieldPlus size={18} />
              Create Role
            </button>
          </div>

          {/* Search & Filter Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="relative w-full sm:w-80">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400"
              />
              <input
                type="text"
                placeholder="Search by role name or access..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-lg border border-zinc-300 bg-zinc-50 py-2 pl-9 pr-3 text-sm text-zinc-800 outline-none focus:border-indigo-500 focus:bg-white"
              />
            </div>

            <div className="flex items-center gap-2">
              <Filter size={16} className="text-zinc-500" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-sm text-zinc-800 outline-none focus:border-indigo-500 focus:bg-white"
              >
                <option value="All">All Status</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>

          {/* Roles Table */}
          <div className="flex-1 rounded-xl border border-zinc-200 overflow-visible">
            <div className="overflow-x-auto overflow-y-visible">
              <table className="w-full text-left text-sm">
                <thead className="bg-zinc-50 border-b border-zinc-200 text-xs uppercase text-zinc-500">
                  <tr>
                    <th className="px-4 py-3 font-semibold w-14">No.</th>
                    <th className="px-4 py-3 font-semibold">Role Name</th>
                    <th className="px-4 py-3 font-semibold">Role Access</th>
                    <th className="px-4 py-3 font-semibold">Creator ID</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 font-semibold text-right w-24">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {loading ? (
                    <tr>
                      <td colSpan={7} className="py-16 text-center text-zinc-500 text-sm">
                        Loading roles...
                      </td>
                    </tr>
                  ) : error ? (
                    <tr>
                      <td colSpan={7} className="py-16 text-center text-rose-500 text-sm">
                        {error}
                      </td>
                    </tr>
                  ) : filteredRoles.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-16 text-center text-zinc-400">
                        <ShieldCheck size={40} className="mx-auto mb-2 opacity-60" />
                        <p className="text-sm font-medium">No roles found</p>
                      </td>
                    </tr>
                  ) : (
                    filteredRoles.map((role, index) => {
                      const isActive = Boolean(role.active_status);

                      return (
                        <tr key={role.id} className="hover:bg-zinc-50">
                          <td className="px-4 py-3 font-medium text-zinc-500">
                            {index + 1}
                          </td>
                          <td className="px-4 py-3 font-semibold text-zinc-800">
                            {role.role_name || '-'}
                          </td>
                          <td className="px-4 py-3 text-zinc-600 max-w-xs truncate">
                            {formatAccess(role.role_access)}
                          </td>
                          <td className="px-4 py-3 text-zinc-600">
                            {role.creator_id ?? '-'}
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${isActive
                                  ? 'bg-emerald-100 text-emerald-700'
                                  : 'bg-rose-100 text-rose-700'
                                }`}
                            >
                              {isActive ? 'Active' : 'Inactive'}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right relative">
                            <button
                              type="button"
                              onClick={() =>
                                setOpenMenuId(openMenuId === role.id ? null : role.id)
                              }
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-zinc-500 hover:bg-zinc-200/70 hover:text-zinc-900"
                              aria-label="Actions"
                            >
                              <MoreVertical size={18} />
                            </button>

                            {openMenuId === role.id && (
                              <div className="absolute right-4 top-12 z-30 w-44 rounded-lg border border-zinc-200 bg-white py-1.5 shadow-lg text-left">
                                <button
                                  type="button"
                                  onClick={() => handleOpenDetails(role)}
                                  className="flex w-full items-center gap-2.5 px-3 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-100"
                                >
                                  <Eye size={14} /> View Details
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleOpenEdit(role)}
                                  className="flex w-full items-center gap-2.5 px-3 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-100"
                                >
                                  <Pencil size={14} /> Edit
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleToggleStatus(role)}
                                  className={`flex w-full items-center gap-2.5 px-3 py-2 text-xs font-medium ${isActive
                                      ? 'text-amber-700 hover:bg-amber-50'
                                      : 'text-emerald-700 hover:bg-emerald-50'
                                    }`}
                                >
                                  {isActive ? (
                                    <>
                                      <Ban size={14} /> Deactivate
                                    </>
                                  ) : (
                                    <>
                                      <CheckCircle2 size={14} /> Activate
                                    </>
                                  )}
                                </button>
                                <div className="my-1 border-t border-zinc-100" />
                                <button
                                  type="button"
                                  onClick={() => handleDelete(role.id)}
                                  className="flex w-full items-center gap-2.5 px-3 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50"
                                >
                                  <Trash2 size={14} /> Delete
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Create / Edit Role Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-zinc-900">
                {editingRole ? 'Edit Role' : 'Create Role'}
              </h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="text-zinc-400 hover:text-zinc-700"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveRole} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-zinc-600 mb-1">
                  Role Name
                </label>
                <input
                  type="text"
                  required
                  value={formData.role_name}
                  onChange={(e) =>
                    setFormData({ ...formData, role_name: e.target.value })
                  }
                  placeholder="e.g., Manager, Developer"
                  className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-600 mb-1">
                  Role Access
                </label>
                <textarea
                  rows={3}
                  value={formData.role_access}
                  onChange={(e) =>
                    setFormData({ ...formData, role_access: e.target.value })
                  }
                  placeholder="e.g., tasks:read,tasks:write ya JSON string"
                  className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-600 mb-1">
                  Status
                </label>
                <select
                  value={formData.active_status ? 'Active' : 'Inactive'}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      active_status: e.target.value === 'Active',
                    })
                  }
                  className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
                >
                  {saving ? 'Saving...' : editingRole ? 'Save Changes' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Role Details Modal */}
      {selectedRole && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-zinc-900">Role Details</h2>
              <button
                type="button"
                onClick={() => setSelectedRole(null)}
                className="text-zinc-400 hover:text-zinc-700"
              >
                <X size={20} />
              </button>
            </div>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between gap-4">
                <span className="text-zinc-500">Role Name</span>
                <span className="font-semibold text-zinc-800 text-right">
                  {selectedRole.role_name || '-'}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-zinc-500">Creator ID</span>
                <span className="font-medium text-zinc-800">
                  {selectedRole.creator_id ?? '-'}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-zinc-500">Status</span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${selectedRole.active_status
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-rose-100 text-rose-700'
                    }`}
                >
                  {selectedRole.active_status ? 'Active' : 'Inactive'}
                </span>
              </div>
              <div className="pt-2 border-t border-zinc-100">
                <span className="block text-zinc-500 mb-1">Role Access</span>
                <p className="text-zinc-700 break-words leading-relaxed">
                  {formatAccess(selectedRole.role_access)}
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-6">
              <button
                type="button"
                onClick={() => {
                  const role = selectedRole;
                  setSelectedRole(null);
                  handleOpenEdit(role);
                }}
                className="flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
              >
                <Pencil size={15} />
                Edit Role
              </button>
            </div>
          </div>
        </div>
      )}

      <SideBar />
    </>
  );
};