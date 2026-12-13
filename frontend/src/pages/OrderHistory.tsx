import { useEffect, useState } from 'react';

import {
  Search,
  RefreshCw,
  ClipboardList
} from 'lucide-react';

import { useMode } from '../context/ModeContext';

import {
  fetchOrders,
  getErrorMessage
} from '../services/api';

import { formatTime } from '../utils/format';

import type { Order } from '../types';

export default function OrderHistory() {
  const {
    demo,
    refreshKey,
    refreshData
  } = useMode();

  const [orders, setOrders] = useState<Order[]>([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    setLoading(true);
    setOrders([]);
    setError('');

    fetchOrders(demo)
      .then(data => {
        if (active) setOrders(data);
      })
      .catch(error => {
        if (active) setError(getErrorMessage(error));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [demo, refreshKey]);

  const filteredOrders = orders.filter(order => {
    const matchesSearch =
      order.officeName.toLowerCase()
        .includes(search.toLowerCase()) ||
      order.kitchenName.toLowerCase()
        .includes(search.toLowerCase());

    const matchesFilter =
      filter === 'ALL' || order.status === filter;

    return matchesSearch && matchesFilter;
  });

  return (
    <div className="space-y-6">

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>
          <h2 className="page-title">
            Order History
          </h2>

          <p className="page-subtitle">
            View accepted and rejected lunch orders for today.
          </p>
        </div>

        <button
          onClick={refreshData}
          className="secondary-button"
        >
          <RefreshCw size={17} />
          Refresh
        </button>

      </div>

      <div className="panel overflow-hidden">

        <div className="flex flex-wrap gap-3 border-b border-slate-200 p-5">

          <div className="relative min-w-48 flex-1">

            <Search
              size={18}
              className="absolute left-3 top-3 text-slate-400"
            />

            <input
              value={search}
              onChange={event =>
                setSearch(event.target.value)
              }
              placeholder="Search office or kitchen..."
              className="field pl-10"
            />

          </div>

          <select
            value={filter}
            onChange={event =>
              setFilter(event.target.value)
            }
            className="field sm:w-48"
          >
            <option value="ALL">
              All Orders
            </option>

            <option value="ACCEPTED">
              Accepted
            </option>

            <option value="REJECTED_LATE">
              Rejected Late
            </option>

          </select>

        </div>

        {error ? (
          <div className="error-box m-5">{error}</div>
        ) : loading ? (
          <p className="p-8 text-center">
            Loading orders...
          </p>
        ) : filteredOrders.length === 0 ? (
          <div className="p-12 text-center text-slate-500">

            <ClipboardList
              size={40}
              className="mx-auto mb-3"
            />

            No orders found.

          </div>
        ) : (
          <div className="overflow-x-auto">

            <table className="w-full whitespace-nowrap text-left text-sm">

              <thead className="bg-slate-50 text-slate-500">

                <tr>
                  {[
                    'Order ID',
                    'Office',
                    'Kitchen',
                    'Veg',
                    'Non-Veg',
                    'Total',
                    'Time (IST)',
                    'Status'
                  ].map(column => (
                    <th
                      key={column}
                      className="px-5 py-4 font-medium"
                    >
                      {column}
                    </th>
                  ))}
                </tr>

              </thead>

              <tbody className="divide-y divide-slate-100">

                {filteredOrders.map(order => (
                  <tr
                    key={order.orderId}
                    className="hover:bg-slate-50"
                  >

                    <td className="px-5 py-4">
                      #{order.orderId}
                    </td>

                    <td className="px-5 py-4 font-medium">
                      {order.officeName}
                    </td>

                    <td className="px-5 py-4">
                      {order.kitchenName}
                    </td>

                    <td className="px-5 py-4 text-emerald-700">
                      {order.vegQuantity}
                    </td>

                    <td className="px-5 py-4 text-orange-700">
                      {order.nonVegQuantity}
                    </td>

                    <td className="px-5 py-4 font-bold">
                      {order.totalBoxes}
                    </td>

                    <td className="px-5 py-4">
                      {formatTime(order.orderedAt)}
                    </td>

                    <td className="px-5 py-4">

                      <span
                        title={order.rejectionReason || ''}
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          order.status === 'ACCEPTED'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {order.status === 'ACCEPTED'
                          ? 'Accepted'
                          : 'Rejected – Late'}
                      </span>

                    </td>

                  </tr>
                ))}

              </tbody>

            </table>

          </div>
        )}

        <div className="border-t border-slate-200 px-5 py-4 text-xs text-slate-500">

          Showing {filteredOrders.length} of {orders.length} orders

        </div>

      </div>

    </div>
  );
}