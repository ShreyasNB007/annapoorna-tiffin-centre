import { useEffect, useState } from 'react';

import {
  PackageCheck,
  Leaf,
  Drumstick,
  CircleX,
  ArrowRight,
  IndianRupee
} from 'lucide-react';

import { Link } from 'react-router-dom';

import StatCard from '../components/StatCard';
import CutoffTimer from '../components/CutoffTimer';

import { useMode } from '../context/ModeContext';

import {
  fetchDashboardStats,
  fetchKitchenTotals,
  getErrorMessage
} from '../services/api';

import type {
  DashboardStats,
  Kitchen
} from '../types';

import {
  formatDate,
  formatCurrency
} from '../utils/format';

export default function Dashboard() {
  const { demo, refreshKey } = useMode();

  const [stats, setStats] =
    useState<DashboardStats | null>(null);

  const [kitchens, setKitchens] =
    useState<Kitchen[]>([]);

  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    setStats(null);
    setKitchens([]);
    setError('');

    async function load() {
      try {
        const [statistics, totals] = await Promise.all([
          fetchDashboardStats(demo),
          fetchKitchenTotals(demo)
        ]);

        if (active) {
          setStats(statistics);
          setKitchens(totals);
          setError('');
        }
      } catch (error) {
        if (active) setError(getErrorMessage(error));
      }
    }

    void load();

    const interval = setInterval(load, 30000);

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [demo, refreshKey]);

  if (error) {
    return <div className="error-box">{error}</div>;
  }

  if (!stats) {
    return <div className="panel p-8">Loading dashboard...</div>;
  }

  return (
    <div className="space-y-7">

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>
          <p className="text-sm font-medium text-emerald-700">
            {formatDate()}
          </p>

          <h2 className="page-title">
            Operations Overview
          </h2>

          <p className="page-subtitle">
            Monitor today's lunch orders and kitchen preparation.
          </p>
        </div>

        <Link to="/order" className="primary-button">
          Place New Order
          <ArrowRight size={18} />
        </Link>

      </div>

      <CutoffTimer />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">

        <StatCard
          title="Accepted Boxes"
          value={stats.acceptedBoxes}
          subtitle={`${stats.acceptedOrders} accepted orders`}
          icon={PackageCheck}
        />

        <StatCard
          title="Vegetarian Meals"
          value={stats.totalVeg}
          subtitle="Veg lunch boxes"
          icon={Leaf}
        />

        <StatCard
          title="Non-Veg Meals"
          value={stats.totalNonVeg}
          subtitle="Non-veg lunch boxes"
          icon={Drumstick}
          color="orange"
        />

        <StatCard
          title="Late Boxes Rejected"
          value={stats.rejectedBoxes}
          subtitle={`${stats.rejectedOrders} late orders`}
          icon={CircleX}
          color="red"
        />

      </div>

      <div className="grid gap-5 lg:grid-cols-2">

        <section className="panel p-6">

          <h3 className="section-title">
            Kitchen Preparation
          </h3>

          <p className="page-subtitle">
            Today's accepted lunch orders
          </p>

          <div className="mt-6 space-y-6">

            {kitchens.map(kitchen => (
              <div key={kitchen.kitchenId}>

                <div className="flex justify-between gap-3">

                  <div>
                    <p className="font-semibold">
                      {kitchen.kitchenName}
                    </p>

                    <p className="text-xs text-slate-500">
                      {kitchen.location}
                    </p>
                  </div>

                  <strong>
                    {kitchen.totalBoxes} boxes
                  </strong>

                </div>

                <div className="mt-3 flex h-3 overflow-hidden rounded-full bg-slate-100">

                  <div
                    className="bg-emerald-600"
                    style={{
                      width: `${
                        kitchen.totalBoxes
                          ? kitchen.totalVeg /
                            kitchen.totalBoxes * 100
                          : 0
                      }%`
                    }}
                  />

                  <div
                    className="bg-orange-500"
                    style={{
                      width: `${
                        kitchen.totalBoxes
                          ? kitchen.totalNonVeg /
                            kitchen.totalBoxes * 100
                          : 0
                      }%`
                    }}
                  />

                </div>

                <div className="mt-2 flex gap-4 text-xs">

                  <span className="text-emerald-700">
                    Veg: {kitchen.totalVeg}
                  </span>

                  <span className="text-orange-700">
                    Non-veg: {kitchen.totalNonVeg}
                  </span>

                </div>

              </div>
            ))}

          </div>

          <Link
            to="/kitchens"
            className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-emerald-700"
          >
            View kitchen dashboard
            <ArrowRight size={16} />
          </Link>

        </section>

        <section className="panel p-6">

          <div className="flex items-center gap-3">

            <div className="rounded-xl bg-emerald-100 p-3 text-emerald-700">
              <IndianRupee />
            </div>

            <h3 className="section-title">
              Estimated Business Impact
            </h3>

          </div>

          <p className="mt-5 text-sm text-slate-500">
            Potential annual wastage savings
          </p>

          <p className="mt-2 text-4xl font-bold text-emerald-700">
            {formatCurrency(18720)}
          </p>

          <div className="mt-5 space-y-3 text-sm">

            <div className="flex justify-between">
              <span>Working days per month</span>
              <strong>26</strong>
            </div>

            <div className="flex justify-between">
              <span>Wrong count frequency</span>
              <strong>1 in 20 days</strong>
            </div>

            <div className="flex justify-between">
              <span>Boxes affected per incident</span>
              <strong>15</strong>
            </div>

            <div className="flex justify-between">
              <span>Cost per wasted box</span>
              <strong>₹80</strong>
            </div>

            <div className="flex justify-between border-t pt-3">
              <span>Potential monthly savings</span>
              <strong className="text-emerald-700">
                ₹1,560
              </strong>
            </div>

          </div>

          <p className="mt-4 text-xs leading-relaxed text-slate-500">
            Estimate: 26 ÷ 20 × 15 × ₹80 × 12.
            Assumes all affected boxes are wasted and
            counting-related wastage is eliminated.
            Actual savings may vary.
          </p>

        </section>

      </div>

    </div>
  );
}