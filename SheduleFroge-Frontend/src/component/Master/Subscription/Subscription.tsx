import { useState, useMemo } from 'react';
import { Header } from '../Header/Header';
import { SideBar } from '../Sidebar/Sidebar';
import {
  Crown,
  Plus,
  Search,
  Eye,
  Pencil,
  Trash2,
  X,
  CheckCircle2,
  Ban,
  IndianRupee,
  Calendar,
  Users,
} from 'lucide-react';

const COLOR_OPTIONS = [
  { label: 'Gray (Free)', value: 'bg-zinc-100 text-zinc-700' },
  { label: 'Blue (Basic)', value: 'bg-blue-50 text-blue-700' },
  { label: 'Indigo (Pro)', value: 'bg-indigo-50 text-indigo-700' },
  { label: 'Amber (Enterprise)', value: 'bg-amber-50 text-amber-700' },
  { label: 'Emerald (Special)', value: 'bg-emerald-50 text-emerald-700' },
];

const INITIAL_PLANS = [
  {
    id: 0,
    name: 'Free',
    price: 0,
    billing_cycle: 'Monthly',
    duration_days: 30,
    max_users: 2,
    max_projects: 1,
    description: 'Basic access for small teams trying out the platform.',
    features: 'Up to 2 subusers, 1 active project, Basic task board',
    color: 'bg-zinc-100 text-zinc-700',
    is_active: true,
    created_at: '2026-10-01',
  },
  {
    id: 1,
    name: 'Basic Plan',
    price: 499,
    billing_cycle: 'Monthly',
    duration_days: 30,
    max_users: 10,
    max_projects: 5,
    description: 'Ideal for growing teams managing daily tasks.',
    features: 'Up to 10 subusers, 5 projects, Attendance tracking, Email support',
    color: 'bg-blue-50 text-blue-700',
    is_active: true,
    created_at: '2026-10-10',
  },
  {
    id: 2,
    name: 'Pro Plan',
    price: 999,
    billing_cycle: 'Monthly',
    duration_days: 30,
    max_users: 25,
    max_projects: 20,
    description: 'Best for established teams needing full scheduling tools.',
    features: 'Up to 25 subusers, 20 projects, ChatBoard, Priority support, Reports',
    color: 'bg-indigo-50 text-indigo-700',
    is_active: true,
    created_at: '2026-11-05',
  },
  {
    id: 3,
    name: 'Enterprise',
    price: 2499,
    billing_cycle: 'Monthly',
    duration_days: 30,
    max_users: 100,
    max_projects: 999,
    description: 'Unlimited scale with dedicated support and custom limits.',
    features: '100+ subusers, Unlimited projects, API access, Dedicated manager',
    color: 'bg-amber-50 text-amber-700',
    is_active: true,
    created_at: '2026-11-15',
  },
];

const EMPTY_FORM = {
  name: '',
  price: 0,
  billing_cycle: 'Monthly',
  duration_days: 30,
  max_users: 5,
  max_projects: 3,
  description: '',
  features: '',
  color: 'bg-indigo-50 text-indigo-700',
  is_active: true,
};

