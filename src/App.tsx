/**
 * AgencyOS: Digital Agency Operations SaaS (Ivory + Ink Palette)
 * Full-stack multi-tenant platform with Supabase PostgreSQL Auth & RLS
 */

import React from 'react';
import { AuthProvider } from './context/AuthContext';
import { AgencyProvider, useAgency } from './context/AgencyContext';
import { Navigation } from './components/Navigation';
import { Sidebar } from './components/Sidebar';
import { Toasts } from './components/Toasts';
import { DashboardView } from './components/DashboardView';
import { VaultView } from './components/VaultView';
import { TeamView } from './components/TeamView';
import { ClientsView } from './components/ClientsView';
import { ProjectsView } from './components/ProjectsView';
import { IntegrationsView } from './components/IntegrationsView';
import { AutomationsView } from './components/AutomationsView';
import { MeetingsView } from './components/MeetingsView';
import { AuditView } from './components/AuditView';
import { AiCopilotView } from './components/AiCopilotView';
import { SchemaView } from './components/SchemaView';

const AppContent: React.FC = () => {
  const { currentTab } = useAgency();

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#141413] flex flex-col font-sans">
      {/* Top Bar Navigation */}
      <Navigation />

      {/* Main Body with Sidebar + Content Viewport */}
      <div className="flex-1 flex overflow-hidden">
        {/* Navigation Sidebar */}
        <Sidebar />

        {/* Dynamic Viewport Canvas */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8 bg-[#FAF8F5]">
          <div className="max-w-7xl mx-auto">
            {currentTab === 'dashboard' && <DashboardView />}
            {currentTab === 'vault' && <VaultView />}
            {currentTab === 'team' && <TeamView />}
            {currentTab === 'clients' && <ClientsView />}
            {currentTab === 'projects' && <ProjectsView />}
            {currentTab === 'integrations' && <IntegrationsView />}
            {currentTab === 'automations' && <AutomationsView />}
            {currentTab === 'meetings' && <MeetingsView />}
            {currentTab === 'audit' && <AuditView />}
            {currentTab === 'ai-copilot' && <AiCopilotView />}
            {currentTab === 'schema' && <SchemaView />}
          </div>
        </main>
      </div>

      {/* Global Toast Notifications */}
      <Toasts />
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <AgencyProvider>
        <AppContent />
      </AgencyProvider>
    </AuthProvider>
  );
}
