import { useState, useEffect, useMemo } from 'react';
import { Header } from '../Header/Header';
import { SideBar } from '../Sidebar/Sidebar';
import {
  Users,
  FolderKanban,
  ListChecks,
  Clock,
  CheckCircle2,
  ArrowLeft,
  Download,
  Search,
  BarChart3,
  ChevronRight,
  RefreshCw,
} from 'lucide-react';

// Apne backend ke hisab se URL update kar lena
const SUBUSER_API = 'http://localhost:8080/subuser/all';
const ROLE_API = 'http://localhost:8080/role/all';
const PROJECT_API = 'http://localhost:8080/project/all';
const TASK_API = 'http://localhost:8080/task/all';

export const SubReports = () => {
  const [subusers, setSubusers] = useState([]);
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  // null = Overview cards, ya 'subusers' | 'projects' | 'tasks' | 'pending' | 'completed'
  const [activeReport, setActiveReport] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const getHeaders = () => {
    const token = localStorage.getItem('authToken');
    return {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    };
  };

  const fetchReportData = async () => {
    try {
      setLoading(true);

      const safeFetch = async (url) => {
        try {
          const res = await fetch(url, { method: 'GET', headers: getHeaders() });
          if (!res.ok) return [];
          const json = await res.json();
          return Array.isArray(json.data)
            ? json.data
            : Array.isArray(json)
            ? json
            : [];
        } catch {
          return [];
        }
      };

      const [rawSubusers, roleList, rawProjects, rawTasks] = await Promise.all([
        safeFetch(SUBUSER_API),
        safeFetch(ROLE_API),
        safeFetch(PROJECT_API),
        safeFetch(TASK_API),
      ]);

      // Map Subusers with Role Names
      const mappedSubusers = rawSubusers
        .filter((u) => !u.delete_status)
        .map((u, idx) => {
          const foundRole = roleList.find(
            (r) => String(r.id) === String(u.role_id)
          );
          const fullName =
            `${u.first_name || ''} ${u.last_name || ''}`.trim() ||
            u.auth_username ||
            `Subuser ${idx + 1}`;

          return {
            id: u.id,
            name: fullName,
            username: u.auth_username || '-',
            email: u.email || '-',
            role: foundRole ? foundRole.role_name : 'Sub User',
            status: u.online_status ? 'Online' : 'Offline',
          };
        });

      setSubusers(mappedSubusers);
      setProjects(rawProjects.filter((p) => !p.delete_status));
      setTasks(rawTasks.filter((t) => !t.delete_status));
    } catch (err) {
      console.error('Failed to fetch report data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReportData();
  }, []);

  // Task status categorization (backend ke status field ke hisab se adjust kar sakte hain)
  const isCompletedTask = (t) => {
    const s = String(t.status || t.task_status || '').toLowerCase();
    return s === 'completed' || s === 'done' || s === 'closed';
  };

  const pendingTasks = useMemo(
    () => tasks.filter((t) => !isCompletedTask(t)),
    [tasks]
  );

  const completedTasks = useMemo(
    () => tasks.filter((t) => isCompletedTask(t)),
    [tasks]
  );

  // Summary Cards Configuration
  const reportCards = [
    {
      key: 'subusers',
      title: 'Total Sub Users',
      count: subusers.length,
      subtitle: 'Click to view full user list',
      icon: Users,
      color: 'text-indigo-600',
      bg: 'bg-indigo-50',
      border: 'hover:border-indigo-400',
    },
    {
      key: 'projects',
      title: 'Total Projects',
      count: projects.length,
      subtitle: 'Click to view all projects',
      icon: FolderKanban,
      color: 'text-sky-600',
      bg: 'bg-sky-50',
      border: 'hover:border-sky-400',
    },
    {
      key: 'tasks',
      title: 'Total Tasks',
      count: tasks.length,
      subtitle: 'Click to view all tasks',
      icon: ListChecks,
      color: 'text-violet-600',
      bg: 'bg-violet-50',
      border: 'hover:border-violet-400',
    },
    {
      key: 'pending',
      title: 'Pending Tasks',
      count: pendingTasks.length,
      subtitle: 'Click to view pending tasks',
      icon: Clock,
      color: 'text-amber-600',
      bg: 'bg-amber-50',
      border: 'hover:border-amber-400',
    },
    {
      key: 'completed',
      title: 'Completed Tasks',
      count: completedTasks.length,
      subtitle: 'Click to view completed tasks',
      icon: CheckCircle2,
      color: 'text-emerald-600',
      bg: 'bg-emerald-50',
      border: 'hover:border-emerald-400',
    },
  ];

  // Detail View Table Data Preparation
  const activeMeta = useMemo(() => {
    if (!activeReport) return null;

    const q = searchQuery.toLowerCase();

    if (activeReport === 'subusers') {
      const rows = subusers.filter((u) => {
        const matchSearch =
          u.name.toLowerCase().includes(q) ||
          u.role.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q);
        const matchStatus =
          statusFilter === 'All' || u.status === statusFilter;
        return matchSearch && matchStatus;
      });
      return {
        title: 'Sub Users Report',
        fileName: 'subusers_report.csv',
        headers: ['ID', 'Name', 'Username', 'Email', 'Role', 'Status'],
        statuses: ['All', 'Online', 'Offline'],
        rows: rows.map((u) => [
          u.id,
          u.name,
          u.username,
          u.email,
          u.role,
          u.status,
        ]),
      };
    }

    if (activeReport === 'projects') {
      const rows = projects.filter((p) => {
        const name = String(p.project_name || p.name || p.title || '');
        const status = String(p.status || 'Active');
        const matchSearch = name.toLowerCase().includes(q);
        const matchStatus =
          statusFilter === 'All' ||
          status.toLowerCase() === statusFilter.toLowerCase();
        return matchSearch && matchStatus;
      });
      return {
        title: 'Projects Report',
        fileName: 'projects_report.csv',
        headers: ['ID', 'Project Name', 'Manager / Assigned', 'Deadline', 'Status'],
        statuses: ['All', 'Active', 'Pending', 'Completed'],
        rows: rows.map((p, idx) => [
          p.id ?? idx + 1,
          p.project_name || p.name || p.title || 'Untitled Project',
          p.assigned_to || p.manager_name || '-',
          p.deadline || p.end_date || '-',
          p.status || 'Active',
        ]),
      };
    }

    // Tasks / Pending / Completed
    const baseTasks =
      activeReport === 'pending'
        ? pendingTasks
        : activeReport === 'completed'
        ? completedTasks
        : tasks;

    const titleMap = {
      tasks: 'All Tasks Report',
      pending: 'Pending Tasks Report',
      completed: 'Completed Tasks Report',
    };

    const rows = baseTasks.filter((t) => {
      const title = String(t.task_name || t.title || t.name || '');
      const assigned = String(t.assigned_to || t.user_name || '');
      const status = String(t.status || t.task_status || 'Pending');
      const matchSearch =
        title.toLowerCase().includes(q) || assigned.toLowerCase().includes(q);
      const matchStatus =
        statusFilter === 'All' ||
        status.toLowerCase() === statusFilter.toLowerCase();
      return matchSearch && matchStatus;
    });

    return {
      title: titleMap[activeReport],
      fileName: `${activeReport}_tasks_report.csv`,
      headers: ['ID', 'Task Title', 'Project', 'Assigned To', 'Due Date', 'Status'],
      statuses: ['All', 'Pending', 'In Progress', 'Completed'],
      rows: rows.map((t, idx) => [
        t.id ?? idx + 1,
        t.task_name || t.title || t.name || 'Untitled Task',
        t.project_name || t.project_id || '-',
        t.assigned_to || t.user_name || '-',
        t.due_date || t.deadline || '-',
        t.status || t.task_status || (isCompletedTask(t) ? 'Completed' : 'Pending'),
      ]),
    };
  }, [activeReport, subusers, projects, tasks, pendingTasks, completedTasks, searchQuery, statusFilter]);

  // CSV Export Utility
  const exportToCSV = (fileName, headers, rows) => {
    const escapeCSV = (value) => {
      const str = String(value ?? '');
      if (str.includes(',') || str.includes('"') || str.includes('\n')) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    };

    const csvContent = [
      headers.map(escapeCSV).join(','),
      ...rows.map((row) => row.map(escapeCSV).join(',')),
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', fileName);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Summary Export (Overview Page se)
  const handleExportSummary = () => {
    const headers = ['Metric', 'Total Count'];
    const rows = reportCards.map((c) => [c.title, c.count]);
    exportToCSV('overall_report_summary.csv', headers, rows);
  };

  const handleOpenCard = (key) => {
    setActiveReport(key);
    setSearchQuery('');
    setStatusFilter('All');
  };

  const getStatusBadge = (value) => {
    const s = String(value || '').toLowerCase();
    if (s === 'completed' || s === 'done' || s === 'online' || s === 'active') {
      return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    }
    if (s === 'pending' || s === 'in progress') {
      return 'bg-amber-50 text-amber-700 border-amber-200';
    }
    return 'bg-zinc-100 text-zinc-600 border-zinc-200';
  };

  return (
    <>
      <Header />
      <div className="mt-[80px] ml-[90px] mr-[20px] pb-8">
        {/* ================= OVERVIEW PAGE ================= */}
        {!activeReport ? (
          <div className="space-y-6">
            {/* Top Bar */}
            <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-5 rounded-lg border border-zinc-200 shadow-sm">
              <div>
                <h1 className="text-xl font-bold text-zinc-900 flex items-center gap-2">
                  <BarChart3 size={22} className="text-indigo-600" />
                  Reports & Analytics
                </h1>
                <p className="text-sm text-zinc-500 mt-0.5">
                  Click any card below to inspect the full list and export data.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={fetchReportData}
                  className="flex items-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-3.5 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50 transition-colors"
                >
                  <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
                  Refresh
                </button>
                <button
                  type="button"
                  onClick={handleExportSummary}
                  className="flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 transition-colors"
                >
                  <Download size={15} />
                  Export Summary
                </button>
              </div>
            </div>

            {/* KPI Boxes Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-5">
              {reportCards.map((card) => {
                const Icon = card.icon;
                return (
                  <button
                    key={card.key}
                    type="button"
                    onClick={() => handleOpenCard(card.key)}
                    className={`group text-left bg-white p-5 rounded-xl border border-zinc-200 shadow-sm transition-all hover:shadow-md ${card.border}`}
                  >
                    <div className="flex items-center justify-between">
                      <div className={`p-2.5 rounded-lg ${card.bg} ${card.color}`}>
                        <Icon size={22} />
                      </div>
                      <ChevronRight
                        size={18}
                        className="text-zinc-300 group-hover:text-zinc-600 group-hover:translate-x-0.5 transition-all"
                      />
                    </div>
                    <div className="mt-4">
                      <p className="text-sm font-medium text-zinc-500">
                        {card.title}
                      </p>
                      <h2 className="text-3xl font-bold text-zinc-900 mt-1">
                        {loading ? '...' : card.count}
                      </h2>
                      <p className="text-xs text-zinc-400 mt-2">
                        {card.subtitle}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          /* ================= DETAIL LIST PAGE ================= */
          <div className="bg-white rounded-lg border border-zinc-200 shadow-md overflow-hidden">
            {/* Detail Header */}
            <div className="p-5 border-b border-zinc-200 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setActiveReport(null)}
                  className="flex items-center gap-1.5 rounded-lg border border-zinc-300 px-3 py-1.5 text-sm font-medium text-zinc-700 hover:bg-zinc-100 transition-colors"
                >
                  <ArrowLeft size={16} />
                  Back
                </button>
                <div>
                  <h1 className="text-lg font-bold text-zinc-900">
                    {activeMeta.title}
                  </h1>
                  <p className="text-xs text-zinc-500">
                    Showing {activeMeta.rows.length} record
                    {activeMeta.rows.length !== 1 ? 's' : ''}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {/* Search */}
                <div className="relative">
                  <Search
                    size={15}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400"
                  />
                  <input
                    type="text"
                    placeholder="Search records..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-60 rounded-lg border border-zinc-300 bg-zinc-50 py-1.5 pl-9 pr-3 text-sm text-zinc-800 outline-none focus:border-indigo-500 focus:bg-white"
                  />
                </div>

                {/* Status Filter */}
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-1.5 text-sm text-zinc-700 outline-none focus:border-indigo-500"
                >
                  {activeMeta.statuses.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>

                {/* Export CSV */}
                <button
                  type="button"
                  onClick={() =>
                    exportToCSV(
                      activeMeta.fileName,
                      activeMeta.headers,
                      activeMeta.rows
                    )
                  }
                  disabled={activeMeta.rows.length === 0}
                  className="flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-1.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <Download size={15} />
                  Export CSV
                </button>
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-zinc-50 border-b border-zinc-200">
                    {activeMeta.headers.map((head) => (
                      <th
                        key={head}
                        className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-zinc-500"
                      >
                        {head}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {activeMeta.rows.length === 0 ? (
                    <tr>
                      <td
                        colSpan={activeMeta.headers.length}
                        className="py-12 text-center text-sm text-zinc-400"
                      >
                        No records found.
                      </td>
                    </tr>
                  ) : (
                    activeMeta.rows.map((row, rowIdx) => (
                      <tr
                        key={rowIdx}
                        className="hover:bg-zinc-50/80 transition-colors"
                      >
                        {row.map((cell, cellIdx) => {
                          const isLastCol = cellIdx === row.length - 1;
                          return (
                            <td
                              key={cellIdx}
                              className="px-5 py-3.5 text-sm text-zinc-700"
                            >
                              {isLastCol ? (
                                <span
                                  className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${getStatusBadge(
                                    cell
                                  )}`}
                                >
                                  {cell}
                                </span>
                              ) : (
                                <span className={cellIdx === 1 ? 'font-medium text-zinc-900' : ''}>
                                  {cell}
                                </span>
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
      <SideBar />
    </>
  );
};