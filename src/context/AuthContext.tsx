/**
 * AgencyOS Authentication Context
 * Integrates real Supabase Auth for registration, login, logout, session restoration,
 * password reset, and profile synchronization with Row Level Security.
 * Explicitly separates real authenticated sessions from local demo previews.
 */

import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { UserProfile, Organization, UserRole } from '../types';
import { INITIAL_MEMBERS, INITIAL_ORGANIZATION } from '../lib/mockData';

interface AuthContextType {
  // Session & Identity
  session: Session | null;
  user: User | null;
  profile: UserProfile | null;
  organization: Organization | null;
  isLoading: boolean;
  isSupabaseConfigured: boolean;
  authToken: string | null;

  // Real Supabase Auth Operations
  signUp: (email: string, password: string, fullName: string, companyName?: string) => Promise<{ success: boolean; error?: string; message?: string }>;
  signIn: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<{ success: boolean; error?: string; message?: string }>;
  authError: string | null;
  clearAuthError: () => void;

  // Pending Invitation Data for invited team members
  pendingInviteData: {
    token: string;
    email: string;
    role: UserRole;
    orgName: string;
  } | null;
  clearPendingInvite: () => void;

  // Demo Environment Preview (Explicit testing helper only — never treated as real session)
  isDemoPreview: boolean;
  demoPersona: UserProfile;
  setDemoPersona: (personaId: string) => void;
  toggleDemoPreview: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [organization, setOrganization] = useState<Organization | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const [pendingInviteData, setPendingInviteData] = useState<{
    token: string;
    email: string;
    role: UserRole;
    orgName: string;
  } | null>(null);

  // Demo Persona state for testing/preview when not authenticated or exploring roles
  const [demoPersona, setDemoPersonaState] = useState<UserProfile>(INITIAL_MEMBERS[0]);
  const [isDemoPreview, setIsDemoPreview] = useState<boolean>(!isSupabaseConfigured);

  const authToken = session?.access_token || null;

  const clearPendingInvite = () => setPendingInviteData(null);

  // Initialize and restore session from Supabase Auth
  useEffect(() => {
    let mounted = true;

    // Detect auth errors or callbacks or invite tokens in URL hash
    if (typeof window !== 'undefined' && window.location.hash) {
      const hashParams = new URLSearchParams(window.location.hash.substring(1));
      const errorDesc = hashParams.get('error_description');
      const errorCode = hashParams.get('error_code');
      const inviteToken = hashParams.get('invite');
      const inviteEmail = hashParams.get('email');
      const inviteRole = hashParams.get('role');
      const inviteOrg = hashParams.get('org');

      if (inviteToken) {
        setPendingInviteData({
          token: inviteToken,
          email: inviteEmail ? decodeURIComponent(inviteEmail) : '',
          role: (inviteRole as UserRole) || 'specialist',
          orgName: inviteOrg ? decodeURIComponent(inviteOrg) : '',
        });
      }

      if (errorDesc || errorCode) {
        let userFriendly = errorDesc ? decodeURIComponent(errorDesc.replace(/\+/g, ' ')) : 'Authentication error occurred.';
        if (errorCode === 'otp_expired') {
          userFriendly = 'Email confirmation link has expired or was already used. In Supabase Dashboard, set Site URL to this app URL or disable email confirmation for instant sign-ins.';
        }
        setAuthError(userFriendly);
        // Clean URL hash so error doesn't persist in address bar
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
      }
    }

    async function initializeAuth() {
      if (!isSupabaseConfigured || !supabase) {
        setIsLoading(false);
        setIsDemoPreview(true);
        return;
      }

      try {
        const { data: { session: existingSession }, error } = await supabase.auth.getSession();
        if (error) {
          console.warn('Supabase auth session fetch warning:', error.message);
        }

        if (existingSession && mounted) {
          setSession(existingSession);
          setUser(existingSession.user);
          await loadUserProfileAndOrg(existingSession.user.id, existingSession.user.email);
          setIsDemoPreview(false);
        }
      } catch (err: any) {
        console.error('Failed to restore Supabase session:', err);
      } finally {
        if (mounted) {
          setIsLoading(false);
        }
      }
    }

    initializeAuth();

    // Listen for auth state changes (login, logout, token refresh, password recovery)
    if (isSupabaseConfigured && supabase) {
      const { data: { subscription } } = supabase.auth.onAuthStateChange(
        async (event, currentSession) => {
          if (!mounted) return;

          setSession(currentSession);
          setUser(currentSession?.user || null);

          if (currentSession?.user) {
            await loadUserProfileAndOrg(currentSession.user.id, currentSession.user.email);
            setIsDemoPreview(false);
          } else {
            setProfile(null);
            setOrganization(null);
            setDemoPersonaState(INITIAL_MEMBERS[0]);
            // Revert to demo preview when signed out
            setIsDemoPreview(true);
          }

          setIsLoading(false);
        }
      );

      return () => {
        mounted = false;
        subscription.unsubscribe();
      };
    }

    return () => {
      mounted = false;
    };
  }, []);

