import { useEffect, useState } from 'react';

import {
  CookingPot,
  Leaf,
  Drumstick,
  RefreshCw,
  Printer
} from 'lucide-react';

import { useMode } from '../context/ModeContext';

import {
  fetchKitchenTotals,
  getErrorMessage
} from '../services/api';

import type { Kitchen } from '../types';

export default function KitchenDashboard() {
  const {
    demo,
    refreshKey,
    refreshData
  } = useMode();

  const [kitchens, setKitchens] =
    useState<Kitchen[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    setLoading(true);
    setKitchens([]);
    setError('');

    async function load() {
      try {
        const data = await fetchKitchenTotals(demo);

        if (active) {
          setKitchens(data);
          setError('');
        }
      } catch (error) {
        if (active) setError(getErrorMessage(error));
      } finally {
        if (active) setLoading(false);
      }
    }

    void load();

    const interval = setInterval(load, 15000);

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [demo, refreshKey]);

  const totalBoxes = kitchens.reduce(
    (sum, kitchen) => sum + kitchen.totalBoxes,
    0
  );

  return (
    <div className="space-y-6">

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>
          <h2 className="page-title">
            Kitchen Dashboard
          </h2>

          <p className="page-subtitle">
            Accurate preparation counts for both kitchens.
          </p>
        </div>

        <div className="flex gap-2 print:hidden">

          <button
            onClick={refreshData}
            className="secondary-button"
          >
            <RefreshCw size={17} />
            Refresh
          </button>

          <button
            onClick={() => window.print()}
            className="secondary-button"
          >
            <Printer size={17} />
            Print
          </button>

        </div>

      </div>

      {error && (
        <div className="error-box">{error}</div>
      )}

      {loading ? (
        <div className="panel p-8">
          Loading kitchen totals...
        </div>
      ) : !error && (
        <>

          <div className="rounded-2xl bg-[#164b35] p-7 text-white">

            <p className="text-sm text-emerald-100">
              Total Lunch Boxes to Prepare
            </p>

            <p className="mt-2 text-5xl font-bold">
              {totalBoxes}
            </p>

            <p className="mt-3 text-sm text-emerald-100">
              Accepted orders only · {demo ? 'Demo' : 'Live'} mode
            </p>

          </div>

          <div className="grid gap-6 md:grid-cols-2">

            {kitchens.map(kitchen => (
              <div
                key={kitchen.kitchenId}
                className="panel p-6"
              >

                <div className="flex items-center gap-4">

                  <div className="rounded-xl bg-emerald-100 p-3 text-emerald-700">
                    <CookingPot size={27} />
                  </div>

                  <div>
                    <h3 className="text-xl font-bold">
                      {kitchen.kitchenName}
                    </h3>

                    <p className="text-sm text-slate-500">
                      {kitchen.location}
                    </p>
                  </div>

                </div>

                <div className="mt-6 grid grid-cols-2 gap-4">

                  <div className="rounded-xl bg-emerald-50 p-5">

                    <Leaf className="text-emerald-700" />

                    <p className="mt-3 text-sm text-emerald-800">
                      Veg Boxes
                    </p>

                    <p className="text-4xl font-bold text-emerald-800">
                      {kitchen.totalVeg}
                    </p>

                  </div>

                  <div className="rounded-xl bg-orange-50 p-5">

                    <Drumstick className="text-orange-700" />

                    <p className="mt-3 text-sm text-orange-800">
                      Non-Veg Boxes
                    </p>

                    <p className="text-4xl font-bold text-orange-800">
                      {kitchen.totalNonVeg}
                    </p>

                  </div>

                </div>

                <div className="mt-6 flex items-center justify-between border-t border-slate-200 pt-5">

                  <div>
                    <p className="text-sm text-slate-500">
                      Total preparation
                    </p>

                    <p className="text-3xl font-bold">
                      {kitchen.totalBoxes}
                    </p>
                  </div>

                  <div className="text-right">

                    <p className="text-sm text-slate-500">
                      Accepted orders
                    </p>

                    <p className="text-2xl font-bold">
                      {kitchen.totalOrders}
                    </p>

                  </div>

                </div>

              </div>
            ))}

          </div>

          <p className="text-sm text-slate-500">
            Automatically refreshes every 15 seconds.
            Rejected and previous-day orders are excluded.
          </p>

        </>
      )}

    </div>
  );
}