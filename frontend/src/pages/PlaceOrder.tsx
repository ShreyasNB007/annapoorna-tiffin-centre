import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';

import {
  Leaf,
  Drumstick,
  Send,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

import CutoffTimer from '../components/CutoffTimer';

import { useMode } from '../context/ModeContext';

import {
  fetchOffices,
  submitOrder,
  submitDemoOrder,
  getErrorMessage
} from '../services/api';

import type { Office } from '../types';

export default function PlaceOrder() {
  const { demo, refreshData } = useMode();

  const [offices, setOffices] = useState<Office[]>([]);
  const [officeId, setOfficeId] = useState(0);

  const [veg, setVeg] = useState(0);
  const [nonVeg, setNonVeg] = useState(0);

  const [simulatedTime, setSimulatedTime] =
    useState('09:30');

  const [loading, setLoading] = useState(false);

  const [message, setMessage] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    fetchOffices()
      .then(setOffices)
      .catch(error => {
        setSuccess(false);
        setMessage(getErrorMessage(error));
      });
  }, []);

  useEffect(() => {
    setMessage('');
  }, [demo]);

  const selectedOffice = offices.find(
    office => office.officeId === officeId
  );

  const total = veg + nonVeg;

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();

    setMessage('');
    setSuccess(false);

    if (!officeId) {
      setMessage('Please select your office.');
      return;
    }

    if (
      !Number.isInteger(veg) ||
      !Number.isInteger(nonVeg) ||
      veg < 0 ||
      nonVeg < 0 ||
      total < 1 ||
      total > 250
    ) {
      setMessage(
        'Enter valid quantities between 1 and 250 total boxes.'
      );
      return;
    }

    setLoading(true);

    try {
      const input = {
        officeId,
        vegQuantity: veg,
        nonVegQuantity: nonVeg
      };

      const result = demo
        ? await submitDemoOrder({
            ...input,
            simulatedTime
          })
        : await submitOrder(input);

      setSuccess(true);

      setMessage(
        `${result.message}. Order #${result.data.orderId}`
      );

      setVeg(0);
      setNonVeg(0);

    } catch (error) {
      setSuccess(false);
      setMessage(getErrorMessage(error));

    } finally {
      refreshData();
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">

      <div>
        <h2 className="page-title">
          Place Lunch Order
        </h2>

        <p className="page-subtitle">
          Select your office and today's meal requirements.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">

        <form
          onSubmit={handleSubmit}
          className="panel space-y-6 p-6 lg:col-span-2"
        >

          <div>
            <label className="field-label">
              Office / Organization
            </label>

            <select
              className="field"
              value={officeId}
              onChange={event =>
                setOfficeId(Number(event.target.value))
              }
              required
            >
              <option value={0}>
                Select your office
              </option>

              {offices.map(office => (
                <option
                  key={office.officeId}
                  value={office.officeId}
                >
                  {office.officeName}
                </option>
              ))}

            </select>

            {selectedOffice && (
              <p className="mt-3 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">

                Assigned kitchen: {' '}
                <strong>
                  {selectedOffice.kitchenName}
                </strong>

                {' '}– {selectedOffice.kitchenLocation}

              </p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">

            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5">

              <Leaf
                size={30}
                className="text-emerald-700"
              />

              <label className="field-label mt-3">
                Vegetarian Lunch
              </label>

              <input
                type="number"
                min="0"
                max="250"
                step="1"
                value={veg}
                onChange={event =>
                  setVeg(Number(event.target.value))
                }
                className="field"
                required
              />

              <p className="mt-2 text-xs text-slate-500">
                Number of veg lunch boxes
              </p>

            </div>

            <div className="rounded-xl border border-orange-200 bg-orange-50 p-5">

              <Drumstick
                size={30}
                className="text-orange-700"
              />

              <label className="field-label mt-3">
                Non-Vegetarian Lunch
              </label>

              <input
                type="number"
                min="0"
                max="250"
                step="1"
                value={nonVeg}
                onChange={event =>
                  setNonVeg(Number(event.target.value))
                }
                className="field"
                required
              />

              <p className="mt-2 text-xs text-slate-500">
                Number of non-veg lunch boxes
              </p>

            </div>

          </div>

          {demo && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">

              <label className="field-label">
                Simulated Order Time (IST)
              </label>

              <input
                type="time"
                value={simulatedTime}
                onChange={event =>
                  setSimulatedTime(event.target.value)
                }
                className="field"
                required
              />

              <div className="mt-3 flex flex-wrap gap-2">

                {['09:30', '09:59', '10:00', '10:04']
                  .map(time => (
                    <button
                      key={time}
                      type="button"
                      onClick={() =>
                        setSimulatedTime(time)
                      }
                      className={`rounded-lg border px-3 py-2 text-sm ${
                        simulatedTime === time
                          ? 'border-amber-600 bg-amber-200'
                          : 'border-amber-200 bg-white'
                      }`}
                    >
                      {time}
                    </button>
                  ))}

              </div>

              <p className="mt-3 text-xs text-amber-800">
                Test accepted and rejected orders without
                changing the real server time.
              </p>

            </div>
          )}

          <div className="flex items-center justify-between rounded-xl bg-slate-100 p-4">

            <span className="font-medium">
              Total lunch boxes
            </span>

            <span className="text-3xl font-bold">
              {total}
            </span>

          </div>

          {message && (
            <div
              role="alert"
              className={`flex items-start gap-3 rounded-xl p-4 text-sm ${
                success
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-red-100 text-red-800'
              }`}
            >
              {success
                ? <CheckCircle2 size={20} />
                : <AlertCircle size={20} />
              }

              <span>{message}</span>

            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="primary-button w-full justify-center"
          >
            <Send size={18} />

            {loading
              ? 'Submitting...'
              : demo
                ? 'Submit Demo Order'
                : 'Confirm Lunch Order'}
          </button>

        </form>

        <div className="space-y-5">

          <CutoffTimer />

          <div className="panel p-5">

            <h3 className="section-title">
              Ordering Policy
            </h3>

            <ul className="mt-4 space-y-3 text-sm text-slate-600">

              <li>• Orders close at 10:00 AM IST.</li>

              <li>• Late orders are automatically rejected.</li>

              <li>• Kitchens are assigned automatically.</li>

              <li>• Only accepted orders enter preparation totals.</li>

              <li>• Demo orders are separate from live orders.</li>

            </ul>

          </div>

        </div>

      </div>

    </div>
  );
}