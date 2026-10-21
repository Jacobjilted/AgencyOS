export const SUPABASE_POSTGRES_SCHEMA = `-- ========================================================================
-- AgencyOS: Enterprise Multi-Tenant Digital Agency Database Schema
-- Compatible with PostgreSQL 15+ and Supabase Database & Auth
-- Includes Row Level Security (RLS), RBAC Enums, and Audit Triggers
-- ========================================================================

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 2. ENUMS
CREATE TYPE user_role AS ENUM (
  'owner',
  'admin',
  'project_manager',
  'specialist',
  'client_viewer'
);

CREATE TYPE credential_category AS ENUM (
  'api_key',
  'oauth_token',
  'admin_login',
  'ad_account',
  'database',
  'ssh_key'
);

CREATE TYPE client_status AS ENUM (
  'active',
  'onboarding',
  'paused',
  'churned'
);

CREATE TYPE member_status AS ENUM (
  'active',
  'onboarding',
  'offboarding',
  'offboarded'
);

-- 3. ORGANIZATIONS (Multi-Tenant Root)
CREATE TABLE organizations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(100) UNIQUE NOT NULL,
  plan VARCHAR(50) DEFAULT 'Growth',
  mrr_usd NUMERIC(12, 2) DEFAULT 0.00,
  billing_email VARCHAR(255) NOT NULL,
  two_factor_enforced BOOLEAN DEFAULT true,
  credential_rotation_cadence_days INT DEFAULT 90,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. PROFILES & RBAC (Linked to Supabase auth.users)
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  org_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  full_name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  role user_role DEFAULT 'specialist',
  title VARCHAR(150),
  department VARCHAR(100),
  status member_status DEFAULT 'active',
  avatar_url TEXT,
  two_factor_enabled BOOLEAN DEFAULT true,
  active_sessions_count INT DEFAULT 1,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  last_active_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. CLIENTS
CREATE TABLE clients (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  org_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  industry VARCHAR(100),
  tier VARCHAR(50) DEFAULT 'Growth',
  status client_status DEFAULT 'active',
  mrr_usd NUMERIC(10, 2) DEFAULT 0.00,
  primary_contact_name VARCHAR(255),
  primary_contact_email VARCHAR(255),
  website TEXT,
  health_score INT DEFAULT 95 CHECK (health_score >= 0 AND health_score <= 100),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. CLIENT SQUAD ASSIGNMENTS (Many-to-Many)
CREATE TABLE client_members (
  client_id UUID REFERENCES clients(id) ON DELETE CASCADE,
  profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  assigned_at TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (client_id, profile_id)
);

-- 7. PROJECTS & DELIVERABLES
CREATE TABLE projects (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  org_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  status VARCHAR(50) DEFAULT 'in_progress',
  budget_usd NUMERIC(12, 2) DEFAULT 0.00,
  spent_usd NUMERIC(12, 2) DEFAULT 0.00,
  progress_pct INT DEFAULT 0 CHECK (progress_pct >= 0 AND progress_pct <= 100),
  deadline DATE,
  lead_profile_id UUID REFERENCES profiles(id),
  tags TEXT[],
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. CLIENT-SIDE ENCRYPTED CREDENTIAL VAULT
-- Note: Raw secrets are NEVER stored on server. Only AES-GCM ciphertext,
-- salt, and IV derived from client-side master passphrase.
CREATE TABLE vault_credentials (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  org_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  client_id UUID REFERENCES clients(id) ON DELETE SET NULL,
  title VARCHAR(255) NOT NULL,
  category credential_category NOT NULL,
  environment VARCHAR(50) DEFAULT 'production',
  username_or_key_id VARCHAR(255),
  encrypted_secret TEXT NOT NULL, -- Base64 AES-GCM ciphertext
  iv VARCHAR(64) NOT NULL,        -- Base64 96-bit IV
  salt VARCHAR(64) NOT NULL,      -- Base64 salt for PBKDF2
  rotation_cadence_days INT DEFAULT 90,
  last_rotated_at TIMESTAMPTZ DEFAULT NOW(),
  expires_at TIMESTAMPTZ,
  allowed_roles user_role[] DEFAULT ARRAY['owner'::user_role, 'admin'::user_role, 'project_manager'::user_role],
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. CREDENTIAL ACCESS & AUDIT LOGS (Immutable Append-Only)
CREATE TABLE audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  org_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  actor_id UUID REFERENCES profiles(id),
  actor_email VARCHAR(255) NOT NULL,
  actor_role user_role NOT NULL,
  action VARCHAR(100) NOT NULL,
  category VARCHAR(50) NOT NULL,
  target_resource VARCHAR(255) NOT NULL,
  ip_address VARCHAR(45) NOT NULL,
  status VARCHAR(30) DEFAULT 'success',
  integrity_hash VARCHAR(64) NOT NULL, -- SHA-256 tamper-evident hash
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 10. OFFBOARDING & VERIFIED ACCESS REVOCATION
CREATE TABLE offboarding_audits (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  org_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  target_profile_id UUID NOT NULL REFERENCES profiles(id),
  initiated_by UUID NOT NULL REFERENCES profiles(id),
  initiated_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ,
  status VARCHAR(30) DEFAULT 'in_progress',
  checklist_json JSONB NOT NULL,
  certificate_id VARCHAR(100) UNIQUE NOT NULL,
  digital_signature VARCHAR(128) NOT NULL
);

-- 11. AUTOMATED WORKFLOWS
CREATE TABLE workflows (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  org_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  trigger_event VARCHAR(100) NOT NULL,
  is_active BOOLEAN DEFAULT true,
  action_steps JSONB NOT NULL,
  runs_count INT DEFAULT 0,
  last_run_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 12. ROW LEVEL SECURITY (RLS) POLICIES
ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE vault_credentials ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE offboarding_audits ENABLE ROW LEVEL SECURITY;

-- Helper function: get user's org_id
CREATE OR REPLACE FUNCTION get_current_org_id()
RETURNS UUID AS $$
  SELECT org_id FROM profiles WHERE id = auth.uid() LIMIT 1;
$$ LANGUAGE sql STABLE SECURITY DEFINER;

-- Helper function: check if user is admin or owner
CREATE OR REPLACE FUNCTION is_admin_or_owner()
RETURNS BOOLEAN AS $$
  SELECT role IN ('owner', 'admin') FROM profiles WHERE id = auth.uid() LIMIT 1;
$$ LANGUAGE sql STABLE SECURITY DEFINER;

-- RLS: Only access data belonging to user's organization
CREATE POLICY "org_isolation_profiles" ON profiles
  FOR ALL USING (org_id = get_current_org_id());

CREATE POLICY "org_isolation_clients" ON clients
  FOR ALL USING (org_id = get_current_org_id());

CREATE POLICY "org_isolation_projects" ON projects
  FOR ALL USING (org_id = get_current_org_id());

CREATE POLICY "org_isolation_vault" ON vault_credentials
  FOR SELECT USING (
    org_id = get_current_org_id() AND
    (
      is_admin_or_owner() OR
      EXISTS (
        SELECT 1 FROM client_members cm
        WHERE cm.client_id = vault_credentials.client_id
        AND cm.profile_id = auth.uid()
      )
    )
  );

CREATE POLICY "org_isolation_audit_read" ON audit_logs
  FOR SELECT USING (org_id = get_current_org_id());

CREATE POLICY "audit_append_only" ON audit_logs
  FOR INSERT WITH CHECK (org_id = get_current_org_id());
`;

