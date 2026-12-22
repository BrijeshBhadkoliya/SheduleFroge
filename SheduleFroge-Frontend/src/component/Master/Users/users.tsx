import { useState, useMemo } from 'react';
import { Header } from '../Header/Header';
import { SideBar } from '../Sidebar/Sidebar';
import {
  Users as UsersIcon,
  Plus,
  Search,
  Eye,
  Pencil,
  Trash2,
  X,
  Crown,
  CheckCircle2,
  Ban,
} from 'lucide-react';

const SUBSCRIPTION_PLANS = [
  { id: 0, name: 'Free', price: '₹0/mo', color: 'bg-zinc-100 text-zinc-700' },
  { id: 1, name: 'Basic Plan', price: '₹499/mo', color: 'bg-blue-50 text-blue-700' },
  { id: 2, name: 'Pro Plan', price: '₹999/mo', color: 'bg-indigo-50 text-indigo-700' },
  { id: 3, name: 'Enterprise', price: '₹2499/mo', color: 'bg-amber-50 text-amber-700' },
];

const INITIAL_USERS = [
  {
    id: 1,
    first_name: 'Rohan',
    last_name: 'Patel',
    auth_username: 'rohan_p',
    email: 'rohan.patel@example.com',
    mobile: '9876543210',
    subscription_id: 2,
    plan_name: 'Pro Plan',
    subscription_end_date: '2026-12-25',
    online_status: true,
    suspend_status: false,
    created_at: '2026-12-10',
  },
  {
    id: 2,
    first_name: 'Priya',
    last_name: 'Sharma',
    auth_username: 'priya_s',
    email: 'priya.sharma@example.com',
    mobile: '9876543211',
    subscription_id: 3,
    plan_name: 'Enterprise',
    subscription_end_date: '2026-12-30',
    online_status: true,
    suspend_status: false,
    created_at: '2026-12-05',
  },
  {
    id: 3,
    first_name: 'Amit',
    last_name: 'Verma',
    auth_username: 'amit_v',
    email: 'amit.verma@example.com',
    mobile: '9876543212',
    subscription_id: 2,
    plan_name: 'Pro Plan',
    subscription_end_date: '2026-12-20',
    online_status: false,
    suspend_status: false,
    created_at: '2026-11-18',
  },
  {
    id: 4,
    first_name: 'Neha',
    last_name: 'Desai',
    auth_username: 'neha_d',
    email: 'neha.desai@example.com',
    mobile: '9876543213',
    subscription_id: 1,
    plan_name: 'Basic Plan',
    subscription_end_date: '2027-01-03',
    online_status: true,
    suspend_status: false,
    created_at: '2026-11-02',
  },
  {
    id: 5,
    first_name: 'Karan',
    last_name: 'Mehta',
    auth_username: 'karan_m',
    email: 'karan.mehta@example.com',
    mobile: '9876543214',
    subscription_id: 0,
    plan_name: 'Free',
    subscription_end_date: '',
    online_status: false,
    suspend_status: true,
    created_at: '2026-10-14',
  },
];

const EMPTY_FORM = {
  first_name: '',
  last_name: '',
  auth_username: '',
  email: '',
  mobile: '',
  subscription_id: 0,
  subscription_end_date: '',
  online_status: false,
  suspend_status: false,
};

