import React, { useState } from 'react';
import { useAgency } from '../context/AgencyContext';
import { Client } from '../types';
import {
  Briefcase,
  Plus,
  ExternalLink,
  Users,
  KeyRound,
  ShieldCheck,
  TrendingUp,
  Search,
  Eye,
  CheckCircle2,
} from 'lucide-react';

export const ClientsView: React.FC = () => {
  const { clients, addClient, projects, credentials, members, setCurrentTab } = useAgency();

  const [searchQuery, setSearchQuery] = useState('');
  const [tierFilter, setTierFilter] = useState('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [showPortalPreview, setShowPortalPreview] = useState(false);

  // New Client Form
  const [newName, setNewName] = useState('');
  const [newIndustry, setNewIndustry] = useState('');
  const [newTier, setNewTier] = useState<Client['tier']>('Growth');
  const [newMRR, setNewMRR] = useState(25000);
  const [newContactName, setNewContactName] = useState('');
  const [newContactEmail, setNewContactEmail] = useState('');
  const [newWebsite, setNewWebsite] = useState('');

  const filteredClients = clients.filter((c) => {
    if (tierFilter !== 'all' && c.tier !== tierFilter) return false;
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      return (
        c.name.toLowerCase().includes(q) ||
        c.industry.toLowerCase().includes(q) ||
        c.primary_contact.name.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleCreateClient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName) return;

    addClient({
      name: newName,
      industry: newIndustry || 'Digital Technology',
      tier: newTier,
      status: 'active',
      mrr: Number(newMRR),
      primary_contact: {
        name: newContactName || 'Operations Lead',
        email: newContactEmail || 'contact@client.com',
        title: 'VP of Digital',
      },
      website: newWebsite || 'https://client.com',
      assigned_team_ids: [],
      health_score: 95,
    });

    setNewName('');
    setNewIndustry('');
    setNewContactName('');
    setNewContactEmail('');
    setNewWebsite('');
    setShowAddModal(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-[#E8E4DA]">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[#141413] flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-[#141413]" />
            <span>Client Retainers & Accounts</span>
          </h1>
          <div className="flex items-center gap-2 text-xs text-[#5C5852] mt-1">
            <span>Enterprise Contracts</span>
            <span aria-hidden="true">·</span>
            <span>Dedicated Squad Assignments</span>
            <span aria-hidden="true">·</span>
            <span>Client Portal Previews</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-[#141413] hover:bg-[#292524] rounded-lg transition-colors whitespace-nowrap shadow-xs"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Onboard New Client</span>
          </button>
        </div>
      </div>

      {/* Filter and Search */}
      <div className="p-4 bg-white border border-[#E8E4DA] rounded-xl space-y-3 shadow-xs">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-[#78716C]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search clients, industries, contacts..."
              className="w-full pl-9 pr-3 py-2 bg-[#FAF8F5] border border-[#D6D0C4] rounded-lg text-[#141413] placeholder-[#A8A29E] focus:outline-none focus:border-[#141413]"
            />
          </div>

          <div>
            <select
              value={tierFilter}
              onChange={(e) => setTierFilter(e.target.value)}
              className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#D6D0C4] rounded-lg text-[#141413] focus:outline-none focus:border-[#141413]"
            >
              <option value="all">All Tiers ({clients.length})</option>
              <option value="Enterprise">Enterprise</option>
              <option value="Growth">Growth</option>
              <option value="Retainer">Retainer</option>
            </select>
          </div>

          <div className="flex items-center justify-end text-[11px] text-[#5C5852]">
            Total Retainer Volume:{' '}
            <span className="font-mono text-[#141413] font-bold ml-1 tabular-nums">
              ${clients.reduce((acc, c) => acc + c.mrr, 0).toLocaleString()} /mo
            </span>
          </div>
        </div>
      </div>

      {/* Clients Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredClients.map((client) => {
          const clientProjects = projects.filter((p) => p.client_id === client.id);
          const clientCreds = credentials.filter((c) => c.client_id === client.id);

          return (
            <div
              key={client.id}
              className="p-5 bg-white border border-[#E8E4DA] rounded-xl space-y-4 hover:border-[#D6D0C4] transition-colors flex flex-col justify-between shadow-xs"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-bold text-[#141413]">{client.name}</h3>
                    <div className="text-[11px] text-[#78716C] mt-0.5">{client.industry}</div>
                  </div>
                  <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-[#FAF8F5] text-[#57534E] border border-[#E8E4DA] font-semibold">
                    {client.tier}
                  </span>
                </div>

                {/* Key Metrics Strip */}
                <div className="grid grid-cols-3 gap-2 p-3 bg-[#FAF8F5] border border-[#E8E4DA] rounded-lg text-[11px]">
                  <div>
                    <span className="text-[#78716C]">Monthly:</span>
                    <div className="font-mono text-[#141413] font-bold tabular-nums">
                      ${client.mrr.toLocaleString()}
                    </div>
                  </div>
                  <div>
                    <span className="text-[#78716C]">Health:</span>
                    <div
                      className={`font-mono font-bold tabular-nums ${
                        client.health_score >= 90
                          ? 'text-emerald-800'
                          : client.health_score >= 80
                          ? 'text-amber-800'
                          : 'text-rose-800'
                      }`}
                    >
                      {client.health_score}%
                    </div>
                  </div>
                  <div>
                    <span className="text-[#78716C]">Vault:</span>
                    <div className="font-mono text-[#141413] font-bold tabular-nums">
                      {clientCreds.length} keys
                    </div>
                  </div>
                </div>

                {/* Contact and Projects */}
                <div className="space-y-1 text-xs">
                  <div className="text-[#5C5852] flex items-center justify-between">
                    <span>Primary Contact:</span>
                    <span className="text-[#141413] font-semibold">{client.primary_contact.name}</span>
                  </div>
                  <div className="text-[#5C5852] flex items-center justify-between">
                    <span>Active Projects:</span>
                    <span className="text-[#141413] font-mono font-medium tabular-nums">
                      {clientProjects.length} deliverables
                    </span>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="pt-3 border-t border-[#E8E4DA] flex items-center justify-between text-xs">
                <button
                  onClick={() => {
                    setSelectedClient(client);
                    setShowPortalPreview(true);
                  }}
                  className="flex items-center gap-1.5 text-[#141413] hover:underline font-semibold"
                >
                  <Eye className="w-3.5 h-3.5 text-[#5C5852]" />
                  <span>Portal Preview</span>
                </button>

                <button
                  onClick={() => {
                    setSelectedClient(client);
                    setShowPortalPreview(false);
                  }}
                  className="text-[#78716C] hover:text-[#141413] transition-colors font-medium"
                >
                  Details & Squad →
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Client Detail or Portal Preview Modal */}
      {selectedClient && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <div className="w-full max-w-2xl bg-white border border-[#E8E4DA] rounded-xl shadow-2xl p-6 text-[#141413] max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b border-[#E8E4DA]">
              <div className="flex items-center gap-2">
                <Briefcase className="w-5 h-5 text-[#141413]" />
                <div>
                  <h3 className="text-base font-bold text-[#141413]">
                    {showPortalPreview ? `Client Portal: ${selectedClient.name}` : selectedClient.name}
                  </h3>
                  <p className="text-xs text-[#78716C]">
                    {showPortalPreview ? 'Live simulation of the authenticated client view' : `${selectedClient.industry} · Tier: ${selectedClient.tier}`}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedClient(null)}
                className="text-[#78716C] hover:text-[#141413]"
              >
                ✕
              </button>
            </div>

            {showPortalPreview ? (
              /* Client Portal Simulation */
              <div className="space-y-4 pt-4 text-xs">
                <div className="p-4 bg-[#FAF8F5] border border-[#E8E4DA] rounded-lg text-[#292524]">
                  <div className="font-bold text-[#141413]">Welcome, {selectedClient.primary_contact.name}</div>
                  <div className="text-[11px] text-[#5C5852] mt-1 leading-relaxed">
                    This is your verified AgencyOS client dashboard. You have real-time visibility into active deliverable milestones, SLA health, and secure credential exchange.
                  </div>
                </div>

                <div className="space-y-2.5">
                  <h4 className="font-bold text-[#141413]">Active Deliverable Milestones</h4>
                  {projects
                    .filter((p) => p.client_id === selectedClient.id)
                    .map((proj) => (
                      <div key={proj.id} className="p-3.5 bg-[#FAF8F5] border border-[#E8E4DA] rounded-lg space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-[#141413]">{proj.name}</span>
                          <span className="font-mono font-bold text-[#141413]">{proj.progress}%</span>
                        </div>
                        <div className="w-full h-1.5 bg-[#E8E4DA] rounded-full overflow-hidden">
                          <div className="h-full bg-[#141413] rounded-full" style={{ width: `${proj.progress}%` }} />
                        </div>
                        <div className="flex items-center justify-between text-[11px] text-[#5C5852]">
                          <span>Project Lead: {proj.lead_name}</span>
                          <span>Target Delivery: {proj.deadline}</span>
                        </div>
                      </div>
                    ))}
                </div>

                <div className="space-y-2">
                  <h4 className="font-bold text-[#141413]">Secure Encrypted Assets on File</h4>
                  <div className="p-3.5 bg-[#FAF8F5] border border-[#E8E4DA] rounded-lg text-[#5C5852] text-[11px] leading-relaxed">
                    Your agency squad has {credentials.filter((c) => c.client_id === selectedClient.id).length} credentials encrypted in demonstration vault with 90-day scheduled rotation cadence.
                  </div>
                </div>
              </div>
            ) : (
              /* Agency Internal Detail View */
              <div className="space-y-4 pt-4 text-xs">
                <div className="grid grid-cols-2 gap-3 p-3.5 bg-[#FAF8F5] border border-[#E8E4DA] rounded-lg">
                  <div>
                    <span className="text-[#78716C]">MRR:</span>
                    <div className="font-mono text-[#141413] text-base font-bold tabular-nums">
                      ${selectedClient.mrr.toLocaleString()} /mo
                    </div>
                  </div>
                  <div>
                    <span className="text-[#78716C]">Health Index:</span>
                    <div className="font-mono text-emerald-800 text-base font-bold tabular-nums">
                      {selectedClient.health_score} / 100
                    </div>
                  </div>
                  <div>
                    <span className="text-[#78716C]">Contact:</span>
                    <div className="text-[#141413] font-semibold">{selectedClient.primary_contact.name}</div>
                    <div className="text-[#78716C] text-[11px]">{selectedClient.primary_contact.email}</div>
                  </div>
                  <div>
                    <span className="text-[#78716C]">Website:</span>
                    <div className="text-[#141413] font-medium underline truncate">{selectedClient.website}</div>
                  </div>
                </div>

                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-[#141413]">Encrypted Vault Credentials ({credentials.filter((c) => c.client_id === selectedClient.id).length})</h4>
                    <button
                      onClick={() => {
                        setSelectedClient(null);
                        setCurrentTab('vault');
                      }}
                      className="text-[#141413] hover:underline text-[11px] font-semibold"
                    >
                      Open in Vault →
                    </button>
                  </div>
                  <div className="space-y-2">
                    {credentials
                      .filter((c) => c.client_id === selectedClient.id)
                      .map((cred) => (
                        <div
                          key={cred.id}
                          className="p-3 bg-[#FAF8F5] border border-[#E8E4DA] rounded-lg flex items-center justify-between text-xs"
                        >
                          <div>
                            <div className="font-bold text-[#141413]">{cred.title}</div>
                            <div className="text-[11px] text-[#78716C] font-mono">{cred.username_or_key_id}</div>
                          </div>
                          <span className="font-mono text-[10px] uppercase font-bold text-[#141413]">
                            {cred.environment}
                          </span>
                        </div>
                      ))}
                  </div>
                </div>
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-4 border-t border-[#E8E4DA] mt-4">
              <button
                onClick={() => setSelectedClient(null)}
                className="px-4 py-2 text-xs font-semibold text-[#141413] bg-[#F7F5F0] hover:bg-[#EFECE4] border border-[#D6D0C4] rounded-lg transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Client Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white border border-[#E8E4DA] rounded-xl shadow-2xl p-6 text-[#141413]">
            <div className="flex items-center justify-between pb-3 border-b border-[#E8E4DA]">
              <h3 className="text-sm font-bold text-[#141413]">Onboard New Agency Client</h3>
              <button onClick={() => setShowAddModal(false)} className="text-[#78716C] hover:text-[#141413]">
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateClient} className="space-y-3.5 pt-4 text-xs">
              <div>
                <label className="block text-[#292524] font-semibold mb-1">Company / Account Name</label>
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Apex Global FinTech"
                  className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#D6D0C4] rounded-lg text-[#141413] focus:outline-none focus:border-[#141413]"
                  required
                />
              </div>

              <div>
                <label className="block text-[#292524] font-semibold mb-1">Industry</label>
                <input
                  type="text"
                  value={newIndustry}
                  onChange={(e) => setNewIndustry(e.target.value)}
                  placeholder="e.g. Artificial Intelligence / Cloud"
                  className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#D6D0C4] rounded-lg text-[#141413] focus:outline-none focus:border-[#141413]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#292524] font-semibold mb-1">Contract Tier</label>
                  <select
                    value={newTier}
                    onChange={(e) => setNewTier(e.target.value as any)}
                    className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#D6D0C4] rounded-lg text-[#141413] focus:outline-none focus:border-[#141413]"
                  >
                    <option value="Enterprise">Enterprise</option>
                    <option value="Growth">Growth</option>
                    <option value="Retainer">Retainer</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[#292524] font-semibold mb-1">Monthly MRR ($)</label>
                  <input
                    type="number"
                    value={newMRR}
                    onChange={(e) => setNewMRR(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#D6D0C4] rounded-lg text-[#141413] focus:outline-none focus:border-[#141413] font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#292524] font-semibold mb-1">Primary Contact</label>
                  <input
                    type="text"
                    value={newContactName}
                    onChange={(e) => setNewContactName(e.target.value)}
                    placeholder="e.g. Sarah Miller"
                    className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#D6D0C4] rounded-lg text-[#141413] focus:outline-none focus:border-[#141413]"
                  />
                </div>
                <div>
                  <label className="block text-[#292524] font-semibold mb-1">Contact Email</label>
                  <input
                    type="email"
                    value={newContactEmail}
                    onChange={(e) => setNewContactEmail(e.target.value)}
                    placeholder="sarah@client.com"
                    className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#D6D0C4] rounded-lg text-[#141413] focus:outline-none focus:border-[#141413]"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#E8E4DA]">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-3.5 py-1.5 text-xs text-[#78716C] hover:text-[#141413] transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#141413] rounded-lg hover:bg-[#292524] transition-colors shadow-xs"
                >
                  Create Client Account
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
