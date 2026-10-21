-- ========================================================================
-- AgencyOS: Enterprise Multi-Tenant PostgreSQL Schema with Supabase Auth & RLS
-- Migration: 20250101000000_agencyos_schema.sql
-- ========================================================================

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 2. ENUMS
DO $$ BEGIN
  CREATE TYPE user_role AS ENUM (
    'owner',
    'admin',
    'project_manager',
    'specialist',
    'client_viewer'
  );
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE credential_category AS ENUM (
    'api_key',
    'oauth_token',
    'admin_login',
    'ad_account',
    'database',
    'ssh_key'
  );
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE client_status AS ENUM (
    'active',
    'onboarding',
    'paused',
    'churned'
  );
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE member_status AS ENUM (
    'active',
    'onboarding',
    'offboarding',
    'offboarded'
  );
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- 3. ORGANIZATIONS (Multi-Tenant Root)
CREATE TABLE IF NOT EXISTS organizations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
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
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  org_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  full_name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  role user_role DEFAULT 'specialist',
  title VARCHAR(150),
  department VARCHAR(100) DEFAULT 'Engineering',
  status member_status DEFAULT 'active',
  avatar_url TEXT,
  two_factor_enabled BOOLEAN DEFAULT true,
  active_sessions_count INT DEFAULT 1,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  last_active_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. ORGANIZATION_MEMBERS (Explicit tenant membership & role auditing)
CREATE TABLE IF NOT EXISTS organization_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  role user_role NOT NULL DEFAULT 'specialist',
  invited_by UUID REFERENCES profiles(id),
  joined_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT unique_org_user UNIQUE (org_id, user_id)
);

-- 6. CLIENTS
CREATE TABLE IF NOT EXISTS clients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  industry VARCHAR(100),
  tier VARCHAR(50) DEFAULT 'Growth',
  status client_status DEFAULT 'active',
  mrr_usd NUMERIC(10, 2) DEFAULT 0.00,
  primary_contact_name VARCHAR(255),
  primary_contact_email VARCHAR(255),
  primary_contact_title VARCHAR(150),
  website TEXT,
  health_score INT DEFAULT 95 CHECK (health_score >= 0 AND health_score <= 100),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. CLIENT SQUAD ASSIGNMENTS (Many-to-Many)
CREATE TABLE IF NOT EXISTS client_members (
  client_id UUID REFERENCES clients(id) ON DELETE CASCADE,
  profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  assigned_at TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (client_id, profile_id)
);

-- 8. PROJECTS & DELIVERABLES
CREATE TABLE IF NOT EXISTS projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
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
  lead_name VARCHAR(255),
  tags TEXT[] DEFAULT ARRAY[]::TEXT[],
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. PROJECT_MEMBERS (Explicit squad assignments on projects)
CREATE TABLE IF NOT EXISTS project_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  role_in_project VARCHAR(100) DEFAULT 'contributor',
  assigned_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT unique_project_member UNIQUE (project_id, profile_id)
);

-- 10. CLIENT-SIDE ENCRYPTED CREDENTIAL VAULT
-- Raw secrets NEVER reach the database or server.
-- Database holds ONLY AES-GCM 256-bit ciphertext, 96-bit random IV, and 128-bit PBKDF2 salt.
CREATE TABLE IF NOT EXISTS vault_credentials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  client_id UUID REFERENCES clients(id) ON DELETE SET NULL,
  client_name VARCHAR(255),
  title VARCHAR(255) NOT NULL,
  category credential_category NOT NULL,
  environment VARCHAR(50) DEFAULT 'production',
  username_or_key_id VARCHAR(255),
  encrypted_secret TEXT NOT NULL, -- Base64 AES-GCM ciphertext
  iv VARCHAR(64) NOT NULL,        -- Base64 random 12-byte IV
  salt VARCHAR(64) NOT NULL,      -- Base64 random 16-byte PBKDF2 salt
  rotation_cadence_days INT DEFAULT 90,
  last_rotated_at TIMESTAMPTZ DEFAULT NOW(),
  expires_at TIMESTAMPTZ,
  allowed_roles user_role[] DEFAULT ARRAY['owner'::user_role, 'admin'::user_role, 'project_manager'::user_role],
  notes TEXT,
  last_accessed_user VARCHAR(255),
  last_accessed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 11. AUDIT_EVENTS & AUDIT_LOGS (Immutable Append-Only Audit Trail)
CREATE TABLE IF NOT EXISTS audit_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  actor_id UUID REFERENCES profiles(id),
  actor_name VARCHAR(255) NOT NULL,
  actor_email VARCHAR(255) NOT NULL,
  actor_role user_role NOT NULL,
  action VARCHAR(100) NOT NULL,
  category VARCHAR(50) NOT NULL,
  target_resource VARCHAR(255) NOT NULL,
  ip_address VARCHAR(45) NOT NULL,
  status VARCHAR(30) DEFAULT 'success',
  integrity_hash VARCHAR(64) NOT NULL, -- SHA-256 tamper-evident verification hash
  metadata JSONB DEFAULT '{}'::JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Backward-compatibility table / alias for audit_logs