export const SubscriptionList = () => {
  const [plans, setPlans] = useState(INITIAL_PLANS);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  // Modals
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [viewPlan, setViewPlan] = useState(null);

  // Filter logic
  const filteredPlans = useMemo(() => {
    return plans.filter((p) => {
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        (p.name || '').toLowerCase().includes(q) ||
        (p.billing_cycle || '').toLowerCase().includes(q) ||
        (p.description || '').toLowerCase().includes(q);

      const matchesStatus =
        statusFilter === 'All' ||
        (statusFilter === 'Active' && p.is_active) ||
        (statusFilter === 'Inactive' && !p.is_active);

      return matchesSearch && matchesStatus;
    });
  }, [plans, searchQuery, statusFilter]);

  const handleOpenAdd = () => {
    setEditingPlan(null);
    setFormData(EMPTY_FORM);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (plan) => {
    setEditingPlan(plan);
    setFormData({
      name: plan.name || '',
      price: plan.price ?? 0,
      billing_cycle: plan.billing_cycle || 'Monthly',
      duration_days: plan.duration_days ?? 30,
      max_users: plan.max_users ?? 1,
      max_projects: plan.max_projects ?? 1,
      description: plan.description || '',
      features: plan.features || '',
      color: plan.color || 'bg-indigo-50 text-indigo-700',
      is_active: Boolean(plan.is_active),
    });
    setIsFormOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();

    const payload = {
      ...formData,
      price: Number(formData.price),
      duration_days: Number(formData.duration_days),
      max_users: Number(formData.max_users),
      max_projects: Number(formData.max_projects),
    };

    if (editingPlan) {
      setPlans((prev) =>
        prev.map((p) => (p.id === editingPlan.id ? { ...p, ...payload } : p))
      );
    } else {
      const newPlan = {
        id: Date.now(),
        ...payload,
        created_at: new Date().toISOString().split('T')[0],
      };
      setPlans((prev) => [newPlan, ...prev]);
    }

    setIsFormOpen(false);
    setEditingPlan(null);
    setFormData(EMPTY_FORM);
  };

  const handleDelete = (id) => {
    if (!window.confirm('Kya aap is subscription plan ko delete karna chahte hain?')) return;
    setPlans((prev) => prev.filter((p) => p.id !== id));
    if (viewPlan?.id === id) setViewPlan(null);
  };

  const handleToggleStatus = (id) => {
    setPlans((prev) =>
      prev.map((p) => (p.id === id ? { ...p, is_active: !p.is_active } : p))
    );
  };

  const formatPrice = (price, cycle) => {
    const suffix = cycle === 'Yearly' ? '/yr' : cycle === 'Quarterly' ? '/qtr' : '/mo';
    return `₹${price}${suffix}`;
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
                <Crown size={22} className="text-indigo-600" />
                Subscription Plans
              </h1>
              <p className="text-sm text-zinc-500">
                Manage pricing plans — add, view, edit, delete, and activate/deactivate
              </p>
            </div>
            <button
              type="button"
              onClick={handleOpenAdd}
              className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 transition-colors cursor-pointer"
            >
              <Plus size={18} />
              Add Plan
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
                placeholder="Search plan name, cycle, description..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-lg border border-zinc-300 bg-zinc-50 py-2 pl-9 pr-3 text-sm text-zinc-800 outline-none focus:border-indigo-500 focus:bg-white"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {['All', 'Active', 'Inactive'].map((st) => (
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
                    <th className="px-4 py-3 font-semibold">Plan Name</th>
                    <th className="px-4 py-3 font-semibold">Price</th>
                    <th className="px-4 py-3 font-semibold text-center">Duration</th>
                    <th className="px-4 py-3 font-semibold text-center">Max Users</th>
                    <th className="px-4 py-3 font-semibold text-center">Max Projects</th>
                    <th className="px-4 py-3 font-semibold text-center">Status</th>
                    <th className="px-4 py-3 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {filteredPlans.length === 0 ? (
                    <tr>
                      <td
                        colSpan={8}
                        className="py-12 text-center text-zinc-400 text-sm"
                      >
                        No subscription plans found
                      </td>
                    </tr>
                  ) : (
                    filteredPlans.map((p, idx) => (
                      <tr key={p.id} className="hover:bg-zinc-50">
                        <td className="px-4 py-3 text-zinc-500 text-xs">
                          {idx + 1}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex flex-col gap-0.5">
                            <span
                              className={`inline-flex w-fit items-center gap-1 rounded-md px-2 py-0.5 text-xs font-semibold ${p.color}`}
                            >
                              <Crown size={12} />
                              {p.name}
                            </span>
                            <p className="text-xs text-zinc-500 line-clamp-1 max-w-xs">
                              {p.description || '—'}
                            </p>
                          </div>
                        </td>
                        <td className="px-4 py-3 font-semibold text-zinc-800">
                          {formatPrice(p.price, p.billing_cycle)}
                        </td>
                        <td className="px-4 py-3 text-center text-xs text-zinc-600">
                          {p.duration_days} Days
                        </td>
                        <td className="px-4 py-3 text-center text-zinc-700 font-medium">
                          {p.max_users}
                        </td>
                        <td className="px-4 py-3 text-center text-zinc-700 font-medium">
                          {p.max_projects}
                        </td>
                        <td className="px-4 py-3 text-center">
                          <button
                            type="button"
                            onClick={() => handleToggleStatus(p.id)}
                            title="Click to activate / deactivate"
                            className="cursor-pointer"
                          >
                            {p.is_active ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                                <CheckCircle2 size={12} />
                                Active
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-semibold text-rose-700">
                                <Ban size={12} />
                                Inactive
                              </span>
                            )}
                          </button>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => setViewPlan(p)}
                              className="p-1.5 rounded-lg text-zinc-500 hover:bg-zinc-100 hover:text-indigo-600 cursor-pointer"
                              title="View"
                            >
                              <Eye size={16} />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleOpenEdit(p)}
                              className="p-1.5 rounded-lg text-zinc-500 hover:bg-blue-50 hover:text-blue-600 cursor-pointer"
                              title="Edit"
                            >
                              <Pencil size={16} />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(p.id)}
                              className="p-1.5 rounded-lg text-zinc-500 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                              title="Delete"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            <div className="px-4 py-3 bg-zinc-50 border-t border-zinc-200 text-xs text-zinc-500 flex items-center justify-between">
              <span>Showing {filteredPlans.length} of {plans.length} plans</span>
              <span>Click status badge to activate/deactivate</span>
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
                {editingPlan ? 'Edit Subscription Plan' : 'Add New Plan'}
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
                    Plan Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Pro Plan"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1">
                    Price (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={formData.price}
                    onChange={(e) =>
                      setFormData({ ...formData, price: e.target.value })
                    }
                    className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1">
                    Billing Cycle
                  </label>
                  <select
                    value={formData.billing_cycle}
                    onChange={(e) =>
                      setFormData({ ...formData, billing_cycle: e.target.value })
                    }
                    className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 bg-white"
                  >
                    <option value="Monthly">Monthly</option>
                    <option value="Quarterly">Quarterly</option>
                    <option value="Yearly">Yearly</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1">
                    Duration (Days)
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={formData.duration_days}
                    onChange={(e) =>
                      setFormData({ ...formData, duration_days: e.target.value })
                    }
                    className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1">
                    Max Users
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={formData.max_users}
                    onChange={(e) =>
                      setFormData({ ...formData, max_users: e.target.value })
                    }
                    className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1">
                    Max Projects
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={formData.max_projects}
                    onChange={(e) =>
                      setFormData({ ...formData, max_projects: e.target.value })
                    }
                    className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1">
                  Badge Color
                </label>
                <select
                  value={formData.color}
                  onChange={(e) =>
                    setFormData({ ...formData, color: e.target.value })
                  }
                  className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 bg-white"
                >
                  {COLOR_OPTIONS.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1">
                  Description
                </label>
                <input
                  type="text"
                  placeholder="Short description of this plan"
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1">
                  Features (comma separated)
                </label>
                <textarea
                  rows={2}
                  placeholder="Feature 1, Feature 2, Feature 3"
                  value={formData.features}
                  onChange={(e) =>
                    setFormData({ ...formData, features: e.target.value })
                  }
                  className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                />
              </div>

              <label className="flex items-center gap-2 text-sm text-zinc-700 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={formData.is_active}
                  onChange={(e) =>
                    setFormData({ ...formData, is_active: e.target.checked })
                  }
                  className="rounded border-zinc-300 text-indigo-600"
                />
                Active Plan
              </label>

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
                  {editingPlan ? 'Update Plan' : 'Add Plan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Plan Modal */}
      {viewPlan && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white rounded-xl shadow-xl border border-zinc-200 overflow-hidden">
            <div className="px-5 py-4 border-b border-zinc-200 flex items-center justify-between">
              <h2 className="text-base font-bold text-zinc-900">Plan Details</h2>
              <button
                type="button"
                onClick={() => setViewPlan(null)}
                className="p-1 rounded-lg text-zinc-500 hover:bg-zinc-100 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
            <div className="p-5 space-y-3 text-sm">
              <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-sm font-bold ${viewPlan.color}`}
                >
                  <Crown size={15} />
                  {viewPlan.name}
                </span>
                <span className="text-lg font-bold text-zinc-900 flex items-center">
                  <IndianRupee size={16} />
                  {viewPlan.price}
                  <span className="text-xs font-normal text-zinc-500 ml-0.5">
                    /{viewPlan.billing_cycle}
                  </span>
                </span>
              </div>

              <p className="text-zinc-600 text-xs">{viewPlan.description || 'No description'}</p>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <div className="rounded-lg bg-zinc-50 p-2.5 flex items-center gap-2">
                  <Calendar size={15} className="text-indigo-600" />
                  <div>
                    <p className="text-[11px] text-zinc-500">Duration</p>
                    <p className="font-semibold text-zinc-800">{viewPlan.duration_days} Days</p>
                  </div>
                </div>
                <div className="rounded-lg bg-zinc-50 p-2.5 flex items-center gap-2">
                  <Users size={15} className="text-indigo-600" />
                  <div>
                    <p className="text-[11px] text-zinc-500">Max Users</p>
                    <p className="font-semibold text-zinc-800">{viewPlan.max_users}</p>
                  </div>
                </div>
              </div>

              <div className="flex justify-between pt-1">
                <span className="text-zinc-500">Max Projects:</span>
                <span className="font-medium text-zinc-800">{viewPlan.max_projects}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Status:</span>
                <span className={`font-semibold ${viewPlan.is_active ? 'text-emerald-600' : 'text-rose-600'}`}>
                  {viewPlan.is_active ? 'Active' : 'Inactive'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Created Date:</span>
                <span className="font-medium text-zinc-800">{viewPlan.created_at || '-'}</span>
              </div>

              {viewPlan.features && (
                <div className="pt-2 border-t border-zinc-100">
                  <p className="text-xs font-semibold text-zinc-700 mb-1.5">Included Features:</p>
                  <ul className="space-y-1">
                    {viewPlan.features.split(',').map((feat, i) => (
                      <li key={i} className="text-xs text-zinc-600 flex items-center gap-1.5">
                        <CheckCircle2 size={13} className="text-emerald-500 shrink-0" />
                        {feat.trim()}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
            <div className="px-5 py-3 bg-zinc-50 border-t border-zinc-200 flex justify-end">
              <button
                type="button"
                onClick={() => setViewPlan(null)}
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