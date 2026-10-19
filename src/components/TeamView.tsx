import React, { useState } from 'react';
import { useAgency } from '../context/AgencyContext';
import { UserProfile, UserRole } from '../types';
import {
  Users,
  UserCheck,
  UserX,
  Shield,
  ShieldAlert,
  AlertTriangle,
  CheckCircle2,
  Lock,
  Plus,
  FileText,
  Download,
  Fingerprint,
  Mail,
  Building,
  KeyRound,
  ExternalLink,
} from 'lucide-react';

export const TeamView: React.FC = () => {
  const {
    members,
    addMember,
    currentUser,
    executeOffboardingKillSwitch,
    offboardingReports,
    addToast,
    clients,
  } = useAgency();

  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [departmentFilter, setDepartmentFilter] = useState<string>('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [killSwitchTarget, setKillSwitchTarget] = useState<UserProfile | null>(null);
  const [isExecutingKillSwitch, setIsExecutingKillSwitch] = useState(false);
  const [activeCertificate, setActiveCertificate] = useState<any | null>(null);

  // New member form
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newRole, setNewRole] = useState<UserRole>('specialist');
  const [newTitle, setNewTitle] = useState('');
  const [newDept, setNewDept] = useState<UserProfile['department']>('Engineering');
  const [newClients, setNewClients] = useState<string[]>([]);

  const filteredMembers = members.filter((m) => {
    if (statusFilter !== 'all' && m.status !== statusFilter) return false;
    if (departmentFilter !== 'all' && m.department !== departmentFilter) return false;
    return true;
  });

  const handleCreateMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !newEmail) return;

    addMember({
      name: newName,
      email: newEmail,
      role: newRole,
      title: newTitle || 'Operations Specialist',
      department: newDept,
      status: 'active',
      avatar_url: '',
      two_factor_enabled: true,
      assigned_clients: newClients,
    });

    setNewName('');
    setNewEmail('');
    setNewTitle('');
    setNewClients([]);
    setShowAddModal(false);
  };

  const handleRunKillSwitch = async () => {
    if (!killSwitchTarget) return;

    setIsExecutingKillSwitch(true);
    try {
      const report = await executeOffboardingKillSwitch(killSwitchTarget.id);
      setIsExecutingKillSwitch(false);
      setKillSwitchTarget(null);
      setActiveCertificate(report);
    } catch (err: any) {
      setIsExecutingKillSwitch(false);
      addToast(err.message || 'Kill switch execution failed.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      {/* View Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-[#E8E4DA]">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[#141413] flex items-center gap-2">
            <Users className="w-5 h-5 text-[#141413]" />
            <span>Team Access & Offboarding Management</span>
          </h1>
          <div className="flex items-center gap-2 text-xs text-[#5C5852] mt-1">
            <span>Role-Based Access Control (RBAC)</span>
            <span aria-hidden="true">·</span>
            <span>2FA Enforcement</span>
            <span aria-hidden="true">·</span>
            <span>1-Click Revocation Pipeline (Simulation)</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-[#141413] hover:bg-[#292524] rounded-lg transition-colors whitespace-nowrap shadow-xs"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Invite Team Member</span>
          </button>
        </div>
      </div>

      {/* Offboarding Alert Banner if any members are flagged */}
      {members.some((m) => m.status === 'offboarding') && (
        <div className="p-5 bg-rose-50 border border-rose-200 rounded-xl flex items-center justify-between gap-4 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-rose-100 border border-rose-200 flex items-center justify-center text-rose-700 shrink-0">
              <ShieldAlert className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-bold text-rose-950">
                Action Required: Contractor Offboarding Access Revocation (Simulation Ready)
              </div>
              <div className="text-[11px] text-rose-800 mt-0.5">
                Julian Sterling (Contract Full-Stack Developer) contract has concluded. Execute simulated revocation across mock integrations and rotate client vault keys.
              </div>
            </div>
          </div>

          <button
            onClick={() => {
              const target = members.find((m) => m.status === 'offboarding');
              if (target) setKillSwitchTarget(target);
            }}
            className="px-3.5 py-1.5 text-xs font-semibold text-white bg-rose-700 hover:bg-rose-800 rounded-lg transition-colors whitespace-nowrap shrink-0 shadow-xs"
          >
            Trigger Revocation Simulation
          </button>
        </div>
      )}

      {/* Filter Toolbar */}
      <div className="p-4 bg-white border border-[#E8E4DA] rounded-xl space-y-3 shadow-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
          {/* Status Filter */}
          <div>
            <label className="block text-[11px] text-[#78716C] font-semibold mb-1">Status Filter</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#D6D0C4] rounded-lg text-[#141413] focus:outline-none focus:border-[#141413]"
            >
              <option value="all">All Members ({members.length})</option>
              <option value="active">Active Members</option>
              <option value="onboarding">Onboarding</option>
              <option value="offboarding">Offboarding Pending</option>
              <option value="offboarded">Offboarded / Revoked</option>
            </select>
          </div>

          {/* Department Filter */}
          <div>
            <label className="block text-[11px] text-[#78716C] font-semibold mb-1">Department</label>
            <select
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
              className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#D6D0C4] rounded-lg text-[#141413] focus:outline-none focus:border-[#141413]"
            >
              <option value="all">All Departments</option>
              <option value="Leadership">Leadership</option>
              <option value="Engineering">Engineering</option>
              <option value="Design">Design</option>
              <option value="Growth & Media">Growth & Media</option>
              <option value="Client Success">Client Success</option>
            </select>
          </div>

          <div className="flex items-end">
            <div className="text-[11px] text-[#5C5852] pb-2 font-medium">
              Showing <span className="font-mono font-bold text-[#141413]">{filteredMembers.length}</span> members
            </div>
          </div>
        </div>
      </div>

      {/* Team Member Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredMembers.map((member) => {
          const isOffboarded = member.status === 'offboarded';
          const isOffboarding = member.status === 'offboarding';
          const isCurrentUser = member.id === currentUser.id;

          return (
            <div
              key={member.id}
              className={`p-5 bg-white border rounded-xl space-y-3.5 transition-colors shadow-xs ${
                isOffboarding
                  ? 'border-rose-300 bg-rose-50/30'
                  : isOffboarded
                  ? 'border-[#E8E4DA] opacity-65 bg-[#FAF8F5]'
                  : 'border-[#E8E4DA] hover:border-[#D6D0C4]'
              }`}
            >
              {/* Header Profile */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  {member.avatar_url ? (
                    <img
                      src={member.avatar_url}
                      alt={member.name}
                      referrerPolicy="no-referrer"
                      className="w-10 h-10 rounded-full object-cover border border-[#D6D0C4] shrink-0"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-[#FAF8F5] border border-[#D6D0C4] flex items-center justify-center text-xs font-bold text-[#57534E] shrink-0">
                      {member.name
                        .split(' ')
                        .map((n) => n[0])
                        .join('')}
                    </div>
                  )}

                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-bold text-[#141413]">{member.name}</span>
                      {isCurrentUser && (
                        <span className="text-[10px] text-[#141413] font-bold bg-[#EFECE4] px-1.5 rounded">(You)</span>
                      )}
                    </div>
                    <div className="text-[11px] text-[#78716C] truncate max-w-[160px]">{member.title}</div>
                  </div>
                </div>

                {/* Role Pill */}
                <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-[#FAF8F5] text-[#57534E] border border-[#E8E4DA] font-semibold">
                  {member.role.replace('_', ' ')}
                </span>
              </div>

              {/* Status & 2FA Info */}
              <div className="grid grid-cols-2 gap-2 text-[11px] p-3 bg-[#FAF8F5] border border-[#E8E4DA] rounded-lg">
                <div>
                  <span className="text-[#78716C]">Department:</span>
                  <div className="text-[#141413] font-semibold truncate">{member.department}</div>
                </div>
                <div>
                  <span className="text-[#78716C]">Status:</span>
                  <div
                    className={`font-bold capitalize ${
                      member.status === 'active'
                        ? 'text-emerald-800'
                        : isOffboarding
                        ? 'text-rose-700'
                        : isOffboarded
                        ? 'text-[#78716C]'
                        : 'text-amber-800'
                    }`}
                  >
                    {member.status}
                  </div>
                </div>
                <div className="pt-1.5 border-t border-[#E8E4DA]/80">
                  <span className="text-[#78716C]">2FA Enforced:</span>
                  <div className="text-[#141413] font-mono font-medium">
                    {member.two_factor_enabled ? 'Enforced' : 'Not set'}
                  </div>
                </div>
                <div className="pt-1.5 border-t border-[#E8E4DA]/80">
                  <span className="text-[#78716C]">Active Sessions:</span>
                  <div className="text-[#141413] font-mono tabular-nums font-medium">
                    {member.active_sessions_count} devices
                  </div>
                </div>
              </div>

              {/* Assigned Clients */}
              <div className="text-[11px] text-[#5C5852]">
                <span className="text-[#78716C]">Client Access:</span>{' '}
                <span className="text-[#141413] font-bold font-mono">
                  {member.assigned_clients.length} accounts
                </span>
              </div>

              {/* Actions */}
              <div className="pt-2.5 border-t border-[#E8E4DA] flex items-center justify-between text-xs">
                <span className="text-[10px] text-[#78716C]">Joined {member.joined_date}</span>

                {!isOffboarded && (
                  <button
                    onClick={() => setKillSwitchTarget(member)}
                    className="flex items-center gap-1 text-[11px] font-semibold text-rose-700 hover:text-rose-800 transition-colors"
                  >
                    <UserX className="w-3.5 h-3.5" />
                    <span>Initiate Offboarding</span>
                  </button>
                )}

                {isOffboarded && (
                  <span className="text-[11px] text-[#78716C] font-mono font-semibold">Access Revoked</span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Kill-Switch Confirmation Modal */}
      {killSwitchTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <div className="w-full max-w-lg bg-white border border-rose-200 rounded-xl shadow-2xl p-6 text-[#141413]">
            <div className="flex items-center gap-3 pb-3 border-b border-[#E8E4DA]">
              <div className="w-10 h-10 rounded-lg bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-700 shrink-0">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#141413]">Execute Offboarding Revocation (Simulation)</h3>
                <p className="text-xs text-rose-800 font-medium">
                  Target: {killSwitchTarget.name} ({killSwitchTarget.email})
                </p>
              </div>
            </div>

            <div className="space-y-3 py-4 text-xs">
              <p className="text-[#292524] leading-relaxed">
                Executing this pipeline simulates access revocation across demonstration agency systems (Simulation only - no real production accounts affected):
              </p>

              <div className="space-y-2 p-3 bg-[#FAF8F5] border border-[#E8E4DA] rounded-lg">
                <div className="flex items-center gap-2 text-[#292524]">
                  <CheckCircle2 className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>Simulate invalidating user sessions & lock profile</span>
                </div>
                <div className="flex items-center gap-2 text-[#292524]">
                  <CheckCircle2 className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>Simulate removing from mock repository collaborators</span>
                </div>
                <div className="flex items-center gap-2 text-[#292524]">
                  <CheckCircle2 className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>Simulate disabling communication channels & sessions</span>
                </div>
                <div className="flex items-center gap-2 text-[#292524]">
                  <CheckCircle2 className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>Simulate revoking workspace OAuth scopes</span>
                </div>
                <div className="flex items-center gap-2 text-[#292524]">
                  <CheckCircle2 className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>Flag client vault credentials accessed by user for rotation</span>
                </div>
              </div>

              <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-[11px] text-rose-900 leading-relaxed">
                <strong>Access Revocation Notice:</strong> An Internal Access Event Report with SHA-256 verification hash will be generated and logged to the audit ledger (Simulation only).
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#E8E4DA]">
              <button
                type="button"
                onClick={() => setKillSwitchTarget(null)}
                className="px-3.5 py-1.5 text-xs text-[#78716C] hover:text-[#141413] transition-colors"
                disabled={isExecutingKillSwitch}
              >
                Cancel
              </button>
              <button
                onClick={handleRunKillSwitch}
                disabled={isExecutingKillSwitch}
                className="px-4 py-2 text-xs font-semibold text-white bg-rose-700 hover:bg-rose-800 rounded-lg transition-colors shadow-xs disabled:opacity-50"
              >
                {isExecutingKillSwitch ? 'Executing Revocation Pipeline...' : 'Confirm & Execute Revocation Simulation'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Internal Access Event Report Modal (Simulation only) */}
      {activeCertificate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <div className="w-full max-w-xl bg-white border border-[#E8E4DA] rounded-xl shadow-2xl p-6 text-[#141413] max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-[#E8E4DA]">
              <div className="flex items-center gap-2">
                <Fingerprint className="w-5 h-5 text-emerald-700" />
                <div>
                  <h3 className="text-sm font-bold text-[#141413]">Internal Access Event Report</h3>
                  <p className="text-[11px] text-[#78716C]">Internal Access Event Report (Simulation only)</p>
                </div>
              </div>
              <button
                onClick={() => setActiveCertificate(null)}
                className="text-[#78716C] hover:text-[#141413]"
              >
                ✕
              </button>
            </div>

            <div className="p-4 my-4 bg-[#FAF8F5] border border-[#E8E4DA] rounded-lg space-y-4 text-xs font-mono">
              <div className="flex items-center justify-between border-b border-[#E8E4DA] pb-2">
                <span className="text-[#78716C]">Report ID:</span>
                <span className="text-[#141413] font-bold">{activeCertificate.certificate_id}</span>
              </div>

              <div className="grid grid-cols-2 gap-3 text-[11px]">
                <div>
                  <span className="text-[#78716C]">Revoked Subject:</span>
                  <div className="text-[#141413] font-bold">{activeCertificate.employee_name}</div>
                  <div className="text-[#57534E]">{activeCertificate.employee_email}</div>
                </div>
                <div>
                  <span className="text-[#78716C]">Revocation Officer:</span>
                  <div className="text-[#141413] font-bold">{activeCertificate.initiated_by}</div>
                  <div className="text-[#57534E]">Timestamp: {activeCertificate.completed_at?.substring(0, 19)}</div>
                </div>
              </div>

              <div className="space-y-1.5 pt-2 border-t border-[#E8E4DA]">
                <span className="text-[10px] text-[#78716C] uppercase tracking-wider font-bold">
                  Simulated Revocation Steps (5/5 Simulation Complete):
                </span>
                {activeCertificate.checklist.map((step: any, idx: number) => (
                  <div key={idx} className="p-2.5 bg-white border border-[#E8E4DA] rounded text-[10px] flex items-center justify-between">
                    <div>
                      <div className="text-emerald-800 font-bold">✓ {step.system}</div>
                      <div className="text-[#57534E]">{step.action}</div>
                    </div>
                    <span className="text-[#78716C] shrink-0 ml-2 font-mono">
                      #{step.revocation_proof_hash?.substring(0, 8)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="pt-2 border-t border-[#E8E4DA]">
                <span className="text-[10px] text-[#78716C] uppercase font-bold">Verification Hash (SHA-256):</span>
                <div className="text-[10px] text-[#57534E] break-all select-all mt-0.5 font-medium">
                  {activeCertificate.digital_signature}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => {
                  const jsonStr = JSON.stringify(activeCertificate, null, 2);
                  const blob = new Blob([jsonStr], { type: 'application/json' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `${activeCertificate.certificate_id}.json`;
                  a.click();
                  addToast('Access event report downloaded (Simulation only).', 'success');
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-[#141413] bg-[#F7F5F0] hover:bg-[#EFECE4] border border-[#D6D0C4] rounded-lg transition-colors font-medium"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export JSON</span>
              </button>

              <button
                onClick={() => setActiveCertificate(null)}
                className="px-4 py-1.5 text-xs font-semibold text-white bg-[#141413] rounded-lg hover:bg-[#292524] transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Team Member Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white border border-[#E8E4DA] rounded-xl shadow-2xl p-6 text-[#141413]">
            <div className="flex items-center justify-between pb-3 border-b border-[#E8E4DA]">
              <h3 className="text-sm font-bold text-[#141413]">Invite Team Member</h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-[#78716C] hover:text-[#141413]"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateMember} className="space-y-4 pt-4 text-xs">
              <div>
                <label className="block text-[#292524] font-semibold mb-1">Full Name</label>
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Liam Sterling"
                  className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#D6D0C4] rounded-lg text-[#141413] focus:outline-none focus:border-[#141413]"
                  required
                />
              </div>

              <div>
                <label className="block text-[#292524] font-semibold mb-1">Work Email</label>
                <input
                  type="email"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="liam@apexvanguard.io"
                  className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#D6D0C4] rounded-lg text-[#141413] focus:outline-none focus:border-[#141413]"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#292524] font-semibold mb-1">Role (RBAC)</label>
                  <select
                    value={newRole}
                    onChange={(e) => setNewRole(e.target.value as UserRole)}
                    className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#D6D0C4] rounded-lg text-[#141413] focus:outline-none focus:border-[#141413]"
                  >
                    <option value="owner">Owner</option>
                    <option value="admin">Admin</option>
                    <option value="project_manager">Project Manager</option>
                    <option value="specialist">Specialist</option>
                    <option value="client_viewer">Client Viewer</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[#292524] font-semibold mb-1">Department</label>
                  <select
                    value={newDept}
                    onChange={(e) => setNewDept(e.target.value as any)}
                    className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#D6D0C4] rounded-lg text-[#141413] focus:outline-none focus:border-[#141413]"
                  >
                    <option value="Engineering">Engineering</option>
                    <option value="Design">Design</option>
                    <option value="Growth & Media">Growth & Media</option>
                    <option value="Client Success">Client Success</option>
                    <option value="Leadership">Leadership</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[#292524] font-semibold mb-1">Job Title</label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Senior Frontend Engineer"
                  className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#D6D0C4] rounded-lg text-[#141413] focus:outline-none focus:border-[#141413]"
                />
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
                  Send Invite & Provision
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
