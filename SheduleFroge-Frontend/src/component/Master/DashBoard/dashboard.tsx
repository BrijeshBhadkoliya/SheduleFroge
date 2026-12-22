import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Header } from '../Header/Header';
import { SideBar } from '../Sidebar/Sidebar';
import {
  Users,
  UserCheck,
  TrendingUp,
  AlertTriangle,
  Briefcase,
  ArrowRight,
  CalendarClock,
  Crown,
  CheckCircle2,
  Ban,
} from 'lucide-react';

// Default / Mock Data for UI Preview
const DEFAULT_USERS = [
  {
    id: 1,
    first_name: 'Rohan',
    last_name: 'Patel',
    auth_username: 'rohan_p',
    email: 'rohan.patel@example.com',
    online_status: true,
    suspend_status: false,
    subscription_id: 2,
    plan_name: 'Pro Plan',
    subscription_end_date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(), // 3 days left
    is_google_log: false,
    created_at: '2026-12-10T10:00:00Z',
    delete_status: false,
  },
  {
    id: 2,
    first_name: 'Priya',
    last_name: 'Sharma',
    auth_username: 'priya_s',
    email: 'priya.sharma@example.com',
    online_status: true,
    suspend_status: false,
    subscription_id: 3,
    plan_name: 'Enterprise',
    subscription_end_date: new Date(Date.now() + 8 * 24 * 60 * 60 * 1000).toISOString(), // 8 days left
    is_google_log: true,
    created_at: '2026-12-05T10:00:00Z',
    delete_status: false,
  },
  {
    id: 3,
    first_name: 'Amit',
    last_name: 'Verma',
    auth_username: 'amit_v',
    email: 'amit.verma@example.com',
    online_status: false,
    suspend_status: false,
    subscription_id: 2,
    plan_name: 'Pro Plan',
    subscription_end_date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), // Expired
    is_google_log: false,
    created_at: '2026-11-18T10:00:00Z',
    delete_status: false,
  },
  {
    id: 4,
    first_name: 'Neha',
    last_name: 'Desai',
    auth_username: 'neha_d',
    email: 'neha.desai@example.com',
    online_status: true,
    suspend_status: false,
    subscription_id: 1,
    plan_name: 'Basic Plan',
    subscription_end_date: new Date(Date.now() + 12 * 24 * 60 * 60 * 1000).toISOString(), // 12 days left
    is_google_log: true,
    created_at: '2026-11-02T10:00:00Z',
    delete_status: false,
  },
  {
    id: 5,
    first_name: 'Karan',
    last_name: 'Mehta',
    auth_username: 'karan_m',
    email: 'karan.mehta@example.com',
    online_status: false,
    suspend_status: true,
    subscription_id: null,
    plan_name: 'Free',
    subscription_end_date: null,
    is_google_log: false,
    created_at: '2026-10-14T10:00:00Z',
    delete_status: false,
  },
  {
    id: 6,
    first_name: 'Sneha',
    last_name: 'Joshi',
    auth_username: 'sneha_j',
    email: 'sneha.joshi@example.com',
    online_status: false,
    suspend_status: false,
    subscription_id: 3,
    plan_name: 'Enterprise',
    subscription_end_date: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000).toISOString(), // Healthy
    is_google_log: true,
    created_at: '2026-09-20T10:00:00Z',
    delete_status: false,
  },
  {
    id: 7,
    first_name: 'Vikram',
    last_name: 'Rao',
    auth_username: 'vikram_r',
    email: 'vikram.rao@example.com',
    online_status: true,
    suspend_status: false,
    subscription_id: 2,
    plan_name: 'Pro Plan',
    subscription_end_date: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString(), // Healthy
    is_google_log: false,
    created_at: '2026-08-11T10:00:00Z',
    delete_status: false,
  },
  {
    id: 8,
    first_name: 'Anjali',
    last_name: 'Nair',
    auth_username: 'anjali_n',
    email: 'anjali.nair@example.com',
    online_status: false,
    suspend_status: false,
    subscription_id: 1,
    plan_name: 'Basic Plan',
    subscription_end_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // Healthy
    is_google_log: true,
    created_at: '2026-07-25T10:00:00Z',
    delete_status: false,
  },
];