export const UserstABL = () => {
  const [users, setUsers] = useState(INITIAL_USERS);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  // Modals
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [viewUser, setViewUser] = useState(null);

  const getFullName = (u) =>
    `${u.first_name || ''} ${u.last_name || ''}`.trim() || u.auth_username || 'User';

  const getInitials = (name) =>
    name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || 'U';

  const getPlanBadge = (planName) => {
    const found = SUBSCRIPTION_PLANS.find((p) => p.name === planName);
    return found ? found.color : 'bg-zinc-100 text-zinc-700';
  };

  // Filter logic
  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        getFullName(u).toLowerCase().includes(q) ||
        (u.email || '').toLowerCase().includes(q) ||
        (u.auth_username || '').toLowerCase().includes(q) ||
        (u.mobile || '').toLowerCase().includes(q);

      const matchesStatus =
        statusFilter === 'All' ||
        (statusFilter === 'Online' && u.online_status && !u.suspend_status) ||
        (statusFilter === 'Offline' && !u.online_status && !u.suspend_status) ||
        (statusFilter === 'Suspended' && u.suspend_status);

      return matchesSearch && matchesStatus;
    });
  }, [users, searchQuery, statusFilter]);

  const handleOpenAdd = () => {
    setEditingUser(null);
    setFormData(EMPTY_FORM);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (user) => {
    setEditingUser(user);
    setFormData({
      first_name: user.first_name || '',
      last_name: user.last_name || '',
      auth_username: user.auth_username || '',
      email: user.email || '',
      mobile: user.mobile || '',
      subscription_id: user.subscription_id ?? 0,
      subscription_end_date: user.subscription_end_date || '',
      online_status: Boolean(user.online_status),
      suspend_status: Boolean(user.suspend_status),
    });
    setIsFormOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    const selectedPlan =
      SUBSCRIPTION_PLANS.find(
        (p) => String(p.id) === String(formData.subscription_id)
      ) || SUBSCRIPTION_PLANS[0];

    if (editingUser) {
      setUsers((prev) =>
        prev.map((u) =>
          u.id === editingUser.id
            ? {
                ...u,
                ...formData,
                subscription_id: selectedPlan.id,
                plan_name: selectedPlan.name,
              }
            : u
        )
      );
    } else {
      const newUser = {
        id: Date.now(),
        ...formData,
        subscription_id: selectedPlan.id,
        plan_name: selectedPlan.name,
        created_at: new Date().toISOString().split('T')[0],
      };
      setUsers((prev) => [newUser, ...prev]);
    }

    setIsFormOpen(false);
    setEditingUser(null);
    setFormData(EMPTY_FORM);
  };

  const handleDelete = (id) => {
    if (!window.confirm('Kya aap is user ko delete karna chahte hain?')) return;
    setUsers((prev) => prev.filter((u) => u.id !== id));
    if (viewUser?.id === id) setViewUser(null);
  };

  const handleToggleSuspend = (id) => {
    setUsers((prev) =>
      prev.map((u) =>
        u.id === id ? { ...u, suspend_status: !u.suspend_status } : u
      )
    );
  };

  return (
    <>
      <Header />
      <div className="mt-[80px] ml-[90px] mr-[20px] pb-6">
        <div className="w-full min-h-[780px] bg-white rounded-lg shadow-md p-6 flex flex-col gap-6">
          {/* Header Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-200 pb-4">
            <div>
              <h1 className="text-xl font-bold text-zinc-900 flex items-center gap-2">
                <UsersIcon size={22} className="text-indigo-600" />
                Users
              </h1>
              <p className="text-sm text-zinc-500">
                Manage all registered users — add, view, edit, delete, and suspend
              </p>
            </div>
            <button
              type="button"
              onClick={handleOpenAdd}
              className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 transition-colors cursor-pointer"
            >
              <Plus size={18} />
              Add User
            </button>
          </div>

          {/* Search & Status Filters */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="relative w-full sm:w-80">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400"
              />
              <input
                type="text"
                placeholder="Search name, email, username, mobile..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-lg border border-zinc-300 bg-zinc-50 py-2 pl-9 pr-3 text-sm text-zinc-800 outline-none focus:border-indigo-500 focus:bg-white"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {['All', 'Online', 'Offline', 'Suspended'].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    statusFilter === st
                      ? 'bg-indigo-600 text-white'
                      : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          {/* CRUD Table */}
          <div className="rounded-xl border border-zinc-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-zinc-50 border-b border-zinc-200 text-xs uppercase text-zinc-500">
                  <tr>
                    <th className="px-4 py-3 font-semibold">#</th>
                    <th className="px-4 py-3 font-semibold">User</th>
                    <th className="px-4 py-3 font-semibold">Email</th>
                    <th className="px-4 py-3 font-semibold">Mobile</th>
                    <th className="px-4 py-3 font-semibold text-center">Plan</th>
                    <th className="px-4 py-3 font-semibold text-center">Expiry</th>
                    <th className="px-4 py-3 font-semibold text-center">Status</th>
                    <th className="px-4 py-3 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {filteredUsers.length === 0 ? (
                    <tr>
                      <td
                        colSpan={8}
                        className="py-12 text-center text-zinc-400 text-sm"
                      >
                        No users found
                      </td>
                    </tr>
                  ) : (
                    filteredUsers.map((u, idx) => {
                      const fullName = getFullName(u);
                      return (
                        <tr key={u.id} className="hover:bg-zinc-50">
                          <td className="px-4 py-3 text-zinc-500 text-xs">
                            {idx + 1}
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2.5">
                              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700">
                                {getInitials(fullName)}
                              </div>
                              <div>
                                <p className="font-medium text-zinc-800">
                                  {fullName}
                                </p>
                                <p className="text-xs text-zinc-500">
                                  @{u.auth_username || 'user'}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-zinc-600">{u.email}</td>
                          <td className="px-4 py-3 text-zinc-600">
                            {u.mobile || '-'}
                          </td>
                          <td className="px-4 py-3 text-center">
                            <span
                              className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium ${getPlanBadge(
                                u.plan_name
                              )}`}
                            >
                              <Crown size={12} />
                              {u.plan_name || 'Free'}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-center text-xs text-zinc-600">
                            {u.subscription_end_date || '—'}
                          </td>
                          <td className="px-4 py-3 text-center">
                            <button
                              type="button"
                              onClick={() => handleToggleSuspend(u.id)}
                              title="Click to suspend / activate"
                              className="cursor-pointer"
                            >
                              {u.suspend_status ? (
                                <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-semibold text-rose-700">
                                  <Ban size={12} />
                                  Suspended
                                </span>
                              ) : u.online_status ? (
                                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                                  <CheckCircle2 size={12} />
                                  Online
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-semibold text-zinc-600">
                                  Offline
                                </span>
                              )}
                            </button>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => setViewUser(u)}
                                className="p-1.5 rounded-lg text-zinc-500 hover:bg-zinc-100 hover:text-indigo-600 cursor-pointer"
                                title="View"
                              >
                                <Eye size={16} />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleOpenEdit(u)}
                                className="p-1.5 rounded-lg text-zinc-500 hover:bg-blue-50 hover:text-blue-600 cursor-pointer"
                                title="Edit"
                              >
                                <Pencil size={16} />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDelete(u.id)}
                                className="p-1.5 rounded-lg text-zinc-500 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                                title="Delete"
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
            <div className="px-4 py-3 bg-zinc-50 border-t border-zinc-200 text-xs text-zinc-500 flex items-center justify-between">
              <span>Showing {filteredUsers.length} of {users.length} users</span>
              <span>Click status badge to suspend/unsuspend</span>
            </div>
          </div>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-white rounded-xl shadow-xl border border-zinc-200 overflow-hidden">
            <div className="px-5 py-4 border-b border-zinc-200 flex items-center justify-between">
              <h2 className="text-base font-bold text-zinc-900">
                {editingUser ? 'Edit User' : 'Add New User'}
              </h2>
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                className="p-1 rounded-lg text-zinc-500 hover:bg-zinc-100 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1">
                    First Name
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.first_name}
                    onChange={(e) =>
                      setFormData({ ...formData, first_name: e.target.value })
                    }
                    className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1">
                    Last Name
                  </label>
                  <input
                    type="text"
                    value={formData.last_name}
                    onChange={(e) =>
                      setFormData({ ...formData, last_name: e.target.value })
                    }
                    className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1">
                    Username
                  </label>
                  <input
                    type="text"
                    value={formData.auth_username}
                    onChange={(e) =>
                      setFormData({ ...formData, auth_username: e.target.value })
                    }
                    className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1">
                    Mobile
                  </label>
                  <input
                    type="text"
                    value={formData.mobile}
                    onChange={(e) =>
                      setFormData({ ...formData, mobile: e.target.value })
                    }
                    className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1">
                    Subscription Plan
                  </label>
                  <select
                    value={formData.subscription_id}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        subscription_id: Number(e.target.value),
                      })
                    }
                    className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 bg-white"
                  >
                    {SUBSCRIPTION_PLANS.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.price})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1">
                    Expiry Date
                  </label>
                  <input
                    type="date"
                    value={formData.subscription_end_date}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        subscription_end_date: e.target.value,
                      })
                    }
                    className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="flex items-center gap-6 pt-1">
                <label className="flex items-center gap-2 text-sm text-zinc-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.online_status}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        online_status: e.target.checked,
                      })
                    }
                    className="rounded border-zinc-300 text-indigo-600"
                  />
                  Online
                </label>
                <label className="flex items-center gap-2 text-sm text-zinc-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.suspend_status}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        suspend_status: e.target.checked,
                      })
                    }
                    className="rounded border-zinc-300 text-rose-600"
                  />
                  Suspended
                </label>
              </div>

              <div className="pt-3 border-t border-zinc-100 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="px-4 py-2 rounded-lg border border-zinc-300 text-sm font-medium text-zinc-700 hover:bg-zinc-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-indigo-600 text-sm font-medium text-white hover:bg-indigo-700 cursor-pointer"
                >
                  {editingUser ? 'Update User' : 'Add User'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View User Modal */}
      {viewUser && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white rounded-xl shadow-xl border border-zinc-200 overflow-hidden">
            <div className="px-5 py-4 border-b border-zinc-200 flex items-center justify-between">
              <h2 className="text-base font-bold text-zinc-900">User Details</h2>
              <button
                type="button"
                onClick={() => setViewUser(null)}
                className="p-1 rounded-lg text-zinc-500 hover:bg-zinc-100 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
            <div className="p-5 space-y-3 text-sm">
              <div className="flex items-center gap-3 pb-3 border-b border-zinc-100">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-600 text-white font-bold">
                  {getInitials(getFullName(viewUser))}
                </div>
                <div>
                  <p className="font-bold text-zinc-900">
                    {getFullName(viewUser)}
                  </p>
                  <p className="text-xs text-zinc-500">
                    @{viewUser.auth_username || 'user'}
                  </p>
                </div>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Email:</span>
                <span className="font-medium text-zinc-800">{viewUser.email}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Mobile:</span>
                <span className="font-medium text-zinc-800">
                  {viewUser.mobile || '-'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Plan:</span>
                <span
                  className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium ${getPlanBadge(
                    viewUser.plan_name
                  )}`}
                >
                  <Crown size={12} />
                  {viewUser.plan_name || 'Free'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Expiry Date:</span>
                <span className="font-medium text-zinc-800">
                  {viewUser.subscription_end_date || '—'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Joined Date:</span>
                <span className="font-medium text-zinc-800">
                  {viewUser.created_at || '-'}
                </span>
              </div>
            </div>
            <div className="px-5 py-3 bg-zinc-50 border-t border-zinc-200 flex justify-end">
              <button
                type="button"
                onClick={() => setViewUser(null)}
                className="px-4 py-1.5 rounded-lg bg-zinc-800 text-xs font-medium text-white hover:bg-zinc-900 cursor-pointer"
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