CREATE TABLE IF NOT EXISTS audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  actor_id UUID REFERENCES profiles(id),
  actor_name VARCHAR(255) NOT NULL,
  actor_email VARCHAR(255) NOT NULL,
  actor_role user_role NOT NULL,
  action VARCHAR(100) NOT NULL,
  category VARCHAR(50) NOT NULL,
  target_resource VARCHAR(255) NOT NULL,
  ip_address VARCHAR(45) NOT NULL,
  status VARCHAR(30) DEFAULT 'success',
  integrity_hash VARCHAR(64) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 12. OFFBOARDING & ACCESS REVOCATION AUDIT TRAILS
CREATE TABLE IF NOT EXISTS offboarding_audits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  target_profile_id UUID NOT NULL REFERENCES profiles(id),
  target_name VARCHAR(255) NOT NULL,
  target_email VARCHAR(255) NOT NULL,
  initiated_by UUID NOT NULL REFERENCES profiles(id),
  initiated_by_name VARCHAR(255) NOT NULL,
  initiated_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ,
  status VARCHAR(30) DEFAULT 'in_progress',
  checklist_json JSONB NOT NULL,
  certificate_id VARCHAR(100) UNIQUE NOT NULL,
  digital_signature VARCHAR(128) NOT NULL
);

-- 13. AUTOMATED WORKFLOWS
CREATE TABLE IF NOT EXISTS workflows (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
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

-- 14. PERFORMANCE INDEXES
CREATE INDEX IF NOT EXISTS idx_profiles_org_id ON profiles(org_id);
CREATE INDEX IF NOT EXISTS idx_org_members_org_user ON organization_members(org_id, user_id);
CREATE INDEX IF NOT EXISTS idx_clients_org_id ON clients(org_id);
CREATE INDEX IF NOT EXISTS idx_projects_org_client ON projects(org_id, client_id);
CREATE INDEX IF NOT EXISTS idx_project_members_proj_prof ON project_members(project_id, profile_id);
CREATE INDEX IF NOT EXISTS idx_vault_credentials_org_client ON vault_credentials(org_id, client_id);
CREATE INDEX IF NOT EXISTS idx_audit_events_org_timestamp ON audit_events(org_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_org_timestamp ON audit_logs(org_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_offboarding_audits_org ON offboarding_audits(org_id);

-- 15. SECURITY HELPER FUNCTIONS
CREATE OR REPLACE FUNCTION get_current_org_id()
RETURNS UUID AS $$
  SELECT org_id FROM public.profiles WHERE id = auth.uid() LIMIT 1;
$$ LANGUAGE sql STABLE SECURITY DEFINER;

CREATE OR REPLACE FUNCTION get_current_user_role()
RETURNS user_role AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid() LIMIT 1;
$$ LANGUAGE sql STABLE SECURITY DEFINER;

CREATE OR REPLACE FUNCTION is_admin_or_owner()
RETURNS BOOLEAN AS $$
  SELECT COALESCE(
    (SELECT role IN ('owner', 'admin') FROM public.profiles WHERE id = auth.uid() LIMIT 1),
    false
  );
$$ LANGUAGE sql STABLE SECURITY DEFINER;

-- 16. ROW LEVEL SECURITY (RLS) POLICIES
ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE organization_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE client_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE vault_credentials ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE offboarding_audits ENABLE ROW LEVEL SECURITY;
ALTER TABLE workflows ENABLE ROW LEVEL SECURITY;

-- Organizations Policy: Users can only see their own organization
CREATE POLICY "org_read_own" ON organizations
  FOR SELECT USING (id = get_current_org_id());

CREATE POLICY "org_update_admin" ON organizations
  FOR UPDATE USING (id = get_current_org_id() AND is_admin_or_owner());

-- Profiles Policy: Users can read members of their org; owners/admins can update
-- CRITICAL SECURITY: Users CANNOT update their own 'role' field (prevents privilege escalation)
CREATE POLICY "profiles_read_org" ON profiles
  FOR SELECT USING (org_id = get_current_org_id());

CREATE POLICY "profiles_update_policy" ON profiles
  FOR UPDATE USING (
    -- Admin or Owner can update profiles in their org
    (org_id = get_current_org_id() AND is_admin_or_owner())
    OR
    -- Regular users can only update non-role fields of their own profile
    (id = auth.uid())
  ) WITH CHECK (
    -- If self-updating, role must remain unchanged
    (id = auth.uid() AND role = get_current_user_role())
    OR
    (is_admin_or_owner())
  );

-- Organization Members Policy: Tenant scoped, only Owner/Admin can alter membership
CREATE POLICY "org_members_read_org" ON organization_members
  FOR SELECT USING (org_id = get_current_org_id());

CREATE POLICY "org_members_write_admin" ON organization_members
  FOR ALL USING (org_id = get_current_org_id() AND is_admin_or_owner());

-- Clients Policy: Scoped to user org
CREATE POLICY "clients_read_org" ON clients
  FOR SELECT USING (org_id = get_current_org_id());

CREATE POLICY "clients_write_admin" ON clients
  FOR ALL USING (org_id = get_current_org_id() AND is_admin_or_owner());

-- Projects Policy: Scoped to user org
CREATE POLICY "projects_read_org" ON projects
  FOR SELECT USING (org_id = get_current_org_id());

CREATE POLICY "projects_write_org" ON projects
  FOR ALL USING (org_id = get_current_org_id());

-- Project Members Policy
CREATE POLICY "project_members_read_org" ON project_members
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM projects p WHERE p.id = project_members.project_id AND p.org_id = get_current_org_id())
  );

CREATE POLICY "project_members_write_admin" ON project_members
  FOR ALL USING (
    EXISTS (SELECT 1 FROM projects p WHERE p.id = project_members.project_id AND p.org_id = get_current_org_id())
    AND is_admin_or_owner()
  );

-- Vault Credentials Policy: Scoped to org + role-based clearance
CREATE POLICY "vault_read_authorized" ON vault_credentials
  FOR SELECT USING (
    org_id = get_current_org_id() AND (
      is_admin_or_owner() OR
      (get_current_user_role() = ANY(allowed_roles))
    )
  );

CREATE POLICY "vault_insert_authorized" ON vault_credentials
  FOR INSERT WITH CHECK (
    org_id = get_current_org_id() AND is_admin_or_owner()
  );

CREATE POLICY "vault_update_authorized" ON vault_credentials
  FOR UPDATE USING (
    org_id = get_current_org_id() AND is_admin_or_owner()
  );

CREATE POLICY "vault_delete_authorized" ON vault_credentials
  FOR DELETE USING (
    org_id = get_current_org_id() AND is_admin_or_owner()
  );

-- Audit Events & Logs Policy: Append-only within org (Strictly NO UPDATE or DELETE)
CREATE POLICY "audit_events_read_org" ON audit_events
  FOR SELECT USING (org_id = get_current_org_id());

CREATE POLICY "audit_events_insert_org" ON audit_events
  FOR INSERT WITH CHECK (org_id = get_current_org_id());

CREATE POLICY "audit_logs_read_org" ON audit_logs
  FOR SELECT USING (org_id = get_current_org_id());

CREATE POLICY "audit_logs_insert_org" ON audit_logs
  FOR INSERT WITH CHECK (org_id = get_current_org_id());

-- Offboarding Audits Policy
CREATE POLICY "offboarding_read_org" ON offboarding_audits
  FOR SELECT USING (org_id = get_current_org_id());

CREATE POLICY "offboarding_write_admin" ON offboarding_audits
  FOR ALL USING (org_id = get_current_org_id() AND is_admin_or_owner());

-- Workflows Policy
CREATE POLICY "workflows_all_org" ON workflows
  FOR ALL USING (org_id = get_current_org_id());

-- 17. AUTH TRIGGER: Automatically provision Organization, Profile, and Membership on sign-up
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
DECLARE
  new_org_id UUID;
  company_name TEXT;
BEGIN
  company_name := COALESCE(new.raw_user_meta_data->>'company_name', split_part(new.email, '@', 1) || ' Agency');
  
  -- 1. Create Organization
  INSERT INTO public.organizations (name, slug, billing_email)
  VALUES (
    company_name,
    lower(regexp_replace(company_name, '[^a-zA-Z0-9]+', '-', 'g')) || '-' || substring(new.id::text, 1, 6),
    new.email
  )
  RETURNING id INTO new_org_id;

  -- 2. Create User Profile
  INSERT INTO public.profiles (
    id,
    org_id,
    full_name,
    email,
    role,
    title,
    department
  ) VALUES (
    new.id,
    new_org_id,
    COALESCE(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    new.email,
    'owner',
    'Agency Founder / Managing Director',
    'Leadership'
  );

  -- 3. Create Organization Member Record
  INSERT INTO public.organization_members (
    org_id,
    user_id,
    role
  ) VALUES (
    new_org_id,
    new.id,
    'owner'
  );

  -- 4. Initial Audit Event
  INSERT INTO public.audit_events (
    org_id,
    actor_id,
    actor_name,
    actor_email,
    actor_role,
    action,
    category,
    target_resource,
    ip_address,
    status,
    integrity_hash
  ) VALUES (
    new_org_id,
    new.id,
    COALESCE(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    new.email,
    'owner',
    'ORGANIZATION_INITIALIZED',
    'auth',
    company_name,
    '127.0.0.1',
    'success',
    encode(digest('ORGANIZATION_INITIALIZED_' || new.id::text, 'sha256'), 'hex')
  );

  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Bind trigger to auth.users table
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
