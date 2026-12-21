import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Header } from '../Header/Header';
import { SideBar } from '../Sidebar/Sidebar';
import {
  Briefcase,
  CheckCircle2,
  Clock,
  FolderOpen,
  ListTodo,
  Users,
  ArrowRight,
  CalendarClock,
} from 'lucide-react';

const PROJECT_API = 'http://localhost:8080/product/all';
const TASK_API = 'http://localhost:8080/tasks/all';
const SUBUSER_API = 'http://localhost:8080/subuser/all';

export const SubUserDashboard = () => {
  const navigate = useNavigate();

  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const getHeaders = () => {
    const token = localStorage.getItem('authToken');
    return {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    };
  };

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        setError('');

        const headers = getHeaders();
        const [projRes, taskRes, subRes] = await Promise.all([
          fetch(PROJECT_API, { method: 'GET', headers }),
          fetch(TASK_API, { method: 'GET', headers }),
          fetch(SUBUSER_API, { method: 'GET', headers }),
        ]);

        const [projData, taskData, subData] = await Promise.all([
          projRes.json(),
          taskRes.json(),
          subRes.json(),
        ]);

        if (!projRes.ok) throw new Error(projData.message || 'Failed to load projects');
        if (!taskRes.ok) throw new Error(taskData.message || 'Failed to load tasks');
        if (!subRes.ok) throw new Error(subData.message || 'Failed to load subusers');

        setProjects(
          Array.isArray(projData.data)
            ? projData.data
            : Array.isArray(projData)
            ? projData
            : []
        );
        setTasks(
          Array.isArray(taskData.data)
            ? taskData.data
            : Array.isArray(taskData)
            ? taskData
            : []
        );
        const rawUsers = Array.isArray(subData.data)
          ? subData.data
          : Array.isArray(subData)
          ? subData
          : [];
        setEmployees(rawUsers.filter((u) => !u.delete_status));
      } catch (err) {
        setError(err.message || 'Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  // Normalize backend task status
  const normalizeStatus = (status) => {
    const s = (status || '').toLowerCase();
    if (s === 'completed' || s === 'complete') return 'Completed';
    if (s === 'in_progress' || s === 'in progress' || s === 'working') return 'Working';
    return 'Pending';
  };

  // Compute task stats for each project
  const projectSummaries = useMemo(() => {
    return projects.map((project) => {
      const projTasks = tasks.filter(
        (t) => String(t.project_id) === String(project.id)
      );

      let pending = 0;
      let working = 0;
      let completed = 0;

      projTasks.forEach((t) => {
        const st = normalizeStatus(t.complete_status);
        if (st === 'Completed') completed += 1;
        else if (st === 'Working') working += 1;
        else pending += 1;
      });

      return {
        ...project,
        pending,
        working,
        completed,
      };
    });
  }, [projects, tasks]);

  // Top 5 tasks (prioritizing Working & Pending first)
  const topFiveTasks = useMemo(() => {
    const getProjectName = (projectId) => {
      if (!projectId) return 'My Task';
      const found = projects.find((p) => String(p.id) === String(projectId));
      return found ? found.project_name : `Project #${projectId}`;
    };

    return tasks.slice(0, 5).map((t) => ({
      id: t.id,
      title: t.task_name || 'Untitled Task',
      project: getProjectName(t.project_id),
      status: normalizeStatus(t.complete_status),
    }));
  }, [tasks, projects]);

  const totalPending = projectSummaries.reduce((sum, p) => sum + p.pending, 0);
  const totalWorking = projectSummaries.reduce((sum, p) => sum + p.working, 0);
  const totalCompleted = projectSummaries.reduce((sum, p) => sum + p.completed, 0);

  const getStatusBadge = (status) => {
    if (status === 'Working') return 'bg-blue-100 text-blue-700';
    if (status === 'Completed') return 'bg-emerald-100 text-emerald-700';
    return 'bg-amber-100 text-amber-700';
  };

  const getEmpDot = (isOnline, isBlocked) => {
    if (isBlocked) return 'bg-rose-500';
    if (isOnline) return 'bg-emerald-500';
    return 'bg-zinc-400';
  };

  const getFullName = (u) =>
    `${u.first_name || ''} ${u.last_name || ''}`.trim() || u.auth_username || 'User';

  return (
    <>
      <Header />
      <div className="mt-[80px] ml-[90px] mr-[20px] pb-6">
        <div className="w-full min-h-[780px] bg-white rounded-lg shadow-md p-6 flex flex-col gap-6">
          {/* Top Bar with Check Today Board Button */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-200 pb-4">
            <div>
              <h1 className="text-xl font-bold text-zinc-900">User Dashboard</h1>
              <p className="text-sm text-zinc-500">
                Overview of active projects, tasks, and team
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/user/tasksmangment')}
              className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 transition-colors"
            >
              <CalendarClock size={18} />
              Check Today Board
              <ArrowRight size={16} />
            </button>
          </div>

          {error && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </div>
          )}

          {loading ? (
            <div className="flex-1 flex items-center justify-center py-20 text-sm text-zinc-500">
              Loading dashboard data...
            </div>
          ) : (
            <>
              {/* Top 3 Lists Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* 1. Active Projects List */}
                <div className="rounded-xl border border-zinc-200 p-4 flex flex-col">
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="flex items-center gap-2 text-sm font-semibold text-zinc-800">
                      <Briefcase size={17} className="text-indigo-600" />
                      Active Projects
                    </h2>
                    <span className="text-xs font-medium bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-full">
                      {projectSummaries.length}
                    </span>
                  </div>

                  {projectSummaries.length === 0 ? (
                    <div className="flex-1 flex flex-col items-center justify-center py-10 text-zinc-400">
                      <FolderOpen size={36} className="mb-2 opacity-60" />
                      <p className="text-sm font-medium">No active projects</p>
                      <p className="text-xs">Create a project to see it here</p>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {projectSummaries.slice(0, 5).map((project) => (
                        <div
                          key={project.id}
                          onClick={() => navigate('/user/projects')}
                          className="flex items-center justify-between rounded-lg bg-zinc-50 px-3 py-2.5 hover:bg-zinc-100 transition-colors cursor-pointer"
                        >
                          <div className="min-w-0 pr-2">
                            <p className="text-sm font-medium text-zinc-800 truncate">
                              {project.project_name || 'Untitled Project'}
                            </p>
                            <p className="text-xs text-zinc-500 truncate">
                              {project.project_description || 'No description'}
                            </p>
                          </div>
                          <span className="shrink-0 text-xs font-medium text-zinc-600 bg-white border border-zinc-200 px-2 py-1 rounded-md">
                            {project.pending + project.working} left
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* 2. Today's Top 5 Tasks */}
                <div className="rounded-xl border border-zinc-200 p-4 flex flex-col">
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="flex items-center gap-2 text-sm font-semibold text-zinc-800">
                      <ListTodo size={17} className="text-indigo-600" />
                      Today&apos;s Top 5 Tasks
                    </h2>
                    <span className="text-xs text-zinc-500">Top 5</span>
                  </div>

                  {topFiveTasks.length === 0 ? (
                    <div className="flex-1 flex flex-col items-center justify-center py-10 text-zinc-400">
                      <Clock size={36} className="mb-2 opacity-60" />
                      <p className="text-sm font-medium">No tasks yet</p>
                      <p className="text-xs">No tasks scheduled for today</p>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {topFiveTasks.map((task) => (
                        <div
                          key={task.id}
                          onClick={() => navigate('/user/tasksmangment')}
                          className="flex items-center justify-between gap-2 rounded-lg bg-zinc-50 px-3 py-2.5 hover:bg-zinc-100 transition-colors cursor-pointer"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-zinc-800 truncate">
                              {task.title}
                            </p>
                            <p className="text-xs text-zinc-500 truncate">
                              {task.project}
                            </p>
                          </div>
                          <span
                            className={`shrink-0 text-[11px] font-semibold px-2 py-0.5 rounded-full ${getStatusBadge(
                              task.status
                            )}`}
                          >
                            {task.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* 3. Team / Employees List (5-6) */}
                <div className="rounded-xl border border-zinc-200 p-4 flex flex-col">
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="flex items-center gap-2 text-sm font-semibold text-zinc-800">
                      <Users size={17} className="text-indigo-600" />
                      Employees
                    </h2>
                    <span className="text-xs font-medium bg-zinc-100 text-zinc-600 px-2 py-0.5 rounded-full">
                      {employees.length}
                    </span>
                  </div>

                  {employees.length === 0 ? (
                    <div className="flex-1 flex flex-col items-center justify-center py-10 text-zinc-400">
                      <Users size={36} className="mb-2 opacity-60" />
                      <p className="text-sm font-medium">No subusers found</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {employees.slice(0, 6).map((emp) => {
                        const fullName = getFullName(emp);
                        const initials = fullName
                          .split(' ')
                          .map((n) => n[0])
                          .join('')
                          .slice(0, 2)
                          .toUpperCase();
                        const statusLabel = emp.suspend_status
                          ? 'Blocked'
                          : emp.online_status
                          ? 'Online'
                          : 'Offline';

                        return (
                          <div
                            key={emp.id}
                            onClick={() => navigate('/user/SubUser')}
                            className="flex items-center justify-between rounded-lg bg-zinc-50 px-3 py-2 hover:bg-zinc-100 transition-colors cursor-pointer"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700">
                                {initials || '?'}
                              </div>
                              <div className="min-w-0">
                                <p className="text-sm font-medium text-zinc-800 leading-tight truncate">
                                  {fullName}
                                </p>
                                <p className="text-xs text-zinc-500 truncate">
                                  {emp.auth_username || emp.email}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <span
                                className={`h-2 w-2 rounded-full ${getEmpDot(
                                  emp.online_status,
                                  emp.suspend_status
                                )}`}
                              />
                              <span className="text-xs text-zinc-500">
                                {statusLabel}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              {/* Bottom Project Task Table + Visual Bar Chart */}
              <div className="rounded-xl border border-zinc-200 overflow-hidden">
                <div className="px-4 py-3 bg-zinc-50 border-b border-zinc-200 flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-zinc-800">
                    Project Task Summary
                  </h2>
                  <span className="text-xs text-zinc-500">
                    Pending • Working • Completed
                  </span>
                </div>

                {projectSummaries.length === 0 ? (
                  <div className="py-10 text-center text-sm text-zinc-400">
                    No project data available
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-white border-b border-zinc-200 text-xs uppercase text-zinc-500">
                        <tr>
                          <th className="px-4 py-3 font-semibold">Project Name</th>
                          <th className="px-4 py-3 font-semibold text-center">
                            Pending Tasks
                          </th>
                          <th className="px-4 py-3 font-semibold text-center">
                            Current Working
                          </th>
                          <th className="px-4 py-3 font-semibold text-center">
                            Completed Tasks
                          </th>
                          <th className="px-4 py-3 font-semibold w-48">
                            Progress Chart
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-100">
                        {projectSummaries.map((p) => {
                          const total = p.pending + p.working + p.completed || 1;
                          const compPct = (p.completed / total) * 100;
                          const workPct = (p.working / total) * 100;
                          const pendPct = (p.pending / total) * 100;

                          return (
                            <tr key={p.id} className="hover:bg-zinc-50">
                              <td className="px-4 py-3 font-medium text-zinc-800">
                                {p.project_name || 'Untitled Project'}
                              </td>
                              <td className="px-4 py-3 text-center">
                                <span className="inline-flex min-w-[28px] justify-center rounded-md bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-700">
                                  {p.pending}
                                </span>
                              </td>
                              <td className="px-4 py-3 text-center">
                                <span className="inline-flex min-w-[28px] justify-center rounded-md bg-blue-100 px-2 py-0.5 text-xs font-semibold text-blue-700">
                                  {p.working}
                                </span>
                              </td>
                              <td className="px-4 py-3 text-center">
                                <span className="inline-flex min-w-[28px] justify-center rounded-md bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-700">
                                  {p.completed}
                                </span>
                              </td>
                              <td className="px-4 py-3">
                                <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-zinc-100">
                                  <div
                                    style={{ width: `${compPct}%` }}
                                    className="bg-emerald-500"
                                    title={`Completed: ${p.completed}`}
                                  />
                                  <div
                                    style={{ width: `${workPct}%` }}
                                    className="bg-blue-500"
                                    title={`Working: ${p.working}`}
                                  />
                                  <div
                                    style={{ width: `${pendPct}%` }}
                                    className="bg-amber-400"
                                    title={`Pending: ${p.pending}`}
                                  />
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                      <tfoot className="bg-zinc-50 border-t border-zinc-200 font-semibold text-zinc-800">
                        <tr>
                          <td className="px-4 py-3">Total Tasks</td>
                          <td className="px-4 py-3 text-center text-amber-700">
                            {totalPending}
                          </td>
                          <td className="px-4 py-3 text-center text-blue-700">
                            {totalWorking}
                          </td>
                          <td className="px-4 py-3 text-center text-emerald-700">
                            {totalCompleted}
                          </td>
                          <td className="px-4 py-3 text-xs text-zinc-500 font-normal flex items-center gap-1">
                            <CheckCircle2 size={14} className="text-emerald-600" />
                            Overall: {totalPending + totalWorking + totalCompleted}{' '}
                            tasks
                          </td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                )}
              </div>    
            </>
          )}
        </div>
      </div>
      <SideBar />
    </>
  );
};