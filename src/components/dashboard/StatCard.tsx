interface StatCardProps {
  title: string;
  value: string | number | null;
  unit?: string;
}

export const StatCard = ({ title, value, unit }: StatCardProps) => (
  <div className="bg-card p-4 sm:p-5">
    <dt className="text-sm text-muted-foreground">{title}</dt>
    <dd className="mt-2 flex flex-wrap items-baseline gap-x-2 text-xl font-medium tabular-nums sm:text-2xl">
      {value ?? <span className="text-base font-normal text-muted-foreground">No data</span>}
      {unit && value !== null && <span className="text-xs font-normal text-muted-foreground">{unit}</span>}
    </dd>
  </div>
);
