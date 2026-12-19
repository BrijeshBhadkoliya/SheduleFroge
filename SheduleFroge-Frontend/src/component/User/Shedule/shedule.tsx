import { useState, useMemo, useEffect } from 'react';
import { Header } from '../Header/Header';
import { SideBar } from '../Sidebar/Sidebar';
import {
  Search,
  Calendar,
  CheckCircle2,
  XCircle,
  Clock,
  Users,
  X,
} from 'lucide-react';

const SUBUSER_API = 'http://localhost:8080/subuser/all';
const ROLE_API = 'http://localhost:8080/role/all';

// Dates including Today (2026-12-18)
const DATES = [
  { date: '2026-12-11', label: '11', day: 'Fri', isWeekend: false },
  { date: '2026-12-12', label: '12', day: 'Sat', isWeekend: true },
  { date: '2026-12-13', label: '13', day: 'Sun', isWeekend: true },
  { date: '2026-12-14', label: '14', day: 'Mon', isWeekend: false },
  { date: '2026-12-15', label: '15', day: 'Tue', isWeekend: false },
  { date: '2026-12-16', label: '16', day: 'Wed', isWeekend: false },
  { date: '2026-12-17', label: '17', day: 'Thu', isWeekend: false },
  { date: '2026-12-18', label: '18', day: 'Fri', isWeekend: false },
];

const TODAY_KEY = '2026-12-18';

const DUMMY_TASKS = [
  { task: 'JWT cookie refresh API', project: 'ScheduleForge API' },
  { task: 'Role middleware refactor', project: 'ScheduleForge API' },
  { task: 'PostgreSQL query optimization', project: 'CRM Integration' },
  { task: 'Sidebar hover tooltips', project: 'ScheduleForge UI' },
  { task: 'Task CRUD modal form', project: 'ScheduleForge UI' },
  { task: 'OTP email verification route', project: 'ScheduleForge API' },
  { task: 'Redis caching layer', project: 'CRM Integration' },
  { task: 'API regression suite', project: 'Mobile App Redesign' },
];

const DUMMY_REASONS = [
  'Sick Leave (Approved)',
  'Personal Leave (Pending)',
  'Planned Leave (Approved)',
  'Absent (No Info)',
];

// Har fetched subuser ke liye dummy attendance generate karta hai
// Today (2026-12-18) par pehle 2 subusers Absent aur baaki sab Present honge
const buildAttendanceForUser = (userIndex) => {
  const attendance = {};

  DATES.forEach((d, dateIdx) => {
    if (d.isWeekend) {
      attendance[d.date] = { status: 'WK' };
      return;
    }

    const taskInfo = DUMMY_TASKS[(userIndex + dateIdx) % DUMMY_TASKS.length];

    // Today: pehle 2 subusers Absent, baaki sab Present
    if (d.date === TODAY_KEY) {
      if (userIndex < 2) {
        attendance[d.date] = {
          status: 'A',
          reason: DUMMY_REASONS[userIndex % DUMMY_REASONS.length],
        };
      } else {
        attendance[d.date] = {
          status: 'P',
          inTime: `09:${30 + ((userIndex * 5) % 25)} AM`,
          outTime: '06:30 PM',
          productive: '8h 05m',
          task: taskInfo.task,
          project: taskInfo.project,
          taskStatus: 'Completed',
        };
      }
      return;
    }

    // Pichhle working days ke liye realistic dummy Present / occasional Absent
    const isPastAbsent = (userIndex + dateIdx) % 9 === 0;
    if (isPastAbsent) {
      attendance[d.date] = {
        status: 'A',
        reason: DUMMY_REASONS[(userIndex + dateIdx) % DUMMY_REASONS.length],
      };
    } else {
      attendance[d.date] = {
        status: 'P',
        inTime: `09:${20 + ((userIndex * 7 + dateIdx * 3) % 35)} AM`,
        outTime: `06:${10 + ((userIndex * 4 + dateIdx * 5) % 45)} PM`,
        productive: `${7 + ((userIndex + dateIdx) % 2)}h ${15 + ((dateIdx * 10) % 40)}m`,
        task: taskInfo.task,
        project: taskInfo.project,
        taskStatus: 'Completed',
      };
    }
  });

  return attendance;
};

