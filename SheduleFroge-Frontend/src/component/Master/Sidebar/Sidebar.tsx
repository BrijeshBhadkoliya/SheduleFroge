import { useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Crown,
  MessageSquare,
} from 'lucide-react';

const SIDEBAR_ITEMS = [
  {
    label: 'Dashboard',
    path: '/master/dashborad',
    icon: LayoutDashboard,
  },
  {
    label: 'Users',
    path: '/master/users',
    icon: Users,
  },
  {
    label: 'Subscriptions',
    path: '/master/subscriptions',
    icon: Crown,
  },
  {
    label: 'Chatting',
    path: '/master/chat',
    icon: MessageSquare,
  },
];

export const SideBar = () => {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <div className="fixed top-0 left-0 z-40">
      <div className="w-[55px] min-h-[790px] bg-[#fff] border border-gray-100 py-3 mt-[75px] mx-[20px] rounded-xl flex flex-col items-center justify-between shadow-md">
        <div className="flex flex-col items-center gap-3 w-full">
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;

            return (
              <button
                key={item.path}
                type="button"
                onClick={() => navigate(item.path)}
                className={`group relative w-9 h-9 rounded-lg flex items-center justify-center cursor-pointer transition ${
                  isActive
                    ? 'bg-[#6C4CF1] text-white shadow-sm'
                    : 'text-slate-500 hover:bg-[#F4F6FA] hover:text-[#6C4CF1]'
                }`}
              >
                <Icon size={18} strokeWidth={isActive ? 2.2 : 2} />
                <span className="pointer-events-none absolute left-12 whitespace-nowrap rounded-lg bg-slate-900 px-2.5 py-1 text-xs font-medium text-white opacity-0 shadow-md transition-opacity duration-150 group-hover:opacity-100">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};