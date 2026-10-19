import React from 'react';
import { useAgency, NavigationTab } from '../context/AgencyContext';
import {
  LayoutDashboard,
  KeyRound,
  Users,
  Briefcase,
  Layers,
  PlugZap,
  Cpu,
  Calendar,
  FileCheck2,
  Sparkles,
  Database,
  ShieldCheck,
  Lock,
  Unlock,
} from 'lucide-react';

export const Sidebar: React.FC = () => {
  const { currentTab, setCurrentTab, isVaultInitialized, isVaultUnlocked, credentials, clients, projects } = useAgency();

  const sections: {
    category: string;
    items: {
      id: NavigationTab;
      label: string;
      icon: React.ReactNode;
      counter?: number | string;
    }[];
  }[] = [
    {
      category: 'Operations',
      items: [
        { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4 shrink-0" /> },
        {
          id: 'vault',
          label: 'Credential Vault',
          icon: <KeyRound className="w-4 h-4 shrink-0" />,
          counter: credentials.length,
        },
        { id: 'team', label: 'Team & Access', icon: <Users className="w-4 h-4 shrink-0" /> },
        { id: 'clients', label: 'Clients Hub', icon: <Briefcase className="w-4 h-4 shrink-0" />, counter: clients.length },
        { id: 'projects', label: 'Projects', icon: <Layers className="w-4 h-4 shrink-0" />, counter: projects.length },
      ],
    },
    {
      category: 'Platform & Sync',
      items: [
        { id: 'integrations', label: 'Integrations', icon: <PlugZap className="w-4 h-4 shrink-0" /> },
        { id: 'automations', label: 'Automations', icon: <Cpu className="w-4 h-4 shrink-0" /> },
        { id: 'meetings', label: 'Meetings Calendar', icon: <Calendar className="w-4 h-4 shrink-0" /> },
      ],
    },
    {
      category: 'Security & Intelligence',
      items: [
        { id: 'audit', label: 'Audit Logs', icon: <FileCheck2 className="w-4 h-4 shrink-0" /> },
        { id: 'ai-copilot', label: 'AI Operations Copilot', icon: <Sparkles className="w-4 h-4 shrink-0" /> },
        { id: 'schema', label: 'PostgreSQL Schema', icon: <Database className="w-4 h-4 shrink-0" /> },
      ],
    },
  ];

  return (
    <aside className="w-64 bg-[#F8F6F1] border-r border-[#E8E4DA] flex flex-col justify-between shrink-0 select-none">
      <div className="p-4 space-y-6 overflow-y-auto">
        {/* Navigation Sections */}
        {sections.map((sec) => (
          <div key={sec.category} className="space-y-1">
            <div className="px-3 text-[10px] font-bold uppercase tracking-wider text-[#8C867A]">
              {sec.category}
            </div>
            <div className="space-y-0.5">
              {sec.items.map((item) => {
                const isActive = currentTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setCurrentTab(item.id)}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs transition-all ${
                      isActive
                        ? 'bg-[#141413] text-[#FAF8F5] font-semibold shadow-xs'
                        : 'text-[#57534E] hover:text-[#141413] hover:bg-[#EFECE4] font-medium'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 truncate">
                      {item.icon}
                      <span className="truncate">{item.label}</span>
                    </div>
                    {item.counter !== undefined && (
                      <span
                        className={`text-[11px] font-mono tabular-nums px-1.5 py-0.2 rounded ${
                          isActive ? 'bg-[#292524] text-[#FAF8F5]' : 'text-[#78716C] bg-[#ECE8DF]'
                        }`}
                      >
                        {item.counter}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Security Health Footprint */}
      <div className="p-4 border-t border-[#E8E4DA] bg-[#EFECE4]/60 text-xs">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-700" />
            <span className="font-bold text-[#141413]">Security Engine</span>
          </div>
          <span className="text-[11px] font-mono font-semibold text-[#57534E]">Internal Audit</span>
        </div>
        <div className="flex items-center justify-between text-[11px] text-[#57534E]">
          <span>Vault Encryption:</span>
          <span className="text-[#141413] font-mono font-semibold">AES-GCM 256</span>
        </div>
        <div className="flex items-center justify-between text-[11px] text-[#57534E] mt-1">
          <span>Session State:</span>
          <span className={`font-mono font-semibold ${isVaultUnlocked ? 'text-emerald-800' : 'text-amber-800'}`}>
            {isVaultUnlocked ? 'Unlocked (Session)' : !isVaultInitialized ? 'Uninitialized' : 'Locked'}
          </span>
        </div>
      </div>
    </aside>
  );
};
