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
  FolderOpen,
  X,
} from 'lucide-react';

const API_BASE = 'http://localhost:8080/product';
const SUBUSER_API = 'http://localhost:8080/subuser/all';
const TASK_ADD_API = 'http://localhost:8080/tasks/add';

export const SubProjects = () => {
  const [projects, setProjects] = useState([]);
  const [subusers, setSubusers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [openMenuId, setOpenMenuId] = useState(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [selectedProject, setSelectedProject] = useState(null);
  const [saving, setSaving] = useState(false);

  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [taskSaving, setTaskSaving] = useState(false);
  const [taskForm, setTaskForm] = useState({
    project_id: '',
    project_name: '',
    task_name: '',
    task_description: '',
    assign_id: '',
    deadline: '',
    complete_status: 'pending',
    creator_id: 1,
  });

  const [formData, setFormData] = useState({
    project_name: '',
    project_description: '',
    user_id: 1,
    creator_id: 1,
    deadline: '',
    complete_status: 'pending',
  });

  const getHeaders = () => {
    const token = localStorage.getItem('authToken');
    return {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    };
  };

  // Convert "2026-12-30 18:00:00" <-> "2026-12-30T18:00" for datetime-local input
  const toInputDateTime = (val) => {
    if (!val) return '';
    return String(val).replace(' ', 'T').slice(0, 16);
  };

  const toApiDateTime = (val) => {
    if (!val) return '';
    return val.replace('T', ' ') + (val.length === 16 ? ':00' : '');
  };

  // GET: All projects
  const fetchProjects = async () => {
    try {
      setLoading(true);
      setError('');

      const res = await fetch(`${API_BASE}/all`, {
        method: 'GET',
        headers: getHeaders(),
      });

      const result = await res.json();
      if (!res.ok) throw new Error(result.message || 'Failed to load projects');

      setProjects(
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

  // GET: All subusers (for task assignment dropdown)
  const fetchSubusers = async () => {
    try {
      const res = await fetch(SUBUSER_API, {
        method: 'GET',
        headers: getHeaders(),
      });
      const result = await res.json();
      if (res.ok) {
        setSubusers(
          Array.isArray(result.data)
            ? result.data
            : Array.isArray(result)
            ? result
            : []
        );
      }
    } catch (err) {
      console.error('Failed to load subusers:', err);
    }
  };

  useEffect(() => {
    fetchProjects();
    fetchSubusers();
  }, []);

  // GET: Single project by ID
  const fetchProjectById = async (id) => {
    try {
      const res = await fetch(`${API_BASE}/${id}`, {
        method: 'GET',
        headers: getHeaders(),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || 'Failed to fetch project details');
      return result.data || result;
    } catch (err) {
      console.error(err);
      return null;
    }
  };

  const filteredProjects = useMemo(() => {
    if (!Array.isArray(projects) || projects.length === 0) return [];

    const q = searchQuery.toLowerCase();
    return projects.filter((p) => {
      const name = (p.project_name || '').toLowerCase();
      const desc = (p.project_description || '').toLowerCase();
      const status = (p.complete_status || '').toLowerCase();

      const matchesSearch = name.includes(q) || desc.includes(q);
      const matchesStatus =
        statusFilter === 'All' || status === statusFilter.toLowerCase();

      return matchesSearch && matchesStatus;
    });
  }, [projects, searchQuery, statusFilter]);

  const handleOpenCreate = () => {
    setEditingProject(null);
    setFormData({
      project_name: '',
      project_description: '',
      user_id: 1,
      creator_id: 1,
      deadline: '',
      complete_status: 'pending',
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = async (project) => {
    setOpenMenuId(null);
    const latest = (await fetchProjectById(project.id)) || project;

    setEditingProject(latest);
    setFormData({
      project_name: latest.project_name || '',
      project_description: latest.project_description || '',
      user_id: latest.user_id ?? 1,
      creator_id: latest.creator_id ?? 1,
      deadline: toInputDateTime(latest.deadline),
      complete_status: latest.complete_status || 'pending',
    });
    setIsModalOpen(true);
  };

  const handleOpenDetails = async (project) => {
    setOpenMenuId(null);
    const latest = (await fetchProjectById(project.id)) || project;
    setSelectedProject(latest);
  };

  // Open Create Task Modal for a clicked project
  const handleOpenAddTask = (project) => {
    setOpenMenuId(null);
    setTaskForm({
      project_id: project.id,
      project_name: project.project_name || '',
      task_name: '',
      task_description: '',
      assign_id: '',
      deadline: '',
      complete_status: 'pending',
      creator_id: 1,
    });
    setIsTaskModalOpen(true);
  };

  // POST: Create & Assign Task using exact /tasks/add payload
  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!taskForm.task_name.trim()) return;

    try {
      setTaskSaving(true);

      const payload = {
        task_name: taskForm.task_name.trim(),
        task_description: taskForm.task_description.trim(),
        project_id: taskForm.project_id ? Number(taskForm.project_id) : '',
        assign_id: taskForm.assign_id ? Number(taskForm.assign_id) : '',
        deadline: toApiDateTime(taskForm.deadline),
        complete_status: taskForm.complete_status || 'pending',
        creator_id: Number(taskForm.creator_id) || 1,
      };

      const res = await fetch(TASK_ADD_API, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(payload),
      });

      const result = await res.json();
      if (!res.ok) throw new Error(result.message || 'Failed to create task');

      setIsTaskModalOpen(false);
      alert('Task created and assigned successfully!');
    } catch (err) {
      alert(err.message || 'Could not create task');
    } finally {
      setTaskSaving(false);
    }
  };

  // POST: Add / PUT: Update project
  const handleSaveProject = async (e) => {
    e.preventDefault();
    if (!formData.project_name.trim()) return;

    try {
      setSaving(true);

      if (editingProject) {
        const updatePayload = {
          project_name: formData.project_name.trim(),
          project_description: formData.project_description.trim(),
          deadline: toApiDateTime(formData.deadline),
          complete_status: formData.complete_status,
        };

        const res = await fetch(`${API_BASE}/update/${editingProject.id}`, {
          method: 'PUT',
          headers: getHeaders(),
          body: JSON.stringify(updatePayload),
        });

        const result = await res.json();
        if (!res.ok) throw new Error(result.message || 'Failed to update project');
      } else {
        const addPayload = {
          project_name: formData.project_name.trim(),
          project_description: formData.project_description.trim(),
          user_id: Number(formData.user_id) || 1,
          deadline: toApiDateTime(formData.deadline),
          complete_status: formData.complete_status,
          creator_id: Number(formData.creator_id) || 1,
        };

        const res = await fetch(`${API_BASE}/add`, {
          method: 'POST',
          headers: getHeaders(),
          body: JSON.stringify(addPayload),
        });

        const result = await res.json();
        if (!res.ok) throw new Error(result.message || 'Failed to create project');
      }

      setIsModalOpen(false);
      await fetchProjects();
    } catch (err) {
      alert(err.message || 'Action failed');
    } finally {
      setSaving(false);
    }
  };

  // DELETE: Delete project
  const handleDelete = async (id) => {
    setOpenMenuId(null);
    if (!window.confirm('Are you sure you want to delete this project?')) return;

    try {
      const res = await fetch(`${API_BASE}/delete/${id}`, {
        method: 'DELETE',
        headers: getHeaders(),
      });

      const result = await res.json();
      if (!res.ok) throw new Error(result.message || 'Failed to delete project');

      setProjects((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      alert(err.message || 'Could not delete project');
    }
  };

  const handleViewTasks = (project) => {
    setOpenMenuId(null);
    console.log('View tasks for:', project.project_name);
  };

  const formatStatusLabel = (status) => {
    if (!status) return 'Pending';
    return status
      .replace(/_/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase());
  };

  const getStatusClass = (status) => {
    const s = (status || '').toLowerCase();
    if (s === 'completed' || s === 'complete') return 'bg-emerald-100 text-emerald-700';
    if (s === 'in_progress' || s === 'in progress') return 'bg-blue-100 text-blue-700';
    if (s === 'active') return 'bg-indigo-100 text-indigo-700';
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
              <h1 className="text-xl font-bold text-zinc-900">Projects</h1>
              <p className="text-sm text-zinc-500">
                Manage, filter, and click any project to add &amp; assign tasks
              </p>
            </div>
            <button
              type="button"
              onClick={handleOpenCreate}
              className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 transition-colors"
            >
              <Plus size={18} />
              Create Project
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
                placeholder="Search project by name or description..."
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

          {/* Projects Table */}
          <div className="flex-1 rounded-xl border border-zinc-200 overflow-visible">
            <div className="overflow-x-auto overflow-y-visible">
              <table className="w-full text-left text-sm">
                <thead className="bg-zinc-50 border-b border-zinc-200 text-xs uppercase text-zinc-500">
                  <tr>
                    <th className="px-4 py-3 font-semibold w-14">No.</th>
                    <th className="px-4 py-3 font-semibold">Project Name</th>
                    <th className="px-4 py-3 font-semibold">Description</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 font-semibold">User ID</th>
                    <th className="px-4 py-3 font-semibold">Deadline</th>
                    <th className="px-4 py-3 font-semibold text-right w-24">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {loading ? (
                    <tr>
                      <td colSpan={7} className="py-16 text-center text-zinc-500 text-sm">
                        Loading projects...
                      </td>
                    </tr>
                  ) : error ? (
                    <tr>
                      <td colSpan={7} className="py-16 text-center text-rose-500 text-sm">
                        {error}
                      </td>
                    </tr>
                  ) : filteredProjects.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-16 text-center text-zinc-400">
                        <FolderOpen size={40} className="mx-auto mb-2 opacity-60" />
                        <p className="text-sm font-medium">No projects found</p>
                      </td>
                    </tr>
                  ) : (
                    filteredProjects.map((project, index) => (
                      <tr key={project.id} className="hover:bg-zinc-50">
                        <td className="px-4 py-3 font-medium text-zinc-500">{index + 1}</td>
                        <td
                          onClick={() => handleOpenAddTask(project)}
                          className="px-4 py-3 font-semibold text-indigo-600 hover:text-indigo-800 hover:underline cursor-pointer"
                          title="Click to add task for this project"
                        >
                          {project.project_name || '-'}
                        </td>
                        <td className="px-4 py-3 text-zinc-600 max-w-xs truncate">
                          {project.project_description || '-'}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${getStatusClass(
                              project.complete_status
                            )}`}
                          >
                            {formatStatusLabel(project.complete_status)}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-zinc-600">
                          {project.user_id ?? '-'}
                        </td>
                        <td className="px-4 py-3 text-zinc-600">
                          {project.deadline || '-'}
                        </td>
                        <td className="px-4 py-3 text-right relative">
                          <button
                            type="button"
                            onClick={() =>
                              setOpenMenuId(openMenuId === project.id ? null : project.id)
                            }
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-zinc-500 hover:bg-zinc-200/70 hover:text-zinc-900"
                            aria-label="Actions"
                          >
                            <MoreVertical size={18} />
                          </button>

                          {openMenuId === project.id && (
                            <div className="absolute right-4 top-12 z-30 w-44 rounded-lg border border-zinc-200 bg-white py-1.5 shadow-lg text-left">
                              <button
                                type="button"
                                onClick={() => handleOpenAddTask(project)}
                                className="flex w-full items-center gap-2.5 px-3 py-2 text-xs font-medium text-indigo-700 hover:bg-indigo-50"
                              >
                                <Plus size={14} /> Add Task
                              </button>
                              <button
                                type="button"
                                onClick={() => handleOpenDetails(project)}
                                className="flex w-full items-center gap-2.5 px-3 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-100"
                              >
                                <Eye size={14} /> View More Details
                              </button>
                              <button
                                type="button"
                                onClick={() => handleViewTasks(project)}
                                className="flex w-full items-center gap-2.5 px-3 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-100"
                              >
                                <ListTodo size={14} /> View Tasks
                              </button>
                              <button
                                type="button"
                                onClick={() => handleOpenEdit(project)}
                                className="flex w-full items-center gap-2.5 px-3 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-100"
                              >
                                <Pencil size={14} /> Edit
                              </button>
                              <div className="my-1 border-t border-zinc-100" />
                              <button
                                type="button"
                                onClick={() => handleDelete(project.id)}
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

      {/* Create / Edit Project Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-zinc-900">
                {editingProject ? 'Edit Project' : 'Create Project'}
              </h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="text-zinc-400 hover:text-zinc-700"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveProject} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-zinc-600 mb-1">
                  Project Name
                </label>
                <input
                  type="text"
                  required
                  value={formData.project_name}
                  onChange={(e) =>
                    setFormData({ ...formData, project_name: e.target.value })
                  }
                  className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-600 mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={formData.project_description}
                  onChange={(e) =>
                    setFormData({ ...formData, project_description: e.target.value })
                  }
                  className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 resize-none"
                />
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
                  {saving ? 'Saving...' : editingProject ? 'Save Changes' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create & Assign Task Modal */}
      {isTaskModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4 border-b border-zinc-100 pb-3">
              <div>
                <h2 className="text-lg font-bold text-zinc-900">Create Task</h2>
                <p className="text-xs text-indigo-600 font-medium">
                  Project: {taskForm.project_name} (ID: {taskForm.project_id})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsTaskModalOpen(false)}
                className="text-zinc-400 hover:text-zinc-700"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateTask} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-zinc-600 mb-1">
                  Task Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="Enter task name..."
                  value={taskForm.task_name}
                  onChange={(e) =>
                    setTaskForm({ ...taskForm, task_name: e.target.value })
                  }
                  className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-600 mb-1">
                  Assign To Subuser
                </label>
                <select
                  required
                  value={taskForm.assign_id}
                  onChange={(e) =>
                    setTaskForm({ ...taskForm, assign_id: e.target.value })
                  }
                  className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                >
                  <option value="">-- Select Subuser --</option>
                  {subusers
                    .filter((u) => !u.delete_status && !u.suspend_status)
                    .map((u) => (
                      <option key={u.id} value={u.id}>
                        {`${u.first_name || ''} ${u.last_name || ''}`.trim() ||
                          u.auth_username}{' '}
                        ({u.email})
                      </option>
                    ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-zinc-600 mb-1">
                    Status
                  </label>
                  <select
                    value={taskForm.complete_status}
                    onChange={(e) =>
                      setTaskForm({ ...taskForm, complete_status: e.target.value })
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
                    value={taskForm.deadline}
                    onChange={(e) =>
                      setTaskForm({ ...taskForm, deadline: e.target.value })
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
                  placeholder="Task details..."
                  value={taskForm.task_description}
                  onChange={(e) =>
                    setTaskForm({ ...taskForm, task_description: e.target.value })
                  }
                  className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 resize-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsTaskModalOpen(false)}
                  className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={taskSaving}
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
                >
                  {taskSaving ? 'Adding...' : 'Add & Assign Task'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View More Details Modal */}
      {selectedProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-zinc-900">Project Details</h2>
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                className="text-zinc-400 hover:text-zinc-700"
              >
                <X size={20} />
              </button>
            </div>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between gap-4">
                <span className="text-zinc-500">Project Name</span>
                <span className="font-semibold text-zinc-800 text-right">
                  {selectedProject.project_name || '-'}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-zinc-500">Status</span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${getStatusClass(
                    selectedProject.complete_status
                  )}`}
                >
                  {formatStatusLabel(selectedProject.complete_status)}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-zinc-500">User ID</span>
                <span className="font-medium text-zinc-800">
                  {selectedProject.user_id ?? '-'}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-zinc-500">Creator ID</span>
                <span className="font-medium text-zinc-800">
                  {selectedProject.creator_id ?? '-'}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-zinc-500">Deadline</span>
                <span className="font-medium text-zinc-800">
                  {selectedProject.deadline || '-'}
                </span>
              </div>
              <div className="pt-2 border-t border-zinc-100">
                <span className="block text-zinc-500 mb-1">Description</span>
                <p className="text-zinc-700 leading-relaxed">
                  {selectedProject.project_description || 'No description provided.'}
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-6">
              <button
                type="button"
                onClick={() => {
                  const proj = selectedProject;
                  setSelectedProject(null);
                  handleOpenAddTask(proj);
                }}
                className="flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-4 py-2 text-sm font-medium text-indigo-700 hover:bg-indigo-100"
              >
                <Plus size={16} />
                Add Task
              </button>
              <button
                type="button"
                onClick={() => {
                  const proj = selectedProject;
                  setSelectedProject(null);
                  handleViewTasks(proj);
                }}
                className="flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
              >
                <ListTodo size={16} />
                View Tasks
              </button>
            </div>
          </div>
        </div>
      )}

      <SideBar />
    </>
  );
};