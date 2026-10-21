import React, { useState, useEffect } from 'react';
import { useAgency, NavigationTab } from '../context/AgencyContext';
import { useAuth } from '../context/AuthContext';
import { AuthModal } from './AuthModal';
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
  ChevronDown,
  LogOut,
  LogIn,
  FlaskConical,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';

export const Navigation: React.FC = () => {
  const {
    currentTab,
    setCurrentTab,
    organization,
    isVaultInitialized,
    initializeVault,
    isVaultUnlocked,
    unlockVault,
    lockVault,
    members,
    purgeSessionData,
  } = useAgency();

  const {
    session,
    user,
    profile,
    signOut,
    isSupabaseConfigured,
    demoPersona,
    setDemoPersona,
    pendingInviteData,
  } = useAuth();

  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authModalTab, setAuthModalTab] = useState<'signin' | 'signup' | 'reset'>('signin');
  const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);
  const [isDemoDropdownOpen, setIsDemoDropdownOpen] = useState(false);
  const [showUnlockModal, setShowUnlockModal] = useState(false);
  const [passphraseInput, setPassphraseInput] = useState('');
  const [unlocking, setUnlocking] = useState(false);

  // Auto-launch signup modal if user arrives with an invitation token in URL hash
  useEffect(() => {
    if (pendingInviteData && !session) {
      setAuthModalTab('signup');
      setShowAuthModal(true);
    }
  }, [pendingInviteData, session]);

  const handleVaultSubmit = async (e: React.FormEvent) => {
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

  const activeName = session && profile ? profile.name : demoPersona.name;
  const activeRole = session && profile ? profile.role : demoPersona.role;

  return (
    <>
      {/* Top Bar (3 Zones) - Ivory + Ink Palette */}
      <header className="sticky top-0 z-40 flex items-center justify-between gap-6 px-6 py-3.5 bg-white/95 backdrop-blur-md border-b border-[#E8E4DA] text-[#141413]">
        {/* Zone 1: Brand wordmark & Active Tenant */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="w-8 h-8 rounded-lg bg-[#141413] flex items-center justify-center font-bold text-[#FAF8F5] shadow-xs">
            <Shield className="w-4 h-4" />
          </div>
          <span className="text-base font-bold tracking-tight text-[#141413] whitespace-nowrap">
            AgencyOS
          </span>
          <span className="text-[#BDB7AB]">/</span>
          <span className="text-xs text-[#5C5852] font-medium whitespace-nowrap truncate max-w-[140px]">
            {organization.name}
          </span>

          {/* Database / Connection Status Badge */}
          {isSupabaseConfigured && session ? (
            <span className="hidden sm:inline-flex items-center gap-1.5 px-2 py-0.5 text-[10px] font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse" />
              PostgreSQL Live
            </span>
          ) : isSupabaseConfigured ? (
            <button
              onClick={() => {
                setAuthModalTab('signin');
                setShowAuthModal(true);
              }}
              className="hidden sm:inline-flex items-center gap-1.5 px-2 py-0.5 text-[10px] font-medium text-sky-800 bg-sky-50 border border-sky-200 rounded-full hover:bg-sky-100 transition-colors"
              title="Supabase is configured in environment. Click to authenticate."
            >
              <Database className="w-2.5 h-2.5 text-sky-700" />
              Supabase Ready
            </button>
          ) : (
            <button
              onClick={() => {
                setAuthModalTab('signin');
                setShowAuthModal(true);
              }}
              className="hidden sm:inline-flex items-center gap-1.5 px-2 py-0.5 text-[10px] font-medium text-stone-700 bg-stone-100 border border-stone-200 rounded-full hover:bg-stone-200 transition-colors"
              title="No live Supabase credentials in .env. Running local sandbox."
            >
              <span className="w-1.5 h-1.5 rounded-full bg-stone-400" />
              Local Sandbox
            </button>
          )}
        </div>

        {/* Zone 2: Navigation Links */}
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

        {/* Zone 3: Vault Quick Lock/Unlock, Auth & Testing Helper */}
        <div className="flex items-center gap-2.5 shrink-0">
          {/* Master Vault Key Status */}
          {isVaultUnlocked ? (
            <button
              onClick={lockVault}
              className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-md hover:bg-emerald-100 transition-colors whitespace-nowrap"
              title="Click to lock vault and purge decrypted keys from session memory"
            >
              <Unlock className="w-3.5 h-3.5 text-emerald-700" />
              <span className="hidden sm:inline">Vault Unlocked</span>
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
              <span className="hidden sm:inline">{session ? 'Setup Master Key' : 'Initialize Demo Vault'}</span>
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
              <span className="hidden sm:inline">Unlock Vault</span>
            </button>
          )}

          {/* Testing Helper / Demo Persona Preview Dropdown (Clearly Labeled) */}
          <div className="relative">
            <button
              onClick={() => {
                setIsDemoDropdownOpen(!isDemoDropdownOpen);
                setIsUserDropdownOpen(false);
              }}
              className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-[#57534E] bg-[#FAF8F5] border border-[#E8E4DA] rounded-md hover:bg-[#EFECE4] transition-colors whitespace-nowrap"
              title="Testing Helper: Preview UI roles without granting real database authorization"
            >
              <FlaskConical className="w-3.5 h-3.5 text-amber-600" />
              <span className="hidden md:inline font-mono text-[11px]">Role Preview:</span>
              <span className="font-semibold">{activeRole.replace('_', ' ')}</span>
              <ChevronDown className="w-3 h-3 text-[#78716C]" />
            </button>

            {isDemoDropdownOpen && (
              <div className="absolute right-0 mt-2 w-80 bg-white border border-[#E8E4DA] rounded-xl shadow-xl py-2 z-50 animate-in fade-in zoom-in-95 duration-100">
                <div className="px-3.5 py-2 border-b border-[#F2EFE8]">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#141413]">
                    <FlaskConical className="w-3.5 h-3.5 text-amber-600" />
                    Testing Helper: UI Role Simulator
                  </div>
                  <p className="text-[10px] text-[#78716C] mt-0.5 leading-relaxed">
                    Client preview only. Does not issue real Supabase JWTs or bypass PostgreSQL Row Level Security.
                  </p>
                </div>

                <div className="max-h-60 overflow-y-auto py-1">
                  {members.map((member) => (
                    <button
                      key={member.id}
                      onClick={() => {
                        setDemoPersona(member.id);
                        setIsDemoDropdownOpen(false);
                      }}
                      className={`w-full text-left px-3.5 py-2 text-xs flex items-center justify-between hover:bg-[#FAF8F5] transition-colors ${
                        demoPersona.id === member.id ? 'bg-[#F4F0E8] text-[#141413] font-bold' : 'text-[#292524]'
                      }`}
                    >
                      <div>
                        <div className="font-semibold text-xs">{member.name}</div>
                        <div className="text-[10px] text-[#78716C]">{member.title}</div>
                      </div>
                      <div className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-[#FAF8F5] text-[#57534E] border border-[#E8E4DA]">
                        {member.role.replace('_', ' ')}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Real Authentication Section */}
          {session && user ? (
            <div className="relative">
              <button
                onClick={() => {
                  setIsUserDropdownOpen(!isUserDropdownOpen);
                  setIsDemoDropdownOpen(false);
                }}
                className="flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-[#141413] bg-[#141413] text-[#FAF8F5] rounded-md hover:bg-[#2A2927] transition-colors whitespace-nowrap shadow-xs"
              >
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                <span className="font-semibold truncate max-w-[110px]">
                  {profile?.name || user.email?.split('@')[0]}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-[#D6D0C4]" />
              </button>

              {isUserDropdownOpen && (
                <div className="absolute right-0 mt-2 w-72 bg-white border border-[#E8E4DA] rounded-xl shadow-xl py-2 z-50 animate-in fade-in zoom-in-95 duration-100">
                  <div className="px-4 py-2.5 border-b border-[#F2EFE8]">
                    <div className="text-xs font-bold text-[#141413]">
                      {profile?.name || 'Authenticated User'}
                    </div>
                    <div className="text-[11px] text-[#78716C] truncate mt-0.5">
                      {user.email}
                    </div>
                    <div className="mt-2 flex items-center gap-2">
                      <span className="px-1.5 py-0.5 text-[10px] font-mono uppercase bg-emerald-50 text-emerald-800 border border-emerald-200 rounded">
                        {profile?.role || 'owner'}
                      </span>
                      <span className="text-[10px] text-[#78716C]">
                        {organization.name}
                      </span>
                    </div>
                  </div>

                  <div className="px-4 py-2 text-[10px] text-[#78716C] font-mono border-b border-[#F2EFE8] truncate">
                    UUID: {user.id.substring(0, 18)}...
                  </div>

                  <button
                    onClick={async () => {
                      setIsUserDropdownOpen(false);
                      purgeSessionData();
                      await signOut();
                    }}
                    className="w-full text-left px-4 py-2.5 text-xs text-rose-700 hover:bg-rose-50 flex items-center gap-2 font-medium transition-colors"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out of AgencyOS</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              onClick={() => {
                setAuthModalTab('signin');
                setShowAuthModal(true);
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-[#FAF8F5] bg-[#141413] rounded-md hover:bg-[#2A2927] transition-colors whitespace-nowrap shadow-xs"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Sign In</span>
            </button>
          )}
        </div>
      </header>

      {/* Supabase Real Auth Modal */}
      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        defaultTab={authModalTab}
      />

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

            <form onSubmit={handleVaultSubmit} className="space-y-4">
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
                    ? 'Enter the passphrase used to decrypt this session’s vault.'
                    : 'Choose your master passphrase (min. 8 characters) to encrypt credentials using AES-GCM (256-bit).'}
                </p>
              </div>

              <div className="p-3 bg-[#FAF8F5] border border-[#E8E4DA] rounded-lg text-[11px] text-[#57534E] leading-relaxed">
                <strong className="text-[#141413]">Zero-Knowledge Security:</strong> Your passphrase is never sent to the server. All credentials are encrypted in your browser using Web Crypto API PBKDF2 + AES-GCM before database storage.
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
