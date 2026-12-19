import { useState, useMemo, useEffect } from 'react';
import { Header } from '../Header/Header';
import { SideBar } from '../Sidebar/Sidebar';
import {
  UserPlus,
  Search,
  Filter,
  MoreVertical,
  Pencil,
  Trash2,
  Ban,
  CheckCircle2,
  ListTodo,
  Users,
  X,
} from 'lucide-react';

const API_BASE = 'http://localhost:8080/subuser';
const ROLE_API = 'http://localhost:8080/role/all';

export const SUbUSer = () => {
  const [subusers, setSubusers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [openMenuId, setOpenMenuId] = useState(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [taskModalUser, setTaskModalUser] = useState(null);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    auth_username: '',
    email: '',
    mobile: '',
    password: '',
    role_id: '',
    owner_id: 1,
    online_status: false,
    delete_status: false,
    suspend_status: false,
  });

  const getHeaders = () => {
    const token = localStorage.getItem('authToken');
    return {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    };
  };

  // GET: Fetch all subusers
  const fetchSubusers = async () => {
    try {
      setLoading(true);
      setError('');

      const res = await fetch(`${API_BASE}/all`, {
        method: 'GET',
        headers: getHeaders(),
      });

      const result = await res.json();
      if (!res.ok) throw new Error(result.message || 'Failed to load subusers');

      setSubusers(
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

  // GET: Fetch all roles for dropdown + name mapping
  const fetchRoles = async () => {
    try {
      const res = await fetch(ROLE_API, {
        method: 'GET',
        headers: getHeaders(),
      });
      const result = await res.json();
      if (res.ok) {
        setRoles(
          Array.isArray(result.data)
            ? result.data
            : Array.isArray(result)
            ? result
            : []
        );
      }
    } catch (err) {
      console.error('Failed to load roles:', err);
    }
  };

  useEffect(() => {
    fetchSubusers();
    fetchRoles();
  }, []);

  // GET: Find single subuser by ID (used when opening Edit or View Tasks)
  const fetchSubuserById = async (id) => {
    try {
      const res = await fetch(`${API_BASE}/${id}`, {
        method: 'GET',
        headers: getHeaders(),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || 'Failed to fetch subuser details');
      return result.data || result;
    } catch (err) {
      console.error(err);
      return null;
    }
  };

  const getFullName = (u) =>
    `${u.first_name || ''} ${u.last_name || ''}`.trim() || u.auth_username || 'Unknown';

  const getRoleName = (roleId) => {
    if (!roleId) return '-';
    const found = roles.find((r) => String(r.id) === String(roleId));
    return found ? found.role_name : `Role #${roleId}`;
  };

  const filteredSubusers = useMemo(() => {
    if (!Array.isArray(subusers) || subusers.length === 0) return [];

    const q = searchQuery.toLowerCase();
    return subusers.filter((u) => {
      if (u.delete_status) return false;

      const fullName = getFullName(u).toLowerCase();
      const email = (u.email || '').toLowerCase();
      const username = (u.auth_username || '').toLowerCase();
      const mobile = (u.mobile || '').toLowerCase();
      const roleName = getRoleName(u.role_id).toLowerCase();

      const matchesSearch =
        fullName.includes(q) ||
        email.includes(q) ||
        username.includes(q) ||
        mobile.includes(q) ||
        roleName.includes(q);

      const isBlocked = Boolean(u.suspend_status);
      const matchesStatus =
        statusFilter === 'All' ||
        (statusFilter === 'Active' && !isBlocked) ||
        (statusFilter === 'Blocked' && isBlocked);

      return matchesSearch && matchesStatus;
    });
  }, [subusers, searchQuery, statusFilter, roles]);

  const handleOpenCreate = () => {
    setEditingUser(null);
    setFormData({
      first_name: '',
      last_name: '',
      auth_username: '',
      email: '',
      mobile: '',
      password: '',
      role_id: '',
      owner_id: 1,
      online_status: false,
      delete_status: false,
      suspend_status: false,
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = async (user) => {
    setOpenMenuId(null);
    const latest = (await fetchSubuserById(user.id)) || user;

    setEditingUser(latest);
    setFormData({
      first_name: latest.first_name || '',
      last_name: latest.last_name || '',
      auth_username: latest.auth_username || '',
      email: latest.email || '',
      mobile: latest.mobile || '',
      password: '',
      role_id: latest.role_id ?? '',
      owner_id: latest.owner_id ?? 1,
      online_status: Boolean(latest.online_status),
      delete_status: Boolean(latest.delete_status),
      suspend_status: Boolean(latest.suspend_status),
    });
    setIsModalOpen(true);
  };

  // POST: Add / PUT: Update subuser
  const handleSaveSubuser = async (e) => {
    e.preventDefault();
    if (!formData.first_name.trim() || !formData.email.trim()) return;

    try {
      setSaving(true);

      if (editingUser) {
        const updatePayload = {
          first_name: formData.first_name.trim(),
          last_name: formData.last_name.trim(),
          auth_username: formData.auth_username.trim(),
          email: formData.email.trim(),
          mobile: formData.mobile.trim(),
          online_status: formData.online_status,
          role_id: formData.role_id ? Number(formData.role_id) : null,
          suspend_status: formData.suspend_status,
        };

        const res = await fetch(`${API_BASE}/update/${editingUser.id}`, {
          method: 'PUT',
          headers: getHeaders(),
          body: JSON.stringify(updatePayload),
        });

        const result = await res.json();
        if (!res.ok) throw new Error(result.message || 'Failed to update subuser');
      } else {
        const addPayload = {
          first_name: formData.first_name.trim(),
          last_name: formData.last_name.trim(),
          auth_username: formData.auth_username.trim(),
          email: formData.email.trim(),
          mobile: formData.mobile.trim(),
          password: formData.password,
          online_status: false,
          delete_status: false,
          owner_id: Number(formData.owner_id) || 1,
          role_id: formData.role_id ? Number(formData.role_id) : null,
          suspend_status: Boolean(formData.suspend_status),
        };

        const res = await fetch(`${API_BASE}/add`, {
          method: 'POST',
          headers: getHeaders(),
          body: JSON.stringify(addPayload),
        });

        const result = await res.json();
        if (!res.ok) throw new Error(result.message || 'Failed to create subuser');
      }

      setIsModalOpen(false);
      await fetchSubusers();
    } catch (err) {
      alert(err.message || 'Action failed');
    } finally {
      setSaving(false);
    }
  };

  // PUT: Block / Unblock subuser (updates suspend_status)
  const handleToggleBlock = async (user) => {
    setOpenMenuId(null);
    try {
      const payload = {
        first_name: user.first_name || '',
        last_name: user.last_name || '',
        auth_username: user.auth_username || '',
        email: user.email || '',
        mobile: user.mobile || '',
        online_status: Boolean(user.online_status),
        role_id: user.role_id ?? null,
        suspend_status: !user.suspend_status,
      };

      const res = await fetch(`${API_BASE}/update/${user.id}`, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify(payload),
      });

      const result = await res.json();
      if (!res.ok) throw new Error(result.message || 'Failed to update status');

      await fetchSubusers();
    } catch (err) {
      alert(err.message || 'Could not update status');
    }
  };

  // DELETE: Remove subuser
  const handleDelete = async (id) => {
    setOpenMenuId(null);
    if (!window.confirm('Are you sure you want to delete this subuser?')) return;

    try {
      const res = await fetch(`${API_BASE}/delete/${id}`, {
        method: 'DELETE',
        headers: getHeaders(),
      });

      const result = await res.json();
      if (!res.ok) throw new Error(result.message || 'Failed to delete subuser');

      setSubusers((prev) => prev.filter((u) => u.id !== id));
    } catch (err) {
      alert(err.message || 'Could not delete subuser');
    }
  };

  const handleOpenTasks = async (user) => {
    setOpenMenuId(null);
    const latest = (await fetchSubuserById(user.id)) || user;
    setTaskModalUser(latest);
  };

  const getTaskStatusBadge = (status) => {
    if (status === 'Completed') return 'bg-emerald-100 text-emerald-700';
    if (status === 'In Progress') return 'bg-blue-100 text-blue-700';
    return 'bg-amber-100 text-amber-700';
  };

  return (
    <>
      <Header />
      <div className="mt-[80px] ml-[90px] mr-[20px] pb-6">
        <div className="w-full min-h-[780px] bg-[#fff] rounded-lg shadow-md p-6 flex flex-col gap-5">
          {/* Top Header */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-200 pb-4">
            <div>
              <h1 className="text-xl font-bold text-zinc-900">Subusers Management</h1>
              <p className="text-sm text-zinc-500">
                Create, edit, block, delete subusers and view their assigned tasks
              </p>
            </div>
            <button
              type="button"
              onClick={handleOpenCreate}
              className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 transition-colors"
            >
              <UserPlus size={18} />
              Create Subuser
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
                placeholder="Search by name, username, email, role..."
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
                <option value="Blocked">Blocked</option>
              </select>
            </div>
          </div>

          {/* Subusers Table */}
          <div className="flex-1 rounded-xl border border-zinc-200 overflow-visible">
            <div className="overflow-x-auto overflow-y-visible">
              <table className="w-full text-left text-sm">
                <thead className="bg-zinc-50 border-b border-zinc-200 text-xs uppercase text-zinc-500">
                  <tr>
                    <th className="px-4 py-3 font-semibold w-14">No.</th>
                    <th className="px-4 py-3 font-semibold">Subuser</th>
                    <th className="px-4 py-3 font-semibold">Username</th>
                    <th className="px-4 py-3 font-semibold">Role</th>
                    <th className="px-4 py-3 font-semibold">Mobile</th>
                    <th className="px-4 py-3 font-semibold text-center">Tasks</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 font-semibold text-right w-24">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {loading ? (
                    <tr>
                      <td colSpan={8} className="py-16 text-center text-zinc-500 text-sm">
                        Loading subusers...
                      </td>
                    </tr>
                  ) : error ? (
                    <tr>
                      <td colSpan={8} className="py-16 text-center text-rose-500 text-sm">
                        {error}
                      </td>
                    </tr>
                  ) : filteredSubusers.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-16 text-center text-zinc-400">
                        <Users size={40} className="mx-auto mb-2 opacity-60" />
                        <p className="text-sm font-medium">No subusers found</p>
                      </td>
                    </tr>
                  ) : (
                    filteredSubusers.map((user, index) => {
                      const fullName = getFullName(user);
                      const initials = fullName
                        .split(' ')
                        .map((n) => n[0])
                        .join('')
                        .slice(0, 2)
                        .toUpperCase();
                      const isBlocked = Boolean(user.suspend_status);
                      const tasks = Array.isArray(user.tasks) ? user.tasks : [];

                      return (
                        <tr key={user.id} className="hover:bg-zinc-50">
                          <td className="px-4 py-3 font-medium text-zinc-500">{index + 1}</td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                              <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700">
                                {initials || '?'}
                                <span
                                  className={`absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full ring-2 ring-white ${
                                    user.online_status ? 'bg-emerald-500' : 'bg-zinc-300'
                                  }`}
                                />
                              </div>
                              <div>
                                <p className="font-semibold text-zinc-800 leading-tight">
                                  {fullName}
                                </p>
                                <p className="text-xs text-zinc-500">{user.email || '-'}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-zinc-700">
                            {user.auth_username || '-'}
                          </td>
                          <td className="px-4 py-3 text-zinc-700">
                            {getRoleName(user.role_id)}
                          </td>
                          <td className="px-4 py-3 text-zinc-600">{user.mobile || '-'}</td>
                          <td className="px-4 py-3 text-center">
                            <button
                              type="button"
                              onClick={() => handleOpenTasks(user)}
                              className="inline-flex items-center gap-1 rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 transition-colors"
                            >
                              <ListTodo size={13} />
                              {tasks.length} View
                            </button>
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                isBlocked
                                  ? 'bg-rose-100 text-rose-700'
                                  : 'bg-emerald-100 text-emerald-700'
                              }`}
                            >
                              {isBlocked ? 'Blocked' : 'Active'}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right relative">
                            <button
                              type="button"
                              onClick={() =>
                                setOpenMenuId(openMenuId === user.id ? null : user.id)
                              }
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-zinc-500 hover:bg-zinc-200/70 hover:text-zinc-900"
                              aria-label="Actions"
                            >
                              <MoreVertical size={18} />
                            </button>

                            {openMenuId === user.id && (
                              <div className="absolute right-4 top-12 z-30 w-44 rounded-lg border border-zinc-200 bg-white py-1.5 shadow-lg text-left">
                                <button
                                  type="button"
                                  onClick={() => handleOpenTasks(user)}
                                  className="flex w-full items-center gap-2.5 px-3 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-100"
                                >
                                  <ListTodo size={14} /> View Tasks
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleOpenEdit(user)}
                                  className="flex w-full items-center gap-2.5 px-3 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-100"
                                >
                                  <Pencil size={14} /> Edit
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleToggleBlock(user)}
                                  className={`flex w-full items-center gap-2.5 px-3 py-2 text-xs font-medium ${
                                    isBlocked
                                      ? 'text-emerald-700 hover:bg-emerald-50'
                                      : 'text-amber-700 hover:bg-amber-50'
                                  }`}
                                >
                                  {isBlocked ? (
                                    <>
                                      <CheckCircle2 size={14} /> Unblock
                                    </>
                                  ) : (
                                    <>
                                      <Ban size={14} /> Block
                                    </>
                                  )}
                                </button>
                                <div className="my-1 border-t border-zinc-100" />
                                <button
                                  type="button"
                                  onClick={() => handleDelete(user.id)}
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

      {/* Create / Edit Subuser Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-zinc-900">
                {editingUser ? 'Edit Subuser' : 'Create Subuser'}
              </h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="text-zinc-400 hover:text-zinc-700"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveSubuser} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-zinc-600 mb-1">
                    First Name
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.first_name}
                    onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
                    className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-600 mb-1">
                    Last Name
                  </label>
                  <input
                    type="text"
                    value={formData.last_name}
                    onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
                    className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-zinc-600 mb-1">
                    Username
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.auth_username}
                    onChange={(e) =>
                      setFormData({ ...formData, auth_username: e.target.value })
                    }
                    className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-600 mb-1">
                    Mobile
                  </label>
                  <input
                    type="text"
                    value={formData.mobile}
                    onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                    className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-600 mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                />
              </div>

              {!editingUser && (
                <div>
                  <label className="block text-xs font-medium text-zinc-600 mb-1">
                    Password
                  </label>
                  <input
                    type="password"
                    required
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-zinc-600 mb-1">
                    Role
                  </label>
                  <select
                    value={formData.role_id}
                    onChange={(e) => setFormData({ ...formData, role_id: e.target.value })}
                    className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                  >
                    <option value="">-- Select Role --</option>
                    {roles
                      .filter((r) => r.active_status !== false)
                      .map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.role_name}
                        </option>
                      ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-600 mb-1">
                    Account Status
                  </label>
                  <select
                    value={formData.suspend_status ? 'Blocked' : 'Active'}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        suspend_status: e.target.value === 'Blocked',
                      })
                    }
                    className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                  >
                    <option value="Active">Active</option>
                    <option value="Blocked">Blocked</option>
                  </select>
                </div>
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
                  {saving ? 'Saving...' : editingUser ? 'Save Changes' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Subuser Tasks Modal */}
      {taskModalUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4 border-b border-zinc-100 pb-3">
              <div>
                <h2 className="text-lg font-bold text-zinc-900">
                  {getFullName(taskModalUser)}&apos;s Tasks
                </h2>
                <p className="text-xs text-zinc-500">
                  {taskModalUser.auth_username || '-'} •{' '}
                  {(taskModalUser.tasks || []).length} assigned
                </p>
              </div>
              <button
                type="button"
                onClick={() => setTaskModalUser(null)}
                className="text-zinc-400 hover:text-zinc-700"
              >
                <X size={20} />
              </button>
            </div>

            {(taskModalUser.tasks || []).length === 0 ? (
              <div className="py-10 text-center text-zinc-400">
                <ListTodo size={36} className="mx-auto mb-2 opacity-50" />
                <p className="text-sm font-medium">No tasks assigned yet</p>
              </div>
            ) : (
              <div className="space-y-2.5 max-h-80 overflow-y-auto">
                {(taskModalUser.tasks || []).map((task) => (
                  <div
                    key={task.id}
                    className="flex items-center justify-between gap-3 rounded-lg border border-zinc-200 bg-zinc-50 px-4 py-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-zinc-800 truncate">
                        {task.title}
                      </p>
                      <p className="text-xs text-zinc-500">{task.project}</p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${getTaskStatusBadge(
                        task.status
                      )}`}
                    >
                      {task.status}
                    </span>
                  </div>
                ))}
              </div>
            )}

            <div className="flex justify-end mt-5">
              <button
                type="button"
                onClick={() => setTaskModalUser(null)}
                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <SideBar />
    </>
  );
};