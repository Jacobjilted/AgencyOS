import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  Shield,
  KeyRound,
  Mail,
  Lock,
  Building,
  User,
  ArrowRight,
  AlertTriangle,
  CheckCircle2,
  X,
  Database,
  ExternalLink,
} from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultTab?: 'signin' | 'signup' | 'reset';
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  defaultTab = 'signin',
}) => {
  const {
    signIn,
    signUp,
    resetPassword,
    authError,
    clearAuthError,
    isSupabaseConfigured,
    pendingInviteData,
    clearPendingInvite,
  } = useAuth();

  const [activeTab, setActiveTab] = useState<'signin' | 'signup' | 'reset'>(
    pendingInviteData ? 'signup' : defaultTab
  );
  const [email, setEmail] = useState(pendingInviteData?.email || '');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [companyName, setCompanyName] = useState(pendingInviteData?.orgName || '');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successNotice, setSuccessNotice] = useState<string | null>(null);

  // Sync state if an invite was detected after mount
  React.useEffect(() => {
    if (pendingInviteData) {
      setActiveTab('signup');
      setEmail(pendingInviteData.email);
      setCompanyName(pendingInviteData.orgName);
    }
  }, [pendingInviteData]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearAuthError();
    setSuccessNotice(null);
    setIsSubmitting(true);

    try {
      if (activeTab === 'signin') {
        const res = await signIn(email, password);
        if (res.success) {
          onClose();
        }
      } else if (activeTab === 'signup') {
        const res = await signUp(email, password, fullName, companyName);
        if (res.success) {
          if (res.message) setSuccessNotice(res.message);
          setTimeout(() => {
            onClose();
          }, 1800);
        }
      } else if (activeTab === 'reset') {
        const res = await resetPassword(email);
        if (res.success && res.message) {
          setSuccessNotice(res.message);
        }
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
      <div className="w-full max-w-md bg-[#FAF8F5] border border-[#E8E4DA] rounded-xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#E8E4DA] flex items-center justify-between bg-[#F4F0E8]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#141413] text-[#FAF8F5] flex items-center justify-center">
              <Shield className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-[#141413] tracking-tight">AgencyOS Authentication</h2>
              <p className="text-[11px] text-[#5C5852]">Supabase PostgreSQL Multi-Tenant Auth</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-[#78716C] hover:text-[#141413] rounded-md transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Supabase Status Banner if unconfigured */}
        {!isSupabaseConfigured && (
          <div className="px-6 py-3 bg-amber-50/90 border-b border-amber-200 text-amber-900 text-xs">
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-amber-950">Supabase Project Unconnected</p>
                <p className="text-[11px] text-amber-800 mt-0.5 leading-relaxed">
                  Real authentication requires Supabase environment variables (<code className="font-mono text-[10px] bg-amber-100 px-1 py-0.5 rounded">VITE_SUPABASE_URL</code> & <code className="font-mono text-[10px] bg-amber-100 px-1 py-0.5 rounded">VITE_SUPABASE_ANON_KEY</code>). Currently running in Local Sandbox Preview mode.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Tab Switcher */}
        <div className="flex border-b border-[#E8E4DA] bg-[#FAF8F5] text-xs font-medium">
          <button
            onClick={() => {
              setActiveTab('signin');
              clearAuthError();
              setSuccessNotice(null);
            }}
            className={`flex-1 py-3 text-center border-b-2 transition-colors ${
              activeTab === 'signin'
                ? 'border-[#141413] text-[#141413] font-bold bg-[#F4F0E8]/40'
                : 'border-transparent text-[#5C5852] hover:text-[#141413]'
            }`}
          >
            Sign In
          </button>
          <button
            onClick={() => {
              setActiveTab('signup');
              clearAuthError();
              setSuccessNotice(null);
            }}
            className={`flex-1 py-3 text-center border-b-2 transition-colors ${
              activeTab === 'signup'
                ? 'border-[#141413] text-[#141413] font-bold bg-[#F4F0E8]/40'
                : 'border-transparent text-[#5C5852] hover:text-[#141413]'
            }`}
          >
            Create Agency Account
          </button>
          <button
            onClick={() => {
              setActiveTab('reset');
              clearAuthError();
              setSuccessNotice(null);
            }}
            className={`flex-1 py-3 text-center border-b-2 transition-colors ${
              activeTab === 'reset'
                ? 'border-[#141413] text-[#141413] font-bold bg-[#F4F0E8]/40'
                : 'border-transparent text-[#5C5852] hover:text-[#141413]'
            }`}
          >
            Reset
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {authError && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-900 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{authError}</span>
            </div>
          )}

          {successNotice && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-900 flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>{successNotice}</span>
            </div>
          )}

          {activeTab === 'signup' && (
            <>
              {pendingInviteData && (
                <div className="p-3 bg-sky-50 border border-sky-200 rounded-lg text-xs text-sky-950 space-y-1">
                  <div className="flex items-center gap-1.5 font-bold text-sky-900">
                    <CheckCircle2 className="w-4 h-4 text-sky-700 shrink-0" />
                    <span>Team Invitation Detected</span>
                  </div>
                  <p className="text-[11px] text-sky-800 leading-relaxed">
                    You have been invited to join <strong className="text-sky-950 font-semibold">{pendingInviteData.orgName || 'the organization'}</strong> with role{' '}
                    <span className="font-mono uppercase font-bold text-[10px] bg-sky-100 px-1 py-0.5 rounded text-sky-900">
                      {pendingInviteData.role.replace('_', ' ')}
                    </span>
                    . Create your password to activate your access.
                  </p>
                </div>
              )}
              <div>
                <label className="block text-xs font-semibold text-[#141413] mb-1">
                  Full Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#78716C] absolute left-3 top-2.5" />
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Elena Rostova"
                    className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-[#E8E4DA] rounded-lg text-[#141413] placeholder-[#A8A29E] focus:outline-none focus:ring-1 focus:ring-[#141413]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#141413] mb-1">
                  Agency / Organization Name
                </label>
                <div className="relative">
                  <Building className="w-4 h-4 text-[#78716C] absolute left-3 top-2.5" />
                  <input
                    type="text"
                    required
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="e.g. Apex Digital Global"
                    className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-[#E8E4DA] rounded-lg text-[#141413] placeholder-[#A8A29E] focus:outline-none focus:ring-1 focus:ring-[#141413]"
                  />
                </div>
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-semibold text-[#141413] mb-1">
              Work Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#78716C] absolute left-3 top-2.5" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@agency.com"
                className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-[#E8E4DA] rounded-lg text-[#141413] placeholder-[#A8A29E] focus:outline-none focus:ring-1 focus:ring-[#141413]"
              />
            </div>
          </div>

          {activeTab !== 'reset' && (
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-semibold text-[#141413]">
                  Password
                </label>
                {activeTab === 'signin' && (
                  <button
                    type="button"
                    onClick={() => setActiveTab('reset')}
                    className="text-[11px] text-[#5C5852] hover:text-[#141413] underline"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#78716C] absolute left-3 top-2.5" />
                <input
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                  className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-[#E8E4DA] rounded-lg text-[#141413] placeholder-[#A8A29E] focus:outline-none focus:ring-1 focus:ring-[#141413]"
                />
              </div>
              {activeTab === 'signup' && (
                <p className="text-[10px] text-[#78716C] mt-1">
                  Enforces enterprise PBKDF2/Argon2 hashing via Supabase Auth.
                </p>
              )}
            </div>
          )}

          <div className="pt-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-2.5 px-4 bg-[#141413] text-[#FAF8F5] text-xs font-bold rounded-lg hover:bg-[#2A2927] transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isSubmitting ? (
                <span>Communicating with Supabase Auth...</span>
              ) : activeTab === 'signin' ? (
                <>
                  <span>Sign In to AgencyOS</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              ) : activeTab === 'signup' ? (
                <>
                  <span>Create Organization & Account</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              ) : (
                <>
                  <span>Send Recovery Instructions</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </div>
        </form>

        {/* Footer info */}
        <div className="px-6 py-3 bg-[#F4F0E8] border-t border-[#E8E4DA] flex items-center justify-between text-[11px] text-[#5C5852]">
          <div className="flex items-center gap-1.5">
            <Database className="w-3.5 h-3.5 text-[#78716C]" />
            <span>Supabase PostgreSQL + RLS Tenant Isolation</span>
          </div>
          <button
            onClick={onClose}
            className="text-[11px] text-[#78716C] hover:text-[#141413] underline font-medium"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
