import { NavLink, Outlet } from 'react-router-dom';

import {
  LayoutDashboard,
  ClipboardPlus,
  CookingPot,
  History,
  UtensilsCrossed,
  RefreshCw
} from 'lucide-react';

import { useState } from 'react';
import { useMode } from '../context/ModeContext';

import {
  resetDemo,
  getErrorMessage
} from '../services/api';

const links = [
  {
    to: '/',
    label: 'Overview',
    icon: LayoutDashboard
  },
  {
    to: '/order',
    label: 'Place Order',
    icon: ClipboardPlus
  },
  {
    to: '/kitchens',
    label: 'Kitchen Dashboard',
    icon: CookingPot
  },
  {
    to: '/history',
    label: 'Order History',
    icon: History
  }
];

export default function Layout() {
  const {
    demo,
    setDemo,
    refreshData
  } = useMode();

  const [resetting, setResetting] = useState(false);

  async function handleReset() {
    if (!window.confirm(
      'Restore the original sample orders? This resets shared demo data.'
    )) return;

    setResetting(true);

    try {
      await resetDemo();
      refreshData();
    } catch (error) {
      window.alert(getErrorMessage(error));
    } finally {
      setResetting(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#f7f8f4]">

      <header className="bg-[#164b35] text-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-5">

          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-white/15 p-3">
              <UtensilsCrossed size={26} />
            </div>

            <div>
              <h1 className="text-xl font-bold">
                Annapoorna
              </h1>

              <p className="text-xs tracking-widest text-emerald-100">
                TIFFIN CENTRE · MYSURU
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">

            <div className="flex rounded-lg bg-black/20 p-1">

              <button
                onClick={() => setDemo(false)}
                className={`rounded-md px-4 py-2 text-sm ${
                  !demo
                    ? 'bg-white text-emerald-900'
                    : 'text-white'
                }`}
              >
                Live
              </button>

              <button
                onClick={() => setDemo(true)}
                className={`rounded-md px-4 py-2 text-sm ${
                  demo
                    ? 'bg-white text-emerald-900'
                    : 'text-white'
                }`}
              >
                Demo
              </button>

            </div>

            {demo && (
              <button
                onClick={handleReset}
                disabled={resetting}
                className="flex items-center gap-2 rounded-lg border border-white/30 px-3 py-2 text-sm disabled:opacity-50"
              >
                <RefreshCw size={15} />

                {resetting
                  ? 'Resetting...'
                  : 'Reset Demo'}
              </button>
            )}

          </div>
        </div>
      </header>

      <nav className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl gap-2 overflow-x-auto px-4 py-3">

          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex shrink-0 items-center gap-2 rounded-lg px-4 py-3 text-sm font-medium ${
                  isActive
                    ? 'bg-emerald-100 text-emerald-900'
                    : 'text-slate-600 hover:bg-slate-100'
                }`
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}

        </div>
      </nav>

      <main className="mx-auto max-w-7xl px-4 py-7 sm:px-6">

        {demo && (
          <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">

            <strong>Demo Mode:</strong> You are using
            simulated orders. These do not affect
            real kitchen totals.

          </div>
        )}

        <Outlet />

      </main>

      <footer className="border-t border-slate-200 px-4 py-6 text-center text-xs text-slate-500">

        Annapoorna Tiffin Centre · Mysuru, Karnataka
        <br />
        Lunch Order & Kitchen Management System

      </footer>

    </div>
  );
}