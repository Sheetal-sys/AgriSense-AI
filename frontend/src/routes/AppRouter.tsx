import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import type { ReactNode } from "react";
import { AppLayout } from "../layouts/AppLayout";
import {
  AboutPage,
  AgentConsolePage,
  ChatbotPage,
  ClimatePage,
  CommandCenterPage,
  CropRecommendationPage,
  DashboardPage,
  DataHealthPage,
  DigitalTwinPage,
  DiseasePage,
  LandingPage,
  LoginPage,
  MarketPage,
  ModelMonitoringPage,
  ProductivityPage,
  RegisterPage,
  RiskPage,
  SettingsPage,
  SoilPage,
  SuitabilityPage,
  WeeklyReportPage,
  YieldPredictionPage,
} from "../pages/Pages";
import { useAuth } from "../hooks/useAuth";

function Protected({ children, isAuthenticated }: { children: ReactNode; isAuthenticated: boolean }) {
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

export function AppRouter() {
  const auth = useAuth();

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/register" element={<RegisterPage onLogin={auth.login} />} />
        <Route path="/login" element={<LoginPage onLogin={auth.login} />} />
        <Route
          path="/app"
          element={
            <Protected isAuthenticated={auth.isAuthenticated}>
              <AppLayout role={auth.role} email={auth.email} onLogout={auth.logout} />
            </Protected>
          }
        >
          <Route index element={<Navigate to="/app/dashboard" replace />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="command-center" element={<CommandCenterPage />} />
          <Route path="intelligence/productivity" element={<ProductivityPage />} />
          <Route path="intelligence/climate" element={<ClimatePage />} />
          <Route path="intelligence/market" element={<MarketPage />} />
          <Route path="intelligence/risk" element={<RiskPage />} />
          <Route path="intelligence/suitability" element={<SuitabilityPage />} />
          <Route path="ai/crop-recommendation" element={<CropRecommendationPage />} />
          <Route path="ai/yield-prediction" element={<YieldPredictionPage />} />
          <Route path="ai/agent-console" element={<AgentConsolePage />} />
          <Route path="reports/weekly-strategy" element={<WeeklyReportPage />} />
          <Route path="future/disease-detection" element={<DiseasePage />} />
          <Route path="future/chatbot" element={<ChatbotPage />} />
          <Route path="future/soil" element={<SoilPage />} />
          <Route path="future/digital-twin" element={<DigitalTwinPage />} />
          <Route path="admin/data-health" element={<DataHealthPage />} />
          <Route path="admin/model-monitoring" element={<ModelMonitoringPage />} />
          <Route path="admin/settings" element={<SettingsPage />} />
          <Route path="admin/about" element={<AboutPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
