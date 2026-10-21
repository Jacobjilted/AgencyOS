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
  Pencil,
  Trash2,
  ShieldAlert,
  AlertTriangle,
  Lock,
} from 'lucide-react';

export const ClientsView: React.FC = () => {
  const {
    clients,
    addClient,
    updateClient,
    deleteClient,
    projects,
    credentials,
    members,
    setCurrentTab,
    isSuperAdmin,
    canManageClients,
    currentUser,
    addToast,
  } = useAgency();

  const [searchQuery, setSearchQuery] = useState('');
  const [tierFilter, setTierFilter] = useState('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [showPortalPreview, setShowPortalPreview] = useState(false);

  // Edit and Delete Modal States
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [deletingClient, setDeletingClient] = useState<Client | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Edit Form Fields
  const [editName, setEditName] = useState('');
  const [editIndustry, setEditIndustry] = useState('');
  const [editTier, setEditTier] = useState<Client['tier']>('Growth');
  const [editStatus, setEditStatus] = useState<Client['status']>('active');
  const [editMRR, setEditMRR] = useState(0);
  const [editContactName, setEditContactName] = useState('');
  const [editContactEmail, setEditContactEmail] = useState('');
  const [editContactTitle, setEditContactTitle] = useState('');
  const [editWebsite, setEditWebsite] = useState('');
  const [editHealthScore, setEditHealthScore] = useState(95);

  // Close modals whenever clients state resets (e.g., on sign out or tenant change)
  React.useEffect(() => {
    setSelectedClient(null);
    setShowPortalPreview(false);
    setShowAddModal(false);
    setEditingClient(null);
    setDeletingClient(null);
  }, [clients]);

  // Open Edit Modal with pre-filled fields
  const handleOpenEdit = (client: Client) => {
    if (!canManageClients) {
      addToast('Permission Denied: Only Super Admin can edit client accounts.', 'error');
      return;
    }
    setEditingClient(client);
    setEditName(client.name);
    setEditIndustry(client.industry);
    setEditTier(client.tier);
    setEditStatus(client.status);
    setEditMRR(client.mrr);
    setEditContactName(client.primary_contact.name);
    setEditContactEmail(client.primary_contact.email);
    setEditContactTitle(client.primary_contact.title || 'VP of Digital');
    setEditWebsite(client.website);
    setEditHealthScore(client.health_score);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingClient || !editName.trim()) return;

    await updateClient(editingClient.id, {
      name: editName.trim(),
      industry: editIndustry.trim(),
      tier: editTier,
      status: editStatus,
      mrr: Number(editMRR),
      primary_contact: {
        name: editContactName.trim(),
        email: editContactEmail.trim(),
        title: editContactTitle.trim(),
      },
      website: editWebsite.trim(),
      health_score: Number(editHealthScore),
    });

    setEditingClient(null);
  };

  const handleConfirmDelete = async () => {
    if (!deletingClient) return;
    setIsDeleting(true);
    await deleteClient(deletingClient.id);
    setIsDeleting(false);
    setDeletingClient(null);
  };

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

    if (!canManageClients) {
      addToast('Permission Denied: Only Super Admin can onboard new client accounts.', 'error');
      return;
    }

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
            onClick={() => {
              if (!canManageClients) {
                addToast('Permission Denied: Only Super Admin can onboard new client accounts.', 'error');
                return;
              }
              setShowAddModal(true);
            }}
            disabled={!canManageClients}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shadow-xs ${
              canManageClients
                ? 'text-white bg-[#141413] hover:bg-[#292524]'
                : 'text-[#A8A29E] bg-[#E8E4DA] cursor-not-allowed'
            }`}
            title={canManageClients ? 'Onboard new client account' : 'Restricted to Super Admin'}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Onboard New Client</span>
          </button>
        </div>
      </div>

      {/* RBAC Notice for Non-Super Admin */}
      {!canManageClients && (
        <div className="p-3.5 bg-amber-50/90 border border-amber-200 rounded-xl flex items-center justify-between text-xs text-amber-900 shadow-2xs">
          <div className="flex items-center gap-2.5">
            <Lock className="w-4 h-4 text-amber-700 shrink-0" />
            <span>
              <strong>Read-Only Access:</strong> You are viewing client accounts as <em>{currentUser.role.replace('_', ' ')}</em>. Only the <strong>Super Admin / Agency Owner</strong> can create, edit, or delete client accounts.
            </span>
          </div>
        </div>
      )}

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
              className="p-5 bg-white border border-[#E8E4DA] rounded-xl space-y-4 hover:border-[#D6D0C4] transition-colors flex flex-col justify-between shadow-xs relative group"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-[#141413]">{client.name}</h3>
                      <span
                        className={`text-[9px] uppercase font-mono px-1.5 py-0.5 rounded font-bold ${
                          client.status === 'active'
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                            : client.status === 'onboarding'
                            ? 'bg-blue-50 text-blue-800 border border-blue-200'
                            : client.status === 'paused'
                            ? 'bg-amber-50 text-amber-800 border border-amber-200'
                            : 'bg-rose-50 text-rose-800 border border-rose-200'
                        }`}
                      >
                        {client.status}
                      </span>
                    </div>
                    <div className="text-[11px] text-[#78716C] mt-0.5">{client.industry}</div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-[#FAF8F5] text-[#57534E] border border-[#E8E4DA] font-semibold">
                      {client.tier}
                    </span>

                    {/* Super Admin Quick Actions */}
                    {canManageClients ? (
                      <div className="flex items-center gap-1 border-l border-[#E8E4DA] pl-1.5">
                        <button
                          onClick={() => handleOpenEdit(client)}
                          className="p-1 text-[#78716C] hover:text-[#141413] hover:bg-[#FAF8F5] rounded transition-colors"
                          title="Edit Client Account (Super Admin)"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => setDeletingClient(client)}
                          className="p-1 text-[#78716C] hover:text-rose-700 hover:bg-rose-50 rounded transition-colors"
                          title="Delete Client Account (Super Admin)"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <span className="text-[10px] text-[#A8A29E] flex items-center gap-0.5 ml-1" title="Modifications restricted to Super Admin">
                        <Lock className="w-3 h-3" />
                      </span>
                    )}
                  </div>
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

                <div className="flex items-center gap-2">
                  {canManageClients && (
                    <button
                      onClick={() => handleOpenEdit(client)}
                      className="text-[#5C5852] hover:text-[#141413] font-medium"
                    >
                      Edit
                    </button>
                  )}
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
            </div>
          );
        })}
      </div>

      {/* Edit Client Modal */}
      {editingClient && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <div className="w-full max-w-lg bg-white border border-[#E8E4DA] rounded-xl shadow-2xl p-6 text-[#141413] max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-[#E8E4DA]">
              <div className="flex items-center gap-2">
                <Pencil className="w-4 h-4 text-[#141413]" />
                <h3 className="text-sm font-bold text-[#141413]">Edit Client Account: {editingClient.name}</h3>
              </div>
              <button onClick={() => setEditingClient(null)} className="text-[#78716C] hover:text-[#141413]">
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-3.5 pt-4 text-xs">
              <div>
                <label className="block text-[#292524] font-semibold mb-1">Company / Account Name</label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#D6D0C4] rounded-lg text-[#141413] focus:outline-none focus:border-[#141413]"
                  required
                />
              </div>

              <div>
                <label className="block text-[#292524] font-semibold mb-1">Industry</label>
                <input
                  type="text"
                  value={editIndustry}
                  onChange={(e) => setEditIndustry(e.target.value)}
                  className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#D6D0C4] rounded-lg text-[#141413] focus:outline-none focus:border-[#141413]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#292524] font-semibold mb-1">Contract Tier</label>
                  <select
                    value={editTier}
                    onChange={(e) => setEditTier(e.target.value as any)}
                    className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#D6D0C4] rounded-lg text-[#141413] focus:outline-none focus:border-[#141413]"
                  >
                    <option value="Enterprise">Enterprise</option>
                    <option value="Growth">Growth</option>
                    <option value="Retainer">Retainer</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[#292524] font-semibold mb-1">Account Status</label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value as any)}
                    className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#D6D0C4] rounded-lg text-[#141413] focus:outline-none focus:border-[#141413]"
                  >
                    <option value="active">Active</option>
                    <option value="onboarding">Onboarding</option>
                    <option value="paused">Paused</option>
                    <option value="churned">Churned</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#292524] font-semibold mb-1">Monthly MRR ($)</label>
                  <input
                    type="number"
                    value={editMRR}
                    onChange={(e) => setEditMRR(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#D6D0C4] rounded-lg text-[#141413] focus:outline-none focus:border-[#141413] font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[#292524] font-semibold mb-1">Health Index (0-100)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={editHealthScore}
                    onChange={(e) => setEditHealthScore(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#D6D0C4] rounded-lg text-[#141413] focus:outline-none focus:border-[#141413] font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[#292524] font-semibold mb-1">Contact Name</label>
                  <input
                    type="text"
                    value={editContactName}
                    onChange={(e) => setEditContactName(e.target.value)}
                    className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#D6D0C4] rounded-lg text-[#141413] focus:outline-none focus:border-[#141413]"
                  />
                </div>
                <div>
                  <label className="block text-[#292524] font-semibold mb-1">Contact Email</label>
                  <input
                    type="email"
                    value={editContactEmail}
                    onChange={(e) => setEditContactEmail(e.target.value)}
                    className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#D6D0C4] rounded-lg text-[#141413] focus:outline-none focus:border-[#141413]"
                  />
                </div>
                <div>
                  <label className="block text-[#292524] font-semibold mb-1">Contact Title</label>
                  <input
                    type="text"
                    value={editContactTitle}
                    onChange={(e) => setEditContactTitle(e.target.value)}
                    className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#D6D0C4] rounded-lg text-[#141413] focus:outline-none focus:border-[#141413]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[#292524] font-semibold mb-1">Website URL</label>
                <input
                  type="text"
                  value={editWebsite}
                  onChange={(e) => setEditWebsite(e.target.value)}
                  className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#D6D0C4] rounded-lg text-[#141413] focus:outline-none focus:border-[#141413]"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#E8E4DA]">
                <button
                  type="button"
                  onClick={() => setEditingClient(null)}
                  className="px-3.5 py-1.5 text-xs text-[#78716C] hover:text-[#141413] transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#141413] rounded-lg hover:bg-[#292524] transition-colors shadow-xs"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Client Confirmation Modal */}
      {deletingClient && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white border border-rose-200 rounded-xl shadow-2xl p-6 text-[#141413]">
            <div className="flex items-center gap-3 pb-3 border-b border-[#E8E4DA]">
              <div className="w-10 h-10 rounded-lg bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-700 shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#141413]">Delete Client Account</h3>
                <p className="text-xs text-rose-800 font-medium">
                  {deletingClient.name} ({deletingClient.tier})
                </p>
              </div>
            </div>

            <div className="py-4 text-xs space-y-3">
              <p className="text-[#292524] leading-relaxed">
                Are you sure you want to delete <strong>{deletingClient.name}</strong>? This will permanently remove the client account and dissociate all linked deliverables and projects.
              </p>
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-[11px] text-rose-900">
                <strong>Super Admin Notice:</strong> This operation cannot be undone. Associated credentials in the vault will be detached.
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#E8E4DA]">
              <button
                type="button"
                onClick={() => setDeletingClient(null)}
                className="px-3.5 py-1.5 text-xs text-[#78716C] hover:text-[#141413] transition-colors"
                disabled={isDeleting}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={isDeleting}
                className="px-4 py-2 text-xs font-semibold text-white bg-rose-700 hover:bg-rose-800 rounded-lg transition-colors shadow-xs disabled:opacity-50"
              >
                {isDeleting ? 'Deleting...' : 'Delete Client Account'}
              </button>
            </div>
          </div>
        </div>
      )}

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
