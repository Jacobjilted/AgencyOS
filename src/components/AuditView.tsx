import React, { useState } from 'react';
import { useAgency } from '../context/AgencyContext';
import {
  FileCheck2,
  ShieldCheck,
  Download,
  Search,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Fingerprint,
} from 'lucide-react';

export const AuditView: React.FC = () => {
  const { auditLogs, verifyAuditHashChain, addToast } = useAgency();

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [isVerifying, setIsVerifying] = useState(false);

  const filteredLogs = auditLogs.filter((log) => {
    if (categoryFilter !== 'all' && log.category !== categoryFilter) return false;
    if (statusFilter !== 'all' && log.status !== statusFilter) return false;
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      return (
        log.action.toLowerCase().includes(q) ||
        log.target_resource.toLowerCase().includes(q) ||
        log.actor_name.toLowerCase().includes(q) ||
        log.integrity_hash.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleVerifyChain = async () => {
    setIsVerifying(true);
    await verifyAuditHashChain();
    setIsVerifying(false);
  };

  const handleExportCSV = () => {
    const headers = ['Timestamp', 'Actor Name', 'Actor Email', 'Role', 'Action', 'Category', 'Target Resource', 'IP Address', 'Status', 'SHA-256 Integrity Hash'];
    const rows = filteredLogs.map((l) => [
      `"${l.timestamp}"`,
      `"${l.actor_name}"`,
      `"${l.actor_email}"`,
      `"${l.actor_role}"`,
      `"${l.action}"`,
      `"${l.category}"`,
      `"${l.target_resource}"`,
      `"${l.ip_address}"`,
      `"${l.status}"`,
      `"${l.integrity_hash}"`,
    ]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `agencyos_audit_export_${Date.now()}.csv`;
    a.click();
    addToast('Audit log exported to CSV (Internal event format).', 'success');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-[#E8E4DA]">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[#141413] flex items-center gap-2">
            <FileCheck2 className="w-5 h-5 text-[#141413]" />
            <span>Security & Access Event Audit Log</span>
          </h1>
          <div className="flex items-center gap-2 text-xs text-[#5C5852] mt-1">
            <span>Cryptographic SHA-256 Hash Verification</span>
            <span aria-hidden="true">·</span>
            <span>Append-Only Policy</span>
            <span aria-hidden="true">·</span>
            <span>Internal Event Log (Demonstration)</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleVerifyChain}
            disabled={isVerifying}
            className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-emerald-900 bg-emerald-50 border border-emerald-200 rounded-lg hover:bg-emerald-100 transition-colors whitespace-nowrap shadow-xs"
          >
            <ShieldCheck className={`w-3.5 h-3.5 ${isVerifying ? 'animate-spin' : ''}`} />
            <span>{isVerifying ? 'Verifying Hashes...' : 'Verify Hash Chain'}</span>
          </button>

          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-[#141413] hover:bg-[#292524] rounded-lg transition-colors whitespace-nowrap shadow-xs"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Audit Trail (CSV)</span>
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
              placeholder="Search actions, users, resources, or hashes..."
              className="w-full pl-9 pr-3 py-2 bg-[#FAF8F5] border border-[#D6D0C4] rounded-lg text-[#141413] placeholder-[#A8A29E] focus:outline-none focus:border-[#141413] font-mono"
            />
          </div>

          <div>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#D6D0C4] rounded-lg text-[#141413] focus:outline-none focus:border-[#141413]"
            >
              <option value="all">All Categories</option>
              <option value="vault">Vault Operations</option>
              <option value="offboarding">Offboarding & Revocation</option>
              <option value="access">Access & RBAC</option>
              <option value="integrations">Integrations</option>
              <option value="auth">Authentication</option>
            </select>
          </div>

          <div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#D6D0C4] rounded-lg text-[#141413] focus:outline-none focus:border-[#141413]"
            >
              <option value="all">All Statuses</option>
              <option value="success">Success</option>
              <option value="revoked">Access Revoked</option>
              <option value="warning">Warning</option>
            </select>
          </div>
        </div>

        <div className="flex items-center justify-between text-[11px] text-[#5C5852] pt-1">
          <div>
            Showing <span className="font-mono text-[#141413] font-bold">{filteredLogs.length}</span> log records
          </div>
          <div className="flex items-center gap-1.5 text-emerald-800 font-mono font-semibold">
            <Fingerprint className="w-3.5 h-3.5" />
            <span>Root Merkle Anchor: 0x89f41a0e9...</span>
          </div>
        </div>
      </div>

      {/* Audit Log Table */}
      <div className="p-4 bg-white border border-[#E8E4DA] rounded-xl overflow-x-auto shadow-xs">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-[#E8E4DA] text-[#78716C] font-semibold">
              <th className="pb-3">Timestamp (UTC)</th>
              <th className="pb-3">Actor / Initiator</th>
              <th className="pb-3">Action Type</th>
              <th className="pb-3">Target Resource</th>
              <th className="pb-3">IP Address</th>
              <th className="pb-3 text-center">Status</th>
              <th className="pb-3 text-right">Integrity Digest</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F2EFE8] font-mono">
            {filteredLogs.map((log) => {
              const isRevoked = log.status === 'revoked';
              const isWarning = log.status === 'warning';

              return (
                <tr key={log.id} className="hover:bg-[#FAF8F5] transition-colors">
                  <td className="py-3 text-[#57534E] whitespace-nowrap text-[11px]">
                    {log.timestamp}
                  </td>
                  <td className="py-3 whitespace-nowrap font-sans">
                    <div className="text-[#141413] font-bold">{log.actor_name}</div>
                    <div className="text-[10px] text-[#78716C] font-mono">{log.actor_role}</div>
                  </td>
                  <td className="py-3 whitespace-nowrap">
                    <span
                      className={`text-[10px] uppercase font-bold ${
                        isRevoked
                          ? 'text-rose-700'
                          : isWarning
                          ? 'text-amber-700'
                          : 'text-[#141413]'
                      }`}
                    >
                      {log.action}
                    </span>
                  </td>
                  <td className="py-3 font-sans text-[#292524] font-medium truncate max-w-[220px]">
                    {log.target_resource}
                  </td>
                  <td className="py-3 text-[11px] text-[#78716C] truncate max-w-[140px]">
                    {log.ip_address}
                  </td>
                  <td className="py-3 text-center whitespace-nowrap">
                    <span
                      className={`text-[10px] uppercase px-2 py-0.5 rounded border font-semibold ${
                        isRevoked
                          ? 'bg-rose-50 text-rose-800 border-rose-200'
                          : isWarning
                          ? 'bg-amber-50 text-amber-800 border-amber-200'
                          : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      }`}
                    >
                      {log.status}
                    </span>
                  </td>
                  <td className="py-3 text-right text-[10px] text-[#78716C] truncate max-w-[120px] select-all">
                    #{log.integrity_hash.substring(0, 12)}...
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
