import { useMemo, useState } from "react";
import type { ComponentType } from "react";
import {
  Activity,
  Bell,
  Bot,
  ChevronLeft,
  CircleGauge,
  CloudRain,
  Command,
  Database,
  FileText,
  Gauge,
  Leaf,
  LineChart,
  LogOut,
  Menu,
  Microscope,
  MonitorCog,
  Search,
  Settings,
  ShieldAlert,
  Sprout,
  SunMedium,
  UploadCloud,
  UserRound,
  Wheat,
  Workflow,
} from "lucide-react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { Badge, Button, cn } from "../components/ui";
import type { UserRole } from "../hooks/useAuth";

type NavItem = {
  to: string;
  label: string;
  icon: ComponentType<{ size?: number; className?: string }>;
};

const sections: { title: string; items: NavItem[] }[] = [
  {
    title: "Overview",
    items: [
      { to: "/app/dashboard", label: "Dashboard", icon: CircleGauge },
      { to: "/app/command-center", label: "Farm Command Center", icon: Command },
    ],
  },
  {
    title: "Intelligence",
    items: [
      { to: "/app/intelligence/productivity", label: "Productivity", icon: LineChart },
      { to: "/app/intelligence/climate", label: "Climate", icon: CloudRain },
      { to: "/app/intelligence/market", label: "Market", icon: Activity },
      { to: "/app/intelligence/risk", label: "Risk", icon: ShieldAlert },
      { to: "/app/intelligence/suitability", label: "Suitability", icon: Leaf },
    ],
  },
  {
    title: "AI Tools",
    items: [
      { to: "/app/ai/crop-recommendation", label: "Crop Recommendation", icon: Sprout },
      { to: "/app/ai/yield-prediction", label: "Yield Prediction", icon: Gauge },
      { to: "/app/reports/weekly-strategy", label: "Farm Strategy Report", icon: FileText },
      { to: "/app/ai/agent-console", label: "Agent Console", icon: Bot },
    ],
  },
  {
    title: "Future Modules",
    items: [
      { to: "/app/future/disease-detection", label: "Disease Detection", icon: UploadCloud },
      { to: "/app/future/soil", label: "Soil Intelligence", icon: Microscope },
      { to: "/app/future/chatbot", label: "Farmer Chatbot", icon: Bot },
      { to: "/app/future/digital-twin", label: "Digital Twin", icon: Workflow },
    ],
  },
  {
    title: "Admin",
    items: [
      { to: "/app/admin/data-health", label: "Data Health", icon: Database },
      { to: "/app/admin/model-monitoring", label: "Model Monitoring", icon: MonitorCog },
      { to: "/app/admin/settings", label: "Settings", icon: Settings },
      { to: "/app/admin/about", label: "About", icon: SunMedium },
    ],
  },
];

type Props = {
  role: UserRole;
  email: string;
  onLogout: () => void;
};

function humanizePath(pathname: string) {
  const labels: Record<string, string> = {
    ai: "AI",
    admin: "Admin",
    future: "Future",
    intelligence: "Intelligence",
    reports: "Reports",
  };
  const parts = pathname
    .replace(/^\/app\/?/, "")
    .split("/")
    .filter(Boolean);
  if (!parts.length) return ["Dashboard"];
  return parts.map((part) => labels[part] ?? part.replace(/-/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase()));
}

