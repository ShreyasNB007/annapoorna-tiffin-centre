import { useEffect, useState } from 'react';
import { Clock3, LockKeyhole } from 'lucide-react';

import { fetchSystemStatus } from '../services/api';

export default function CutoffTimer() {
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    let offset: number | null = null;

    async function synchronize() {
      try {
        const status = await fetchSystemStatus();

        if (active) {
          offset =
            new Date(status.serverTime).getTime()
            - Date.now();

          setNow(Date.now() + offset);
        }
      } catch {
        if (active) {
          offset = null;
          setNow(null);
        }
      }
    }

    void synchronize();

    const clock = setInterval(() => {
      if (offset !== null) {
        setNow(Date.now() + offset);
      }
    }, 1000);

    const sync = setInterval(
      synchronize,
      30000
    );

    return () => {
      active = false;
      clearInterval(clock);
      clearInterval(sync);
    };
  }, []);

  if (now === null) {
    return (
      <div className="panel p-4 text-sm text-slate-500">
        Synchronizing server clock...
      </div>
    );
  }

  const istDate = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).formatToParts(new Date(now));

  const part = (type: string) =>
    istDate.find(item => item.type === type)?.value;

  const date =
    `${part('year')}-${part('month')}-${part('day')}`;

  const cutoff = new Date(
    `${date}T10:00:00+05:30`
  ).getTime();

  const remaining = Math.max(
    0,
    Math.ceil((cutoff - now) / 1000)
  );

  const open = now < cutoff;

  const hours = Math.floor(remaining / 3600);

  const minutes = Math.floor(
    (remaining % 3600) / 60
  );

  const seconds = remaining % 60;

  const countdown = [hours, minutes, seconds]
    .map(value => String(value).padStart(2, '0'))
    .join(':');

  return (
    <div className={`rounded-2xl border p-5 ${
      open
        ? 'border-emerald-200 bg-emerald-50'
        : 'border-orange-200 bg-orange-50'
    }`}>
      <div className="flex items-center gap-3">
        {open
          ? <Clock3 className="text-emerald-700" />
          : <LockKeyhole className="text-orange-700" />
        }

        <div>
          <p className="font-semibold">
            {open
              ? 'Lunch ordering is open'
              : 'Lunch ordering is closed'}
          </p>

          <p className="text-xs text-slate-600">
            Daily cutoff: 10:00 AM IST
          </p>
        </div>
      </div>

      {open && (
        <div className="mt-4 font-mono text-3xl font-bold text-emerald-800">
          {countdown}
        </div>
      )}

      {!open && (
        <p className="mt-3 text-sm text-orange-800">
          Today's ordering deadline has passed.
          Use Demo mode to test order submission.
        </p>
      )}
    </div>
  );
}