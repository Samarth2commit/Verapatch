import { Layers, LayoutDashboard, Moon, ShieldAlert, Sun } from 'lucide-react';
import { NavLink, Outlet } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';

const navigation = [
  { name: 'Overview', to: '/dashboard', icon: LayoutDashboard },
  { name: 'Findings', to: '/findings', icon: ShieldAlert },
];

export const AppLayout = () => {
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="min-h-screen bg-[#f1f5f5] text-slate-900 dark:bg-[#0b1116] dark:text-slate-100">
      <header className="flex min-h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white px-5 dark:border-slate-800 dark:bg-[#111a20] sm:px-8">
        <NavLink to="/dashboard" className="flex items-center gap-2.5 font-bold tracking-tight">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#18565c] text-white">
            <Layers className="h-4 w-4" aria-hidden="true" />
          </span>
          <span>VeraPatch</span>
          <span className="hidden font-normal text-slate-400 sm:inline">/ Security workspace</span>
        </NavLink>
        <div className="flex items-center gap-3">
          <span className="rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-800 dark:border-teal-900 dark:bg-teal-950 dark:text-teal-200">Local demo</span>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
            className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
          </button>
        </div>
      </header>

      <div className="mx-auto flex max-w-[1600px] flex-col md:min-h-[calc(100vh-4rem)] md:flex-row">
        <aside className="border-b border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#111a20] md:w-60 md:shrink-0 md:border-r md:border-b-0">
          <p className="mb-3 hidden px-3 text-[11px] font-bold uppercase tracking-[0.13em] text-slate-400 md:block">Workspace</p>
          <nav aria-label="Main navigation" className="flex gap-1 md:flex-col">
            {navigation.map(({ name, to, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) => `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 ${
                  isActive
                    ? 'bg-teal-50 text-teal-900 dark:bg-teal-950 dark:text-teal-200'
                    : 'text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                {name}
              </NavLink>
            ))}
          </nav>
          <div className="mt-7 hidden border-t border-slate-100 px-3 pt-5 text-xs leading-6 text-slate-400 dark:border-slate-800 md:block">
            <p>Remediation <span className="float-right">Coming soon</span></p>
            <p>PR preview <span className="float-right">Coming soon</span></p>
          </div>
        </aside>
        <main className="min-w-0 flex-1 p-5 sm:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