export const AttendanceTaskBoard = () => {
  const [boardUsers, setBoardUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMonth, setSelectedMonth] = useState('2026-12');
  const [selectedCell, setSelectedCell] = useState(null);

  const getHeaders = () => {
    const token = localStorage.getItem('authToken');
    return {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    };
  };

  useEffect(() => {
    const fetchBoardData = async () => {
      try {
        setLoading(true);
        setError('');

        const [subRes, roleRes] = await Promise.all([
          fetch(SUBUSER_API, { method: 'GET', headers: getHeaders() }),
          fetch(ROLE_API, { method: 'GET', headers: getHeaders() }),
        ]);

        const subResult = await subRes.json();
        if (!subRes.ok) {
          throw new Error(subResult.message || 'Failed to load subusers');
        }

        const roleResult = await roleRes.json().catch(() => ({}));
        const roleList = Array.isArray(roleResult.data)
          ? roleResult.data
          : Array.isArray(roleResult)
          ? roleResult
          : [];
        setRoles(roleList);

        const rawSubusers = Array.isArray(subResult.data)
          ? subResult.data
          : Array.isArray(subResult)
          ? subResult
          : [];

        const activeSubusers = rawSubusers.filter((u) => !u.delete_status);

        const mapped = activeSubusers.map((u, idx) => {
          const fullName =
            `${u.first_name || ''} ${u.last_name || ''}`.trim() ||
            u.auth_username ||
            `Subuser ${idx + 1}`;

          const foundRole = roleList.find(
            (r) => String(r.id) === String(u.role_id)
          );

          return {
            id: u.id,
            name: fullName,
            code: `SUB-${String(u.id).padStart(3, '0')}`,
            role: foundRole
              ? foundRole.role_name
              : u.role_id
              ? `Role #${u.role_id}`
              : 'Subuser',
            attendance: buildAttendanceForUser(idx),
          };
        });

        setBoardUsers(mapped);
      } catch (err) {
        setError(err.message || 'Something went wrong');
      } finally {
        setLoading(false);
      }
    };

    fetchBoardData();
  }, []);

  const filteredUsers = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return boardUsers.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.code.toLowerCase().includes(q) ||
        u.role.toLowerCase().includes(q)
    );
  }, [boardUsers, searchQuery]);

  // Summary counts for Today (2026-12-18)
  const presentToday = boardUsers.filter(
    (u) =>
      u.attendance[TODAY_KEY]?.status === 'P' ||
      u.attendance[TODAY_KEY]?.status === 'W'
  ).length;
  const workingNow = boardUsers.filter(
    (u) => u.attendance[TODAY_KEY]?.status === 'W'
  ).length;
  const absentToday = boardUsers.filter(
    (u) => u.attendance[TODAY_KEY]?.status === 'A'
  ).length;

  const getBadgeStyle = (status) => {
    if (status === 'P') return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    if (status === 'W') return 'bg-blue-50 text-blue-700 border-blue-200';
    if (status === 'A') return 'bg-rose-50 text-rose-700 border-rose-200';
    if (status === 'WK') return 'bg-sky-50 text-sky-600 border-sky-200';
    return 'bg-zinc-50 text-zinc-400 border-zinc-200';
  };

  return (
    <>
      <Header />
      <div className="mt-[80px] ml-[90px] mr-[20px] pb-6">
        <div className="w-full min-h-[780px] bg-white rounded-lg shadow-md p-6 flex flex-col gap-5">
          {/* Top Header */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-200 pb-4">
            <div>
              <h1 className="text-xl font-bold text-zinc-900">
                Attendance &amp; Task Board
              </h1>
              <p className="text-sm text-zinc-500">
                Track subuser Present / Absent status and daily tasks performed
              </p>
            </div>

            <div className="flex items-center gap-2 rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2">
              <Calendar size={16} className="text-indigo-600" />
              <input
                type="month"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="bg-transparent text-sm font-medium text-zinc-800 outline-none"
              />
            </div>
          </div>

          {/* Today Summary Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center">
                <Users size={20} />
              </div>
              <div>
                <p className="text-xs text-zinc-500">Total Subusers</p>
                <p className="text-lg font-bold text-zinc-900">{boardUsers.length}</p>
              </div>
            </div>

            <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center">
                <CheckCircle2 size={20} />
              </div>
              <div>
                <p className="text-xs text-emerald-700">Present Today</p>
                <p className="text-lg font-bold text-emerald-800">{presentToday}</p>
              </div>
            </div>

            <div className="rounded-xl border border-blue-200 bg-blue-50/50 p-4 flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center">
                <Clock size={20} />
              </div>
              <div>
                <p className="text-xs text-blue-700">Working Now</p>
                <p className="text-lg font-bold text-blue-800">{workingNow}</p>
              </div>
            </div>

            <div className="rounded-xl border border-rose-200 bg-rose-50/50 p-4 flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-rose-100 text-rose-700 flex items-center justify-center">
                <XCircle size={20} />
              </div>
              <div>
                <p className="text-xs text-rose-700">Absent Today</p>
                <p className="text-lg font-bold text-rose-800">{absentToday}</p>
              </div>
            </div>
          </div>

          {/* Search & Legend */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="relative w-full sm:w-80">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400"
              />
              <input
                type="text"
                placeholder="Search subuser by name, code, or role..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-lg border border-zinc-300 bg-zinc-50 py-2 pl-9 pr-3 text-sm text-zinc-800 outline-none focus:border-indigo-500 focus:bg-white"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-zinc-600">
              <span className="flex items-center gap-1.5">
                <span className="inline-flex h-5 w-5 items-center justify-center rounded border border-emerald-200 bg-emerald-50 font-bold text-emerald-700">P</span>
                Present
              </span>
              <span className="flex items-center gap-1.5">
                <span className="inline-flex h-5 w-5 items-center justify-center rounded border border-blue-200 bg-blue-50 font-bold text-blue-700">W</span>
                Working
              </span>
              <span className="flex items-center gap-1.5">
                <span className="inline-flex h-5 w-5 items-center justify-center rounded border border-rose-200 bg-rose-50 font-bold text-rose-700">A</span>
                Absent
              </span>
              <span className="flex items-center gap-1.5">
                <span className="inline-flex h-5 px-1.5 items-center justify-center rounded border border-sky-200 bg-sky-50 font-bold text-sky-600">WK</span>
                Weekend
              </span>
            </div>
          </div>

          {/* Attendance & Task Grid Table */}
          <div className="flex-1 rounded-xl border border-zinc-200 overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead className="bg-zinc-50 border-b border-zinc-200 text-xs text-zinc-600">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold min-w-[210px] border-r border-zinc-200">
                    Subuser Data
                  </th>
                  {DATES.map((d) => (
                    <th
                      key={d.date}
                      className={`px-3 py-2.5 text-center font-medium min-w-[68px] ${
                        d.date === TODAY_KEY ? 'bg-indigo-50 text-indigo-700' : ''
                      }`}
                    >
                      <div className="text-[11px] uppercase opacity-75">{d.day}</div>
                      <div className="text-sm font-bold">{d.label}</div>
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y divide-zinc-100">
                {loading ? (
                  <tr>
                    <td
                      colSpan={DATES.length + 1}
                      className="py-16 text-center text-zinc-500 text-sm"
                    >
                      Loading subusers...
                    </td>
                  </tr>
                ) : error ? (
                  <tr>
                    <td
                      colSpan={DATES.length + 1}
                      className="py-16 text-center text-rose-500 text-sm"
                    >
                      {error}
                    </td>
                  </tr>
                ) : filteredUsers.length === 0 ? (
                  <tr>
                    <td
                      colSpan={DATES.length + 1}
                      className="py-16 text-center text-zinc-400 text-sm"
                    >
                      No subusers found
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((user) => (
                    <tr key={user.id} className="hover:bg-zinc-50/70">
                      {/* Subuser Profile Column */}
                      <td className="px-4 py-3 border-r border-zinc-200">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700">
                            {user.name
                              .split(' ')
                              .map((n) => n[0])
                              .join('')
                              .slice(0, 2)
                              .toUpperCase()}
                          </div>
                          <div>
                            <div className="font-semibold text-zinc-800 leading-tight">
                              {user.name}
                            </div>
                            <div className="text-xs text-zinc-500">
                              {user.code} • {user.role}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Date Status + Task Cells */}
                      {DATES.map((d) => {
                        const rec = user.attendance[d.date];
                        if (!rec) {
                          return (
                            <td
                              key={d.date}
                              className="px-2 py-3 text-center text-zinc-300"
                            >
                              -
                            </td>
                          );
                        }

                        return (
                          <td
                            key={d.date}
                            className={`px-2 py-3 text-center ${
                              d.date === TODAY_KEY ? 'bg-indigo-50/30' : ''
                            }`}
                          >
                            <div className="group relative inline-flex justify-center">
                              <button
                                type="button"
                                onClick={() =>
                                  setSelectedCell({ user, date: d.date, record: rec })
                                }
                                className={`inline-flex h-8 min-w-[34px] px-2 items-center justify-center rounded-md border text-xs font-bold transition hover:scale-105 cursor-pointer ${getBadgeStyle(
                                  rec.status
                                )}`}
                              >
                                {rec.status}
                              </button>

                              {/* Hover Tooltip (Shows Task + IN/OUT Time) */}
                              <div className="pointer-events-none absolute bottom-10 left-1/2 -translate-x-1/2 z-40 hidden w-56 rounded-lg bg-zinc-900 p-2.5 text-left text-xs text-white shadow-xl group-hover:block">
                                <div className="font-semibold text-indigo-300 mb-1">
                                  {user.name} ({d.date})
                                </div>

                                {(rec.status === 'P' || rec.status === 'W') && (
                                  <div className="space-y-1 text-[11px] leading-snug">
                                    <div>
                                      <span className="text-zinc-400">Task:</span>{' '}
                                      <span className="font-medium text-white">
                                        {rec.task}
                                      </span>
                                    </div>
                                    <div>
                                      <span className="text-zinc-400">Project:</span>{' '}
                                      {rec.project}
                                    </div>
                                    <div className="flex justify-between pt-1 border-t border-zinc-700/80 text-zinc-300">
                                      <span>IN: {rec.inTime}</span>
                                      <span>
                                        {rec.outTime ? `OUT: ${rec.outTime}` : 'Active'}
                                      </span>
                                    </div>
                                  </div>
                                )}

                                {rec.status === 'A' && (
                                  <div className="text-[11px] text-rose-300">
                                    {rec.reason}
                                  </div>
                                )}

                                {rec.status === 'WK' && (
                                  <div className="text-[11px] text-sky-300">
                                    Weekend Off
                                  </div>
                                )}
                              </div>
                            </div>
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
      </div>

      {/* Click Modal: Full Day Attendance & Task Details */}
      {selectedCell && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-lg font-bold text-zinc-900">
                  {selectedCell.user.name}
                </h2>
                <p className="text-xs text-zinc-500">
                  {selectedCell.user.role} • {selectedCell.date}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCell(null)}
                className="text-zinc-400 hover:text-zinc-700"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-zinc-500">Status</span>
                <span
                  className={`rounded-md border px-2 py-0.5 text-xs font-bold ${getBadgeStyle(
                    selectedCell.record.status
                  )}`}
                >
                  {selectedCell.record.status === 'P'
                    ? 'Present'
                    : selectedCell.record.status === 'W'
                    ? 'Currently Working'
                    : selectedCell.record.status === 'A'
                    ? 'Absent'
                    : 'Weekend'}
                </span>
              </div>

              {(selectedCell.record.status === 'P' ||
                selectedCell.record.status === 'W') && (
                <>
                  <div className="flex justify-between gap-4">
                    <span className="text-zinc-500">Task Performed</span>
                    <span className="font-semibold text-zinc-800 text-right">
                      {selectedCell.record.task}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-zinc-500">Project</span>
                    <span className="font-medium text-zinc-800">
                      {selectedCell.record.project}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-500">Clock In</span>
                    <span className="font-medium text-zinc-800">
                      {selectedCell.record.inTime}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-500">Clock Out</span>
                    <span className="font-medium text-zinc-800">
                      {selectedCell.record.outTime || 'Still Working'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-500">Productive Time</span>
                    <span className="font-semibold text-emerald-700">
                      {selectedCell.record.productive}
                    </span>
                  </div>
                </>
              )}

              {selectedCell.record.status === 'A' && (
                <div className="flex justify-between">
                  <span className="text-zinc-500">Reason</span>
                  <span className="font-medium text-rose-600">
                    {selectedCell.record.reason}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <SideBar />
    </>
  );
};