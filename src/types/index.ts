export type UserRole = 'owner' | 'super_admin' | 'admin' | 'project_manager' | 'specialist' | 'client_viewer';

export interface Organization {
  id: string;
  name: string;
  slug: string;
  plan: 'Growth' | 'Scale' | 'Enterprise';
  mrr: number;
  billing_email: string;
  two_factor_enforced: boolean;
  credential_rotation_days: number;
  created_at: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  title: string;
  department: 'Leadership' | 'Engineering' | 'Design' | 'Growth & Media' | 'Client Success';
  status: 'active' | 'onboarding' | 'offboarding' | 'offboarded';
  avatar_url: string;
  joined_date: string;
  two_factor_enabled: boolean;
  assigned_clients: string[]; // Client IDs
  active_sessions_count: number;
  last_active: string;
}

export interface Client {
  id: string;
  name: string;
  industry: string;
  tier: 'Enterprise' | 'Growth' | 'Retainer';
  status: 'active' | 'onboarding' | 'paused' | 'churned';
  mrr: number;
  primary_contact: {
    name: string;
    email: string;
    title: string;
  };
  website: string;
  assigned_team_ids: string[];
  health_score: number; // 0-100
  vault_items_count: number;
  active_projects_count: number;
  created_at: string;
}

export interface Project {
  id: string;
  client_id: string;
  client_name: string;
  name: string;
  description: string;
  status: 'planning' | 'in_progress' | 'review' | 'completed';
  budget: number;
  spent: number;
  progress: number; // 0-100
  deadline: string;
  lead_name: string;
  tags: string[];
}

export type CredentialCategory =
  | 'api_key'
  | 'oauth_token'
  | 'admin_login'
  | 'ad_account'
  | 'database'
  | 'ssh_key';

export interface VaultCredential {
  id: string;
  org_id: string;
  client_id: string;
  client_name: string;
  title: string;
  category: CredentialCategory;
  environment: 'production' | 'staging' | 'sandbox';
  username_or_key_id: string;
  encrypted_secret: string; // Base64 ciphertext
  iv: string; // Base64 IV
  salt: string; // Base64 salt for PBKDF2
  plain_secret_cache?: string; // Only present in memory when decrypted
  last_rotated: string;
  expires_at?: string;
  rotation_cadence_days: number;
  allowed_roles: UserRole[];
  notes?: string;
  last_accessed?: {
    by_user: string;
    timestamp: string;
  };
}

export interface IntegrationService {
  id: string;
  name: string;
  slug: string;
  category: 'workspace' | 'advertising' | 'development' | 'communication' | 'design' | 'finance' | 'crm';
  icon: string;
  description: string;
  status: 'connected' | 'disconnected' | 'warning';
  connected_account?: string;
  scopes: string[];
  last_sync: string;
  rate_limit_percent: number;
}

export interface WorkflowRule {
  id: string;
  title: string;
  description: string;
  trigger_event: string;
  is_active: boolean;
  last_run?: string;
  runs_count: number;
  action_steps: string[];
}

export interface AuditLogItem {
  id: string;
  timestamp: string;
  actor_name: string;
  actor_email: string;
  actor_role: UserRole;
  action: string;
  category: 'auth' | 'vault' | 'access' | 'offboarding' | 'integrations' | 'billing';
  target_resource: string;
  ip_address: string;
  status: 'success' | 'revoked' | 'warning';
  integrity_hash: string;
}

export interface MeetingItem {
  id: string;
  title: string;
  type: 'client_review' | 'sprint_planning' | 'credential_audit' | 'one_on_one';
  date: string;
  time: string;
  duration_minutes: number;
  attendees: string[];
  client_name?: string;
  meet_url: string;
  agenda: string[];
}

export interface OffboardingAuditReport {
  id: string;
  employee_id: string;
  employee_name: string;
  employee_email: string;
  initiated_by: string;
  initiated_at: string;
  completed_at?: string;
  status: 'in_progress' | 'completed';
  checklist: {
    system: string;
    action: string;
    status: 'pending' | 'revoking' | 'verified' | 'simulated_revoked';
    verified_at?: string;
    revocation_proof_hash?: string;
  }[];
  certificate_id: string;
  digital_signature: string;
}

export interface TeamInvitation {
  id: string;
  org_id: string;
  org_name?: string;
  email: string;
  name: string;
  role: UserRole;
  title: string;
  department: UserProfile['department'];
  invited_by: string;
  invited_at: string;
  status: 'pending' | 'accepted' | 'expired';
  token: string;
}