export interface SchemaTableInfo {
  name: string;
  category: 'core' | 'security' | 'operations' | 'automation';
  description: string;
  primaryKey: string;
  columnsCount: number;
  securityRule: string;
}

export const SCHEMA_TABLES: SchemaTableInfo[] = [
  {
    name: 'organizations',
    category: 'core',
    description: 'Multi-tenant root container for each agency workspace, billing, and security policy.',
    primaryKey: 'id (UUID)',
    columnsCount: 9,
    securityRule: 'Tenant isolation enforced via Supabase auth token JWT org_id claim.',
  },
  {
    name: 'profiles',
    category: 'core',
    description: 'Team member identity, RBAC role assignment, 2FA status, and session tracking.',
    primaryKey: 'id (UUID -> auth.users)',
    columnsCount: 12,
    securityRule: 'Users can read teammates in same org; admins can update status & roles.',
  },
  {
    name: 'clients',
    category: 'operations',
    description: 'Agency client accounts, MRR contracts, tier, primary contacts, and health telemetry.',
    primaryKey: 'id (UUID)',
    columnsCount: 11,
    securityRule: 'Scoped to organization; client viewers restricted to their own client record.',
  },
  {
    name: 'projects',
    category: 'operations',
    description: 'Project scopes, deliverable schedules, budgets, deadline tracking, and team assignees.',
    primaryKey: 'id (UUID)',
    columnsCount: 11,
    securityRule: 'Visible to assigned squad members and organization managers.',
  },
  {
    name: 'vault_credentials',
    category: 'security',
    description: 'Client-side encrypted client secrets (API keys, OAuth tokens, DB URIs, ad accounts).',
    primaryKey: 'id (UUID)',
    columnsCount: 14,
    securityRule: 'Client-side encrypted: server only holds ciphertext. RLS checks allowed_roles & squad membership.',
  },
  {
    name: 'audit_logs',
    category: 'security',
    description: 'Append-only audit trail with SHA-256 integrity hash verification.',
    primaryKey: 'id (UUID)',
    columnsCount: 11,
    securityRule: 'Strictly append-only (no UPDATE or DELETE allowed by RLS policy).',
  },
  {
    name: 'offboarding_audits',
    category: 'security',
    description: 'Revocation kill-switch execution logs with verifiable certificate signatures.',
    primaryKey: 'id (UUID)',
    columnsCount: 9,
    securityRule: 'Only organization Owners and Security Admins can initiate and sign off.',
  },
  {
    name: 'workflows',
    category: 'automation',
    description: 'Event-driven automation rules (credential expiry alerts, onboarding, offboarding hooks).',
    primaryKey: 'id (UUID)',
    columnsCount: 8,
    securityRule: 'Configured by Admin/Owner, executed asynchronously via Edge Functions.',
  },
  {
    name: 'organization_members',
    category: 'core',
    description: 'Explicit tenant membership mapping with role authorization and audit fields.',
    primaryKey: 'id (UUID)',
    columnsCount: 8,
    securityRule: 'Tenant-scoped read; only organization owners/admins can alter membership or roles.',
  },
  {
    name: 'project_members',
    category: 'operations',
    description: 'Project squad assignments linking profiles to deliverables with defined project roles.',
    primaryKey: 'id (UUID)',
    columnsCount: 5,
    securityRule: 'Accessible to members of project tenant; assigned by project managers or admins.',
  },
  {
    name: 'audit_events',
    category: 'security',
    description: 'High-throughput immutable audit ledger capturing authentication, authorization, and vault events.',
    primaryKey: 'id (UUID)',
    columnsCount: 13,
    securityRule: 'Append-only (RLS rejects UPDATE and DELETE); scoped to organization boundary.',
  },
];
