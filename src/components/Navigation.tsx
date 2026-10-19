import React, { useState } from 'react';
import { useAgency, NavigationTab } from '../context/AgencyContext';
import {
  Shield,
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
  Lock,
  Unlock,
  Building2,
  ChevronDown,
  UserCheck,
} from 'lucide-react';

export const Navigation: React.FC = () => {
  const {
    currentTab,
    setCurrentTab,
    organization,
    currentUser,
    switchUser,
    members,
    isVaultInitialized,
    initializeVault,
    isVaultUnlocked,
    unlockVault,
    lockVault,
  } = useAgency();

  const [isRoleDropdownOpen, setIsRoleDropdownOpen] = useState(false);
  const [showUnlockModal, setShowUnlockModal] = useState(false);
  const [passphraseInput, setPassphraseInput] = useState('');
  const [unlocking, setUnlocking] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setUnlocking(true);
    let success = false;
    if (!isVaultInitialized) {
      success = await initializeVault(passphraseInput);
    } else {
      success = await unlockVault(passphraseInput);
    }
    setUnlocking(false);
    if (success) {
      setPassphraseInput('');
      setShowUnlockModal(false);
    }
  };

  return (
    <>
      {/* Top Bar Contract (3 Zones) - Ivory & Ink */}
      <header className="sticky top-0 z-40 flex items-center justify-between gap-8 px-6 py-3.5 bg-white/95 backdrop-blur-md border-b border-[#E8E4DA] text-[#141413]">
        {/* Zone 1: Brand wordmark single text element */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="w-8 h-8 rounded-lg bg-[#141413] flex items-center justify-center font-bold text-[#FAF8F5] shadow-xs">
            <Shield className="w-4 h-4" />
          </div>
          <span className="text-base font-bold tracking-tight text-[#141413] whitespace-nowrap">
            AgencyOS
          </span>
          <span className="text-[#BDB7AB]">/</span>
          <span className="text-xs text-[#5C5852] font-medium whitespace-nowrap">
            {organization.name}
          </span>
        </div>

        {/* Zone 2: Navigation Links (single-line, clean typography) */}
        <nav className="hidden xl:flex items-center gap-6 text-xs font-medium text-[#5C5852]">
          <button
            onClick={() => setCurrentTab('dashboard')}
            className={`transition-colors whitespace-nowrap hover:text-[#141413] ${currentTab === 'dashboard' ? 'text-[#141413] font-bold border-b border-[#141413] pb-0.5' : ''}`}
          >
            Overview
          </button>
          <button
            onClick={() => setCurrentTab('vault')}
            className={`transition-colors whitespace-nowrap hover:text-[#141413] ${currentTab === 'vault' ? 'text-[#141413] font-bold border-b border-[#141413] pb-0.5' : ''}`}
          >
            Vault
          </button>
          <button
            onClick={() => setCurrentTab('team')}
            className={`transition-colors whitespace-nowrap hover:text-[#141413] ${currentTab === 'team' ? 'text-[#141413] font-bold border-b border-[#141413] pb-0.5' : ''}`}
          >
            Team & Offboarding
          </button>
          <button
            onClick={() => setCurrentTab('clients')}
            className={`transition-colors whitespace-nowrap hover:text-[#141413] ${currentTab === 'clients' ? 'text-[#141413] font-bold border-b border-[#141413] pb-0.5' : ''}`}
          >
            Clients
          </button>
          <button
            onClick={() => setCurrentTab('integrations')}
            className={`transition-colors whitespace-nowrap hover:text-[#141413] ${currentTab === 'integrations' ? 'text-[#141413] font-bold border-b border-[#141413] pb-0.5' : ''}`}
          >
            Integrations
          </button>
          <button
            onClick={() => setCurrentTab('ai-copilot')}
            className={`transition-colors whitespace-nowrap hover:text-[#141413] ${currentTab === 'ai-copilot' ? 'text-[#141413] font-bold border-b border-[#141413] pb-0.5' : ''}`}
          >
            AI Copilot
          </button>
        </nav>

        {/* Zone 3: RBAC Persona Switcher & Vault Quick Lock/Unlock */}
        <div className="flex items-center gap-3 shrink-0">
          {/* Master Vault Key Status */}
          {isVaultUnlocked ? (
            <button
              onClick={lockVault}
              className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-md hover:bg-emerald-100 transition-colors whitespace-nowrap"
              title="Click to lock vault and purge decrypted keys from session memory"
            >
              <Unlock className="w-3.5 h-3.5 text-emerald-700" />
              <span>Vault Unlocked</span>
            </button>
          ) : !isVaultInitialized ? (
            <button
              onClick={() => {
                setPassphraseInput('');
                setShowUnlockModal(true);
              }}
              className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-amber-900 bg-amber-50 border border-amber-200 rounded-md hover:bg-amber-100 transition-colors whitespace-nowrap"
            >
              <KeyRound className="w-3.5 h-3.5 text-amber-700" />
              <span>Initialize Demo Vault</span>
            </button>
          ) : (
            <button
              onClick={() => {
                setPassphraseInput('');
                setShowUnlockModal(true);
              }}
              className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-amber-900 bg-amber-50 border border-amber-200 rounded-md hover:bg-amber-100 transition-colors whitespace-nowrap"
            >
              <Lock className="w-3.5 h-3.5 text-amber-700" />
              <span>Unlock Vault</span>
            </button>
          )}

          {/* Persona Switcher to test RBAC in demonstration */}
          <div className="relative">
            <button
              onClick={() => setIsRoleDropdownOpen(!isRoleDropdownOpen)}
              className="flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-[#141413] bg-[#F7F5F0] border border-[#E8E4DA] rounded-md hover:bg-[#EFECE4] transition-colors whitespace-nowrap"
            >
              <span className="w-2 h-2 rounded-full bg-emerald-600" />
              <span className="font-semibold">{currentUser.name}</span>
              <span className="text-[#78716C]">({currentUser.role.replace('_', ' ')})</span>
              <ChevronDown className="w-3.5 h-3.5 text-[#78716C]" />
            </button>

            {isRoleDropdownOpen && (
              <div className="absolute right-0 mt-2 w-72 bg-white border border-[#E8E4DA] rounded-lg shadow-xl py-2 z-50">
                <div className="px-3 py-1.5 text-[11px] font-semibold text-[#78716C] uppercase tracking-wider border-b border-[#F2EFE8]">
                  Switch Demo Persona (UI Simulation)
                </div>
                {members.map((member) => (
                  <button
                    key={member.id}
                    onClick={() => {
                      switchUser(member.id);
                      setIsRoleDropdownOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-[#FAF8F5] transition-colors ${member.id === currentUser.id ? 'bg-[#F4F0E8] text-[#141413] font-bold' : 'text-[#292524]'}`}
                  >
                    <div>
                      <div className="font-semibold">{member.name}</div>
                      <div className="text-[11px] text-[#78716C]">{member.title}</div>
                    </div>
                    <div className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-[#FAF8F5] text-[#57534E] border border-[#E8E4DA]">
                      {member.role.replace('_', ' ')}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Vault Setup / Unlock Modal */}
      {showUnlockModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white border border-[#E8E4DA] rounded-xl shadow-2xl p-6 text-[#141413]">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-lg bg-[#FAF8F5] border border-[#E8E4DA] flex items-center justify-center text-[#141413]">
                <KeyRound className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#141413]">
                  {isVaultInitialized ? 'Unlock Demonstration Vault' : 'Initialize Demonstration Vault'}
                </h3>
                <p className="text-xs text-[#78716C]">
                  Client-side AES-GCM (256-bit) encryption (In-memory demonstration)
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#292524] mb-1.5">
                  {isVaultInitialized ? 'Session Master Passphrase' : 'Set Master Passphrase (minimum 8 characters)'}
                </label>
                <input
                  type="password"
                  value={passphraseInput}
                  onChange={(e) => setPassphraseInput(e.target.value)}
                  placeholder={
                    isVaultInitialized
                      ? 'Enter your session passphrase...'
                      : 'Choose a passphrase for this session...'
                  }
                  className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#D6D0C4] rounded-lg text-xs font-mono text-[#141413] placeholder-[#A8A29E] focus:outline-none focus:border-[#141413]"
                  required
                  autoFocus
                />
                <p className="text-[11px] text-[#78716C] mt-1.5">
                  {isVaultInitialized
                    ? 'Enter the passphrase you used to initialize the vault during this session.'
                    : 'Choose your own passphrase (min. 8 characters) to encrypt the demonstration records in local memory.'}
                </p>
              </div>

              <div className="p-3 bg-[#FAF8F5] border border-[#E8E4DA] rounded-lg text-[11px] text-[#57534E] leading-relaxed">
                <strong className="text-[#141413]">Demonstration Prototype:</strong> Passphrases are processed in local browser memory and never sent to a server. No default or prefilled credentials are used.
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setPassphraseInput('');
                    setShowUnlockModal(false);
                  }}
                  className="px-3.5 py-1.5 text-xs text-[#78716C] hover:text-[#141413] transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={unlocking || !passphraseInput.trim()}
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#141413] rounded-lg hover:bg-[#292524] transition-colors disabled:opacity-50"
                >
                  {unlocking
                    ? 'Processing...'
                    : isVaultInitialized
                    ? 'Unlock Vault'
                    : 'Initialize Demo Vault'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