  // Fetch real profile and organization from PostgreSQL database
  async function loadUserProfileAndOrg(userId: string, userEmail?: string) {
    if (!supabase) return;

    try {
      const { data: profileData, error: profileErr } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .maybeSingle();

      if (profileErr) {
        console.warn('Profile fetch warning (table may need migration):', profileErr.message);
      }

      if (profileData) {
        const mappedProfile: UserProfile = {
          id: profileData.id,
          name: profileData.full_name || userEmail?.split('@')[0] || 'User',
          email: profileData.email || userEmail || '',
          role: (profileData.role as UserRole) || 'specialist',
          title: profileData.title || 'Team Member',
          department: profileData.department || 'Engineering',
          status: profileData.status || 'active',
          avatar_url: profileData.avatar_url || '',
          joined_date: profileData.created_at?.substring(0, 10) || new Date().toISOString().substring(0, 10),
          two_factor_enabled: Boolean(profileData.two_factor_enabled),
          assigned_clients: [],
          active_sessions_count: profileData.active_sessions_count || 1,
          last_active: 'Active now',
        };
        setProfile(mappedProfile);

        // Fetch organization
        if (profileData.org_id) {
          const { data: orgData } = await supabase
            .from('organizations')
            .select('*')
            .eq('id', profileData.org_id)
            .maybeSingle();

          if (orgData) {
            setOrganization({
              id: orgData.id,
              name: orgData.name,
              slug: orgData.slug,
              plan: (orgData.plan as 'Growth' | 'Scale' | 'Enterprise') || 'Growth',
              mrr: parseFloat(orgData.mrr_usd) || 0,
              billing_email: orgData.billing_email || '',
              two_factor_enforced: Boolean(orgData.two_factor_enforced),
              credential_rotation_days: orgData.credential_rotation_cadence_days || 90,
              created_at: orgData.created_at || new Date().toISOString(),
            });
          }
        }
      } else {
        // Fallback profile if record not yet inserted by trigger
        setProfile({
          id: userId,
          name: userEmail?.split('@')[0] || 'Authenticated User',
          email: userEmail || '',
          role: 'owner',
          title: 'Agency Principal',
          department: 'Leadership',
          status: 'active',
          avatar_url: '',
          joined_date: new Date().toISOString().substring(0, 10),
          two_factor_enabled: true,
          assigned_clients: [],
          active_sessions_count: 1,
          last_active: 'Active now',
        });
        setOrganization(INITIAL_ORGANIZATION);
      }
    } catch (err) {
      console.error('Error loading user profile from Supabase:', err);
    }
  }

