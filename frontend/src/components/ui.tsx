import type { ReactNode } from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function Button({
  children,
  className,
  variant = "primary",
  type = "button",
  onClick,
}: {
  children: ReactNode;
  className?: string;
  variant?: "primary" | "secondary" | "ghost" | "danger";
  type?: "button" | "submit";
  onClick?: () => void;
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      className={cn(
        "inline-flex min-h-10 items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition",
        "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300",
        variant === "primary" && "bg-emerald-400 text-slate-950 shadow-lg shadow-emerald-950/30 hover:bg-lime-300",
        variant === "secondary" && "border border-white/15 bg-white/8 text-slate-100 hover:bg-white/12",
        variant === "ghost" && "text-slate-300 hover:bg-white/8 hover:text-white",
        variant === "danger" && "bg-rose-500/15 text-rose-100 hover:bg-rose-500/25",
        className,
      )}
    >
      {children}
    </button>
  );
}

export function Card({
  children,
  className,
  accent = false,
}: {
  children: ReactNode;
  className?: string;
  accent?: boolean;
}) {
  return (
    <div
      className={cn(
        "min-w-0 rounded-2xl border border-white/10 bg-slate-950/58 p-5 shadow-2xl shadow-black/20 backdrop-blur-xl",
        accent && "bg-gradient-to-br from-emerald-400/16 via-slate-950/70 to-lime-300/8",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function Badge({
  children,
  tone = "emerald",
  className,
}: {
  children: ReactNode;
  tone?: "emerald" | "slate" | "amber" | "rose" | "sky" | "lime";
  className?: string;
}) {
  const tones = {
    emerald: "border-emerald-300/30 bg-emerald-400/12 text-emerald-100",
    slate: "border-slate-300/20 bg-slate-400/10 text-slate-200",
    amber: "border-amber-300/30 bg-amber-400/12 text-amber-100",
    rose: "border-rose-300/30 bg-rose-400/12 text-rose-100",
    sky: "border-sky-300/30 bg-sky-400/12 text-sky-100",
    lime: "border-lime-300/30 bg-lime-400/12 text-lime-100",
  };
  return (
    <span className={cn("inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium", tones[tone], className)}>
      {children}
    </span>
  );
}

export function PageShell({
  eyebrow,
  title,
  description,
  actions,
  children,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          {eyebrow ? <p className="mb-2 text-xs font-semibold uppercase tracking-[0.24em] text-emerald-200/80">{eyebrow}</p> : null}
          <h1 className="text-3xl font-semibold tracking-tight text-white md:text-4xl">{title}</h1>
          {description ? <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-300">{description}</p> : null}
        </div>
        {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
      </div>
      {children}
    </div>
  );
}

export function MetricCard({
  label,
  value,
  detail,
  icon,
  tone = "emerald",
}: {
  label: string;
  value: ReactNode;
  detail?: string;
  icon?: ReactNode;
  tone?: "emerald" | "slate" | "amber" | "rose" | "sky" | "lime";
}) {
  return (
    <Card className="min-h-[132px]">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-slate-400">{label}</p>
          <p className="mt-3 text-2xl font-semibold text-white">{value}</p>
        </div>
        {icon ? <Badge tone={tone} className="grid h-10 w-10 place-items-center p-0">{icon}</Badge> : null}
      </div>
      {detail ? <p className="mt-3 text-sm text-slate-400">{detail}</p> : null}
    </Card>
  );
}

export function ChartFrame({
  title,
  subtitle,
  children,
  className,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Card className={cn("min-h-[360px] min-w-0 overflow-hidden", className)}>
      <div className="mb-4">
        <h3 className="text-base font-semibold text-white">{title}</h3>
        {subtitle ? <p className="mt-1 text-sm text-slate-400">{subtitle}</p> : null}
      </div>
      <div className="h-[280px] min-h-[280px] min-w-0">{children}</div>
    </Card>
  );
}

export function Tabs({
  tabs,
  active,
  onChange,
}: {
  tabs: string[];
  active: string;
  onChange: (tab: string) => void;
}) {
  return (
    <div className="flex gap-1 overflow-x-auto rounded-2xl border border-white/10 bg-slate-950/70 p-1">
      {tabs.map((tab) => (
        <button
          key={tab}
          type="button"
          onClick={() => onChange(tab)}
          className={cn(
            "whitespace-nowrap rounded-xl px-3 py-2 text-sm font-medium text-slate-400 transition",
            active === tab && "bg-emerald-400 text-slate-950 shadow-lg shadow-emerald-950/30",
          )}
        >
          {tab}
        </button>
      ))}
    </div>
  );
}

export function Field({
  label,
  value,
  onChange,
  type = "number",
  placeholder,
}: {
  label: string;
  value: string | number;
  onChange: (value: string) => void;
  type?: "text" | "number" | "email" | "password";
  placeholder?: string;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-xs font-medium uppercase tracking-[0.16em] text-slate-400">{label}</span>
      <input
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className="h-11 w-full rounded-xl border border-white/10 bg-slate-950/70 px-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-emerald-300/70"
      />
    </label>
  );
}

export function DataTable({
  rows,
  columns,
}: {
  rows: Record<string, unknown>[];
  columns: { key: string; label: string }[];
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-white/10">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-white/10 text-sm">
          <thead className="bg-white/5 text-left text-xs uppercase tracking-[0.16em] text-slate-400">
            <tr>
              {columns.map((column) => (
                <th key={column.key} className="px-4 py-3 font-medium">
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {rows.map((row, index) => (
              <tr key={`${index}-${String(row[columns[0]?.key] ?? "row")}`} className="bg-slate-950/35">
                {columns.map((column) => (
                  <td key={column.key} className="px-4 py-3 text-slate-300">
                    {String(row[column.key] ?? "--")}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
