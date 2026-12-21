import { useState, useMemo, useEffect } from 'react';
import { Header } from '../Header/Header';
import { SideBar } from '../Sidebar/Sidebar';
import {
  Plus,
  Search,
  Filter,
  MoreVertical,
  Eye,
  Pencil,
  Trash2,
  ListTodo,
  X,
  CheckCircle2,
} from 'lucide-react';

const TASK_API = 'http://localhost:8080/tasks';
const PROJECT_API = 'http://localhost:8080/product/all';
const SUBUSER_API = 'http://localhost:8080/subuser/all';

export const SubTaskMange = () => {
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [subusers, setSubusers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [openMenuId, setOpenMenuId] = useState(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [selectedTask, setSelectedTask] = useState(null);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    task_name: '',
    task_description: '',
    project_id: '',
    assign_id: '',
    deadline: '',
    complete_status: 'pending',
    creator_id: 1,
  });

  const getHeaders = () => {
    const token = localStorage.getItem('authToken');
    return {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    };
  };

  const toInputDateTime = (val) => {
    if (!val) return '';
    return String(val).replace(' ', 'T').slice(0, 16);
  };

  const toApiDateTime = (val) => {
    if (!val) return '';
    return val.replace('T', ' ') + (val.length === 16 ? ':00' : '');
  };

  // GET: All tasks
  const fetchTasks = async () => {
    try {
      setLoading(true);
      setError('');

      const res = await fetch(`${TASK_API}/all`, {
        method: 'GET',
        headers: getHeaders(),
      });

      const result = await res.json();
      if (!res.ok) throw new Error(result.message || 'Failed to load tasks');

      setTasks(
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

  // GET: Projects & Subusers for dropdowns + name mapping
  const fetchDropdownData = async () => {
    try {
      const [projRes, subRes] = await Promise.all([
        fetch(PROJECT_API, { method: 'GET', headers: getHeaders() }),
        fetch(SUBUSER_API, { method: 'GET', headers: getHeaders() }),
      ]);

      const projData = await projRes.json();
      const subData = await subRes.json();

      if (projRes.ok) {
        setProjects(
          Array.isArray(projData.data)
            ? projData.data
            : Array.isArray(projData)
            ? projData
            : []
        );
      }
      if (subRes.ok) {
        setSubusers(
          Array.isArray(subData.data)
            ? subData.data
            : Array.isArray(subData)
            ? subData
            : []
        );
      }
    } catch (err) {
      console.error('Failed to load dropdown data:', err);
    }
  };

  useEffect(() => {
    fetchTasks();
    fetchDropdownData();
  }, []);

  // GET: Single task by ID
  const fetchTaskById = async (id) => {
    try {
      const res = await fetch(`${TASK_API}/${id}`, {
        method: 'GET',
        headers: getHeaders(),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || 'Failed to fetch task');
      return result.data || result;
    } catch (err) {
      console.error(err);
      return null;
    }
  };

  const getProjectName = (projectId) => {
    if (!projectId) return '-';
    const found = projects.find((p) => String(p.id) === String(projectId));
    return found ? found.project_name : `Project #${projectId}`;
  };

  const getSubuserName = (assignId) => {
    if (!assignId) return '-';
    const found = subusers.find((u) => String(u.id) === String(assignId));
    if (!found) return `User #${assignId}`;
    return (
      `${found.first_name || ''} ${found.last_name || ''}`.trim() ||
      found.auth_username ||
      found.email
    );
  };

  const filteredTasks = useMemo(() => {
    if (!Array.isArray(tasks) || tasks.length === 0) return [];
    const q = searchQuery.toLowerCase();

    return tasks.filter((t) => {
      const name = (t.task_name || '').toLowerCase();
      const desc = (t.task_description || '').toLowerCase();
      const proj = getProjectName(t.project_id).toLowerCase();
      const user = getSubuserName(t.assign_id).toLowerCase();
      const status = (t.complete_status || '').toLowerCase();

      const matchesSearch =
        name.includes(q) || desc.includes(q) || proj.includes(q) || user.includes(q);
      const matchesStatus =
        statusFilter === 'All' || status === statusFilter.toLowerCase();

      return matchesSearch && matchesStatus;
    });
  }, [tasks, searchQuery, statusFilter, projects, subusers]);

  const handleOpenCreate = () => {
    setEditingTask(null);
    setFormData({
      task_name: '',
      task_description: '',
      project_id: '',
      assign_id: '',
      deadline: '',
      complete_status: 'pending',
      creator_id: 1,
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = async (task) => {
    setOpenMenuId(null);
    const latest = (await fetchTaskById(task.id)) || task;

    setEditingTask(latest);
    setFormData({
      task_name: latest.task_name || '',
      task_description: latest.task_description || '',
      project_id: latest.project_id ?? '',
      assign_id: latest.assign_id ?? '',
      deadline: toInputDateTime(latest.deadline),
      complete_status: latest.complete_status || 'pending',
      creator_id: latest.creator_id ?? 1,
    });
    setIsModalOpen(true);
  };

  const handleOpenDetails = async (task) => {
    setOpenMenuId(null);
    const latest = (await fetchTaskById(task.id)) || task;
    setSelectedTask(latest);
  };

  // POST: Add / PUT: Update task
  const handleSaveTask = async (e) => {
    e.preventDefault();
    if (!formData.task_name.trim()) return;

    try {
      setSaving(true);

      if (editingTask) {
        const updatePayload = {
          task_name: formData.task_name.trim(),
          task_description: formData.task_description.trim(),
          project_id: formData.project_id ? Number(formData.project_id) : '',
          assign_id: formData.assign_id ? Number(formData.assign_id) : '',
          deadline: toApiDateTime(formData.deadline),
          complete_status: formData.complete_status,
        };

        const res = await fetch(`${TASK_API}/update/${editingTask.id}`, {
          method: 'PUT',
          headers: getHeaders(),
          body: JSON.stringify(updatePayload),
        });

        const result = await res.json();
        if (!res.ok) throw new Error(result.message || 'Failed to update task');
      } else {
        const addPayload = {
          task_name: formData.task_name.trim(),
          task_description: formData.task_description.trim(),
          project_id: formData.project_id ? Number(formData.project_id) : '',
          assign_id: formData.assign_id ? Number(formData.assign_id) : '',
          deadline: toApiDateTime(formData.deadline),
          complete_status: formData.complete_status,
          creator_id: Number(formData.creator_id) || 1,
        };

        const res = await fetch(`${TASK_API}/add`, {
          method: 'POST',
          headers: getHeaders(),
          body: JSON.stringify(addPayload),
        });

        const result = await res.json();
        if (!res.ok) throw new Error(result.message || 'Failed to create task');
      }

      setIsModalOpen(false);
      await fetchTasks();
    } catch (err) {
      alert(err.message || 'Action failed');
    } finally {
      setSaving(false);
    }
  };

  // PUT: Quick mark as completed
  const handleMarkCompleted = async (task) => {
    setOpenMenuId(null);
    try {
      const payload = {
        task_name: task.task_name || '',
        task_description: task.task_description || '',
        project_id: task.project_id ?? '',
        assign_id: task.assign_id ?? '',
        deadline: task.deadline || '',
        complete_status: 'completed',
      };

      const res = await fetch(`${TASK_API}/update/${task.id}`, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify(payload),
      });

      const result = await res.json();
      if (!res.ok) throw new Error(result.message || 'Failed to update status');

      await fetchTasks();
    } catch (err) {
      alert(err.message || 'Could not update status');
    }
  };

  // DELETE: Delete task
  const handleDelete = async (id) => {
    setOpenMenuId(null);
    if (!window.confirm('Are you sure you want to delete this task?')) return;

    try {
      const res = await fetch(`${TASK_API}/delete/${id}`, {
        method: 'DELETE',
        headers: getHeaders(),
      });

      const result = await res.json();
      if (!res.ok) throw new Error(result.message || 'Failed to delete task');

      setTasks((prev) => prev.filter((t) => t.id !== id));
    } catch (err) {
      alert(err.message || 'Could not delete task');
    }
  };

  const formatStatusLabel = (status) => {
    if (!status) return 'Pending';
    return status.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
  };

  const getStatusClass = (status) => {
    const s = (status || '').toLowerCase();
    if (s === 'completed' || s === 'complete') return 'bg-emerald-100 text-emerald-700';
    if (s === 'in_progress' || s === 'in progress') return 'bg-blue-100 text-blue-700';
    return 'bg-amber-100 text-amber-700';
  };

  return (
    <>
      <Header />
      <div className="mt-[80px] ml-[90px] mr-[20px] pb-6">
        <div className="w-full min-h-[780px] bg-white rounded-lg shadow-md p-6 flex flex-col gap-5">
          {/* Top Header */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-200 pb-4">
            <div>
              <h1 className="text-xl font-bold text-zinc-900">Task Management</h1>
              <p className="text-sm text-zinc-500">
                Create, edit, assign, filter, and track all your tasks
              </p>
            </div>
            <button
              type="button"
              onClick={handleOpenCreate}
              className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 transition-colors"
            >
              <Plus size={18} />
              Create Task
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
                placeholder="Search by task, project, or assignee..."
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
                <option value="pending">Pending</option>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
            </div>
          </div>

          {/* Tasks Table */}
          <div className="flex-1 rounded-xl border border-zinc-200 overflow-visible">
            <div className="overflow-x-auto overflow-y-visible">
              <table className="w-full text-left text-sm">
                <thead className="bg-zinc-50 border-b border-zinc-200 text-xs uppercase text-zinc-500">
                  <tr>
                    <th className="px-4 py-3 font-semibold w-14">No.</th>
                    <th className="px-4 py-3 font-semibold">Task Name</th>
                    <th className="px-4 py-3 font-semibold">Project</th>
                    <th className="px-4 py-3 font-semibold">Assigned To</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 font-semibold">Deadline</th>
                    <th className="px-4 py-3 font-semibold text-right w-24">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {loading ? (
                    <tr>
                      <td colSpan={7} className="py-16 text-center text-zinc-500 text-sm">
                        Loading tasks...
                      </td>
                    </tr>
                  ) : error ? (
                    <tr>
                      <td colSpan={7} className="py-16 text-center text-rose-500 text-sm">
                        {error}
                      </td>
                    </tr>
                  ) : filteredTasks.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-16 text-center text-zinc-400">
                        <ListTodo size={40} className="mx-auto mb-2 opacity-60" />
                        <p className="text-sm font-medium">No tasks found</p>
                      </td>
                    </tr>
                  ) : (
                    filteredTasks.map((task, index) => (
                      <tr key={task.id} className="hover:bg-zinc-50">
                        <td className="px-4 py-3 font-medium text-zinc-500">{index + 1}</td>
                        <td className="px-4 py-3 font-semibold text-zinc-800">
                          {task.task_name || '-'}
                        </td>
                        <td className="px-4 py-3 text-zinc-600">
                          {getProjectName(task.project_id)}
                        </td>
                        <td className="px-4 py-3 text-zinc-600">
                          {getSubuserName(task.assign_id)}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${getStatusClass(
                              task.complete_status
                            )}`}
                          >
                            {formatStatusLabel(task.complete_status)}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-zinc-600">{task.deadline || '-'}</td>
                        <td className="px-4 py-3 text-right relative">
                          <button
                            type="button"
                            onClick={() =>
                              setOpenMenuId(openMenuId === task.id ? null : task.id)
                            }
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-zinc-500 hover:bg-zinc-200/70 hover:text-zinc-900"
                            aria-label="Actions"
                          >
                            <MoreVertical size={18} />
                          </button>

                          {openMenuId === task.id && (
                            <div className="absolute right-4 top-12 z-30 w-44 rounded-lg border border-zinc-200 bg-white py-1.5 shadow-lg text-left">
                              <button
                                type="button"
                                onClick={() => handleOpenDetails(task)}
                                className="flex w-full items-center gap-2.5 px-3 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-100"
                              >
                                <Eye size={14} /> View Details
                              </button>
                              {task.complete_status !== 'completed' && (
                                <button
                                  type="button"
                                  onClick={() => handleMarkCompleted(task)}
                                  className="flex w-full items-center gap-2.5 px-3 py-2 text-xs font-medium text-emerald-700 hover:bg-emerald-50"
                                >
                                  <CheckCircle2 size={14} /> Mark Completed
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => handleOpenEdit(task)}
                                className="flex w-full items-center gap-2.5 px-3 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-100"
                              >
                                <Pencil size={14} /> Edit
                              </button>
                              <div className="my-1 border-t border-zinc-100" />
                              <button
                                type="button"
                                onClick={() => handleDelete(task.id)}
                                className="flex w-full items-center gap-2.5 px-3 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50"
                              >
                                <Trash2 size={14} /> Delete
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Create / Edit Task Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-zinc-900">
                {editingTask ? 'Edit Task' : 'Create Task'}
              </h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="text-zinc-400 hover:text-zinc-700"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveTask} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-zinc-600 mb-1">
                  Task Name
                </label>
                <input
                  type="text"
                  required
                  value={formData.task_name}
                  onChange={(e) =>
                    setFormData({ ...formData, task_name: e.target.value })
                  }
                  className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-zinc-600 mb-1">
                    Project
                  </label>
                  <select
                    value={formData.project_id}
                    onChange={(e) =>
                      setFormData({ ...formData, project_id: e.target.value })
                    }
                    className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                  >
                    <option value="">-- Select Project --</option>
                    {projects.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.project_name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-600 mb-1">
                    Assign To
                  </label>
                  <select
                    value={formData.assign_id}
                    onChange={(e) =>
                      setFormData({ ...formData, assign_id: e.target.value })
                    }
                    className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                  >
                    <option value="">-- Select Subuser --</option>
                    {subusers
                      .filter((u) => !u.delete_status && !u.suspend_status)
                      .map((u) => (
                        <option key={u.id} value={u.id}>
                          {`${u.first_name || ''} ${u.last_name || ''}`.trim() ||
                            u.auth_username}
                        </option>
                      ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-zinc-600 mb-1">
                    Status
                  </label>
                  <select
                    value={formData.complete_status}
                    onChange={(e) =>
                      setFormData({ ...formData, complete_status: e.target.value })
                    }
                    className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                  >
                    <option value="pending">Pending</option>
                    <option value="in_progress">In Progress</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-600 mb-1">
                    Deadline
                  </label>
                  <input
                    type="datetime-local"
                    value={formData.deadline}
                    onChange={(e) =>
                      setFormData({ ...formData, deadline: e.target.value })
                    }
                    className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-600 mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={formData.task_description}
                  onChange={(e) =>
                    setFormData({ ...formData, task_description: e.target.value })
                  }
                  className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 resize-none"
                />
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
                  {saving ? 'Saving...' : editingTask ? 'Save Changes' : 'Create Task'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Task Details Modal */}
      {selectedTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-zinc-900">Task Details</h2>
              <button
                type="button"
                onClick={() => setSelectedTask(null)}
                className="text-zinc-400 hover:text-zinc-700"
              >
                <X size={20} />
              </button>
            </div>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between gap-4">
                <span className="text-zinc-500">Task Name</span>
                <span className="font-semibold text-zinc-800 text-right">
                  {selectedTask.task_name || '-'}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-zinc-500">Project</span>
                <span className="font-medium text-zinc-800">
                  {getProjectName(selectedTask.project_id)}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-zinc-500">Assigned To</span>
                <span className="font-medium text-zinc-800">
                  {getSubuserName(selectedTask.assign_id)}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-zinc-500">Status</span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${getStatusClass(
                    selectedTask.complete_status
                  )}`}
                >
                  {formatStatusLabel(selectedTask.complete_status)}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-zinc-500">Deadline</span>
                <span className="font-medium text-zinc-800">
                  {selectedTask.deadline || '-'}
                </span>
              </div>
              <div className="pt-2 border-t border-zinc-100">
                <span className="block text-zinc-500 mb-1">Description</span>
                <p className="text-zinc-700 leading-relaxed">
                  {selectedTask.task_description || 'No description provided.'}
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-6">
              <button
                type="button"
                onClick={() => {
                  const task = selectedTask;
                  setSelectedTask(null);
                  handleOpenEdit(task);
                }}
                className="flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
              >
                <Pencil size={15} />
                Edit Task
              </button>
            </div>
          </div>
        </div>
      )}

      <SideBar />
    </>
  );
};