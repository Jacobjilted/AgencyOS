import React, { useState } from 'react';
import { useAgency } from '../context/AgencyContext';
import { VaultCredential, CredentialCategory } from '../types';
import {
  KeyRound,
  Lock,
  Unlock,
  Eye,
  EyeOff,
  Copy,
  RefreshCw,
  Plus,
  Trash2,
  ShieldAlert,
  Clock,
  Sparkles,
  Server,
  Layers,
  Search,
  Check,
} from 'lucide-react';
import { generateRandomSecret } from '../lib/crypto';

export const VaultView: React.FC = () => {
  const {
    credentials,
    clients,
    isVaultInitialized,
    initializeVault,
    isVaultUnlocked,
    unlockVault,
    lockVault,
    revealCredential,
    hideCredential,
    revealedSecrets,
    addCredential,
    rotateCredential,
    deleteCredential,
    addToast,
    currentUser,
    isSuperAdmin,
    canAccessCredential,
  } = useAgency();

  // Filters & Search
  const [selectedClient, setSelectedClient] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedEnv, setSelectedEnv] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Modals & Passphrase states (Explicit user entry, no prefilled passwords)
  const [showAddModal, setShowAddModal] = useState(false);
  const [showRotateModal, setShowRotateModal] = useState<VaultCredential | null>(null);
  const [deletingCredential, setDeletingCredential] = useState<VaultCredential | null>(null);
  const [isDeletingCred, setIsDeletingCred] = useState(false);
  const [passphraseInput, setPassphraseInput] = useState('');
  const [isProcessingPassphrase, setIsProcessingPassphrase] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleConfirmDeleteCred = async () => {
    if (!deletingCredential) return;
    setIsDeletingCred(true);
    await deleteCredential(deletingCredential.id);
    setIsDeletingCred(false);
    setDeletingCredential(null);
  };

  // New Credential Form State
  const [newTitle, setNewTitle] = useState('');
  const [newClientId, setNewClientId] = useState(clients[0]?.id || '');
  const [newCategory, setNewCategory] = useState<CredentialCategory>('api_key');
  const [newEnv, setNewEnv] = useState<'production' | 'staging' | 'sandbox'>('production');
  const [newUsername, setNewUsername] = useState('');
  const [newSecret, setNewSecret] = useState('');
  const [newCadence, setNewCadence] = useState(90);
  const [newNotes, setNewNotes] = useState('');

  // Rotation Form State
  const [rotateNewSecret, setRotateNewSecret] = useState('');

  // Close modals and clear passphrase inputs whenever vault locks or resets
  React.useEffect(() => {
    if (!isVaultUnlocked) {
      setShowAddModal(false);
      setShowRotateModal(null);
      setPassphraseInput('');
      setRotateNewSecret('');
      setNewSecret('');
      setNewTitle('');
    }
  }, [isVaultUnlocked]);

  // Filtered List
  const filteredCredentials = credentials.filter((c) => {
    if (selectedClient !== 'all' && c.client_id !== selectedClient) return false;
    if (selectedCategory !== 'all' && c.category !== selectedCategory) return false;
    if (selectedEnv !== 'all' && c.environment !== selectedEnv) return false;
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      return (
        c.title.toLowerCase().includes(q) ||
        c.client_name.toLowerCase().includes(q) ||
        c.username_or_key_id.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      addToast('Secret copied to clipboard.', 'success');
      setTimeout(() => setCopiedId(null), 2500);
    } catch {
      addToast('Failed to copy to clipboard.', 'error');
    }
  };

  const handleCreateCredential = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSecret || !newTitle) {
      addToast('Please fill in title and secret.', 'error');
      return;
    }

    await addCredential({
      client_id: newClientId,
      title: newTitle,
      category: newCategory,
      environment: newEnv,
      username_or_key_id: newUsername,
      plainSecret: newSecret,
      rotation_cadence_days: Number(newCadence),
      notes: newNotes,
    });

    // Reset
    setNewTitle('');
    setNewUsername('');
    setNewSecret('');
    setNewNotes('');
    setShowAddModal(false);
  };

  const handleExecuteRotation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!showRotateModal) return;

    await rotateCredential(showRotateModal.id, rotateNewSecret || undefined);
    setShowRotateModal(null);
    setRotateNewSecret('');
  };

  return (
    <div className="space-y-6">
      {/* Header and Master Vault Session Status */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-[#E8E4DA]">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[#141413] flex items-center gap-2">
            <KeyRound className="w-5 h-5 text-[#141413]" />
            <span>Encrypted Credential Vault</span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#FAF8F5] text-[#57534E] border border-[#E8E4DA] uppercase font-semibold">
              Local Demonstration
            </span>
          </h1>
          <div className="flex items-center gap-2 text-xs text-[#5C5852] mt-1">
            <span>Client-side AES-GCM (256-bit)</span>
            <span aria-hidden="true">·</span>
            <span>PBKDF2 Key Derivation (100k rounds)</span>
            <span aria-hidden="true">·</span>
            <span>In-Memory Session Only</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {isVaultUnlocked ? (
            <>
              <button
                onClick={lockVault}
                className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-[#141413] bg-white hover:bg-[#F7F5F0] border border-[#D6D0C4] rounded-lg transition-colors whitespace-nowrap shadow-xs"
              >
                <Lock className="w-3.5 h-3.5 text-amber-700" />
                <span>Lock Vault</span>
              </button>
              <button
                onClick={() => setShowAddModal(true)}
                className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-[#FAF8F5] bg-[#141413] hover:bg-[#292524] rounded-lg transition-colors whitespace-nowrap shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Encrypted Secret</span>
              </button>
            </>
          ) : !isVaultInitialized ? (
            <div className="flex items-center gap-2">
              <input
                type="password"
                value={passphraseInput}
                onChange={(e) => setPassphraseInput(e.target.value)}
                placeholder="Set master passphrase (min 8)..."
                className="px-3 py-1.5 bg-white border border-[#D6D0C4] rounded-lg text-xs font-mono text-[#141413] placeholder-[#A8A29E] focus:outline-none focus:border-[#141413] w-56 shadow-2xs"
              />
              <button
                onClick={async () => {
                  if (!passphraseInput.trim()) return;
                  setIsProcessingPassphrase(true);
                  const success = await initializeVault(passphraseInput);
                  setIsProcessingPassphrase(false);
                  if (success) setPassphraseInput('');
                }}
                disabled={isProcessingPassphrase || !passphraseInput.trim()}
                className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-[#FAF8F5] bg-[#141413] hover:bg-[#292524] rounded-lg transition-colors whitespace-nowrap shadow-xs disabled:opacity-50"
              >
                <KeyRound className="w-3.5 h-3.5" />
                <span>{isProcessingPassphrase ? 'Initializing...' : 'Setup Master Key'}</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <input
                type="password"
                value={passphraseInput}
                onChange={(e) => setPassphraseInput(e.target.value)}
                placeholder="Enter session passphrase..."
                className="px-3 py-1.5 bg-white border border-[#D6D0C4] rounded-lg text-xs font-mono text-[#141413] placeholder-[#A8A29E] focus:outline-none focus:border-[#141413] w-52 shadow-2xs"
              />
              <button
                onClick={async () => {
                  if (!passphraseInput.trim()) return;
                  setIsProcessingPassphrase(true);
                  const success = await unlockVault(passphraseInput);
                  setIsProcessingPassphrase(false);
                  if (success) setPassphraseInput('');
                }}
                disabled={isProcessingPassphrase || !passphraseInput.trim()}
                className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-[#FAF8F5] bg-[#141413] hover:bg-[#292524] rounded-lg transition-colors whitespace-nowrap shadow-xs disabled:opacity-50"
              >
                <Unlock className="w-3.5 h-3.5" />
                <span>{isProcessingPassphrase ? 'Verifying...' : 'Unlock Vault'}</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Vault Status Notice */}
      {!isVaultUnlocked && (
        <div className="p-4 bg-white border border-[#E8E4DA] rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-800 shrink-0">
              <Lock className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-bold text-[#141413]">
                {!isVaultInitialized ? 'Demo Vault Requires Session Initialization' : 'Vault is Locked for Current Session'}
              </div>
              <div className="text-[11px] text-[#5C5852] mt-0.5">
                {!isVaultInitialized
                  ? 'Enter your own passphrase above to encrypt demonstration records in local browser memory. No master password is prefilled.'
                  : 'Enter your session passphrase above to decrypt demonstration records. Values exist in browser memory and are never sent to external servers.'}
              </div>
            </div>
          </div>
          <div className="text-xs text-[#78716C] font-mono shrink-0">
            {!isVaultInitialized ? 'Status: Uninitialized' : 'Status: Locked'}
          </div>
        </div>
      )}

      {/* Filter Toolbar */}
      <div className="p-4 bg-white border border-[#E8E4DA] rounded-xl space-y-3 shadow-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          {/* Search */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-[#78716C]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by title, client, or key..."
              className="w-full pl-9 pr-3 py-2 bg-[#FAF8F5] border border-[#D6D0C4] rounded-lg text-[#141413] placeholder-[#A8A29E] focus:outline-none focus:border-[#141413]"
            />
          </div>

          {/* Client Filter */}
          <div>
            <select
              value={selectedClient}
              onChange={(e) => setSelectedClient(e.target.value)}
              className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#D6D0C4] rounded-lg text-[#141413] focus:outline-none focus:border-[#141413]"
            >
              <option value="all">All Clients ({clients.length})</option>
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Category Filter */}
          <div>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#D6D0C4] rounded-lg text-[#141413] focus:outline-none focus:border-[#141413]"
            >
              <option value="all">All Categories</option>
              <option value="api_key">API Keys</option>
              <option value="oauth_token">OAuth Tokens</option>
              <option value="ad_account">Ad Accounts</option>
              <option value="database">Database Strings</option>
              <option value="ssh_key">SSH Keys</option>
            </select>
          </div>

          {/* Environment Filter */}
          <div>
            <select
              value={selectedEnv}
              onChange={(e) => setSelectedEnv(e.target.value)}
              className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#D6D0C4] rounded-lg text-[#141413] focus:outline-none focus:border-[#141413]"
            >
              <option value="all">All Environments</option>
              <option value="production">Production</option>
              <option value="staging">Staging</option>
              <option value="sandbox">Sandbox</option>
            </select>
          </div>
        </div>

        {/* Status Count and Active Filter Indicator */}
        <div className="flex items-center justify-between text-[11px] text-[#5C5852] pt-1">
          <div>
            Showing <span className="font-mono font-bold text-[#141413]">{filteredCredentials.length}</span> of{' '}
            <span className="font-mono font-bold text-[#141413]">{credentials.length}</span> encrypted vault secrets
          </div>
          <div>
            Active User: <span className="text-[#141413] font-mono font-semibold">{currentUser.name}</span> ({currentUser.role})
          </div>
        </div>
      </div>

      {/* Credentials Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredCredentials.map((cred) => {
          const isRevealed = Boolean(revealedSecrets[cred.id]);
          const plainSecretValue = revealedSecrets[cred.id] || '';
          const isExpiringSoon =
            cred.expires_at &&
            Math.ceil((new Date(cred.expires_at).getTime() - new Date().getTime()) / (1000 * 3600 * 24)) <= 14;

          return (
            <div
              key={cred.id}
              className="p-5 bg-white border border-[#E8E4DA] rounded-xl space-y-3.5 relative hover:border-[#D6D0C4] transition-colors shadow-xs"
            >
              {/* Card Header */}
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-[#141413]">{cred.title}</span>
                  </div>
                  <div className="flex items-center gap-2 text-[11px] text-[#78716C] mt-0.5">
                    <span>{cred.client_name}</span>
                    <span aria-hidden="true">·</span>
                    <span className="uppercase font-mono text-[10px] text-[#57534E] font-medium">{cred.category.replace('_', ' ')}</span>
                    <span aria-hidden="true">·</span>
                    <span
                      className={`uppercase font-mono text-[10px] font-bold ${
                        cred.environment === 'production'
                          ? 'text-emerald-800'
                          : 'text-amber-800'
                      }`}
                    >
                      {cred.environment}
                    </span>
                  </div>
                </div>

                {isExpiringSoon && (
                  <span className="text-[10px] font-mono font-bold text-amber-900 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded">
                    Expires in {Math.ceil((new Date(cred.expires_at!).getTime() - new Date().getTime()) / (1000 * 3600 * 24))}d
                  </span>
                )}
              </div>

              {/* Username or Key ID */}
              <div className="p-3 bg-[#FAF8F5] border border-[#E8E4DA] rounded-lg space-y-1 text-xs">
                <div className="text-[10px] text-[#78716C] uppercase tracking-wider font-bold">
                  Identifier / Access Key ID
                </div>
                <div className="font-mono text-[#141413] font-medium truncate select-all">{cred.username_or_key_id}</div>
              </div>

              {/* Secret Payload (Masked / Decrypted) */}
              <div className="p-3 bg-[#FAF8F5] border border-[#E8E4DA] rounded-lg space-y-1.5 text-xs">
                <div className="flex items-center justify-between text-[10px] text-[#78716C]">
                  <span className="uppercase tracking-wider font-bold">
                    {isRevealed ? 'Decrypted Secret (Auto-Hides in 30s)' : 'AES-GCM Ciphertext'}
                  </span>
                  <div className="flex items-center gap-2">
                    {canAccessCredential(cred) ? (
                      <>
                        {isRevealed ? (
                          <button
                            onClick={() => hideCredential(cred.id)}
                            className="text-[#78716C] hover:text-[#141413] flex items-center gap-1 font-medium transition-colors"
                            title="Hide secret"
                          >
                            <EyeOff className="w-3 h-3" />
                            <span>Hide</span>
                          </button>
                        ) : (
                          <button
                            onClick={async () => {
                              if (!isVaultUnlocked) {
                                addToast(
                                  !isVaultInitialized
                                    ? 'Please initialize the demonstration vault with a passphrase first.'
                                    : 'Please enter your session passphrase above to unlock the vault.',
                                  'warning'
                                );
                              } else {
                                await revealCredential(cred.id);
                              }
                            }}
                            className="text-[#141413] hover:underline flex items-center gap-1 font-semibold"
                            title="Reveal secret"
                          >
                            <Eye className="w-3 h-3" />
                            <span>Reveal</span>
                          </button>
                        )}

                        {isRevealed && (
                          <button
                            onClick={() => handleCopy(cred.id, plainSecretValue)}
                            className="text-[#141413] hover:underline flex items-center gap-1 ml-2 font-semibold"
                            title="Copy to clipboard"
                          >
                            {copiedId === cred.id ? (
                              <Check className="w-3 h-3 text-emerald-700" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                            <span>{copiedId === cred.id ? 'Copied' : 'Copy'}</span>
                          </button>
                        )}
                      </>
                    ) : (
                      <span
                        className="flex items-center gap-1 text-[10px] text-amber-800 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded font-mono font-medium"
                        title="Your assigned role does not have authorization to decrypt this secret."
                      >
                        <Lock className="w-3 h-3" />
                        Restricted (RBAC)
                      </span>
                    )}
                  </div>
                </div>

                <div className="font-mono text-xs select-all break-all">
                  {isRevealed ? (
                    <span className="text-emerald-800 font-bold">{plainSecretValue}</span>
                  ) : canAccessCredential(cred) ? (
                    <span className="text-[#8C867A] tracking-wider">
                      ••••••••••••••••••••••••••••••••
                    </span>
                  ) : (
                    <span className="text-[#A8A29E] tracking-wider text-[11px] italic">
                      •••••••••••••••••••••••••••••••• (Decryption Restricted by Role)
                    </span>
                  )}
                </div>
              </div>

              {/* Notes if available */}
              {cred.notes && (
                <div className="text-[11px] text-[#5C5852] leading-relaxed italic">
                  {cred.notes}
                </div>
              )}

              {/* Card Footer: Rotation Info & Actions */}
              <div className="pt-2.5 border-t border-[#E8E4DA] flex items-center justify-between text-[11px] text-[#78716C]">
                <div className="flex items-center gap-1">
                  <Clock className="w-3 h-3 text-[#A8A29E]" />
                  <span>Rotated: {cred.last_rotated}</span>
                  <span aria-hidden="true">·</span>
                  <span>Cadence: {cred.rotation_cadence_days}d</span>
                </div>

                {isSuperAdmin || currentUser.role === 'admin' ? (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setShowRotateModal(cred)}
                      className="p-1 text-[#78716C] hover:text-[#141413] transition-colors"
                      title="Rotate credential with new key (Super Admin / Admin)"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setDeletingCredential(cred)}
                      className="p-1 text-[#78716C] hover:text-rose-700 transition-colors"
                      title="Delete credential (Super Admin / Admin)"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <span
                    className="text-[10px] text-[#A8A29E] flex items-center gap-1 font-mono"
                    title="Rotation and deletion restricted to Super Admin / Admin"
                  >
                    <Lock className="w-3 h-3" />
                    Admin Only
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {filteredCredentials.length === 0 && (
        <div className="p-8 text-center bg-white border border-[#E8E4DA] rounded-xl space-y-3 shadow-xs">
          <KeyRound className="w-8 h-8 text-[#A8A29E] mx-auto" />
          <h3 className="text-sm font-bold text-[#141413]">No Credentials Found</h3>
          <p className="text-xs text-[#78716C] max-w-sm mx-auto">
            No vault entries match your current search and filter combination.
          </p>
        </div>
      )}

      {/* Add Credential Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <div className="w-full max-w-lg bg-white border border-[#E8E4DA] rounded-xl shadow-2xl p-6 text-[#141413] max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-[#E8E4DA]">
              <div>
                <h3 className="text-sm font-bold text-[#141413]">Add Encrypted Credential</h3>
                <p className="text-xs text-[#78716C]">Payload will be encrypted client-side with AES-GCM 256</p>
              </div>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-[#78716C] hover:text-[#141413]"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateCredential} className="space-y-4 pt-4 text-xs">
              <div>
                <label className="block text-[#292524] font-semibold mb-1">Client Account</label>
                <select
                  value={newClientId}
                  onChange={(e) => setNewClientId(e.target.value)}
                  className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#D6D0C4] rounded-lg text-[#141413] focus:outline-none focus:border-[#141413]"
                >
                  {clients.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[#292524] font-semibold mb-1">Credential Title</label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Stripe Production Webhook Secret"
                  className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#D6D0C4] rounded-lg text-[#141413] focus:outline-none focus:border-[#141413]"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#292524] font-semibold mb-1">Category</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as CredentialCategory)}
                    className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#D6D0C4] rounded-lg text-[#141413] focus:outline-none focus:border-[#141413]"
                  >
                    <option value="api_key">API Key</option>
                    <option value="oauth_token">OAuth Token</option>
                    <option value="admin_login">Admin Login</option>
                    <option value="ad_account">Ad Account</option>
                    <option value="database">Database String</option>
                    <option value="ssh_key">SSH Key</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[#292524] font-semibold mb-1">Environment</label>
                  <select
                    value={newEnv}
                    onChange={(e) => setNewEnv(e.target.value as any)}
                    className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#D6D0C4] rounded-lg text-[#141413] focus:outline-none focus:border-[#141413]"
                  >
                    <option value="production">Production</option>
                    <option value="staging">Staging</option>
                    <option value="sandbox">Sandbox</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[#292524] font-semibold mb-1">
                  Identifier / Username / Key ID
                </label>
                <input
                  type="text"
                  value={newUsername}
                  onChange={(e) => setNewUsername(e.target.value)}
                  placeholder="e.g. ak_live_0984210"
                  className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#D6D0C4] rounded-lg text-[#141413] focus:outline-none focus:border-[#141413] font-mono"
                  required
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[#292524] font-semibold">Secret Payload to Encrypt</label>
                  <button
                    type="button"
                    onClick={() => setNewSecret(generateRandomSecret(32))}
                    className="text-[#141413] hover:underline flex items-center gap-1 font-semibold"
                  >
                    <Sparkles className="w-3 h-3" />
                    <span>Generate Strong Secret</span>
                  </button>
                </div>
                <textarea
                  rows={3}
                  value={newSecret}
                  onChange={(e) => setNewSecret(e.target.value)}
                  placeholder="Paste raw API key, token, or connection string..."
                  className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#D6D0C4] rounded-lg text-[#141413] focus:outline-none focus:border-[#141413] font-mono text-xs"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#292524] font-semibold mb-1">Rotation Cadence</label>
                  <select
                    value={newCadence}
                    onChange={(e) => setNewCadence(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#D6D0C4] rounded-lg text-[#141413] focus:outline-none focus:border-[#141413]"
                  >
                    <option value={30}>Every 30 Days (High Risk)</option>
                    <option value={60}>Every 60 Days</option>
                    <option value={90}>Every 90 Days (Standard)</option>
                    <option value={180}>Every 180 Days</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[#292524] font-semibold mb-1">Notes / Scope restrictions</label>
                  <input
                    type="text"
                    value={newNotes}
                    onChange={(e) => setNewNotes(e.target.value)}
                    placeholder="e.g. Read-only IP restricted"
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
                  Encrypt & Save to Vault
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Rotate Secret Modal */}
      {showRotateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white border border-[#E8E4DA] rounded-xl shadow-2xl p-6 text-[#141413]">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-lg bg-[#FAF8F5] border border-[#E8E4DA] flex items-center justify-center text-[#141413]">
                <RefreshCw className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#141413]">Rotate Credential Secret</h3>
                <p className="text-xs text-[#78716C]">{showRotateModal.title}</p>
              </div>
            </div>

            <form onSubmit={handleExecuteRotation} className="space-y-4 text-xs">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[#292524] font-semibold">New Secret Value</label>
                  <button
                    type="button"
                    onClick={() => setRotateNewSecret(generateRandomSecret(36))}
                    className="text-[#141413] hover:underline flex items-center gap-1 font-semibold"
                  >
                    <Sparkles className="w-3 h-3" />
                    <span>Auto-Generate</span>
                  </button>
                </div>
                <input
                  type="text"
                  value={rotateNewSecret}
                  onChange={(e) => setRotateNewSecret(e.target.value)}
                  placeholder="Leave blank to auto-generate secure token..."
                  className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#D6D0C4] rounded-lg text-[#141413] font-mono text-xs focus:outline-none focus:border-[#141413]"
                />
              </div>

              <div className="p-3 bg-[#FAF8F5] border border-[#E8E4DA] rounded-lg text-[11px] text-[#5C5852] leading-relaxed">
                Rotating this secret will immediately update the last_rotated timestamp, reset the expiration window ({showRotateModal.rotation_cadence_days} days), and log an internal access audit entry.
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowRotateModal(null)}
                  className="px-3.5 py-1.5 text-xs text-[#78716C] hover:text-[#141413] transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#141413] rounded-lg hover:bg-[#292524] transition-colors"
                >
                  Execute Rotation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Credential Confirmation Modal */}
      {deletingCredential && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <div className="w-full max-w-sm bg-white border border-[#E8E4DA] rounded-xl shadow-2xl p-6 text-[#141413] space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-700 shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#141413]">Delete Encrypted Secret</h3>
                <p className="text-xs text-[#78716C]">Super Admin / Admin Clearance</p>
              </div>
            </div>

            <p className="text-xs text-[#5C5852] leading-relaxed">
              Are you sure you want to permanently delete <strong className="text-[#141413]">{deletingCredential.title}</strong> ({deletingCredential.client_name})? This action cannot be undone.
            </p>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E8E4DA]">
              <button
                type="button"
                onClick={() => setDeletingCredential(null)}
                className="px-3.5 py-1.5 text-xs text-[#78716C] hover:text-[#141413] transition-colors"
                disabled={isDeletingCred}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDeleteCred}
                disabled={isDeletingCred}
                className="px-4 py-2 text-xs font-semibold text-white bg-rose-700 hover:bg-rose-800 rounded-lg transition-colors shadow-xs disabled:opacity-50"
              >
                {isDeletingCred ? 'Deleting...' : 'Confirm Deletion'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
