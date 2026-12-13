import type { LucideIcon } from 'lucide-react';

interface Props {
  title: string;
  value: number | string;
  subtitle: string;
  icon: LucideIcon;
  color?: 'green' | 'orange' | 'red' | 'blue';
}

const colors = {
  green: 'bg-emerald-100 text-emerald-700',
  orange: 'bg-orange-100 text-orange-700',
  red: 'bg-red-100 text-red-700',
  blue: 'bg-blue-100 text-blue-700'
};

export default function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  color = 'green'
}: Props) {
  return (
    <div className="panel p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">
          {title}
        </p>

        <div className={`rounded-xl p-3 ${colors[color]}`}>
          <Icon size={21} />
        </div>
      </div>

      <h2 className="mt-3 text-3xl font-bold text-slate-900">
        {value}
      </h2>

      <p className="mt-2 text-xs text-slate-500">
        {subtitle}
      </p>
    </div>
  );
}