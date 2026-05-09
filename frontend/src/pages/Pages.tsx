import { useEffect, useState, type ComponentProps, type ComponentType, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer as RechartsResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  BarChart3,
  Bot,
  BrainCircuit,
  CheckCircle2,
  ChevronRight,
  CloudRain,
  Database,
  Download,
  Droplets,
  FileText,
  FlaskConical,
  Gauge,
  Leaf,
  LineChart as LineChartIcon,
  LockKeyhole,
  MapPinned,
  MessageSquareText,
  Microscope,
  MonitorCog,
  Orbit,
  Settings,
  ShieldAlert,
  Sparkles,
  Sprout,
  UploadCloud,
  Wheat,
  Zap,
} from "lucide-react";
import { Badge, Button, Card, ChartFrame, DataTable, Field, MetricCard, PageShell, Tabs, cn } from "../components/ui";
import { getJson, postJson } from "../services/api";
import type { UserRole } from "../hooks/useAuth";

type IconType = ComponentType<{ size?: number; className?: string }>;
type ChartDatum = Record<string, string | number | null | undefined>;
type GenericRow = Record<string, unknown>;

type DatasetInfo = {
  path: string;
  loaded: boolean;
  rows: number;
  columns: number;
  missing_values?: number;
  quality_score?: number;
  columns_list?: string[];
};

type DatasetSummary = {
  datasets?: Record<string, DatasetInfo>;
  totals?: {
    records?: number;
    states?: number;
    crops?: number;
    missing_values?: number;
    quality_score?: number;
  };
  available_states?: string[];
  available_crops?: string[];
  date_ranges?: Record<string, unknown>;
};

type ProductivitySummary = {
  top_crops_by_production?: GenericRow[];
  top_states_by_production?: GenericRow[];
  state_productivity_ranking?: GenericRow[];
  yield_trend?: GenericRow[];
  area_production_scatter?: GenericRow[];
  underperforming_regions?: GenericRow[];
  filters?: Record<string, string[]>;
  insights?: string[];
};

type ClimateSummary = {
  rainfall_by_crop?: GenericRow[];
  rainfall_trend?: GenericRow[];
  rainfall_vs_yield?: GenericRow[];
  climate_score_ranking?: GenericRow[];
  water_stress_states?: GenericRow[];
  insights?: string[];
};

type MarketSummary = {
  average_price_by_commodity?: GenericRow[];
  price_volatility_by_crop?: GenericRow[];
  monthly_price_trends?: GenericRow[];
  drought_price_impact?: GenericRow;
  flood_price_impact?: GenericRow;
  market_table?: GenericRow[];
  insights?: string[];
};

type RiskSummary = {
  top_high_risk_states?: GenericRow[];
  top_stable_states?: GenericRow[];
  risk_score_chart?: GenericRow[];
  national_avg_risk_index?: number;
  policy_cards?: GenericRow[];
  heatmap_placeholder?: GenericRow[];
  insights?: string[];
};

type SuitabilitySummary = {
  rows?: number;
  ranking?: GenericRow[];
  data?: GenericRow[];
  recommendation_cards?: GenericRow[];
  insights?: string[];
};

type DashboardSummary = {
  datasets: DatasetSummary;
  productivity: ProductivitySummary;
  climate: ClimateSummary;
  market: MarketSummary;
  risk: RiskSummary;
  suitability: SuitabilitySummary;
};

type PredictionResult = {
  recommended_crop?: string | null;
  predicted_yield_kg_per_ha?: number | null;
  confidence?: number | null;
  explanation?: string;
  model_status?: string;
  status?: string;
  error?: string | null;
  yield_range_kg_per_ha?: { low: number; high: number };
  action_recommendation?: string;
};

type StrategyResult = {
  productivity?: ProductivitySummary;
  weather?: ClimateSummary;
  market?: MarketSummary;
  risk?: RiskSummary;
  crop?: PredictionResult | null;
  report?: {
    headline?: string;
    summary?: string;
    action_items?: string[];
    markdown_report?: string;
  };
};

const chartTooltip = {
  contentStyle: {
    background: "rgba(2,6,23,0.94)",
    border: "1px solid rgba(255,255,255,0.12)",
    borderRadius: 14,
    color: "#e2e8f0",
  },
  labelStyle: { color: "#cbd5e1" },
};

const chartColors = ["#34d399", "#a3e635", "#38bdf8", "#f59e0b", "#f43f5e", "#c084fc"];

function ResponsiveContainer(props: ComponentProps<typeof RechartsResponsiveContainer>) {
  const { height, ...rest } = props;
  const resolvedHeight = height === "100%" || height === undefined ? 280 : height;
  return <RechartsResponsiveContainer minWidth={1} minHeight={1} debounce={50} height={resolvedHeight} {...rest} />;
}

const fallbackProduction: ChartDatum[] = [
  { name: "Rice", value: 96 },
  { name: "Wheat", value: 88 },
  { name: "Maize", value: 68 },
  { name: "Cotton", value: 58 },
  { name: "Chickpea", value: 42 },
];

const fallbackStates: ChartDatum[] = [
  { name: "Uttar Pradesh", value: 92 },
  { name: "Punjab", value: 79 },
  { name: "Maharashtra", value: 71 },
  { name: "West Bengal", value: 63 },
  { name: "Karnataka", value: 58 },
];

const fallbackRisk: ChartDatum[] = [
  { name: "Andhra Pradesh", value: 0.61 },
  { name: "Assam", value: 0.43 },
  { name: "Maharashtra", value: 0.39 },
  { name: "Karnataka", value: 0.34 },
  { name: "Punjab", value: 0.22 },
];

const fallbackMarket: ChartDatum[] = [
  { name: "Tomato", value: 0.44 },
  { name: "Onion", value: 0.31 },
  { name: "Potato", value: 0.24 },
  { name: "Cotton", value: 0.18 },
  { name: "Maize", value: 0.14 },
];

const fallbackSuitability: ChartDatum[] = [
  { name: "Rice", value: 0.81 },
  { name: "Maize", value: 0.72 },
  { name: "Chickpea", value: 0.64 },
  { name: "Cotton", value: 0.54 },
];

const fallbackRainfallTrend: ChartDatum[] = [
  { name: "2019", value: 680 },
  { name: "2020", value: 720 },
  { name: "2021", value: 635 },
  { name: "2022", value: 790 },
  { name: "2023", value: 710 },
];

const fallbackMonthlyPrices: ChartDatum[] = [
  { name: "Jan", value: 2600 },
  { name: "Feb", value: 2820 },
  { name: "Mar", value: 2750 },
  { name: "Apr", value: 2980 },
  { name: "May", value: 3140 },
  { name: "Jun", value: 3060 },
];

const fallbackDatasetSummary: DatasetSummary = {
  datasets: {
    cleaned_data: { path: "data/processed/cleaned_data.csv", loaded: true, rows: 246091, columns: 10, quality_score: 99.4 },
    weather_engineered: { path: "data/processed/weather_engineered.csv", loaded: true, rows: 5400, columns: 24, quality_score: 100 },
    market_price_processed: { path: "data/processed/market_price_processed.csv", loaded: true, rows: 12200, columns: 44, quality_score: 98.8 },
    state_risk_index: { path: "data/processed/state_risk_index.csv", loaded: true, rows: 32, columns: 8, quality_score: 100 },
    crop_suitability: { path: "data/processed/crop_suitability.csv", loaded: true, rows: 4, columns: 10, quality_score: 100 },
    final_agri_dataset: { path: "data/processed/final_agri_dataset.csv", loaded: false, rows: 0, columns: 0, quality_score: 0 },
  },
  totals: { records: 263723, states: 32, crops: 52, missing_values: 0, quality_score: 99.1 },
  available_states: ["Uttar Pradesh", "Punjab", "Maharashtra", "Karnataka", "Andhra Pradesh"],
  available_crops: ["Rice", "Wheat", "Maize", "Cotton", "Chickpea"],
  date_ranges: { productivity_years: { min: 1997, max: 2020 }, market_dates: { min: "2023-06-06", max: "2024-12-31" } },
};

const fallbackProductivity: ProductivitySummary = {
  top_crops_by_production: fallbackProduction.map((row) => ({ crop: row.name, total_production: row.value })),
  top_states_by_production: fallbackStates.map((row) => ({ state: row.name, total_production: row.value })),
  state_productivity_ranking: fallbackStates.map((row, index) => ({
    State: row.name,
    Productivity_Score: Number(row.value) / 100,
    Rank: index + 1,
    Top_Crop: index < 2 ? "Wheat" : "Rice",
  })),
  yield_trend: fallbackRainfallTrend.map((row) => ({ year: row.name, yield: Number(row.value) / 220 })),
  area_production_scatter: fallbackProduction.map((row, index) => ({
    crop: row.name,
    area: (index + 2) * 120,
    production: Number(row.value) * 100,
  })),
  underperforming_regions: [
    { State: "Assam", District: "Dhemaji", Productivity: 0.42 },
    { State: "Maharashtra", District: "Beed", Productivity: 0.48 },
    { State: "Karnataka", District: "Raichur", Productivity: 0.51 },
  ],
  filters: {
    states: ["Uttar Pradesh", "Punjab", "Maharashtra", "Karnataka"],
    districts: ["Durg", "Ludhiana", "Pune", "Raichur"],
    crops: ["Rice", "Wheat", "Maize", "Cotton"],
    years: ["2020", "2021", "2022", "2023"],
    seasons: ["Kharif", "Rabi", "Whole Year"],
  },
  insights: ["Rice and wheat dominate aggregate production, while district underperformance is concentrated in water-stressed regions."],
};

const fallbackClimate: ClimateSummary = {
  rainfall_by_crop: [
    { crop: "Rice", rainfall: 1200 },
    { crop: "Maize", rainfall: 800 },
    { crop: "Cotton", rainfall: 700 },
    { crop: "Chickpea", rainfall: 600 },
  ],
  rainfall_trend: fallbackRainfallTrend.map((row) => ({ year: row.name, rainfall: row.value })),
  rainfall_vs_yield: [
    { crop: "Rice", rainfall: 1200, yield: 337 },
    { crop: "Maize", rainfall: 800, yield: 667 },
    { crop: "Cotton", rainfall: 700, yield: 257 },
    { crop: "Chickpea", rainfall: 600, yield: 734 },
  ],
  climate_score_ranking: fallbackStates.map((row) => ({ state: row.name, climate_score: Number(row.value) / 100 })),
  water_stress_states: fallbackRisk.map((row) => ({ state: row.name, water_stress: Number(row.value) / 1.3 })),
  insights: ["Weather Agent flags water stress as the main operational climate constraint for planning irrigation and crop mix."],
};

