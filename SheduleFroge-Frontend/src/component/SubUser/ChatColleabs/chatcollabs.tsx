import { useState, useMemo, useRef, useEffect } from 'react';
import { Header } from '../Header/Header';
import { SideBar } from '../Sidebar/Sidebar';
import {
  Search,
  Send,
  Paperclip,
  Smile,
  MoreVertical,
  Phone,
  Video,
  CheckCheck,
  ShieldCheck,
  Users,
  MessageSquare,
} from 'lucide-react';

const SUBUSER_API = 'http://localhost:8080/subuser/all';
const ROLE_API = 'http://localhost:8080/role/all';

const MASTER_CONTACT = {
  id: 'master',
  name: 'Master Admin',
  role: 'Master',
  status: 'Online',
  avatar: 'MA',
  unread: 0,
  lastMessage: 'No messages yet',
  lastTime: '',
};

export const SubChatBoard = () => {
  const [contacts, setContacts] = useState([MASTER_CONTACT]);
  const [messages, setMessages] = useState({}); // Sab chats empty
  const [selectedId, setSelectedId] = useState('master');
  const [loading, setLoading] = useState(true);

  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [messageInput, setMessageInput] = useState('');

  const messagesEndRef = useRef(null);

  const getHeaders = () => {
    const token = localStorage.getItem('authToken');
    return {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    };
  };

  useEffect(() => {
    const fetchChatContacts = async () => {
      try {
        setLoading(true);
        const [subRes, roleRes] = await Promise.all([
          fetch(SUBUSER_API, { method: 'GET', headers: getHeaders() }),
          fetch(ROLE_API, { method: 'GET', headers: getHeaders() }),
        ]);

        const subResult = await subRes.json();
        const roleResult = await roleRes.json().catch(() => ({}));

        const roleList = Array.isArray(roleResult.data)
          ? roleResult.data
          : Array.isArray(roleResult)
          ? roleResult
          : [];

        const rawSubusers = Array.isArray(subResult.data)
          ? subResult.data
          : Array.isArray(subResult)
          ? subResult
          : [];

        const mappedSubusers = rawSubusers
          .filter((u) => !u.delete_status)
          .map((u, idx) => {
            const fullName =
              `${u.first_name || ''} ${u.last_name || ''}`.trim() ||
              u.auth_username ||
              `Subuser ${idx + 1}`;

            const initials = fullName
              .split(' ')
              .map((n) => n[0])
              .join('')
              .slice(0, 2)
              .toUpperCase();

            const foundRole = roleList.find(
              (r) => String(r.id) === String(u.role_id)
            );
            const roleLabel = foundRole
              ? `Sub User • ${foundRole.role_name}`
              : 'Sub User';

            return {
              id: `sub-${u.id}`,
              userId: u.id,
              name: fullName,
              role: roleLabel,
              status: u.online_status ? 'Online' : 'Offline',
              avatar: initials || 'SU',
              unread: 0,
              lastMessage: 'No messages yet',
              lastTime: '',
            };
          });

        setContacts([MASTER_CONTACT, ...mappedSubusers]);
      } catch (err) {
        console.error('Failed to load chat contacts:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchChatContacts();
  }, []);

  const selectedContact = contacts.find((c) => c.id === selectedId);
  const currentMessages = messages[selectedId] || [];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [currentMessages, selectedId]);

  const filteredContacts = useMemo(() => {
    return contacts.filter((c) => {
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        c.name.toLowerCase().includes(q) || c.role.toLowerCase().includes(q);
      const matchesRole =
        roleFilter === 'All' ||
        (roleFilter === 'Master' && c.role === 'Master') ||
        (roleFilter === 'Sub User' && c.role.startsWith('Sub User'));
      return matchesSearch && matchesRole;
    });
  }, [contacts, searchQuery, roleFilter]);

  const handleSelectContact = (id) => {
    setSelectedId(id);
    setContacts((prev) =>
      prev.map((c) => (c.id === id ? { ...c, unread: 0 } : c))
    );
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    const text = messageInput.trim();
    if (!text) return;

    const now = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });

    const newMsg = {
      id: Date.now(),
      sender: 'me',
      text,
      time: now,
    };

    setMessages((prev) => ({
      ...prev,
      [selectedId]: [...(prev[selectedId] || []), newMsg],
    }));

    setContacts((prev) =>
      prev.map((c) =>
        c.id === selectedId
          ? { ...c, lastMessage: text, lastTime: now, unread: 0 }
          : c
      )
    );

    setMessageInput('');
  };

  const getStatusDot = (status) => {
    if (status === 'Online') return 'bg-emerald-500';
    if (status === 'Busy') return 'bg-amber-500';
    return 'bg-zinc-400';
  };

  return (
    <>
      <Header />
      <div className="mt-[80px] ml-[90px] mr-[20px] pb-6">
        <div className="w-full h-[780px] bg-white rounded-lg shadow-md border border-zinc-200 overflow-hidden flex">
          {/* Left Panel: Master & Sub Users List */}
          <div className="w-80 shrink-0 border-r border-zinc-200 flex flex-col bg-zinc-50/50">
            {/* Panel Header */}
            <div className="p-4 border-b border-zinc-200 bg-white">
              <div className="flex items-center justify-between mb-3">
                <h1 className="text-lg font-bold text-zinc-900 flex items-center gap-2">
                  <MessageSquare size={19} className="text-indigo-600" />
                  Chat Board
                </h1>
                <span className="text-xs font-medium bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-full">
                  {contacts.length} Members
                </span>
              </div>

              {/* Search */}
              <div className="relative mb-3">
                <Search
                  size={15}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400"
                />
                <input
                  type="text"
                  placeholder="Search Master or Sub User..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full rounded-lg border border-zinc-300 bg-zinc-50 py-1.5 pl-9 pr-3 text-sm text-zinc-800 outline-none focus:border-indigo-500 focus:bg-white"
                />
              </div>

              {/* Role Filter Tabs */}
              <div className="flex gap-1.5">
                {['All', 'Master', 'Sub User'].map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setRoleFilter(tab)}
                    className={`flex-1 rounded-md py-1 text-xs font-medium transition-colors ${
                      roleFilter === tab
                        ? 'bg-indigo-600 text-white'
                        : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>

            {/* Contacts Scroll List */}
            <div className="flex-1 overflow-y-auto divide-y divide-zinc-100">
              {loading ? (
                <div className="py-12 text-center text-zinc-400 text-sm">
                  Loading users...
                </div>
              ) : filteredContacts.length === 0 ? (
                <div className="py-12 text-center text-zinc-400 text-sm">
                  <Users size={30} className="mx-auto mb-2 opacity-60" />
                  No users found
                </div>
              ) : (
                filteredContacts.map((user) => {
                  const isActive = user.id === selectedId;
                  const isMaster = user.role === 'Master';

                  return (
                    <button
                      key={user.id}
                      type="button"
                      onClick={() => handleSelectContact(user.id)}
                      className={`w-full px-4 py-3 flex items-center gap-3 text-left transition-colors ${
                        isActive
                          ? 'bg-indigo-50 border-l-4 border-indigo-600'
                          : 'hover:bg-zinc-100/80 border-l-4 border-transparent'
                      }`}
                    >
                      <div className="relative shrink-0">
                        <div
                          className={`flex h-10 w-10 items-center justify-center rounded-full text-xs font-bold ${
                            isMaster
                              ? 'bg-indigo-600 text-white'
                              : 'bg-zinc-200 text-zinc-700'
                          }`}
                        >
                          {user.avatar}
                        </div>
                        <span
                          className={`absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full ring-2 ring-white ${getStatusDot(
                            user.status
                          )}`}
                        />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-semibold text-zinc-800 truncate flex items-center gap-1">
                            {user.name}
                            {isMaster && (
                              <ShieldCheck size={14} className="text-indigo-600 shrink-0" />
                            )}
                          </span>
                          {user.lastTime && (
                            <span className="text-[11px] text-zinc-400 shrink-0">
                              {user.lastTime}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center justify-between gap-2 mt-0.5">
                          <p className="text-xs text-zinc-500 truncate">
                            {user.lastMessage}
                          </p>
                          {user.unread > 0 && (
                            <span className="shrink-0 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-indigo-600 px-1 text-[10px] font-bold text-white">
                              {user.unread}
                            </span>
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Right Panel: Active Chat Window */}
          <div className="flex-1 flex flex-col bg-white">
            {selectedContact ? (
              <>
                {/* Chat Header */}
                <div className="h-16 px-5 border-b border-zinc-200 flex items-center justify-between bg-white">
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <div
                        className={`flex h-10 w-10 items-center justify-center rounded-full text-xs font-bold ${
                          selectedContact.role === 'Master'
                            ? 'bg-indigo-600 text-white'
                            : 'bg-zinc-200 text-zinc-700'
                        }`}
                      >
                        {selectedContact.avatar}
                      </div>
                      <span
                        className={`absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full ring-2 ring-white ${getStatusDot(
                          selectedContact.status
                        )}`}
                      />
                    </div>
                    <div>
                      <h2 className="text-sm font-bold text-zinc-900 flex items-center gap-1.5">
                        {selectedContact.name}
                        {selectedContact.role === 'Master' && (
                          <span className="text-[10px] font-semibold bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full">
                            Master
                          </span>
                        )}
                      </h2>
                      <p className="text-xs text-zinc-500">
                        {selectedContact.role} • {selectedContact.status}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-zinc-500">
                    <button
                      type="button"
                      className="p-2 rounded-lg hover:bg-zinc-100 hover:text-zinc-800"
                      title="Audio Call"
                    >
                      <Phone size={18} />
                    </button>
                    <button
                      type="button"
                      className="p-2 rounded-lg hover:bg-zinc-100 hover:text-zinc-800"
                      title="Video Call"
                    >
                      <Video size={18} />
                    </button>
                    <button
                      type="button"
                      className="p-2 rounded-lg hover:bg-zinc-100 hover:text-zinc-800"
                      title="More"
                    >
                      <MoreVertical size={18} />
                    </button>
                  </div>
                </div>

                {/* Messages Area */}
                <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-zinc-50/70">
                  {currentMessages.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-zinc-400 text-sm">
                      <MessageSquare size={36} className="mb-2 opacity-50" />
                      No messages yet. Say hello!
                    </div>
                  ) : (
                    currentMessages.map((msg) => {
                      const isMe = msg.sender === 'me';
                      return (
                        <div
                          key={msg.id}
                          className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
                        >
                          <div
                            className={`max-w-[70%] rounded-2xl px-4 py-2.5 shadow-xs ${
                              isMe
                                ? 'bg-indigo-600 text-white rounded-br-sm'
                                : 'bg-white text-zinc-800 border border-zinc-200 rounded-bl-sm'
                            }`}
                          >
                            <p className="text-sm leading-relaxed">{msg.text}</p>
                            <div
                              className={`mt-1 flex items-center justify-end gap-1 text-[10px] ${
                                isMe ? 'text-indigo-200' : 'text-zinc-400'
                              }`}
                            >
                              <span>{msg.time}</span>
                              {isMe && <CheckCheck size={13} />}
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                  <div ref={messagesEndRef} />
                </div>

                {/* Message Input Bar */}
                <form
                  onSubmit={handleSendMessage}
                  className="p-4 border-t border-zinc-200 bg-white flex items-center gap-2"
                >
                  <button
                    type="button"
                    className="p-2 rounded-lg text-zinc-500 hover:bg-zinc-100 hover:text-zinc-800"
                    title="Attach file"
                  >
                    <Paperclip size={18} />
                  </button>
                  <button
                    type="button"
                    className="p-2 rounded-lg text-zinc-500 hover:bg-zinc-100 hover:text-zinc-800"
                    title="Emoji"
                  >
                    <Smile size={18} />
                  </button>
                  <input
                    type="text"
                    placeholder={`Message ${selectedContact.name}...`}
                    value={messageInput}
                    onChange={(e) => setMessageInput(e.target.value)}
                    className="flex-1 rounded-xl border border-zinc-300 bg-zinc-50 px-4 py-2.5 text-sm text-zinc-800 outline-none focus:border-indigo-500 focus:bg-white"
                  />
                  <button
                    type="submit"
                    className="flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 transition-colors"
                  >
                    <Send size={16} />
                    Send
                  </button>
                </form>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center text-zinc-400">
                Select a user to start chatting
              </div>
            )}
          </div>
        </div>
      </div>
      <SideBar />
    </>
  );
};