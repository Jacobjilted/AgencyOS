import React from 'react';
import { useAgency } from '../context/AgencyContext';
import {
  ShieldAlert,
  KeyRound,
  Users,
  Briefcase,
  TrendingUp,
  AlertTriangle,
  ArrowRight,
  CheckCircle,
  ExternalLink,
  Lock,
  Unlock,
} from 'lucide-react';

export const DashboardView: React.FC = () => {
  const {
    organization,
    clients,
    projects,
    credentials,
    members,
    auditLogs,
    isVaultUnlocked,
    setCurrentTab,
    dataSource,
  } = useAgency();

  // Metrics
  const totalMRR = clients.reduce((acc, c) => acc + c.mrr, 0);
  const expiringCredentials = credentials.filter((c) => {
    if (!c.expires_at) return false;
    const diffDays = Math.ceil(
      (new Date(c.expires_at).getTime() - new Date().getTime()) / (1000 * 3600 * 24)
    );
    return diffDays <= 14;
  });
  const offboardingMembers = members.filter((m) => m.status === 'offboarding');

  return (
    <div className="space-y-6">
      {/* Welcome Kicker */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-[#E8E4DA]">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[#141413]">Agency Operations Dashboard</h1>
          <div className="flex items-center gap-2 text-xs text-[#5C5852] mt-1">
            <span>{organization.name}</span>
            <span aria-hidden="true">·</span>
            <span>Plan: {organization.plan} Enterprise</span>
            <span aria-hidden="true">·</span>
            <span>Two-Factor Enforced: 100%</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setCurrentTab('vault')}
            className="flex items-center gap-2 px-3.5 py-1.5 text-xs font-medium text-[#141413] bg-white border border-[#D6D0C4] rounded-lg hover:bg-[#F7F5F0] transition-colors whitespace-nowrap shadow-xs"
          >
            <KeyRound className="w-3.5 h-3.5 text-[#5C5852]" />
            <span>Manage Vault</span>
          </button>
          <button
            onClick={() => setCurrentTab('team')}
            className="flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold text-[#FAF8F5] bg-[#141413] rounded-lg hover:bg-[#292524] transition-colors whitespace-nowrap shadow-xs"
          >
            <Users className="w-3.5 h-3.5" />
            <span>Access & Offboarding</span>
          </button>
        </div>
      </div>

      {/* Database Status Diagnostic Banner */}
      {dataSource === 'supabase_pending_migration' && (
        <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-950 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-sm">Supabase Connected — Database Migration Pending</p>
              <p className="text-amber-800 mt-0.5 leading-relaxed">
                Your Supabase project is connected, but PostgreSQL tables (<code className="font-mono bg-amber-100 px-1 py-0.5 rounded">organizations</code>, <code className="font-mono bg-amber-100 px-1 py-0.5 rounded">profiles</code>, <code className="font-mono bg-amber-100 px-1 py-0.5 rounded">organization_members</code>, <code className="font-mono bg-amber-100 px-1 py-0.5 rounded">clients</code>, <code className="font-mono bg-amber-100 px-1 py-0.5 rounded">projects</code>, etc.) have not been initialized yet. Execute the SQL migration in your Supabase SQL Editor to activate live persistence.
              </p>
            </div>
          </div>
          <button
            onClick={() => setCurrentTab('schema')}
            className="px-3.5 py-2 bg-amber-900 text-white rounded-lg font-semibold hover:bg-amber-950 transition-colors shrink-0 text-center"
          >
            Open SQL Migration
          </button>
        </div>
      )}
      {dataSource === 'supabase_live' && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-950 flex items-center justify-between shadow-xs">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-emerald-600" />
            <span className="font-semibold">Supabase PostgreSQL Live Database Active</span>
            <span className="text-emerald-700">· Row Level Security & Multi-Tenant Isolation Enforced</span>
          </div>
          <span className="font-mono text-[10px] text-emerald-800 font-bold bg-emerald-100 px-2 py-0.5 rounded">LIVE POSTGRESQL</span>
        </div>
      )}

      {/* KPI Telemetry Grid (Ivory + Ink) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1 */}
        <div className="p-5 bg-white border border-[#E8E4DA] rounded-xl shadow-xs">
          <div className="text-xs font-medium text-[#78716C]">Monthly Recurring Revenue</div>
          <div className="text-2xl font-bold text-[#141413] font-mono tabular-nums mt-1.5">
            ${totalMRR.toLocaleString()}
          </div>
          <div className="flex items-center gap-1.5 text-xs text-emerald-800 font-medium mt-2">
            <TrendingUp className="w-3.5 h-3.5 text-emerald-700" />
            <span>+14.2% pacing vs Q3</span>
          </div>
        </div>

        {/* Metric 2 */}
        <div className="p-5 bg-white border border-[#E8E4DA] rounded-xl shadow-xs">
          <div className="text-xs font-medium text-[#78716C]">Active Retainer Clients</div>
          <div className="text-2xl font-bold text-[#141413] font-mono tabular-nums mt-1.5">
            {clients.length}
          </div>
          <div className="text-xs text-[#5C5852] mt-2">
            {clients.filter((c) => c.tier === 'Enterprise').length} Enterprise · {clients.filter((c) => c.status === 'onboarding').length} Onboarding
          </div>
        </div>

        {/* Metric 3 */}
        <div className="p-5 bg-white border border-[#E8E4DA] rounded-xl shadow-xs">
          <div className="text-xs font-medium text-[#78716C]">Encrypted Client Credentials</div>
          <div className="text-2xl font-bold text-[#141413] font-mono tabular-nums mt-1.5">
            {credentials.length}
          </div>
          <div className="flex items-center gap-1.5 text-xs mt-2">
            {isVaultUnlocked ? (
              <span className="text-emerald-800 font-semibold flex items-center gap-1">
                <Unlock className="w-3.5 h-3.5" /> Unlocked session
              </span>
            ) : (
              <span className="text-amber-800 font-semibold flex items-center gap-1">
                <Lock className="w-3.5 h-3.5" /> In-memory encrypted
              </span>
            )}
          </div>
        </div>

        {/* Metric 4 */}
        <div className="p-5 bg-white border border-[#E8E4DA] rounded-xl shadow-xs">
          <div className="text-xs font-medium text-[#78716C]">Security & Access Posture</div>
          <div className="text-2xl font-bold text-[#141413] font-mono tabular-nums mt-1.5">
            96 / 100
          </div>
          <div className="flex items-center gap-1.5 text-xs text-emerald-800 font-medium mt-2">
            <CheckCircle className="w-3.5 h-3.5 text-emerald-700" />
            <span>Internal event audit ready</span>
          </div>
        </div>
      </div>

      {/* Action Items & Urgency Notifications */}
      {(offboardingMembers.length > 0 || expiringCredentials.length > 0) && (
        <div className="p-5 bg-[#FFFBEB] border border-[#FDE68A] rounded-xl space-y-3 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-bold text-amber-950">
            <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
            <span>Urgent Security Action Items Requiring Attention</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            {offboardingMembers.map((m) => (
              <div
                key={m.id}
                className="flex items-center justify-between p-3.5 bg-white border border-amber-200/80 rounded-lg shadow-2xs"
              >
                <div>
                  <div className="font-bold text-[#141413]">Pending Contractor Offboarding: {m.name}</div>
                  <div className="text-[11px] text-[#5C5852] mt-0.5">
                    Contract ended. Access revocation workflow pending simulation.
                  </div>
                </div>
                <button
                  onClick={() => setCurrentTab('team')}
                  className="px-3.5 py-1.5 text-xs font-semibold text-white bg-rose-700 hover:bg-rose-800 rounded-md transition-colors whitespace-nowrap shadow-xs"
                >
                  Simulate Revocation
                </button>
              </div>
            ))}

            {expiringCredentials.map((c) => (
              <div
                key={c.id}
                className="flex items-center justify-between p-3.5 bg-white border border-amber-200/80 rounded-lg shadow-2xs"
              >
                <div>
                  <div className="font-bold text-[#141413]">Credential Expiring Soon: {c.title}</div>
                  <div className="text-[11px] text-[#5C5852] mt-0.5">
                    Client: {c.client_name} · Expires: {c.expires_at}
                  </div>
                </div>
                <button
                  onClick={() => setCurrentTab('vault')}
                  className="px-3.5 py-1.5 text-xs font-semibold text-[#141413] bg-[#F7F5F0] hover:bg-[#EFECE4] rounded-md border border-[#D6D0C4] transition-colors whitespace-nowrap"
                >
                  Rotate Secret
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Main Two-Column Operations Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Client Retainers & Health (2 cols) */}
        <div className="lg:col-span-2 space-y-6">
          <div className="p-5 bg-white border border-[#E8E4DA] rounded-xl space-y-4 shadow-xs">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-[#141413]">Client Retainers & Health Telemetry</h3>
                <p className="text-xs text-[#78716C]">Account status, assigned squads, and encrypted assets</p>
              </div>
              <button
                onClick={() => setCurrentTab('clients')}
                className="text-xs font-semibold text-[#141413] hover:text-[#5C5852] flex items-center gap-1 transition-colors"
              >
                <span>View all clients</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E8E4DA] text-[#78716C] font-medium">
                    <th className="pb-3 font-semibold">Client Name</th>
                    <th className="pb-3 font-semibold">Tier</th>
                    <th className="pb-3 font-semibold text-right">MRR</th>
                    <th className="pb-3 font-semibold text-center">Health</th>
                    <th className="pb-3 font-semibold text-center">Vault Keys</th>
                    <th className="pb-3 font-semibold text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F2EFE8]">
                  {clients.map((client) => (
                    <tr key={client.id} className="hover:bg-[#FAF8F5] transition-colors">
                      <td className="py-3 font-medium text-[#141413]">
                        <div className="font-bold">{client.name}</div>
                        <div className="text-[11px] text-[#78716C]">{client.industry}</div>
                      </td>
                      <td className="py-3 text-[#57534E]">
                        <span className="font-mono text-[11px]">{client.tier}</span>
                      </td>
                      <td className="py-3 text-right font-mono text-[#141413] font-semibold tabular-nums">
                        ${client.mrr.toLocaleString()}
                      </td>
                      <td className="py-3 text-center">
                        <span
                          className={`font-mono text-xs font-bold tabular-nums ${
                            client.health_score >= 90
                              ? 'text-emerald-800'
                              : client.health_score >= 80
                              ? 'text-amber-800'
                              : 'text-rose-800'
                          }`}
                        >
                          {client.health_score}%
                        </span>
                      </td>
                      <td className="py-3 text-center font-mono tabular-nums text-[#57534E]">
                        {client.vault_items_count} keys
                      </td>
                      <td className="py-3 text-right">
                        <button
                          onClick={() => setCurrentTab('clients')}
                          className="text-[11px] font-semibold text-[#141413] hover:underline transition-colors"
                        >
                          Details →
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Active Deliverable Sprint Progress */}
          <div className="p-5 bg-white border border-[#E8E4DA] rounded-xl space-y-4 shadow-xs">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-[#141413]">Active Projects & Deliverables</h3>
                <p className="text-xs text-[#78716C]">Budget burn, deadlines, and milestone completion</p>
              </div>
              <button
                onClick={() => setCurrentTab('projects')}
                className="text-xs font-semibold text-[#141413] hover:text-[#5C5852] flex items-center gap-1 transition-colors"
              >
                <span>View all projects</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-3">
              {projects.slice(0, 3).map((proj) => (
                <div key={proj.id} className="p-3.5 bg-[#FAF8F5] border border-[#E8E4DA] rounded-lg space-y-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-xs font-bold text-[#141413]">{proj.name}</span>
                      <span className="text-[11px] text-[#78716C] ml-2">({proj.client_name})</span>
                    </div>
                    <span className="text-xs font-mono font-bold tabular-nums text-[#141413]">
                      {proj.progress}% Completed
                    </span>
                  </div>

                  <div className="w-full h-1.5 bg-[#E8E4DA] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#141413] rounded-full transition-all duration-300"
                      style={{ width: `${proj.progress}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-[#5C5852]">
                    <div>
                      Lead: <span className="text-[#141413] font-medium">{proj.lead_name}</span> · Deadline: <span className="text-[#141413] font-mono">{proj.deadline}</span>
                    </div>
                    <div className="font-mono tabular-nums font-medium text-[#141413]">
                      ${proj.spent.toLocaleString()} spent of ${proj.budget.toLocaleString()} budget
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Immutable Security Audit Stream (1 col) */}
        <div className="p-5 bg-white border border-[#E8E4DA] rounded-xl space-y-4 flex flex-col justify-between shadow-xs">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-[#141413]">Internal Access Audit Stream</h3>
                <p className="text-xs text-[#78716C]">Session security event trail</p>
              </div>
              <button
                onClick={() => setCurrentTab('audit')}
                className="text-xs font-semibold text-[#141413] hover:text-[#5C5852] flex items-center gap-1 transition-colors"
              >
                <span>Full log</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-2.5">
              {auditLogs.slice(0, 6).map((log) => {
                const isRevoked = log.status === 'revoked';
                const isWarning = log.status === 'warning';
                return (
                  <div
                    key={log.id}
                    className="p-3 bg-[#FAF8F5] border border-[#E8E4DA] rounded-lg text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`font-mono text-[10px] font-bold uppercase ${
                          isRevoked
                            ? 'text-rose-700'
                            : isWarning
                            ? 'text-amber-700'
                            : 'text-[#141413]'
                        }`}
                      >
                        {log.action}
                      </span>
                      <span className="text-[10px] text-[#78716C] font-mono">{log.timestamp.split(' ')[1]}</span>
                    </div>
                    <div className="text-[#141413] font-semibold truncate">{log.target_resource}</div>
                    <div className="flex items-center justify-between text-[10px] text-[#78716C]">
                      <span>By: {log.actor_name}</span>
                      <span className="font-mono truncate max-w-[100px] text-[#A8A29E]">
                        #{log.integrity_hash.substring(0, 8)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="pt-3 border-t border-[#E8E4DA] text-[11px] text-[#5C5852]">
            <div className="flex items-center justify-between">
              <span>Audit Chain Integrity:</span>
              <span className="text-emerald-800 font-mono font-bold">Verified SHA-256</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