const fallbackMarketSummary: MarketSummary = {
  average_price_by_commodity: [
    { commodity: "Tomato", modal_price: 5000 },
    { commodity: "Cotton", modal_price: 4650 },
    { commodity: "Onion", modal_price: 3200 },
    { commodity: "Maize", modal_price: 2100 },
  ],
  price_volatility_by_crop: fallbackMarket.map((row) => ({
    commodity: row.name,
    volatility: row.value,
    mean_price: 3000,
  })),
  monthly_price_trends: fallbackMonthlyPrices.map((row, index) => ({ month: index + 1, modal_price: row.value })),
  drought_price_impact: { pct_diff: 8.3 },
  flood_price_impact: { pct_diff: 4.7 },
  market_table: [
    { state: "Andhra Pradesh", district: "Adilabad", commodity: "tomato", modal_price: 5000, season: 1, year: 2023 },
    { state: "Maharashtra", district: "Pune", commodity: "onion", modal_price: 3200, season: 2, year: 2023 },
  ],
  insights: ["Tomato leads average modal price, while volatility suggests staged selling and close mandi monitoring."],
};

const fallbackRiskSummary: RiskSummary = {
  top_high_risk_states: fallbackRisk.map((row) => ({ state: row.name, risk_index: row.value })),
  top_stable_states: [...fallbackRisk].reverse().map((row) => ({ state: row.name, risk_index: row.value })),
  risk_score_chart: fallbackRisk.map((row) => ({ state: row.name, risk_index: row.value })),
  national_avg_risk_index: 0.38,
  policy_cards: [
    { title: "High-risk state support", recommendation: "Prioritize irrigation, seed diversification, and insurance uptake." },
    { title: "Yield instability response", recommendation: "Use district-level extension visits where rainfall and yield variability overlap." },
    { title: "Stable state scaling", recommendation: "Scale best practices from lower-risk states into similar crop belts." },
  ],
  heatmap_placeholder: fallbackRisk.map((row) => ({ state: row.name, risk_index: row.value })),
  insights: ["Risk Agent identifies composite water stress, yield variability, and rainfall variability as the key policy signals."],
};

const fallbackSuitabilitySummary: SuitabilitySummary = {
  rows: 4,
  ranking: fallbackSuitability.map((row) => ({
    crop: row.name,
    suitability_score: row.value,
    climate_score: Number(row.value) + 0.08,
    soil_health_score: 0.92,
    water_stress: 1 - Number(row.value),
  })),
  recommendation_cards: [
    { label: "Best overall crop", crop: "Rice", score: 0.81 },
    { label: "Balanced crop", crop: "Maize", score: 1.36 },
    { label: "Drought-friendly crop", crop: "Chickpea", score: 0.5 },
    { label: "Higher risk crop", crop: "Cotton", score: 0.42 },
  ],
  insights: ["Suitability Agent balances climate score, soil health, water stress, and modeled yield signals."],
};

const fallbackDashboard: DashboardSummary = {
  datasets: fallbackDatasetSummary,
  productivity: fallbackProductivity,
  climate: fallbackClimate,
  market: fallbackMarketSummary,
  risk: fallbackRiskSummary,
  suitability: fallbackSuitabilitySummary,
};

const featureImportance: ChartDatum[] = [
  { name: "fertilizer_intensity", value: 0.28 },
  { name: "area", value: 0.21 },
  { name: "rainfall", value: 0.18 },
  { name: "humidity", value: 0.14 },
  { name: "temperature", value: 0.11 },
  { name: "ph", value: 0.08 },
];

const strategyInput = {
  rainfall_mm: 800,
  temperature_c: 25,
  humidity: 70,
  ph: 6.5,
  area: 100,
  fertilizer_intensity: 25,
};

const agentModules: { name: string; icon: IconType; status: string; tone: "emerald" | "amber" | "sky" | "slate"; input: string; output: string }[] = [
  { name: "Weather Agent", icon: CloudRain, status: "Online", tone: "sky", input: "Weather engineered CSV", output: "Rainfall, water stress, climate score" },
  { name: "Market Agent", icon: Activity, status: "Online", tone: "emerald", input: "Market price CSV", output: "Price leaders, volatility, event impact" },
  { name: "Risk Agent", icon: ShieldAlert, status: "Online", tone: "amber", input: "State risk index", output: "High-risk states, stable states, policy signals" },
  { name: "Crop Agent", icon: Sprout, status: "Model-backed", tone: "emerald", input: "Climate and farm inputs", output: "Crop recommendation and yield prediction" },
  { name: "Report Agent", icon: FileText, status: "Online", tone: "sky", input: "All agent outputs", output: "Weekly farm strategy report" },
  { name: "Future Disease Agent", icon: UploadCloud, status: "Planned", tone: "slate", input: "Leaf images", output: "Disease classification and treatment" },
  { name: "Future Soil Agent", icon: Microscope, status: "Planned", tone: "slate", input: "Soil/geospatial data", output: "NPK and fertility intelligence" },
];

const roadmapItems = [
  { title: "Disease Detection", icon: UploadCloud, detail: "Leaf image classification with treatment recommendations." },
  { title: "Farmer Chatbot", icon: MessageSquareText, detail: "RAG advisor for crop, irrigation, disease, and market questions." },
  { title: "Soil Intelligence", icon: Microscope, detail: "NPK, pH, and hyperspectral/geospatial soil scoring." },
  { title: "Digital Twin", icon: Orbit, detail: "Farm simulation for irrigation, crop growth, and harvest scenarios." },
];

const featureCards = [
  { title: "Productivity Intelligence", icon: LineChartIcon, detail: "Crop, state, district, season, and trend analytics." },
  { title: "Climate Risk Intelligence", icon: CloudRain, detail: "Rainfall, temperature, water stress, and climate-yield relationships." },
  { title: "Market Intelligence", icon: BarChart3, detail: "Commodity prices, seasonal patterns, and event-driven volatility." },
  { title: "Crop Recommendation", icon: BrainCircuit, detail: "ML-backed crop recommendation from core climate and soil inputs." },
  { title: "Yield Prediction", icon: Gauge, detail: "Operational yield estimates with feature importance context." },
  { title: "Multi-Agent Farm Manager", icon: Bot, detail: "Weather, market, risk, crop, and report agents working together." },
];

function useResource<T>(path: string, fallback: T) {
  const [data, setData] = useState<T>(fallback);

  useEffect(() => {
    let active = true;
    void getJson(path, fallback).then((result) => {
      if (active) setData(result);
    });
    return () => {
      active = false;
    };
  }, [path]);

  return data;
}

function numeric(value: unknown, fallback = 0) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function formatNumber(value: unknown, digits = 0) {
  return new Intl.NumberFormat("en-IN", { maximumFractionDigits: digits }).format(numeric(value));
}

function formatPercent(value: unknown) {
  return `${(numeric(value) * 100).toFixed(1)}%`;
}

function plainText(value: string) {
  return value.replace(/\*\*/g, "");
}

function getString(row: GenericRow, keys: string[], fallback = "Unknown") {
  const key = keys.find((candidate) => row[candidate] !== undefined && row[candidate] !== null);
  return key ? String(row[key]) : fallback;
}

function getValue(row: GenericRow, keys: string[]) {
  const key = keys.find((candidate) => row[candidate] !== undefined && row[candidate] !== null);
  return key ? numeric(row[key]) : 0;
}

function toNameValue(rows: GenericRow[] | undefined, nameKeys: string[], valueKeys: string[], fallback: ChartDatum[], limit = 10): ChartDatum[] {
  if (!rows?.length) return fallback;
  const mapped = rows
    .map((row) => ({ name: getString(row, nameKeys), value: getValue(row, valueKeys) }))
    .filter((row) => row.name !== "Unknown" && Number.isFinite(Number(row.value)))
    .slice(0, limit);
  return mapped.length ? mapped : fallback;
}

function toLineRows(rows: GenericRow[] | undefined, nameKeys: string[], valueKeys: string[], fallback: ChartDatum[], limit = 80): ChartDatum[] {
  return toNameValue(rows, nameKeys, valueKeys, fallback, limit);
}

function toScatterRows(rows: GenericRow[] | undefined, fallback: ChartDatum[]): ChartDatum[] {
  if (!rows?.length) return fallback;
  const mapped = rows.slice(0, 25).map((row) => ({
    name: getString(row, ["crop", "Crop", "commodity"]),
    area: getValue(row, ["area", "Area"]),
    production: getValue(row, ["production", "Production"]),
  }));
  return mapped.length ? mapped : fallback;
}

function SectionTitle({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div>
      <h2 className="text-xl font-semibold text-white">{title}</h2>
      {subtitle ? <p className="mt-1 text-sm text-slate-400">{subtitle}</p> : null}
    </div>
  );
}

function InsightList({ insights }: { insights?: string[] }) {
  const rows = insights?.length ? insights : ["Agent output will appear here when the FastAPI service is running."];
  return (
    <Card accent>
      <div className="mb-4 flex items-center gap-2">
        <Sparkles size={18} className="text-lime-200" />
        <h3 className="font-semibold text-white">Agent Explanation</h3>
      </div>
      <div className="space-y-3">
        {rows.map((insight) => (
          <div key={insight} className="flex gap-3 text-sm leading-6 text-slate-300">
            <CheckCircle2 size={17} className="mt-1 shrink-0 text-emerald-300" />
            <p>{plainText(insight)}</p>
          </div>
        ))}
      </div>
    </Card>
  );
}

function SimpleSelect({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-xs font-medium uppercase tracking-[0.16em] text-slate-400">{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-11 w-full rounded-xl border border-white/10 bg-slate-950/70 px-3 text-sm text-white outline-none focus:border-emerald-300/70"
      >
        <option>All</option>
        {options.slice(0, 60).map((option) => (
          <option key={option}>{option}</option>
        ))}
      </select>
    </label>
  );
}

function MiniTimeline({ items }: { items: string[] }) {
  return (
    <div className="space-y-3">
      {items.map((item, index) => (
        <div key={item} className="flex gap-3">
          <div className="flex flex-col items-center">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-emerald-400 text-sm font-bold text-slate-950">{index + 1}</span>
            {index < items.length - 1 ? <span className="h-8 w-px bg-white/10" /> : null}
          </div>
          <p className="pt-1 text-sm leading-6 text-slate-300">{item}</p>
        </div>
      ))}
    </div>
  );
}

