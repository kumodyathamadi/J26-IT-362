import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Breadcrumbs from './components/Breadcrumbs';
import Dashboard from './components/Dashboard';
import WorkspaceLayout from './components/WorkspaceLayout';
import BusinessOverview from './components/BusinessOverview';
import FeasibilityCard from './components/FeasibilityCard';
import ShapExplanation from './components/ShapExplanation';
import RecommendationsView from './components/RecommendationsView';
import TopsisTable from './components/TopsisTable';
import WhatIfSimulator from './components/WhatIfSimulator';
import BusinessPlan from './components/BusinessPlan';
import AnalysisPage from './components/workspace/AnalysisPage';
import StrategiesPage from './components/workspace/StrategiesPage';
import NotFoundPage from './components/NotFoundPage';
import { ToastProvider } from './components/common/Toast';
import StartupPlanPage from './pages/StartupPlanPage';
import GrowthPlanPage from './pages/GrowthPlanPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import { LanguageProvider } from './context/LanguageContext';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
function AppLayout({ activeProfile }) {
  const location = useLocation();
  const isWorkspaceRoute = location.pathname.startsWith('/businesses/');

  return (
    <div className="app-container">
      <Navbar currentProfile={activeProfile} />
      <div className="main-layout">
        <main className="content-viewport">
          {!isWorkspaceRoute && <Breadcrumbs activeProfile={activeProfile} />}
          <Outlet />
        </main>
      </div>
      <footer style={{ borderTop: '1px solid var(--border-color)', padding: '1rem 2rem', textAlign: 'center', fontSize: '0.8rem', color: 'var(--text-muted)', background: 'var(--bg-card-solid)' }}>
        <strong style={{ color: 'var(--text-secondary)' }}>SME360 AI</strong> — Professional AI Business Plan Generator
      </footer>
    </div>
  );
}

export default function App() {
  const [activeProfile, setActiveProfile] = useState(null);

  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <ThemeProvider>
        <LanguageProvider>
          <AuthProvider>
            <ToastProvider>
              <Routes>
                {/* Guest-accessible App Shell */}
                <Route element={<AppLayout activeProfile={activeProfile} />}>
                  {/* Authentication Pages */}
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/register" element={<RegisterPage />} />
                  <Route path="/signup" element={<Navigate to="/register" replace />} />
                  <Route path="/admin" element={<AdminDashboardPage />} />

                  <Route index element={<Navigate to="/dashboard" replace />} />
                <Route 
                  path="/dashboard" 
                  element={
                    <Dashboard 
                      activeProfile={activeProfile} 
                      onAnalysisComplete={(p) => setActiveProfile(p)} 
                    />
                  } 
                />

                  {/* Dedicated Full-Screen Business Plan Intake Routes */}
                  <Route 
                    path="/plan/startup" 
                    element={
                      <StartupPlanPage 
                        onAnalysisComplete={(p) => setActiveProfile(p)} 
                      />
                    } 
                  />
                  <Route 
                    path="/plan/growth" 
                    element={
                      <GrowthPlanPage 
                        onAnalysisComplete={(p) => setActiveProfile(p)} 
                      />
                    } 
                  />
                  <Route path="/intake/startup" element={<Navigate to="/plan/startup" replace />} />
                  <Route path="/intake/growth" element={<Navigate to="/plan/growth" replace />} />

                  {/* Redirect removed routes directly to /dashboard */}
                  <Route path="/businesses" element={<Navigate to="/dashboard" replace />} />
                  <Route path="/analysis/new" element={<Navigate to="/dashboard?action=new" replace />} />
                  <Route path="/settings" element={<Navigate to="/dashboard" replace />} />
                  <Route path="/profile" element={<Navigate to="/dashboard" replace />} />
                  <Route path="/help" element={<Navigate to="/dashboard" replace />} />

                  {/* Workspace Routes under /businesses/:id */}
                  <Route 
                    path="/businesses/:id" 
                    element={<WorkspaceLayout onProfileLoaded={(p) => setActiveProfile(p)} />}
                  >
                    <Route index element={<AnalysisPage initialSection="overview" />} />
                    <Route path="analysis" element={<AnalysisPage initialSection="overview" />} />
                    <Route path="overview" element={<AnalysisPage initialSection="overview" />} />
                    <Route path="feasibility" element={<AnalysisPage initialSection="feasibility" />} />
                    <Route path="insights" element={<AnalysisPage initialSection="key-insights" />} />
                    <Route path="strategies" element={<StrategiesPage initialSection="recommendations" />} />
                    <Route path="recommendations" element={<StrategiesPage initialSection="recommendations" />} />
                    <Route path="options" element={<StrategiesPage initialSection="options" />} />
                    <Route path="scenarios" element={<WhatIfSimulator />} />
                    <Route path="plan" element={<BusinessPlan />} />
                    <Route path="profile" element={<Navigate to="../" replace />} />
                  </Route>

                {/* 404 Catch-All Page */}
                <Route path="*" element={<NotFoundPage />} />
              </Route>
            </Routes>
          </ToastProvider>
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
    </BrowserRouter>
  );
}