export function AppLayout({ role, email, onLogout }: Props) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const breadcrumbs = useMemo(() => humanizePath(location.pathname), [location.pathname]);

  return (
    <div className="min-h-screen bg-app text-slate-100">
      <div
        className={cn(
          "fixed inset-y-0 left-0 z-40 border-r border-white/10 bg-slate-950/92 backdrop-blur-2xl transition-all duration-300 lg:sticky lg:top-0 lg:float-left lg:h-screen",
          collapsed ? "w-[88px]" : "w-[292px]",
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0",
        )}
      >
        <div className="flex h-full flex-col">
          <div className="flex h-20 items-center justify-between px-4">
            <Link to="/app/dashboard" className="flex min-w-0 items-center gap-3">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border border-emerald-300/30 bg-emerald-400/15">
                <Wheat size={22} className="text-lime-200" />
              </span>
              {!collapsed ? (
                <span className="min-w-0">
                  <span className="block truncate text-lg font-semibold text-white">AgriSense AI</span>
                  <span className="block truncate text-xs text-slate-400">Farm Intelligence</span>
                </span>
              ) : null}
            </Link>
            <button
              type="button"
              onClick={() => setCollapsed((value) => !value)}
              className="hidden h-9 w-9 place-items-center rounded-xl border border-white/10 text-slate-400 hover:bg-white/8 hover:text-white lg:grid"
              aria-label="Toggle sidebar"
            >
              <ChevronLeft size={17} className={cn("transition", collapsed && "rotate-180")} />
            </button>
          </div>

          <nav className="flex-1 overflow-y-auto px-3 pb-5">
            {sections.map((section) => (
              <div key={section.title} className="mb-5">
                {!collapsed ? (
                  <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">{section.title}</p>
                ) : null}
                <div className="space-y-1">
                  {section.items.map((item) => {
                    const Icon = item.icon;
                    return (
                      <NavLink
                        key={item.to}
                        to={item.to}
                        onClick={() => setMobileOpen(false)}
                        className={({ isActive }) =>
                          cn(
                            "group flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium text-slate-400 transition hover:bg-white/8 hover:text-white",
                            collapsed && "justify-center px-0",
                            isActive && "bg-emerald-400/14 text-emerald-100 ring-1 ring-emerald-300/20",
                          )
                        }
                      >
                        <Icon size={18} className="shrink-0" />
                        {!collapsed ? <span className="truncate">{item.label}</span> : null}
                      </NavLink>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>

          <div className="border-t border-white/10 p-3">
            <div className={cn("rounded-2xl bg-white/6 p-3", collapsed && "grid place-items-center p-2")}>
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-lime-300 text-slate-950">
                  <UserRound size={18} />
                </span>
                {!collapsed ? (
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-white">{email}</p>
                    <Badge tone="emerald" className="mt-1">{role}</Badge>
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </div>

      {mobileOpen ? (
        <button
          aria-label="Close navigation"
          className="fixed inset-0 z-30 bg-black/60 lg:hidden"
          type="button"
          onClick={() => setMobileOpen(false)}
        />
      ) : null}

      <div className={cn("min-h-screen transition-all duration-300 lg:pl-0", collapsed ? "lg:ml-[88px]" : "lg:ml-[292px]")}>
        <header className="sticky top-0 z-20 border-b border-white/10 bg-slate-950/72 backdrop-blur-2xl">
          <div className="flex min-h-20 items-center justify-between gap-4 px-4 md:px-6">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 text-slate-300 lg:hidden"
                aria-label="Open navigation"
              >
                <Menu size={18} />
              </button>
              <div className="hidden min-w-0 text-sm text-slate-400 md:block">
                <span>AgriSense AI</span>
                {breadcrumbs.map((crumb) => (
                  <span key={crumb} className="text-slate-300">
                    <span className="px-2 text-slate-600">/</span>
                    {crumb}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex flex-1 items-center justify-end gap-2">
              <label className="hidden h-11 w-full max-w-md items-center gap-2 rounded-2xl border border-white/10 bg-white/6 px-3 text-sm text-slate-400 md:flex">
                <Search size={17} />
                <input
                  className="w-full bg-transparent text-slate-200 outline-none placeholder:text-slate-500"
                  placeholder="Search crops, states, reports"
                />
              </label>
              <button type="button" className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 text-slate-300 hover:bg-white/8" aria-label="Notifications">
                <Bell size={18} />
              </button>
              <Link to="/app/admin/settings" className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 text-slate-300 hover:bg-white/8" aria-label="Settings">
                <Settings size={18} />
              </Link>
              <Button variant="danger" className="hidden md:inline-flex" onClick={onLogout}>
                <LogOut size={16} />
                Logout
              </Button>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1600px] px-4 py-6 md:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
