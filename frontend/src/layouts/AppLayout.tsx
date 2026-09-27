import React, { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  ShieldAlert,
  Wrench,
  CheckSquare,
  GitPullRequest,
  Sliders,
  History,
  Search,
  Bell,
  GitBranch,
  HelpCircle,
  Sun,
  Moon,
  FolderGit2,
  Layers,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

const navItems = [
  { name: 'Overview', to: '/dashboard', icon: LayoutDashboard },
  { name: 'Findings', to: '/findings', icon: ShieldAlert, count: 14, countType: 'danger' },
  { name: 'Remediations', to: '/remediations', icon: Wrench, count: 2, countType: 'primary' },
  { name: 'Validation', to: '/validation', icon: CheckSquare },
  { name: 'Pull Requests', to: '/pull-requests', icon: GitPullRequest, count: 3, countType: 'neutral' },
  { name: 'Policies', to: '/policies', icon: Sliders },
  { name: 'Audit', to: '/audit', icon: History },
];

export const AppLayout: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const [project, setProject] = useState('verapatch/demo');
  const [searchQuery, setSearchQuery] = useState('');
  const location = useLocation();
  const navigate = useNavigate();

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/findings?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <div className="min-h-screen bg-[#EEF2F6] dark:bg-[#080C14] bg-grid-pattern text-slate-900 dark:text-slate-100 flex flex-col font-sans">
      {/* Top Header Bar */}
      <header className="h-13 bg-white dark:bg-[#111827] border-b border-slate-200 dark:border-slate-800 px-5 flex items-center justify-between shrink-0 select-none z-20 shadow-2xs">
        {/* Left: Brand & Breadcrumbs */}
        <div className="flex items-center gap-2 text-xs font-mono">
          <NavLink to="/dashboard" className="flex items-center gap-2 font-bold text-slate-900 dark:text-white hover:text-blue-600 transition-colors">
            <div className="w-6 h-6 rounded bg-[#2563EB] flex items-center justify-center text-white shadow-2xs">
              <Layers className="w-3.5 h-3.5" />
            </div>
            <span className="text-sm font-sans font-bold tracking-tight">VeraPatch</span>
            <span className="text-slate-400 font-normal">/</span>
            <span className="font-semibold text-slate-700 dark:text-slate-300">demo</span>
          </NavLink>

          <span className="text-slate-300 dark:text-slate-700">/</span>
          <span className="text-slate-500 dark:text-slate-400 hidden sm:inline">verapatch-api</span>
          <span className="text-slate-300 dark:text-slate-700 hidden sm:inline">/</span>
          <span className="text-slate-500 dark:text-slate-400 hidden md:inline">src/database/query.py</span>
          <span className="text-slate-300 dark:text-slate-700 hidden md:inline">/</span>
          <span className="px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-950/70 text-[#2563EB] dark:text-blue-400 font-semibold border border-blue-200 dark:border-blue-900 text-[11px]">
            CWE-89 (SQL Injection)
          </span>
        </div>

        {/* Center/Right Status pills & actions */}
        <div className="flex items-center gap-3">
          {/* Scanning status pill */}
          <div className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-[#059669] dark:text-emerald-400 text-xs font-medium border border-emerald-200 dark:border-emerald-800/60 font-mono">
            <span className="w-2 h-2 rounded-full bg-[#059669] animate-pulse"></span>
            <span>Scanning: Active</span>
          </div>

          {/* Branch pill */}
          <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-mono border border-slate-200 dark:border-slate-700">
            <GitBranch className="w-3 h-3 text-slate-500" />
            <span>main</span>
          </div>

          {/* Search box */}
          <form onSubmit={handleSearchSubmit} className="relative hidden md:block">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-56 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg pl-8 pr-7 py-1.5 text-xs text-slate-800 dark:text-slate-200 placeholder-slate-400 focus:outline-none focus:border-[#2563EB] font-mono"
            />
            <kbd className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-mono text-slate-400 border border-slate-200 dark:border-slate-700 rounded px-1 bg-white dark:bg-slate-800">
              /
            </kbd>
          </form>

          {/* Theme Switcher Toggle */}
          <button
            onClick={toggleTheme}
            title={`Switch to ${theme === 'light' ? 'Dark' : 'Light'} Mode`}
            className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-all shadow-2xs flex items-center gap-1.5 text-xs font-mono font-semibold"
          >
            {theme === 'light' ? (
              <>
                <Moon className="w-3.5 h-3.5 text-[#2563EB]" />
                <span className="text-[11px]">Dark Mode</span>
              </>
            ) : (
              <>
                <Sun className="w-3.5 h-3.5 text-amber-400" />
                <span className="text-[11px]">Light Mode</span>
              </>
            )}
          </button>

          {/* Help */}
          <button
            title="Documentation"
            className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <HelpCircle className="w-4 h-4" />
          </button>

          {/* Notifications */}
          <button
            title="Notifications"
            className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 relative"
          >
            <Bell className="w-4 h-4" />
            <span className="w-2 h-2 rounded-full bg-[#2563EB] absolute top-1.5 right-1.5"></span>
          </button>

          {/* User Avatar */}
          <div className="w-7 h-7 rounded-lg bg-[#2563EB] text-white font-mono font-bold text-xs flex items-center justify-center shadow-2xs">
            AP
          </div>
        </div>
      </header>

      {/* Main Container */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar */}
        <aside className="w-64 bg-white dark:bg-[#111827] border-r border-slate-200 dark:border-slate-800 flex flex-col justify-between shrink-0 select-none shadow-xs">
          <div>
            {/* Header / Version */}
            <div className="px-4 py-3.5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                VERAPATCH CONTROL PLANE
              </span>
              <span className="px-1.5 py-0.5 text-[10px] font-mono font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700 rounded">
                v2.4.1
              </span>
            </div>

            {/* Nav list */}
            <nav className="p-3 space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive =
                  location.pathname === item.to ||
                  (item.to !== '/dashboard' && location.pathname.startsWith(item.to));

                let badgeStyle = 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400';
                if (item.countType === 'danger') {
                  badgeStyle = 'bg-red-50 dark:bg-red-950/80 text-[#DC2626] dark:text-red-400 border border-red-200 dark:border-red-900/60 font-bold';
                } else if (item.countType === 'primary') {
                  badgeStyle = 'bg-[#2563EB] text-white font-bold';
                }

                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={`flex items-center justify-between px-3.5 py-2.5 rounded-lg text-xs font-medium transition-all ${
                      isActive
                        ? 'bg-blue-50 dark:bg-blue-950/50 text-[#2563EB] dark:text-blue-300 font-semibold shadow-2xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/70 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon
                        className={`w-4 h-4 ${
                          isActive ? 'text-[#2563EB] dark:text-blue-400' : 'text-slate-400 dark:text-slate-500'
                        }`}
                      />
                      <span>{item.name}</span>
                    </div>

                    {item.count && (
                      <span className={`px-2 py-0.5 text-[10px] font-mono rounded-md ${badgeStyle}`}>
                        {item.count}
                      </span>
                    )}
                  </NavLink>
                );
              })}
            </nav>
          </div>

          {/* Bottom Sidebar: Project switcher & User Profile */}
          <div className="border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B0F19]">
            {/* Repo selector dropdown */}
            <div className="p-3 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center justify-between p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-mono text-slate-800 dark:text-slate-200 shadow-2xs">
                <div className="flex items-center gap-2 truncate">
                  <FolderGit2 className="w-3.5 h-3.5 text-[#2563EB] dark:text-blue-400 shrink-0" />
                  <span className="font-semibold truncate">{project}</span>
                </div>
                <span className="text-slate-400 text-xs">⬍</span>
              </div>
            </div>

            {/* Profile footer */}
            <div className="p-3.5 flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-[#2563EB] text-white font-mono font-bold text-xs flex items-center justify-center shrink-0 shadow-2xs">
                AP
              </div>
              <div className="leading-tight truncate font-mono">
                <div className="font-bold text-slate-900 dark:text-white text-xs truncate">
                  secops-agent
                </div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                  AppSec / Lead Engine
                </div>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Content View with Outer Canvas Padding */}
        <main className="flex-1 overflow-y-auto p-5">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