  // 1. Sign Up
  const signUp = async (email: string, password: string, fullName: string, companyName?: string) => {
    setAuthError(null);
    if (!isSupabaseConfigured || !supabase) {
      return {
        success: false,
        error: 'Supabase credentials are not configured in environment. Please supply VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.',
      };
    }

    try {
      const normalizedEmail = email.toLowerCase().trim();
      // Check if user has an active pending invitation
      let matchedInvite: any = null;
      try {
        const storedInvites = localStorage.getItem('agencyos_team_invitations');
        if (storedInvites) {
          const parsed = JSON.parse(storedInvites);
          matchedInvite = parsed.find((inv: any) => inv.email?.toLowerCase().trim() === normalizedEmail && inv.status === 'pending');
        }
      } catch (e) {
        console.warn('Invitation lookup note:', e);
      }

      const assignedRole = matchedInvite ? matchedInvite.role : 'owner';
      const assignedOrgId = matchedInvite ? matchedInvite.org_id : undefined;
      const agencyName = matchedInvite ? (matchedInvite.org_name || companyName) : (companyName || `${fullName}'s Agency`);

      const redirectUrl = typeof window !== 'undefined' ? window.location.origin : undefined;
      const { data, error } = await supabase.auth.signUp({
        email: normalizedEmail,
        password,
        options: {
          emailRedirectTo: redirectUrl,
          data: {
            full_name: fullName,
            company_name: agencyName,
            role: assignedRole,
            org_id: assignedOrgId,
          },
        },
      });

      if (error) {
        setAuthError(error.message);
        return { success: false, error: error.message };
      }

      // If user was created, ensure profile & organization_members reflect the invitation
      if (data.user && matchedInvite && assignedOrgId) {
        try {
          await supabase
            .from('profiles')
            .update({
              org_id: assignedOrgId,
              role: assignedRole,
              title: matchedInvite.title || 'Team Member',
              department: matchedInvite.department || 'Engineering',
            })
            .eq('id', data.user.id);

          await supabase
            .from('organization_members')
            .upsert({
              org_id: assignedOrgId,
              user_id: data.user.id,
              role: assignedRole,
            });

          // Mark invitation accepted in localStorage
          try {
            const storedInvites = localStorage.getItem('agencyos_team_invitations');
            if (storedInvites) {
              const parsed = JSON.parse(storedInvites);
              const updated = parsed.map((inv: any) =>
                inv.id === matchedInvite.id ? { ...inv, status: 'accepted' } : inv
              );
              localStorage.setItem('agencyos_team_invitations', JSON.stringify(updated));
            }
          } catch {}
        } catch (profileLinkErr) {
          console.warn('Profile invitation link notice:', profileLinkErr);
        }
      }

      if (data.session) {
        setSession(data.session);
        setUser(data.user);
        setIsDemoPreview(false);
        if (data.user) {
          await loadUserProfileAndOrg(data.user.id, data.user.email);
        }
        return { success: true, message: 'Account registered and logged in successfully.' };
      }

      return {
        success: true,
        message: 'Account created! Please check your email to confirm your account if verification is required.',
      };
    } catch (err: any) {
      const msg = err.message || 'Registration failed.';
      setAuthError(msg);
      return { success: false, error: msg };
    }
  };

  // 2. Sign In
  const signIn = async (email: string, password: string) => {
    setAuthError(null);
    if (!isSupabaseConfigured || !supabase) {
      return {
        success: false,
        error: 'Supabase is not configured. Add your project URL and publishable key to .env to enable real authentication.',
      };
    }

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        setAuthError(error.message);
        return { success: false, error: error.message };
      }

      setSession(data.session);
      setUser(data.user);
      setIsDemoPreview(false);
      return { success: true };
    } catch (err: any) {
      const msg = err.message || 'Login failed.';
      setAuthError(msg);
      return { success: false, error: msg };
    }
  };

  // 3. Sign Out
  const signOut = async () => {
    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.auth.signOut();
      } catch (err) {
        console.error('Error signing out:', err);
      }
    }
    setSession(null);
    setUser(null);
    setProfile(null);
    setOrganization(null);
    setDemoPersonaState(INITIAL_MEMBERS[0]);
    setIsDemoPreview(true);
  };

  // 4. Password Reset
  const resetPassword = async (email: string) => {
    setAuthError(null);
    if (!isSupabaseConfigured || !supabase) {
      return {
        success: false,
        error: 'Supabase is not configured. Password recovery requires a live Supabase project.',
      };
    }

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/#reset-password`,
      });

      if (error) {
        setAuthError(error.message);
        return { success: false, error: error.message };
      }

      return {
        success: true,
        message: 'Password reset link dispatched. Please check your inbox.',
      };
    } catch (err: any) {
      const msg = err.message || 'Failed to dispatch password reset request.';
      setAuthError(msg);
      return { success: false, error: msg };
    }
  };

  const clearAuthError = () => setAuthError(null);

  // Demo Persona Switcher (For local testing helper only)
  const setDemoPersona = (personaId: string) => {
    const found = INITIAL_MEMBERS.find((m) => m.id === personaId);
    if (found) {
      setDemoPersonaState(found);
    }
  };

  const toggleDemoPreview = () => {
    setIsDemoPreview((prev) => !prev);
  };

  return (
    <AuthContext.Provider
      value={{
        session,
        user,
        profile,
        organization,
        isLoading,
        isSupabaseConfigured,
        authToken,
        signUp,
        signIn,
        signOut,
        resetPassword,
        authError,
        clearAuthError,
        pendingInviteData,
        clearPendingInvite,
        isDemoPreview,
        demoPersona,
        setDemoPersona,
        toggleDemoPreview,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