const DEFAULT_PROJECTS = [
  { id: 1, project_name: 'ScheduleForge Core' },
  { id: 2, project_name: 'Mobile App Redesign' },
  { id: 3, project_name: 'Client Billing Portal' },
  { id: 4, project_name: 'Internal HRMS' },
];

const DEFAULT_TASKS = [
  { id: 1, task_name: 'Socket.IO Chat Integration' },
  { id: 2, task_name: 'JWT Auth Guard' },
  { id: 3, task_name: 'Subscription Expiry Email' },
  { id: 4, task_name: 'Admin Dashboard UI' },
  { id: 5, task_name: 'Database Indexing' },
  { id: 6, task_name: 'Role Permissions' },
];

export const AdminDashboard = () => {
  const navigate = useNavigate();

  const [users] = useState(DEFAULT_USERS);
  const [projects] = useState(DEFAULT_PROJECTS);
  const [tasks] = useState(DEFAULT_TASKS);

  const getFullName = (u) =>
    `${u.first_name || ''} ${u.last_name || ''}`.trim() || u.auth_username || 'User';

  const getInitials = (name) =>
    name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || 'U';

  // User Status Stats
  const stats = useMemo(() => {
    const totalUsers = users.length;
    const activeUsers = users.filter((u) => u.online_status && !u.suspend_status).length;
    const suspendedUsers = users.filter((u) => u.suspend_status).length;
    const offlineUsers = totalUsers - activeUsers - suspendedUsers;
    const googleUsers = users.filter((u) => u.is_google_log).length;

    return {
      totalUsers,
      activeUsers,
      suspendedUsers,
      offlineUsers: offlineUsers < 0 ? 0 : offlineUsers,
      googleUsers,
    };
  }, [users]);

  // Expiring Subscriptions (within 15 days or already expired)
  const expiringSubscriptions = useMemo(() => {
    const today = new Date();
    const daysThreshold = 15;

    return users
      .map((u) => {
        const rawEnd = u.subscription_end_date || u.expiry_date || u.plan_end_date;
        if (!rawEnd) return null;

        const endDate = new Date(rawEnd);
        const diffMs = endDate - today;
        const daysLeft = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

        if (daysLeft <= daysThreshold) {
          return {
            ...u,
            endDate,
            daysLeft,
            planName: u.plan_name || (u.subscription_id ? `Plan #${u.subscription_id}` : 'Free'),
          };
        }
        return null;
      })
      .filter(Boolean)
      .sort((a, b) => a.daysLeft - b.daysLeft);
  }, [users]);

  // Last 6 Months User Growth Chart Data
  const growthChartData = useMemo(() => {
    const months = [];
    const now = new Date();

    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const label = d.toLocaleString('en-US', { month: 'short' });
      const year = d.getFullYear();
      const month = d.getMonth();

      const count = users.filter((u) => {
        if (!u.created_at) return false;
        const cd = new Date(u.created_at);
        return cd.getFullYear() === year && cd.getMonth() === month;
      }).length;

      months.push({ label, count });
    }

    const maxCount = Math.max(...months.map((m) => m.count), 1);
    return months.map((m) => ({
      ...m,
      heightPct: Math.round((m.count / maxCount) * 100),
    }));
  }, [users]);

  const totalPctBase = stats.totalUsers || 1;
  const activePct = (stats.activeUsers / totalPctBase) * 100;
  const offlinePct = (stats.offlineUsers / totalPctBase) * 100;
  const suspendedPct = (stats.suspendedUsers / totalPctBase) * 100;

  return (
    <>
      <Header />
      <div className="mt-[80px] ml-[90px] mr-[20px] pb-6">
        <div className="w-full min-h-[780px] bg-white rounded-lg shadow-md p-6 flex flex-col gap-6">
          {/* Top Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-200 pb-4">
            <div>
              <h1 className="text-xl font-bold text-zinc-900">Admin Dashboard</h1>
              <p className="text-sm text-zinc-500">
                ScheduleForge overview — users, growth, projects, and expiring subscriptions
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/master/users')}
              className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 transition-colors"
            >
              <Users size={18} />
              Manage Users
              <ArrowRight size={16} />
            </button>
          </div>

          {/* 1. Top 4 KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-xl border border-zinc-200 p-4 bg-zinc-50/50">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase text-zinc-500">
                  Total Users
                </span>
                <div className="p-2 rounded-lg bg-indigo-50 text-indigo-600">
                  <Users size={18} />
                </div>
              </div>
              <p className="mt-3 text-2xl font-bold text-zinc-900">
                {stats.totalUsers}
              </p>
              <p className="mt-1 text-xs text-zinc-500">
                {stats.googleUsers} via Google Login
              </p>
            </div>

            <div className="rounded-xl border border-zinc-200 p-4 bg-zinc-50/50">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase text-zinc-500">
                  Active Users
                </span>
                <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600">
                  <UserCheck size={18} />
                </div>
              </div>
              <p className="mt-3 text-2xl font-bold text-zinc-900">
                {stats.activeUsers}
              </p>
              <p className="mt-1 text-xs text-emerald-600 font-medium">
                Currently Online
              </p>
            </div>

            <div className="rounded-xl border border-zinc-200 p-4 bg-zinc-50/50">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase text-zinc-500">
                  Projects / Tasks
                </span>
                <div className="p-2 rounded-lg bg-blue-50 text-blue-600">
                  <Briefcase size={18} />
                </div>
              </div>
              <p className="mt-3 text-2xl font-bold text-zinc-900">
                {projects.length}
              </p>
              <p className="mt-1 text-xs text-zinc-500">
                {tasks.length} total tasks across platform
              </p>
            </div>

            <div className="rounded-xl border border-zinc-200 p-4 bg-zinc-50/50">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase text-zinc-500">
                  Expiring Soon
                </span>
                <div className="p-2 rounded-lg bg-amber-50 text-amber-600">
                  <AlertTriangle size={18} />
                </div>
              </div>
              <p className="mt-3 text-2xl font-bold text-zinc-900">
                {expiringSubscriptions.length}
              </p>
              <p className="mt-1 text-xs text-amber-600 font-medium">
                Subscriptions within 15 days
              </p>
            </div>
          </div>

          {/* 2. Charts + Expiring Subscriptions Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* User Growth Chart (Last 6 Months) */}
            <div className="lg:col-span-2 rounded-xl border border-zinc-200 p-4 flex flex-col">
              <div className="flex items-center justify-between mb-4">
                <h2 className="flex items-center gap-2 text-sm font-semibold text-zinc-800">
                  <TrendingUp size={17} className="text-indigo-600" />
                  User Growth (Last 6 Months)
                </h2>
                <span className="text-xs font-medium bg-indigo-50 text-indigo-700 px-2.5 py-0.5 rounded-full">
                  New Signups
                </span>
              </div>

              <div className="flex-1 flex items-end justify-between gap-3 h-48 pt-6 px-2 border-b border-zinc-100">
                {growthChartData.map((item) => (
                  <div
                    key={item.label}
                    className="flex-1 flex flex-col items-center gap-2 h-full justify-end"
                  >
                    <span className="text-xs font-semibold text-zinc-700">
                      {item.count}
                    </span>
                    <div className="w-full max-w-[48px] bg-zinc-100 rounded-t-md h-full flex items-end overflow-hidden">
                      <div
                        style={{
                          height: `${item.count > 0 ? Math.max(item.heightPct, 10) : 0}%`,
                        }}
                        className="w-full bg-indigo-600 hover:bg-indigo-700 transition-all rounded-t-md"
                        title={`${item.label}: ${item.count} users`}
                      />
                    </div>
                    <span className="text-xs font-medium text-zinc-500">
                      {item.label}
                    </span>
                  </div>
                ))}
              </div>

              {/* Active vs Offline vs Suspended Bar */}
              <div className="mt-5 pt-4 border-t border-zinc-100">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-600 mb-2">
                  <span className="font-semibold text-zinc-800">
                    User Activity Breakdown
                  </span>
                  <div className="flex items-center gap-3">
                    <span className="flex items-center gap-1">
                      <span className="h-2 w-2 rounded-full bg-emerald-500" />
                      Online ({stats.activeUsers})
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="h-2 w-2 rounded-full bg-zinc-400" />
                      Offline ({stats.offlineUsers})
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="h-2 w-2 rounded-full bg-rose-500" />
                      Suspended ({stats.suspendedUsers})
                    </span>
                  </div>
                </div>
                <div className="flex h-3 w-full overflow-hidden rounded-full bg-zinc-100">
                  <div
                    style={{ width: `${activePct}%` }}
                    className="bg-emerald-500"
                    title={`Online: ${stats.activeUsers}`}
                  />
                  <div
                    style={{ width: `${offlinePct}%` }}
                    className="bg-zinc-400"
                    title={`Offline: ${stats.offlineUsers}`}
                  />
                  <div
                    style={{ width: `${suspendedPct}%` }}
                    className="bg-rose-500"
                    title={`Suspended: ${stats.suspendedUsers}`}
                  />
                </div>
              </div>
            </div>

            {/* Expiring Subscriptions List */}
            <div className="rounded-xl border border-zinc-200 p-4 flex flex-col">
              <div className="flex items-center justify-between mb-3">
                <h2 className="flex items-center gap-2 text-sm font-semibold text-zinc-800">
                  <CalendarClock size={17} className="text-amber-600" />
                  Expiring Subscriptions
                </h2>
                <span className="text-xs font-medium bg-amber-50 text-amber-700 px-2 py-0.5 rounded-full">
                  {expiringSubscriptions.length}
                </span>
              </div>

              {expiringSubscriptions.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center py-10 text-zinc-400 text-center">
                  <Crown size={36} className="mb-2 opacity-50" />
                  <p className="text-sm font-medium">All subscriptions healthy</p>
                </div>
              ) : (
                <div className="space-y-2.5 overflow-y-auto max-h-72 pr-1">
                  {expiringSubscriptions.map((sub) => {
                    const isExpired = sub.daysLeft <= 0;
                    const fullName = getFullName(sub);
                    return (
                      <div
                        key={sub.id}
                        className="flex items-center justify-between gap-2 rounded-lg bg-zinc-50 px-3 py-2.5 border border-zinc-100"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-zinc-800 truncate">
                            {fullName}
                          </p>
                          <p className="text-xs text-zinc-500 truncate">
                            {sub.planName} • {sub.email}
                          </p>
                        </div>
                        <span
                          className={`shrink-0 text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                            isExpired
                              ? 'bg-rose-100 text-rose-700'
                              : 'bg-amber-100 text-amber-700'
                          }`}
                        >
                          {isExpired ? 'Expired' : `${sub.daysLeft}d left`}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* 3. Recent Users Table */}
          <div className="rounded-xl border border-zinc-200 overflow-hidden">
            <div className="px-4 py-3 bg-zinc-50 border-b border-zinc-200 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-zinc-800">
                Recent Users Overview
              </h2>
              <span className="text-xs text-zinc-500">
                Total: {users.length} users
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-white border-b border-zinc-200 text-xs uppercase text-zinc-500">
                  <tr>
                    <th className="px-4 py-3 font-semibold">User</th>
                    <th className="px-4 py-3 font-semibold">Email</th>
                    <th className="px-4 py-3 font-semibold text-center">
                      Subscription
                    </th>
                    <th className="px-4 py-3 font-semibold text-center">
                      Status
                    </th>
                    <th className="px-4 py-3 font-semibold text-right">
                      Joined Date
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {users.map((u) => {
                    const fullName = getFullName(u);
                    const joined = u.created_at
                      ? new Date(u.created_at).toLocaleDateString()
                      : '-';

                    return (
                      <tr key={u.id} className="hover:bg-zinc-50">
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
                        <td className="px-4 py-3 text-center">
                          <span className="inline-flex items-center gap-1 rounded-md bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-700">
                            <Crown size={12} />
                            {u.plan_name || 'Free'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-center">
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
                        </td>
                        <td className="px-4 py-3 text-right text-zinc-500 text-xs">
                          {joined}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
      <SideBar />
    </>
  );
};