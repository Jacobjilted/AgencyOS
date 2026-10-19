import React, { useState } from 'react';
import { useAgency } from '../context/AgencyContext';
import { IntegrationService } from '../types';
import {
  PlugZap,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  ExternalLink,
  Shield,
  Activity,
  Layers,
} from 'lucide-react';

export const IntegrationsView: React.FC = () => {
  const { integrations, toggleIntegration, testIntegrationPing, addToast } = useAgency();

  const [testingId, setTestingId] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const filteredIntegrations = integrations.filter((item) => {
    if (selectedCategory !== 'all' && item.category !== selectedCategory) return false;
    return true;
  });

  const handleTestPing = async (id: string) => {
    setTestingId(id);
    await testIntegrationPing(id);
    setTestingId(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-[#E8E4DA]">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[#141413] flex items-center gap-2">
            <PlugZap className="w-5 h-5 text-[#141413]" />
            <span>Integrations & Agency Tech Stack</span>
          </h1>
          <div className="flex items-center gap-2 text-xs text-[#5C5852] mt-1">
            <span>OAuth 2.0 Scope Simulation</span>
            <span aria-hidden="true">·</span>
            <span>Simulated Health Ping Probes</span>
            <span aria-hidden="true">·</span>
            <span>Mock Rate Limit Telemetry</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {['all', 'workspace', 'development', 'advertising', 'communication', 'finance'].map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg capitalize transition-colors ${
                selectedCategory === cat
                  ? 'bg-[#141413] text-[#FAF8F5] shadow-xs'
                  : 'bg-white text-[#5C5852] hover:text-[#141413] border border-[#D6D0C4]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Demonstration Banner */}
      <div className="p-4 bg-white border border-[#E8E4DA] rounded-xl flex items-center justify-between gap-4 text-xs shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-[#FAF8F5] border border-[#E8E4DA] flex items-center justify-center text-[#141413] shrink-0 font-bold">
            i
          </div>
          <div className="text-[11px] text-[#57534E] leading-relaxed">
            <strong className="text-[#141413]">Demonstration Integrations:</strong> These integrations, scopes, and health pings are realistic prototypes for workflow testing. Real provider OAuth tokens and production APIs are not connected.
          </div>
        </div>
      </div>

      {/* Connected Services Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredIntegrations.map((item) => {
          const isConnected = item.status === 'connected';
          const isWarning = item.status === 'warning';
          const isTesting = testingId === item.id;

          return (
            <div
              key={item.id}
              className="p-5 bg-white border border-[#E8E4DA] rounded-xl space-y-4 hover:border-[#D6D0C4] transition-colors flex flex-col justify-between shadow-xs"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-bold text-[#141413]">{item.name}</h3>
                    <div className="text-[11px] text-[#78716C] mt-0.5 capitalize font-medium">{item.category}</div>
                  </div>
                  <span
                    className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded border font-semibold ${
                      isConnected
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : isWarning
                        ? 'bg-amber-50 text-amber-800 border-amber-200'
                        : 'bg-[#FAF8F5] text-[#78716C] border-[#E8E4DA]'
                    }`}
                  >
                    {item.status}
                  </span>
                </div>

                <p className="text-xs text-[#57534E] leading-relaxed">{item.description}</p>

                {/* Account details & Rate Limits */}
                <div className="p-3 bg-[#FAF8F5] border border-[#E8E4DA] rounded-lg space-y-1.5 text-[11px]">
                  <div className="flex items-center justify-between text-[#78716C]">
                    <span>Account:</span>
                    <span className="font-mono text-[#141413] font-semibold truncate max-w-[150px]">
                      {item.connected_account || 'Not configured'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[#78716C]">
                    <span>Rate Limit Utilized:</span>
                    <span className="font-mono text-[#141413] font-bold tabular-nums">
                      {item.rate_limit_percent}%
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[#78716C]">
                    <span>Last Health Sync:</span>
                    <span className="text-[#141413] font-medium">{item.last_sync}</span>
                  </div>
                </div>

                {/* Scopes */}
                <div className="space-y-1">
                  <span className="text-[10px] text-[#78716C] uppercase tracking-wider font-bold">
                    Granted OAuth Scopes:
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {item.scopes.map((scope) => (
                      <span
                        key={scope}
                        className="text-[10px] font-mono text-[#57534E] bg-[#FAF8F5] px-1.5 py-0.5 rounded border border-[#E8E4DA]"
                      >
                        {scope}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-3 border-t border-[#E8E4DA] flex items-center justify-between text-xs">
                <button
                  onClick={() => handleTestPing(item.id)}
                  disabled={isTesting || !isConnected}
                  className="flex items-center gap-1.5 text-[#141413] hover:underline font-semibold disabled:opacity-40 transition-colors"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isTesting ? 'animate-spin' : ''}`} />
                  <span>{isTesting ? 'Testing Ping...' : 'Test Ping (Simulated)'}</span>
                </button>

                <button
                  onClick={() => toggleIntegration(item.id)}
                  className={`px-3 py-1 text-[11px] font-semibold rounded-md border transition-colors ${
                    isConnected
                      ? 'text-[#78716C] bg-white border-[#D6D0C4] hover:text-rose-700 hover:border-rose-300'
                      : 'text-white bg-[#141413] border-[#141413] hover:bg-[#292524]'
                  }`}
                >
                  {isConnected ? 'Disconnect' : 'Connect'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