export function LandingPage() {
  return (
    <div className="min-h-screen bg-app text-slate-100">
      <header className="sticky top-0 z-30 border-b border-white/10 bg-slate-950/70 backdrop-blur-2xl">
        <nav className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 md:px-6">
          <Link to="/" className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-2xl border border-emerald-300/30 bg-emerald-400/15">
              <Wheat size={23} className="text-lime-200" />
            </span>
            <span>
              <span className="block text-lg font-semibold text-white">AgriSense AI</span>
              <span className="block text-xs text-slate-400">Multi-Agent Farm Intelligence Platform</span>
            </span>
          </Link>
          <div className="hidden items-center gap-6 text-sm text-slate-300 md:flex">
            <a href="#features">Features</a>
            <a href="#architecture">Architecture</a>
            <a href="#roles">Roles</a>
            <a href="#roadmap">Roadmap</a>
          </div>
          <div className="flex items-center gap-2">
            <Link to="/login" className="hidden rounded-xl px-4 py-2 text-sm font-semibold text-slate-200 hover:bg-white/8 md:inline-flex">
              Login
            </Link>
            <Link to="/login" className="rounded-xl bg-emerald-400 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-lime-300">
              Launch Platform
            </Link>
          </div>
        </nav>
      </header>

      <main>
        <section className="relative overflow-hidden">
          <div className="absolute inset-0 field-map opacity-50" />
          <div className="absolute inset-0 bg-gradient-to-b from-slate-950/35 via-slate-950/52 to-[#07110d]" />
          <div className="relative mx-auto flex min-h-[calc(100vh-80px)] max-w-7xl flex-col justify-center px-4 py-20 md:px-6">
            <div className="max-w-4xl">
              <Badge tone="lime" className="mb-5">Agri intelligence for real operational decisions</Badge>
              <motion.h1
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7 }}
                className="max-w-5xl text-5xl font-semibold tracking-tight text-white md:text-7xl"
              >
                AI-Powered Farm Intelligence for Smarter Agricultural Decisions
              </motion.h1>
              <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-200">
                AgriSense AI turns cleaned agriculture, climate, market, risk, suitability, and ML model outputs into one role-aware SaaS platform for farmers, officers, researchers, and administrators.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link to="/login" className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-emerald-400 px-5 py-3 text-sm font-semibold text-slate-950 shadow-xl shadow-emerald-950/30 hover:bg-lime-300">
                  Launch Platform <ArrowRight size={17} />
                </Link>
                <a href="#demo" className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/15 bg-white/8 px-5 py-3 text-sm font-semibold text-white hover:bg-white/12">
                  View Demo <ChevronRight size={17} />
                </a>
              </div>
            </div>

            <div id="demo" className="mt-14 grid gap-4 md:grid-cols-4">
              {[
                ["Records", "263K+", Database],
                ["Agents", "5 online", Bot],
                ["Models", "2 active", BrainCircuit],
                ["Signals", "Climate + Market", Activity],
              ].map(([label, value, Icon]) => {
                const MetricIcon = Icon as IconType;
                return (
                  <Card key={String(label)} className="bg-slate-950/50">
                    <MetricIcon size={20} className="mb-4 text-lime-200" />
                    <p className="text-sm text-slate-400">{String(label)}</p>
                    <p className="mt-1 text-2xl font-semibold text-white">{String(value)}</p>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>

        <section id="features" className="mx-auto max-w-7xl px-4 py-20 md:px-6">
          <SectionTitle title="Intelligence Modules" subtitle="A complete application surface for analysis, prediction, reporting, and agent orchestration." />
          <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {featureCards.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Card className="h-full">
                    <Icon size={23} className="text-emerald-300" />
                    <h3 className="mt-5 text-lg font-semibold text-white">{feature.title}</h3>
                    <p className="mt-2 text-sm leading-6 text-slate-400">{feature.detail}</p>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </section>

        <section className="border-y border-white/10 bg-slate-950/45">
          <div className="mx-auto grid max-w-7xl gap-8 px-4 py-20 md:px-6 lg:grid-cols-[0.8fr_1.2fr]">
            <div>
              <SectionTitle title="How It Works" subtitle="The platform converts processed datasets and model artifacts into decisions that can be acted on weekly." />
            </div>
            <div className="grid gap-3 md:grid-cols-4">
              {["Data", "Intelligence", "Agents", "Farm Strategy"].map((step, index) => (
                <Card key={step} className="relative overflow-hidden">
                  <span className="text-4xl font-semibold text-emerald-300/30">0{index + 1}</span>
                  <h3 className="mt-8 font-semibold text-white">{step}</h3>
                </Card>
              ))}
            </div>
          </div>
        </section>

        <section id="architecture" className="mx-auto max-w-7xl px-4 py-20 md:px-6">
          <SectionTitle title="Architecture Preview" subtitle="Raw Data -> Processed CSVs -> Data Loader -> Agents + ML Models -> Orchestrator -> Dashboard/API -> Farm Strategy Report" />
          <Card className="mt-8">
            <div className="grid gap-3 md:grid-cols-7">
              {["Raw Data", "Processed CSVs", "Data Loader", "Agents", "ML Models", "Orchestrator", "Dashboard/API"].map((node, index) => (
                <div key={node} className="flex items-center gap-3">
                  <div className="min-h-24 flex-1 rounded-2xl border border-emerald-300/20 bg-emerald-400/8 p-4">
                    <p className="text-sm font-semibold text-white">{node}</p>
                    <p className="mt-2 text-xs text-slate-400">Layer {index + 1}</p>
                  </div>
                  {index < 6 ? <ArrowRight size={17} className="hidden text-emerald-300 md:block" /> : null}
                </div>
              ))}
            </div>
          </Card>
        </section>

        <section id="roles" className="border-y border-white/10 bg-slate-950/45">
          <div className="mx-auto max-w-7xl px-4 py-20 md:px-6">
            <SectionTitle title="Role-Based Workflows" subtitle="The login flow supports Farmer, Agriculture Officer, Researcher, and Admin contexts." />
            <div className="mt-8 grid gap-4 md:grid-cols-4">
              {[
                ["Farmer", "Operational crop, yield, weather, and action-plan decisions.", Sprout],
                ["Agriculture Officer", "District risk, productivity, and advisory prioritization.", MapPinned],
                ["Researcher", "Data exploration, climate-yield analysis, and model monitoring.", FlaskConical],
                ["Admin", "Data health, model status, settings, and platform governance.", Settings],
              ].map(([title, detail, Icon]) => {
                const RoleIcon = Icon as IconType;
                return (
                  <Card key={String(title)}>
                    <RoleIcon size={22} className="text-lime-200" />
                    <h3 className="mt-5 font-semibold text-white">{String(title)}</h3>
                    <p className="mt-2 text-sm leading-6 text-slate-400">{String(detail)}</p>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>

        <section id="roadmap" className="mx-auto max-w-7xl px-4 py-20 md:px-6">
          <SectionTitle title="Future Roadmap" subtitle="Planned modules are already represented as production-style pages so the product can scale cleanly." />
          <div className="mt-8 grid gap-4 md:grid-cols-4">
            {roadmapItems.map((item) => {
              const Icon = item.icon;
              return (
                <Card key={item.title}>
                  <Icon size={22} className="text-emerald-300" />
                  <h3 className="mt-5 font-semibold text-white">{item.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-400">{item.detail}</p>
                </Card>
              );
            })}
          </div>
        </section>
      </main>

      <footer className="border-t border-white/10 px-4 py-8 text-sm text-slate-400 md:px-6">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <p>AgriSense AI - Multi-Agent Farm Intelligence Platform</p>
          <div className="flex gap-4">
            <span>React</span>
            <span>FastAPI</span>
            <span>Pandas</span>
            <span>scikit-learn</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

function AuthPage({
  mode,
  onLogin,
}: {
  mode: "login" | "register";
  onLogin: (email: string, role: UserRole, remember: boolean) => void;
}) {
  const navigate = useNavigate();
  const [email, setEmail] = useState("demo@agrisense.ai");
  const [password, setPassword] = useState("password");
  const [role, setRole] = useState<UserRole>("Farmer");
  const [remember, setRemember] = useState(true);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onLogin(email, role, remember);
    navigate("/app/dashboard");
  }

  return (
    <div className="min-h-screen bg-app px-4 py-8 text-slate-100 md:px-6">
      <div className="mx-auto grid min-h-[calc(100vh-64px)] max-w-6xl items-center gap-8 lg:grid-cols-[0.9fr_1.1fr]">
        <Card className="p-6 md:p-8">
          <Link to="/" className="mb-8 flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-2xl border border-emerald-300/30 bg-emerald-400/15">
              <Wheat size={23} className="text-lime-200" />
            </span>
            <span>
              <span className="block text-lg font-semibold text-white">AgriSense AI</span>
              <span className="block text-xs text-slate-400">Secure platform access</span>
            </span>
          </Link>
          <h1 className="text-3xl font-semibold text-white">{mode === "login" ? "Login to AgriSense AI" : "Create your AgriSense workspace"}</h1>
          <p className="mt-2 text-sm leading-6 text-slate-400">
            Simulated authentication stores your selected role locally for now, ready to connect to a real identity provider later.
          </p>
          <form onSubmit={submit} className="mt-7 space-y-5">
            <Field label="Email" value={email} type="email" onChange={setEmail} />
            <Field label="Password" value={password} type="password" onChange={setPassword} />
            <div>
              <span className="mb-2 block text-xs font-medium uppercase tracking-[0.16em] text-slate-400">Role</span>
              <div className="grid grid-cols-2 gap-2">
                {(["Farmer", "Agriculture Officer", "Researcher", "Admin"] as UserRole[]).map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setRole(option)}
                    className={cn(
                      "rounded-xl border border-white/10 px-3 py-3 text-sm font-medium text-slate-300 transition hover:bg-white/8",
                      role === option && "border-emerald-300/50 bg-emerald-400/15 text-emerald-100",
                    )}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>
            <label className="flex items-center gap-3 text-sm text-slate-300">
              <input
                type="checkbox"
                checked={remember}
                onChange={(event) => setRemember(event.target.checked)}
                className="h-4 w-4 rounded border-white/20 bg-slate-950 accent-emerald-400"
              />
              Remember this session
            </label>
            <Button type="submit" className="w-full">
              <LockKeyhole size={17} />
              {mode === "login" ? "Login" : "Register and Launch"}
            </Button>
          </form>
          <p className="mt-5 text-center text-sm text-slate-400">
            {mode === "login" ? "Need a workspace?" : "Already have access?"}{" "}
            <Link className="font-semibold text-emerald-200" to={mode === "login" ? "/register" : "/login"}>
              {mode === "login" ? "Register" : "Login"}
            </Link>
          </p>
        </Card>

        <div className="relative min-h-[560px] overflow-hidden rounded-2xl border border-white/10 field-map p-6 shadow-2xl shadow-black/30">
          <div className="absolute inset-0 bg-slate-950/42" />
          <div className="relative z-10 flex h-full flex-col justify-between">
            <div>
              <Badge tone="lime">Live demo workspace</Badge>
              <h2 className="mt-5 max-w-xl text-4xl font-semibold tracking-tight text-white">A role-aware command layer for agricultural decisions.</h2>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              {[
                ["Weather Agent", "Rainfall stable, water stress moderate", CloudRain],
                ["Market Agent", "Tomato volatile, cotton premium", Activity],
                ["Risk Agent", "Insurance advisory recommended", ShieldAlert],
                ["Report Agent", "Weekly strategy ready", FileText],
              ].map(([title, detail, Icon]) => {
                const PanelIcon = Icon as IconType;
                return (
                  <div key={String(title)} className="rounded-2xl border border-white/10 bg-slate-950/72 p-4 backdrop-blur-xl">
                    <PanelIcon size={19} className="text-emerald-300" />
                    <p className="mt-4 font-semibold text-white">{String(title)}</p>
                    <p className="mt-1 text-sm text-slate-400">{String(detail)}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function LoginPage({ onLogin }: { onLogin: (email: string, role: UserRole, remember: boolean) => void }) {
  return <AuthPage mode="login" onLogin={onLogin} />;
}

export function RegisterPage({ onLogin }: { onLogin: (email: string, role: UserRole, remember: boolean) => void }) {
  return <AuthPage mode="register" onLogin={onLogin} />;
}

export function DashboardPage() {
  const dashboard = useResource<DashboardSummary>("/dashboard/summary", fallbackDashboard);
  const datasets = dashboard.datasets.datasets ?? {};
  const totals = dashboard.datasets.totals ?? {};
  const topCrops = toNameValue(dashboard.productivity.top_crops_by_production, ["crop", "Crop", "name"], ["total_production", "value"], fallbackProduction);
  const topStates = toNameValue(dashboard.productivity.top_states_by_production, ["state", "State", "name"], ["total_production", "value"], fallbackStates);
  const marketVolatility = toNameValue(dashboard.market.price_volatility_by_crop, ["commodity", "crop", "name"], ["volatility", "value"], fallbackMarket);
  const riskScores = toNameValue(dashboard.risk.risk_score_chart, ["state", "name"], ["risk_index", "value"], fallbackRisk);
  const suitability = toNameValue(dashboard.suitability.ranking ?? dashboard.suitability.data, ["crop", "name"], ["suitability_score", "value"], fallbackSuitability);
  const mostVolatile = marketVolatility[0]?.name ?? "--";

  return (
    <PageShell
      eyebrow="Executive Overview"
      title="Farm Intelligence Overview"
      description="A unified operating view across crop productivity, weather signals, market pricing, state risk, suitability rankings, and active ML models."
      actions={
        <>
          <Button variant="secondary"><Download size={16} /> Export</Button>
          <Button><Sparkles size={16} /> Refresh Intelligence</Button>
        </>
      }
    >
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Total crop records" value={formatNumber(datasets.cleaned_data?.rows ?? totals.records)} detail="Processed productivity rows" icon={<Database size={18} />} />
        <MetricCard label="Weather records" value={formatNumber(datasets.weather_engineered?.rows)} detail="Climate engineered rows" icon={<CloudRain size={18} />} tone="sky" />
        <MetricCard label="Market records" value={formatNumber(datasets.market_price_processed?.rows)} detail="Price observations" icon={<Activity size={18} />} tone="lime" />
        <MetricCard label="States covered" value={formatNumber(totals.states)} detail="Across loaded datasets" icon={<MapPinned size={18} />} tone="amber" />
        <MetricCard label="Crops covered" value={formatNumber(totals.crops)} detail="Crop and commodity labels" icon={<Wheat size={18} />} />
        <MetricCard label="Active models" value="2" detail="Crop recommendation and yield prediction" icon={<BrainCircuit size={18} />} tone="sky" />
        <MetricCard label="High risk states" value={formatNumber(dashboard.risk.top_high_risk_states?.length ?? 0)} detail="Top risk cohort loaded" icon={<ShieldAlert size={18} />} tone="rose" />
        <MetricCard label="Most volatile crop" value={String(mostVolatile)} detail="By market price coefficient" icon={<Zap size={18} />} tone="amber" />
      </div>

      <Card accent className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <div>
          <Badge tone="emerald">Command summary</Badge>
          <h2 className="mt-4 text-3xl font-semibold text-white">Farm Intelligence Overview</h2>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300">
            AgriSense AI is reading your processed CSVs, serving chart-ready summaries through FastAPI, and using saved scikit-learn artifacts for crop recommendation and yield prediction.
          </p>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {agentModules.slice(0, 3).map((agent) => {
            const Icon = agent.icon;
            return (
              <div key={agent.name} className="rounded-2xl border border-white/10 bg-slate-950/45 p-4">
                <Icon size={18} className="text-lime-200" />
                <p className="mt-3 text-sm font-semibold text-white">{agent.name}</p>
                <p className="mt-1 text-xs text-slate-400">{agent.status}</p>
              </div>
            );
          })}
        </div>
      </Card>

      <div className="grid gap-4 xl:grid-cols-2">
        <ChartFrame title="Top crops by production" subtitle="Aggregated production volume">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={topCrops}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
              <XAxis dataKey="name" stroke="#94a3b8" tick={{ fontSize: 12 }} />
              <YAxis stroke="#94a3b8" tick={{ fontSize: 12 }} />
              <Tooltip {...chartTooltip} />
              <Bar dataKey="value" fill="#34d399" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartFrame>
        <ChartFrame title="State productivity ranking" subtitle="Leading states by aggregate production">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={topStates} layout="vertical" margin={{ left: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
              <XAxis type="number" stroke="#94a3b8" tick={{ fontSize: 12 }} />
              <YAxis type="category" dataKey="name" stroke="#94a3b8" tick={{ fontSize: 12 }} width={110} />
              <Tooltip {...chartTooltip} />
              <Bar dataKey="value" fill="#a3e635" radius={[0, 8, 8, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartFrame>
        <ChartFrame title="Market volatility" subtitle="Coefficient of variation by commodity">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={marketVolatility}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
              <XAxis dataKey="name" stroke="#94a3b8" tick={{ fontSize: 12 }} />
              <YAxis stroke="#94a3b8" tick={{ fontSize: 12 }} />
              <Tooltip {...chartTooltip} />
              <Area type="monotone" dataKey="value" stroke="#38bdf8" fill="#38bdf8" fillOpacity={0.2} />
            </AreaChart>
          </ResponsiveContainer>
        </ChartFrame>
        <ChartFrame title="Risk score" subtitle="Composite agricultural risk index">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={riskScores}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
              <XAxis dataKey="name" stroke="#94a3b8" tick={{ fontSize: 12 }} />
              <YAxis stroke="#94a3b8" tick={{ fontSize: 12 }} />
              <Tooltip {...chartTooltip} />
              <Line type="monotone" dataKey="value" stroke="#f59e0b" strokeWidth={3} dot={{ fill: "#f59e0b" }} />
            </LineChart>
          </ResponsiveContainer>
        </ChartFrame>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_0.9fr]">
        <ChartFrame title="Crop suitability" subtitle="Modeled suitability score">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={suitability} dataKey="value" nameKey="name" innerRadius={70} outerRadius={110} paddingAngle={4}>
                {suitability.map((entry, index) => (
                  <Cell key={String(entry.name)} fill={chartColors[index % chartColors.length]} />
                ))}
              </Pie>
              <Tooltip {...chartTooltip} />
            </PieChart>
          </ResponsiveContainer>
        </ChartFrame>
        <div className="grid gap-4">
          <Card>
            <SectionTitle title="Recent Insights" />
            <div className="mt-4 space-y-3">
              {[...(dashboard.productivity.insights ?? []), ...(dashboard.climate.insights ?? []), ...(dashboard.market.insights ?? [])].slice(0, 5).map((insight) => (
                <div key={insight} className="rounded-xl bg-white/6 p-3 text-sm text-slate-300">{plainText(insight)}</div>
              ))}
            </div>
          </Card>
          <Card>
            <SectionTitle title="Alerts Panel" />
            <div className="mt-4 space-y-3">
              <div className="flex items-center gap-3 rounded-xl bg-amber-400/10 p-3 text-sm text-amber-100">
                <AlertTriangle size={17} /> Market volatility exceeds advisory threshold for selected commodities.
              </div>
              <div className="flex items-center gap-3 rounded-xl bg-emerald-400/10 p-3 text-sm text-emerald-100">
                <CheckCircle2 size={17} /> Data loader completed with graceful missing-file handling.
              </div>
            </div>
          </Card>
        </div>
      </div>
    </PageShell>
  );
}

export function CommandCenterPage() {
  return (
    <PageShell
      eyebrow="Farm Manager"
      title="Farm Command Center"
      description="The main operational page for a weekly farm strategy, current conditions, recommendation status, agent activity, and action planning."
      actions={<Button><Sparkles size={16} /> Run weekly plan</Button>}
    >
      <div className="grid gap-4 xl:grid-cols-[0.8fr_1.2fr]">
        <Card accent>
          <div className="flex items-start justify-between gap-4">
            <div>
              <Badge tone="lime">Demo Farm</Badge>
              <h2 className="mt-4 text-2xl font-semibold text-white">Chandrapur Precision Plot</h2>
              <p className="mt-2 text-sm leading-6 text-slate-300">100 ha operational farm profile using medium fertility, pH 6.5, and moderate water stress signals.</p>
            </div>
            <MapPinned className="text-emerald-300" />
          </div>
          <div className="mt-6 grid grid-cols-2 gap-3">
            {[
              ["State", "Maharashtra"],
              ["Area", "100 ha"],
              ["Soil pH", "6.5"],
              ["Irrigation", "Canal + borewell"],
            ].map(([label, value]) => (
              <div key={label} className="rounded-xl bg-slate-950/52 p-3">
                <p className="text-xs text-slate-500">{label}</p>
                <p className="mt-1 font-semibold text-white">{value}</p>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <SectionTitle title="Current Strategy Recommendation" subtitle="Digital farm manager synthesis" />
          <div className="mt-5 grid gap-3 md:grid-cols-3">
            {[
              ["Weather status", "Rainfall stable", CloudRain, "sky"],
              ["Market outlook", "Cotton premium", Activity, "emerald"],
              ["Risk level", "Moderate", ShieldAlert, "amber"],
              ["Recommended crop", "Maize", Sprout, "lime"],
              ["Predicted yield", "667 kg/ha", Gauge, "emerald"],
              ["Action priority", "Irrigation timing", Droplets, "sky"],
            ].map(([label, value, Icon, tone]) => {
              const StatusIcon = Icon as IconType;
              return (
                <div key={String(label)} className="rounded-2xl border border-white/10 bg-white/6 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-xs uppercase tracking-[0.16em] text-slate-500">{String(label)}</p>
                    <StatusIcon size={17} className="text-emerald-300" />
                  </div>
                  <p className="mt-3 text-lg font-semibold text-white">{String(value)}</p>
                  <Badge tone={tone as "emerald" | "amber" | "sky" | "lime"} className="mt-3">Active</Badge>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1fr_0.9fr]">
        <Card>
          <SectionTitle title="Agent Activity Timeline" />
          <div className="mt-5">
            <MiniTimeline
              items={[
                "Weather Agent processed engineered rainfall, humidity, temperature, climate score, and water stress signals.",
                "Market Agent compared commodity price averages, volatility, and drought/flood price impact indicators.",
                "Risk Agent ranked states by water stress, rainfall variability, yield instability, and composite risk index.",
                "Crop Agent generated crop and yield estimates using the saved scikit-learn model artifacts.",
                "Report Agent assembled the weekly recommendation and action plan.",
              ]}
            />
          </div>
        </Card>
        <Card accent>
          <SectionTitle title="Weekly Action Plan" />
          <div className="mt-5 space-y-3">
            {[
              "Confirm local extension advisory before final seed purchase.",
              "Schedule irrigation around forecast rainfall and current water stress.",
              "Stagger market sale windows for volatile commodities.",
              "Re-run strategy after updated mandi prices and rainfall observations.",
            ].map((action) => (
              <div key={action} className="flex items-center gap-3 rounded-xl bg-slate-950/55 p-3 text-sm text-slate-300">
                <CheckCircle2 size={17} className="text-emerald-300" />
                {action}
              </div>
            ))}
          </div>
        </Card>
      </div>
    </PageShell>
  );
}

export function ProductivityPage() {
  const data = useResource<ProductivitySummary>("/productivity/summary", fallbackProductivity);
  const [tab, setTab] = useState("Overview");
  const filters = data.filters ?? fallbackProductivity.filters ?? {};
  const [state, setState] = useState("All");
  const [district, setDistrict] = useState("All");
  const [crop, setCrop] = useState("All");
  const [year, setYear] = useState("All");
  const [season, setSeason] = useState("All");
  const topCrops = toNameValue(data.top_crops_by_production, ["crop", "Crop"], ["total_production", "value"], fallbackProduction);
  const topStates = toNameValue(data.top_states_by_production, ["state", "State"], ["total_production", "value"], fallbackStates);
  const trend = toLineRows(data.yield_trend, ["year", "Year"], ["yield", "Yield"], fallbackRainfallTrend);
  const scatter = toScatterRows(data.area_production_scatter, fallbackProductivity.area_production_scatter as ChartDatum[]);

  return (
    <PageShell eyebrow="Intelligence" title="Crop Productivity" description="Analyze productivity by crop, state, district, season, and year with chart-ready summaries from the cleaned production dataset.">
      <Tabs tabs={["Overview", "State Analysis", "Crop Analysis", "District Analysis", "Trends", "Data Explorer"]} active={tab} onChange={setTab} />
      <Card>
        <div className="grid gap-3 md:grid-cols-5">
          <SimpleSelect label="State" value={state} onChange={setState} options={filters.states ?? []} />
          <SimpleSelect label="District" value={district} onChange={setDistrict} options={filters.districts ?? []} />
          <SimpleSelect label="Crop" value={crop} onChange={setCrop} options={filters.crops ?? []} />
          <SimpleSelect label="Year" value={year} onChange={setYear} options={filters.years ?? []} />
          <SimpleSelect label="Season" value={season} onChange={setSeason} options={filters.seasons ?? []} />
        </div>
      </Card>
      <div className="grid gap-4 xl:grid-cols-2">
        <ChartFrame title="Top crops by production" subtitle={`${tab} view`}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={topCrops}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
              <XAxis dataKey="name" stroke="#94a3b8" tick={{ fontSize: 12 }} />
              <YAxis stroke="#94a3b8" tick={{ fontSize: 12 }} />
              <Tooltip {...chartTooltip} />
              <Bar dataKey="value" fill="#34d399" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartFrame>
        <ChartFrame title="State productivity ranking" subtitle="Production leaders">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={topStates} layout="vertical" margin={{ left: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
              <XAxis type="number" stroke="#94a3b8" tick={{ fontSize: 12 }} />
              <YAxis type="category" dataKey="name" stroke="#94a3b8" tick={{ fontSize: 12 }} width={112} />
              <Tooltip {...chartTooltip} />
              <Bar dataKey="value" fill="#a3e635" radius={[0, 8, 8, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartFrame>
        <ChartFrame title="Yield trend over years" subtitle="Mean historical yield">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={trend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
              <XAxis dataKey="name" stroke="#94a3b8" tick={{ fontSize: 12 }} />
              <YAxis stroke="#94a3b8" tick={{ fontSize: 12 }} />
              <Tooltip {...chartTooltip} />
              <Line type="monotone" dataKey="value" stroke="#38bdf8" strokeWidth={3} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </ChartFrame>
        <ChartFrame title="Area vs production scatter" subtitle="Crop footprint vs output">
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart>
              <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
              <XAxis type="number" dataKey="area" name="Area" stroke="#94a3b8" tick={{ fontSize: 12 }} />
              <YAxis type="number" dataKey="production" name="Production" stroke="#94a3b8" tick={{ fontSize: 12 }} />
              <Tooltip {...chartTooltip} cursor={{ strokeDasharray: "3 3" }} />
              <Scatter data={scatter} fill="#34d399" />
            </ScatterChart>
          </ResponsiveContainer>
        </ChartFrame>
      </div>
      <div className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
        <Card>
          <SectionTitle title="Underperforming regions" subtitle="Lowest productivity/yield cohorts" />
          <div className="mt-4">
            <DataTable rows={(data.underperforming_regions ?? []) as GenericRow[]} columns={[{ key: "State", label: "State" }, { key: "District", label: "District" }, { key: "Productivity", label: "Productivity" }]} />
          </div>
        </Card>
        <InsightList insights={data.insights} />
      </div>
    </PageShell>
  );
}

export function ClimatePage() {
  const data = useResource<ClimateSummary>("/climate/summary", fallbackClimate);
  const [tab, setTab] = useState("Rainfall");
  const rainfallByCrop = toNameValue(data.rainfall_by_crop, ["crop", "name"], ["rainfall", "rainfall_mm", "value"], fallbackClimate.rainfall_by_crop as ChartDatum[]);
  const rainfallTrend = toLineRows(data.rainfall_trend, ["year", "name"], ["rainfall", "value"], fallbackRainfallTrend);
  const climateRanking = toNameValue(data.climate_score_ranking, ["state", "name"], ["climate_score", "value"], fallbackStates);
  const waterStress = toNameValue(data.water_stress_states, ["state", "name"], ["water_stress", "value"], fallbackRisk);
  const rainfallVsYield = (data.rainfall_vs_yield?.length ? data.rainfall_vs_yield : fallbackClimate.rainfall_vs_yield) as ChartDatum[];

  return (
    <PageShell eyebrow="Intelligence" title="Climate Intelligence" description="Weather Agent view for rainfall, temperature, water stress, climate score, and climate-yield relationships.">
      <Tabs tabs={["Rainfall", "Temperature", "Water Stress", "Climate Score", "Climate vs Yield"]} active={tab} onChange={setTab} />
      <div className="grid gap-4 xl:grid-cols-2">
        <ChartFrame title="Rainfall by crop" subtitle={`${tab} lens`}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={rainfallByCrop}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
              <XAxis dataKey="name" stroke="#94a3b8" tick={{ fontSize: 12 }} />
              <YAxis stroke="#94a3b8" tick={{ fontSize: 12 }} />
              <Tooltip {...chartTooltip} />
              <Bar dataKey="value" fill="#38bdf8" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartFrame>
        <ChartFrame title="Rainfall trend" subtitle="Mean rainfall over years">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={rainfallTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
              <XAxis dataKey="name" stroke="#94a3b8" tick={{ fontSize: 12 }} />
              <YAxis stroke="#94a3b8" tick={{ fontSize: 12 }} />
              <Tooltip {...chartTooltip} />
              <Area type="monotone" dataKey="value" stroke="#38bdf8" fill="#38bdf8" fillOpacity={0.22} />
            </AreaChart>
          </ResponsiveContainer>
        </ChartFrame>
        <ChartFrame title="Rainfall vs yield" subtitle="Crop-level climate/yield relationship">
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart>
              <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
              <XAxis type="number" dataKey="rainfall" name="Rainfall" stroke="#94a3b8" />
              <YAxis type="number" dataKey="yield" name="Yield" stroke="#94a3b8" />
              <Tooltip {...chartTooltip} />
              <Scatter data={rainfallVsYield} fill="#a3e635" />
            </ScatterChart>
          </ResponsiveContainer>
        </ChartFrame>
        <ChartFrame title="Climate score ranking" subtitle="State climate suitability">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={climateRanking} layout="vertical" margin={{ left: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
              <XAxis type="number" stroke="#94a3b8" />
              <YAxis type="category" dataKey="name" width={110} stroke="#94a3b8" tick={{ fontSize: 12 }} />
              <Tooltip {...chartTooltip} />
              <Bar dataKey="value" fill="#34d399" radius={[0, 8, 8, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartFrame>
      </div>
      <div className="grid gap-4 lg:grid-cols-[1fr_0.9fr]">
        <ChartFrame title="Water stress states" subtitle="Higher means more stress">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={waterStress}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
              <XAxis dataKey="name" stroke="#94a3b8" tick={{ fontSize: 12 }} />
              <YAxis stroke="#94a3b8" tick={{ fontSize: 12 }} />
              <Tooltip {...chartTooltip} />
              <Line type="monotone" dataKey="value" stroke="#f59e0b" strokeWidth={3} />
            </LineChart>
          </ResponsiveContainer>
        </ChartFrame>
        <InsightList insights={data.insights} />
      </div>
    </PageShell>
  );
}

export function MarketPage() {
  const data = useResource<MarketSummary>("/market/summary", fallbackMarketSummary);
  const [tab, setTab] = useState("Price Overview");
  const average = toNameValue(data.average_price_by_commodity, ["commodity", "name"], ["modal_price", "value"], fallbackMonthlyPrices);
  const volatility = toNameValue(data.price_volatility_by_crop, ["commodity", "crop", "name"], ["volatility", "value"], fallbackMarket);
  const monthly = toLineRows(data.monthly_price_trends, ["month", "name"], ["modal_price", "value"], fallbackMonthlyPrices);
  const eventImpact = [
    { name: "Drought", value: numeric(data.drought_price_impact?.pct_diff, 0) },
    { name: "Flood", value: numeric(data.flood_price_impact?.pct_diff, 0) },
  ];

  return (
    <PageShell eyebrow="Intelligence" title="Market Intelligence" description="Commodity price averages, volatility, seasonal trends, and drought/flood impact signals from processed market data.">
      <Tabs tabs={["Price Overview", "Volatility", "Seasonal Trends", "Drought/Flood Impact", "Market Table"]} active={tab} onChange={setTab} />
      <div className="grid gap-4 xl:grid-cols-2">
        <ChartFrame title="Average price by commodity" subtitle="Mean modal price">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={average}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
              <XAxis dataKey="name" stroke="#94a3b8" tick={{ fontSize: 12 }} />
              <YAxis stroke="#94a3b8" tick={{ fontSize: 12 }} />
              <Tooltip {...chartTooltip} />
              <Bar dataKey="value" fill="#34d399" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartFrame>
        <ChartFrame title="Price volatility by crop" subtitle="Coefficient of variation">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={volatility}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
              <XAxis dataKey="name" stroke="#94a3b8" tick={{ fontSize: 12 }} />
              <YAxis stroke="#94a3b8" tick={{ fontSize: 12 }} />
              <Tooltip {...chartTooltip} />
              <Area type="monotone" dataKey="value" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.2} />
            </AreaChart>
          </ResponsiveContainer>
        </ChartFrame>
        <ChartFrame title="Monthly price trends" subtitle="Seasonal market behavior">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={monthly}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
              <XAxis dataKey="name" stroke="#94a3b8" tick={{ fontSize: 12 }} />
              <YAxis stroke="#94a3b8" tick={{ fontSize: 12 }} />
              <Tooltip {...chartTooltip} />
              <Line type="monotone" dataKey="value" stroke="#38bdf8" strokeWidth={3} />
            </LineChart>
          </ResponsiveContainer>
        </ChartFrame>
        <ChartFrame title="Drought vs flood price impact" subtitle="Percent difference against non-event rows">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={eventImpact}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
              <XAxis dataKey="name" stroke="#94a3b8" />
              <YAxis stroke="#94a3b8" />
              <Tooltip {...chartTooltip} />
              <Bar dataKey="value" fill="#f43f5e" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartFrame>
      </div>
      <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
        <Card>
          <SectionTitle title="Market Table" subtitle="Sample processed market rows" />
          <div className="mt-4">
            <DataTable rows={(data.market_table ?? []) as GenericRow[]} columns={[{ key: "state", label: "State" }, { key: "district", label: "District" }, { key: "commodity", label: "Commodity" }, { key: "modal_price", label: "Modal Price" }, { key: "year", label: "Year" }]} />
          </div>
        </Card>
        <InsightList insights={data.insights} />
      </div>
    </PageShell>
  );
}

export function RiskPage() {
  const data = useResource<RiskSummary>("/risk/summary", fallbackRiskSummary);
  const [tab, setTab] = useState("Overview");
  const riskScores = toNameValue(data.risk_score_chart, ["state", "name"], ["risk_index", "value"], fallbackRisk);
  const high = (data.top_high_risk_states ?? []) as GenericRow[];
  const stable = (data.top_stable_states ?? []) as GenericRow[];

  return (
    <PageShell eyebrow="Intelligence" title="Risk Intelligence" description="Composite agricultural risk from water stress, yield variability, rainfall variability, and climate score signals.">
      <Tabs tabs={["Overview", "State Risk", "Rainfall Variability", "Yield Instability", "Policy Priority"]} active={tab} onChange={setTab} />
      <div className="grid gap-4 md:grid-cols-3">
        <MetricCard label="National avg risk" value={numeric(data.national_avg_risk_index).toFixed(3)} detail="Composite risk index" icon={<ShieldAlert size={18} />} tone="amber" />
        <MetricCard label="High-risk states" value={formatNumber(high.length)} detail={high[0] ? String(high[0].state) : "Loading"} icon={<AlertTriangle size={18} />} tone="rose" />
        <MetricCard label="Stable states" value={formatNumber(stable.length)} detail={stable[0] ? String(stable[0].state) : "Loading"} icon={<CheckCircle2 size={18} />} />
      </div>
      <div className="grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
        <ChartFrame title="Risk score chart" subtitle={`${tab} view`}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={riskScores} layout="vertical" margin={{ left: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
              <XAxis type="number" stroke="#94a3b8" />
              <YAxis type="category" dataKey="name" stroke="#94a3b8" width={125} tick={{ fontSize: 12 }} />
              <Tooltip {...chartTooltip} />
              <Bar dataKey="value" fill="#f59e0b" radius={[0, 8, 8, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartFrame>
        <Card>
          <SectionTitle title="Risk Heatmap" subtitle="Placeholder for geospatial state map" />
          <div className="mt-5 grid grid-cols-3 gap-2">
            {riskScores.slice(0, 18).map((row, index) => (
              <div
                key={`${String(row.name)}-${index}`}
                className="min-h-20 rounded-xl border border-white/10 p-3 text-xs"
                style={{ backgroundColor: `rgba(245, 158, 11, ${0.12 + Math.min(0.55, Number(row.value) || 0)})` }}
              >
                <p className="line-clamp-2 text-white">{row.name}</p>
                <p className="mt-2 text-amber-100">{numeric(row.value).toFixed(2)}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <SectionTitle title="Policy recommendation cards" />
          <div className="mt-4 space-y-3">
            {(data.policy_cards ?? fallbackRiskSummary.policy_cards ?? []).map((card) => (
              <div key={String(card.title)} className="rounded-xl border border-white/10 bg-white/6 p-4">
                <p className="font-semibold text-white">{String(card.title)}</p>
                <p className="mt-2 text-sm leading-6 text-slate-400">{String(card.recommendation)}</p>
              </div>
            ))}
          </div>
        </Card>
        <InsightList insights={data.insights} />
      </div>
    </PageShell>
  );
}

export function SuitabilityPage() {
  const data = useResource<SuitabilitySummary>("/suitability/summary", fallbackSuitabilitySummary);
  const ranking = toNameValue(data.ranking ?? data.data, ["crop", "name"], ["suitability_score", "value"], fallbackSuitability);
  const radar = (data.ranking ?? fallbackSuitabilitySummary.ranking ?? []).slice(0, 6).map((row) => ({
    crop: getString(row, ["crop", "name"]),
    climate: getValue(row, ["climate_score"]),
    soil: getValue(row, ["soil_health_score"]),
    water: 1 - getValue(row, ["water_stress"]),
  }));

  return (
    <PageShell eyebrow="Intelligence" title="Crop Suitability" description="Suitability Agent ranking that combines climate score, soil health score, water stress, and yield signals.">
      <div className="grid gap-4 md:grid-cols-4">
        {(data.recommendation_cards ?? fallbackSuitabilitySummary.recommendation_cards ?? []).map((card, index) => (
          <Card key={String(card.label)} accent={index === 0}>
            <p className="text-xs uppercase tracking-[0.16em] text-slate-500">{String(card.label)}</p>
            <h3 className="mt-3 text-2xl font-semibold text-white">{String(card.crop ?? "--")}</h3>
            <p className="mt-2 text-sm text-slate-400">Score {numeric(card.score).toFixed(3)}</p>
          </Card>
        ))}
      </div>
      <div className="grid gap-4 xl:grid-cols-2">
        <ChartFrame title="Crop suitability ranking" subtitle="Modeled suitability score">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={ranking}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
              <XAxis dataKey="name" stroke="#94a3b8" />
              <YAxis stroke="#94a3b8" />
              <Tooltip {...chartTooltip} />
              <Bar dataKey="value" fill="#34d399" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartFrame>
        <ChartFrame title="Climate, soil, and water comparison" subtitle="Higher is better">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={radar}>
              <PolarGrid stroke="#334155" />
              <PolarAngleAxis dataKey="crop" tick={{ fill: "#cbd5e1", fontSize: 12 }} />
              <PolarRadiusAxis tick={{ fill: "#94a3b8", fontSize: 11 }} />
              <Radar dataKey="climate" stroke="#34d399" fill="#34d399" fillOpacity={0.18} />
              <Radar dataKey="soil" stroke="#a3e635" fill="#a3e635" fillOpacity={0.12} />
              <Radar dataKey="water" stroke="#38bdf8" fill="#38bdf8" fillOpacity={0.1} />
              <Tooltip {...chartTooltip} />
            </RadarChart>
          </ResponsiveContainer>
        </ChartFrame>
      </div>
      <InsightList insights={data.insights} />
    </PageShell>
  );
}

export function CropRecommendationPage() {
  const [form, setForm] = useState({ rainfall_mm: 800, temperature_c: 25, humidity: 70, ph: 6.5 });
  const [result, setResult] = useState<PredictionResult>({});
  const fields = [
    ["rainfall_mm", "Rainfall mm"],
    ["temperature_c", "Temperature C"],
    ["humidity", "Humidity"],
    ["ph", "pH"],
  ] as const;

  function update(key: keyof typeof form, value: string) {
    setForm((current) => ({ ...current, [key]: Number(value) }));
  }

  async function recommend() {
    const response = await postJson<typeof form, PredictionResult>("/predict/crop", form, {
      recommended_crop: "maize",
      confidence: 0.86,
      explanation: "Fallback recommendation shown until FastAPI is running.",
      model_status: "mocked",
      status: "fallback",
    });
    setResult(response);
  }

  return (
    <PageShell eyebrow="AI Tools" title="AI Crop Recommendation" description="Predict a recommended crop using rainfall, temperature, humidity, and pH.">
      <div className="grid gap-4 xl:grid-cols-[0.9fr_1.1fr]">
        <Card>
          <SectionTitle title="Input form" subtitle="Current model supports the available crop-climate training labels." />
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {fields.map(([key, label]) => (
              <Field key={key} label={label} value={form[key]} onChange={(value) => update(key, value)} />
            ))}
          </div>
          <Button className="mt-5" onClick={recommend}><Sprout size={17} /> Recommend Crop</Button>
        </Card>
        <Card accent>
          <Badge tone={result.model_status === "loaded" ? "emerald" : "amber"}>Model status: {result.model_status ?? "waiting"}</Badge>
          <h2 className="mt-5 text-4xl font-semibold capitalize text-white">{result.recommended_crop ?? "--"}</h2>
          <p className="mt-2 text-sm text-slate-400">Recommended crop</p>
          <div className="mt-5 grid gap-3 md:grid-cols-2">
            <div className="rounded-xl bg-slate-950/55 p-4">
              <p className="text-xs uppercase tracking-[0.16em] text-slate-500">Confidence</p>
              <p className="mt-2 text-2xl font-semibold text-white">{result.confidence ? formatPercent(result.confidence) : "Placeholder"}</p>
            </div>
            <div className="rounded-xl bg-slate-950/55 p-4">
              <p className="text-xs uppercase tracking-[0.16em] text-slate-500">Status</p>
              <p className="mt-2 text-2xl font-semibold text-white">{result.status ?? "Ready"}</p>
            </div>
          </div>
          <p className="mt-5 text-sm leading-6 text-slate-300">{result.explanation ?? "Submit inputs to run the crop recommendation endpoint."}</p>
          <p className="mt-4 rounded-xl border border-amber-300/20 bg-amber-400/10 p-4 text-sm leading-6 text-amber-100">
            Current ML crop recommendation supports rice, maize, cotton, chickpea because the available crop-climate training dataset includes these crops.
          </p>
        </Card>
      </div>
    </PageShell>
  );
}

export function YieldPredictionPage() {
  const [form, setForm] = useState({ rainfall_mm: 800, temperature_c: 25, humidity: 70, ph: 6.5, area: 100, fertilizer_intensity: 25 });
  const [result, setResult] = useState<PredictionResult>({});
  const fields = [
    ["rainfall_mm", "Rainfall mm"],
    ["temperature_c", "Temperature C"],
    ["humidity", "Humidity"],
    ["ph", "pH"],
    ["area", "Area"],
    ["fertilizer_intensity", "Fertilizer intensity"],
  ] as const;

  function update(key: keyof typeof form, value: string) {
    setForm((current) => ({ ...current, [key]: Number(value) }));
  }

  async function predict() {
    const response = await postJson<typeof form, PredictionResult>("/predict/yield", form, {
      predicted_yield_kg_per_ha: 667,
      yield_range_kg_per_ha: { low: 600, high: 734 },
      action_recommendation: "Fallback estimate shown until FastAPI is running.",
      model_status: "mocked",
      status: "fallback",
    });
    setResult(response);
  }

  return (
    <PageShell eyebrow="AI Tools" title="Yield Prediction" description="Estimate yield from climate, soil, area, and fertilizer intensity features.">
      <div className="grid gap-4 xl:grid-cols-[0.9fr_1.1fr]">
        <Card>
          <SectionTitle title="Input form" subtitle="Feature order matches the saved yield prediction artifact." />
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {fields.map(([key, label]) => (
              <Field key={key} label={label} value={form[key]} onChange={(value) => update(key, value)} />
            ))}
          </div>
          <Button className="mt-5" onClick={predict}><Gauge size={17} /> Predict Yield</Button>
        </Card>
        <Card accent>
          <Badge tone={result.model_status === "loaded" ? "emerald" : "amber"}>Model status: {result.model_status ?? "waiting"}</Badge>
          <h2 className="mt-5 text-4xl font-semibold text-white">
            {result.predicted_yield_kg_per_ha ? `${formatNumber(result.predicted_yield_kg_per_ha, 1)} kg/ha` : "--"}
          </h2>
          <p className="mt-2 text-sm text-slate-400">Predicted yield</p>
          <div className="mt-5 rounded-xl bg-slate-950/55 p-4">
            <p className="text-xs uppercase tracking-[0.16em] text-slate-500">Yield range</p>
            <p className="mt-2 text-lg font-semibold text-white">
              {result.yield_range_kg_per_ha ? `${formatNumber(result.yield_range_kg_per_ha.low, 1)} - ${formatNumber(result.yield_range_kg_per_ha.high, 1)} kg/ha` : "Placeholder range"}
            </p>
          </div>
          <p className="mt-5 text-sm leading-6 text-slate-300">{result.action_recommendation ?? "Run prediction to generate an action recommendation."}</p>
        </Card>
      </div>
      <ChartFrame title="Feature importance" subtitle="Operational interpretation placeholder">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={featureImportance} layout="vertical" margin={{ left: 60 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
            <XAxis type="number" stroke="#94a3b8" />
            <YAxis type="category" dataKey="name" stroke="#94a3b8" width={145} tick={{ fontSize: 12 }} />
            <Tooltip {...chartTooltip} />
            <Bar dataKey="value" fill="#a3e635" radius={[0, 8, 8, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </ChartFrame>
    </PageShell>
  );
}

export function AgentConsolePage() {
  const [running, setRunning] = useState(false);
  const [strategy, setStrategy] = useState<StrategyResult | null>(null);

  async function runAgents() {
    setRunning(true);
    const response = await postJson<typeof strategyInput, StrategyResult>("/agents/run-strategy", strategyInput, {
      crop: { recommended_crop: "maize", predicted_yield_kg_per_ha: 667, status: "fallback" },
      report: {
        headline: "Weekly strategy: prioritize maize with climate-aware risk controls.",
        action_items: [
          "Monitor irrigation due to water stress signals.",
          "Watch commodity volatility before market entry.",
          "Validate recommendation with local advisory and soil tests.",
        ],
      },
    });
    setStrategy(response);
    setRunning(false);
  }

  return (
    <PageShell eyebrow="AI Tools" title="Agent Console" description="Inspect each agent, its input surface, output contract, status, and the unified multi-agent farm strategy.">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {agentModules.map((agent) => {
          const Icon = agent.icon;
          return (
            <Card key={agent.name}>
              <div className="flex items-start justify-between gap-3">
                <Icon size={22} className="text-emerald-300" />
                <Badge tone={agent.tone}>{agent.status}</Badge>
              </div>
              <h3 className="mt-5 font-semibold text-white">{agent.name}</h3>
              <p className="mt-3 text-xs uppercase tracking-[0.16em] text-slate-500">Input</p>
              <p className="mt-1 text-sm text-slate-300">{agent.input}</p>
              <p className="mt-3 text-xs uppercase tracking-[0.16em] text-slate-500">Output</p>
              <p className="mt-1 text-sm text-slate-300">{agent.output}</p>
              <p className="mt-3 text-xs text-slate-500">Last run: {agent.status === "Planned" ? "Future" : "Today"}</p>
            </Card>
          );
        })}
      </div>
      <Card accent>
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <SectionTitle title="Run Multi-Agent Strategy" subtitle="Weather -> Market -> Risk -> Crop -> Report orchestration" />
          </div>
          <Button onClick={runAgents}><Sparkles size={17} /> {running ? "Running..." : "Run Multi-Agent Strategy"}</Button>
        </div>
        <div className="mt-6 grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
          <MiniTimeline
            items={[
              "Weather Agent evaluates climate score, rainfall, and water stress.",
              "Market Agent identifies high-value and volatile commodities.",
              "Risk Agent ranks states and policy urgency.",
              "Crop Agent calls saved recommendation and yield models.",
              "Report Agent composes the final advisory.",
            ]}
          />
          <div className="rounded-2xl border border-white/10 bg-slate-950/55 p-5">
            <Badge tone="emerald">Final farm recommendation</Badge>
            <h3 className="mt-4 text-2xl font-semibold text-white">{strategy?.report?.headline ? plainText(strategy.report.headline) : "Awaiting strategy run"}</h3>
            <div className="mt-5 space-y-3">
              {(strategy?.report?.action_items ?? ["Run the orchestrator to generate a complete multi-agent recommendation."]).map((item) => (
                <div key={item} className="flex gap-3 text-sm text-slate-300">
                  <CheckCircle2 size={17} className="mt-1 shrink-0 text-emerald-300" />
                  <span>{plainText(item)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Card>
    </PageShell>
  );
}

export function WeeklyReportPage() {
  return (
    <PageShell eyebrow="Reports" title="Weekly Farm Strategy Report" description="Professional report layout combining farm profile, weather, crop, yield, market, risk, and advisory outputs.">
      <Card accent className="p-6 md:p-8">
        <div className="flex flex-col gap-4 border-b border-white/10 pb-6 md:flex-row md:items-start md:justify-between">
          <div>
            <Badge tone="lime">Generated Report</Badge>
            <h2 className="mt-4 text-3xl font-semibold text-white">Maharashtra Demo Farm - Weekly Strategy</h2>
            <p className="mt-2 text-sm text-slate-400">Prepared by Weather, Market, Risk, Crop, and Report Agents</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary"><Download size={16} /> Download PDF</Button>
            <Button variant="secondary"><Database size={16} /> Export JSON/CSV</Button>
          </div>
        </div>
        <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {[
            ["Farm profile", "100 ha mixed irrigation farm, pH 6.5, moderate fertilizer intensity."],
            ["Weather outlook", "Rainfall conditions are stable, but water stress should be monitored weekly."],
            ["Crop recommendation", "Maize is recommended for the current demo input bundle."],
            ["Predicted yield", "Expected range: 600-734 kg/ha with current feature assumptions."],
            ["Market outlook", "Watch tomato and onion volatility; stagger sales when possible."],
            ["Risk alerts", "Composite risk is moderate; prioritize irrigation and crop insurance review."],
          ].map(([title, body]) => (
            <div key={title} className="rounded-2xl border border-white/10 bg-slate-950/52 p-5">
              <p className="font-semibold text-white">{title}</p>
              <p className="mt-2 text-sm leading-6 text-slate-400">{body}</p>
            </div>
          ))}
        </div>
        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          <Card>
            <SectionTitle title="Suggested actions" />
            <div className="mt-4">
              <MiniTimeline items={["Validate crop choice with local advisory.", "Schedule irrigation around rainfall windows.", "Monitor mandi price volatility before selling.", "Re-run strategy after new weather and price data arrives."]} />
            </div>
          </Card>
          <Card>
            <SectionTitle title="Policy and farmer advisory" />
            <p className="mt-4 text-sm leading-7 text-slate-300">
              Use this report as a decision-support layer, not a replacement for local agronomy expertise. Combine model outputs with soil tests, pest scouting, irrigation availability, and extension officer guidance.
            </p>
          </Card>
        </div>
      </Card>
    </PageShell>
  );
}

export function DiseasePage() {
  return (
    <FutureShell
      title="Disease Detection"
      icon={UploadCloud}
      description="Future computer vision module for leaf disease detection, severity scoring, and treatment suggestions."
    >
      <div className="grid gap-4 lg:grid-cols-[1fr_0.9fr]">
        <div className="grid min-h-72 place-items-center rounded-2xl border border-dashed border-emerald-300/35 bg-emerald-400/8 p-8 text-center">
          <div>
            <UploadCloud className="mx-auto text-emerald-300" size={42} />
            <p className="mt-4 font-semibold text-white">Upload leaf image</p>
            <p className="mt-2 text-sm text-slate-400">Disease detection model placeholder</p>
          </div>
        </div>
        <Card accent>
          <Badge tone="amber">Future module</Badge>
          <h3 className="mt-5 text-2xl font-semibold text-white">Sample output</h3>
          <div className="mt-5 space-y-3 text-sm">
            <p><span className="text-slate-500">Disease:</span> <span className="font-semibold text-white">Leaf Rust</span></p>
            <p><span className="text-slate-500">Confidence:</span> <span className="font-semibold text-white">92%</span></p>
            <p><span className="text-slate-500">Suggested treatment:</span> <span className="font-semibold text-white">Fungicide and field sanitation</span></p>
          </div>
        </Card>
      </div>
    </FutureShell>
  );
}

export function ChatbotPage() {
  return (
    <FutureShell title="Farmer Chatbot" icon={MessageSquareText} description="Future RAG advisor for crop, irrigation, disease, soil, and market questions.">
      <Card className="mx-auto max-w-4xl">
        <div className="space-y-4">
          {[
            ["assistant", "Ask me about crop choice, irrigation, disease symptoms, or market timing."],
            ["user", "Which crop should I plant?"],
            ["assistant", "Based on your current rainfall, pH, and humidity, maize is a strong candidate. Validate with local soil tests before planting."],
          ].map(([speaker, text]) => (
            <div key={text} className={cn("flex", speaker === "user" && "justify-end")}>
              <div className={cn("max-w-[78%] rounded-2xl p-4 text-sm leading-6", speaker === "user" ? "bg-emerald-400 text-slate-950" : "bg-white/8 text-slate-200")}>{text}</div>
            </div>
          ))}
        </div>
        <div className="mt-6 flex gap-2">
          <input className="h-12 flex-1 rounded-xl border border-white/10 bg-slate-950/70 px-4 outline-none" placeholder="Ask a farm question" />
          <Button><MessageSquareText size={17} /> Send</Button>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {["Which crop should I plant?", "Why are my leaves yellow?", "When should I irrigate?"].map((prompt) => (
            <Badge key={prompt} tone="slate">{prompt}</Badge>
          ))}
        </div>
      </Card>
    </FutureShell>
  );
}

export function SoilPage() {
  return (
    <FutureShell title="Soil Intelligence" icon={Microscope} description="Future soil pH, NPK, fertilizer, hyperspectral, and geospatial intelligence module.">
      <div className="grid gap-4 md:grid-cols-4">
        <MetricCard label="Soil pH" value="6.5" detail="Demo profile" icon={<FlaskConical size={18} />} />
        <MetricCard label="Nitrogen" value="Medium" detail="N card placeholder" icon={<Leaf size={18} />} tone="lime" />
        <MetricCard label="Phosphorus" value="Adequate" detail="P card placeholder" icon={<Sparkles size={18} />} tone="sky" />
        <MetricCard label="Potassium" value="Low" detail="K card placeholder" icon={<AlertTriangle size={18} />} tone="amber" />
      </div>
      <Card accent>
        <SectionTitle title="Fertilizer recommendation placeholder" subtitle="Future NPK and hyperspectral/geospatial intelligence note" />
        <p className="mt-4 text-sm leading-7 text-slate-300">
          Combine pH correction, organic carbon improvement, and potassium supplementation once soil lab results are integrated.
        </p>
      </Card>
    </FutureShell>
  );
}

export function DigitalTwinPage() {
  return (
    <FutureShell title="Digital Twin" icon={Orbit} description="Future farm simulation for crop growth, irrigation decisions, and harvest prediction scenarios.">
      <div className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
        <Card className="field-map min-h-96 overflow-hidden">
          <div className="rounded-2xl bg-slate-950/72 p-5 backdrop-blur-xl">
            <Badge tone="amber">Simulation placeholder</Badge>
            <h3 className="mt-4 text-2xl font-semibold text-white">Farm simulation grid</h3>
            <p className="mt-2 text-sm text-slate-300">Future growth model, irrigation scenario engine, and harvest forecast visualization.</p>
          </div>
        </Card>
        <Card>
          <SectionTitle title="Crop growth timeline" />
          <div className="mt-5">
            <MiniTimeline items={["Sowing", "Germination", "Vegetative growth", "Flowering", "Harvest prediction"]} />
          </div>
        </Card>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {["Deficit irrigation", "Balanced irrigation", "High rainfall stress"].map((scenario) => (
          <Card key={scenario}>
            <p className="font-semibold text-white">{scenario}</p>
            <p className="mt-2 text-sm leading-6 text-slate-400">Scenario card for future digital twin simulation outputs.</p>
          </Card>
        ))}
      </div>
    </FutureShell>
  );
}

function FutureShell({
  title,
  description,
  icon: Icon,
  children,
}: {
  title: string;
  description: string;
  icon: IconType;
  children: React.ReactNode;
}) {
  return (
    <PageShell
      eyebrow="Future Module"
      title={title}
      description={description}
      actions={<Badge tone="amber"><Icon size={14} className="mr-1" /> Planned capability</Badge>}
    >
      {children}
    </PageShell>
  );
}

export function DataHealthPage() {
  const data = useResource<DatasetSummary>("/datasets/summary", fallbackDatasetSummary);
  const datasets = Object.entries(data.datasets ?? {});
  const rows = datasets.map(([name, info]) => ({
    file: name,
    path: info.path,
    loaded: info.loaded ? "Available" : "Missing",
    rows: info.rows,
    columns: info.columns,
    missing_values: info.missing_values ?? 0,
    quality_score: `${numeric(info.quality_score).toFixed(1)}%`,
  }));

  return (
    <PageShell eyebrow="Admin" title="Data Health" description="File availability, dataset row counts, missing-value summaries, available crops/states, date ranges, and quality score.">
      <div className="grid gap-4 md:grid-cols-4">
        <MetricCard label="Data quality score" value={`${numeric(data.totals?.quality_score).toFixed(1)}%`} detail="Across loaded cells" icon={<CheckCircle2 size={18} />} />
        <MetricCard label="Total records" value={formatNumber(data.totals?.records)} detail="All configured datasets" icon={<Database size={18} />} tone="sky" />
        <MetricCard label="Available states" value={formatNumber(data.totals?.states)} detail="State labels" icon={<MapPinned size={18} />} tone="amber" />
        <MetricCard label="Available crops" value={formatNumber(data.totals?.crops)} detail="Crop/commodity labels" icon={<Wheat size={18} />} tone="lime" />
      </div>
      <Card>
        <SectionTitle title="File availability cards" />
        <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {datasets.map(([name, info]) => (
            <div key={name} className="rounded-2xl border border-white/10 bg-white/6 p-4">
              <div className="flex items-start justify-between gap-3">
                <p className="font-semibold text-white">{name}</p>
                <Badge tone={info.loaded ? "emerald" : "rose"}>{info.loaded ? "Loaded" : "Missing"}</Badge>
              </div>
              <p className="mt-2 break-words text-xs text-slate-500">{info.path}</p>
              <p className="mt-4 text-sm text-slate-300">{formatNumber(info.rows)} rows / {formatNumber(info.columns)} columns</p>
            </div>
          ))}
        </div>
      </Card>
      <Card>
        <SectionTitle title="Missing value summaries" />
        <div className="mt-4">
          <DataTable rows={rows} columns={[{ key: "file", label: "File" }, { key: "loaded", label: "Status" }, { key: "rows", label: "Rows" }, { key: "columns", label: "Columns" }, { key: "missing_values", label: "Missing" }, { key: "quality_score", label: "Quality" }]} />
        </div>
      </Card>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <SectionTitle title="Available crops" />
          <div className="mt-4 flex flex-wrap gap-2">
            {(data.available_crops ?? []).slice(0, 50).map((item) => <Badge key={item} tone="slate">{item}</Badge>)}
          </div>
        </Card>
        <Card>
          <SectionTitle title="Available states" />
          <div className="mt-4 flex flex-wrap gap-2">
            {(data.available_states ?? []).slice(0, 50).map((item) => <Badge key={item} tone="slate">{item}</Badge>)}
          </div>
        </Card>
      </div>
    </PageShell>
  );
}

export function ModelMonitoringPage() {
  const data = useResource<{ models?: Record<string, { path: string; loaded: boolean; version?: string; last_trained?: string }> }>("/models/summary", {
    models: {
      crop_recommendation: { path: "models/crop_recommendation_model.pkl", loaded: true, version: "v0.1-local", last_trained: "Notebook export" },
      yield_prediction: { path: "models/yield_prediction_model.pkl", loaded: true, version: "v0.1-local", last_trained: "Notebook export" },
    },
  });

  return (
    <PageShell eyebrow="Admin" title="Model Monitoring" description="Status surface for crop recommendation and yield prediction artifacts, metrics, logs, and drift placeholders.">
      <div className="grid gap-4 md:grid-cols-2">
        {Object.entries(data.models ?? {}).map(([name, model]) => (
          <Card key={name} accent={model.loaded}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs uppercase tracking-[0.16em] text-slate-500">{name.replace(/_/g, " ")}</p>
                <h3 className="mt-3 text-2xl font-semibold text-white">{model.loaded ? "Loaded" : "Unavailable"}</h3>
              </div>
              <MonitorCog className="text-emerald-300" />
            </div>
            <p className="mt-4 break-words text-sm text-slate-400">{model.path}</p>
            <div className="mt-5 grid grid-cols-3 gap-3">
              <div className="rounded-xl bg-slate-950/55 p-3"><p className="text-xs text-slate-500">Version</p><p className="mt-1 font-semibold text-white">{model.version}</p></div>
              <div className="rounded-xl bg-slate-950/55 p-3"><p className="text-xs text-slate-500">Accuracy</p><p className="mt-1 font-semibold text-white">{name.includes("crop") ? "Placeholder" : "N/A"}</p></div>
              <div className="rounded-xl bg-slate-950/55 p-3"><p className="text-xs text-slate-500">R2 / MAE</p><p className="mt-1 font-semibold text-white">{name.includes("yield") ? "Placeholder" : "N/A"}</p></div>
            </div>
          </Card>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <SectionTitle title="Prediction logs placeholder" />
          <div className="mt-4 space-y-3 text-sm text-slate-300">
            {["Crop recommendation request logged", "Yield prediction request logged", "Agent strategy run logged"].map((item) => (
              <div key={item} className="rounded-xl bg-white/6 p-3">{item}</div>
            ))}
          </div>
        </Card>
        <Card>
          <SectionTitle title="Drift monitoring placeholder" />
          <p className="mt-4 text-sm leading-7 text-slate-300">Future drift checks will compare new rainfall, pH, humidity, area, and fertilizer distributions against the model training profile.</p>
        </Card>
      </div>
    </PageShell>
  );
}

export function SettingsPage() {
  const sectionsData = [
    ["User profile", "Name, email, organization, and avatar management."],
    ["Role settings", "Farmer, Agriculture Officer, Researcher, and Admin permissions."],
    ["Theme settings", "Dark mode primary with future light mode preference."],
    ["Language settings", "English now, regional-language settings planned."],
    ["Notification preferences", "Weather, market, risk, model, and report alerts."],
    ["Data refresh preferences", "Manual, daily, weekly, or event-driven refresh cadence."],
    ["Model preferences", "Default crop and yield model versions."],
    ["Security settings", "Future MFA, SSO, audit logs, and policy controls."],
  ];

  return (
    <PageShell eyebrow="Admin" title="Settings" description="Role-aware configuration surface for profile, theme, notifications, refresh cadence, model behavior, and security placeholders.">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {sectionsData.map(([title, detail]) => (
          <Card key={title}>
            <Settings size={19} className="text-emerald-300" />
            <h3 className="mt-4 font-semibold text-white">{title}</h3>
            <p className="mt-2 text-sm leading-6 text-slate-400">{detail}</p>
            <div className="mt-5 h-2 rounded-full bg-slate-800">
              <div className="h-2 w-2/3 rounded-full bg-emerald-400" />
            </div>
          </Card>
        ))}
      </div>
    </PageShell>
  );
}

export function AboutPage() {
  const completed = [
    "Data analysis and cleaning",
    "Feature engineering and EDA",
    "Market intelligence",
    "Climate intelligence",
    "Risk scoring",
    "Crop suitability",
    "ML crop recommendation",
    "Yield prediction",
    "Model saving",
  ];

  return (
    <PageShell eyebrow="Admin" title="About Project" description="Project overview, architecture, data flow, completed modules, roadmap, limitations, and future improvements.">
      <Card accent>
        <h2 className="text-2xl font-semibold text-white">AgriSense AI</h2>
        <p className="mt-3 max-w-4xl text-sm leading-7 text-slate-300">
          A premium multi-agent agriculture intelligence platform that turns processed farm, weather, market, risk, suitability, and ML assets into an extensible SaaS application.
        </p>
      </Card>
      <Card>
        <SectionTitle title="Architecture diagram" subtitle="Raw Data -> Processed CSVs -> Data Loader -> Agents + ML Models -> Orchestrator -> Dashboard/API -> Farm Strategy Report" />
        <div className="mt-6 grid gap-3 md:grid-cols-7">
          {["Raw Data", "Processed CSVs", "Data Loader", "Agents + ML", "Orchestrator", "Dashboard/API", "Report"].map((node, index) => (
            <div key={node} className="flex items-center gap-2">
              <div className="min-h-20 flex-1 rounded-2xl border border-white/10 bg-white/6 p-3">
                <p className="text-sm font-semibold text-white">{node}</p>
              </div>
              {index < 6 ? <ArrowRight size={16} className="hidden text-emerald-300 md:block" /> : null}
            </div>
          ))}
        </div>
      </Card>
      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <SectionTitle title="Completed modules" />
          <div className="mt-4 space-y-2">
            {completed.map((item) => (
              <div key={item} className="flex items-center gap-3 text-sm text-slate-300"><CheckCircle2 size={16} className="text-emerald-300" />{item}</div>
            ))}
          </div>
        </Card>
        <Card>
          <SectionTitle title="Roadmap" />
          <div className="mt-4 space-y-2">
            {roadmapItems.map((item) => (
              <div key={item.title} className="rounded-xl bg-white/6 p-3 text-sm text-slate-300">{item.title}</div>
            ))}
          </div>
        </Card>
        <Card>
          <SectionTitle title="Limitations" />
          <p className="mt-4 text-sm leading-7 text-slate-300">
            Current auth is simulated, future modules are placeholders, confidence values are illustrative, and recommendations should be validated with local agronomy guidance before real deployment.
          </p>
        </Card>
      </div>
    </PageShell>
  );
}
