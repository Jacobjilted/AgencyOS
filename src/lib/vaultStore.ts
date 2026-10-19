import { VaultCredential, UserRole } from '../types';
import { encryptSecret } from './crypto';

export interface DemoCredentialTemplate {
  id: string;
  client_id: string;
  client_name: string;
  title: string;
  category: VaultCredential['category'];
  environment: 'production' | 'staging' | 'sandbox';
  username_or_key_id: string;
  plainSecret: string;
  rotation_cadence_days: number;
  last_rotated_days_ago: number;
  expires_in_days: number;
  allowed_roles: UserRole[];
  notes: string;
}

// Explicit demonstration templates — clearly labeled non-sensitive mock placeholders
export const DEMO_CREDENTIAL_TEMPLATES: DemoCredentialTemplate[] = [
  {
    id: 'cred_stripe_demo',
    client_id: 'client_stripe_partner',
    client_name: 'Stripe Global Ecosystem',
    title: 'Stripe API Restricted Secret (Demonstration)',
    category: 'api_key',
    environment: 'production',
    username_or_key_id: 'demo_stripe_key_placeholder',
    plainSecret: 'DEMO_STRIPE_SECRET_NOT_A_REAL_KEY_12345',
    rotation_cadence_days: 90,
    last_rotated_days_ago: 22,
    expires_in_days: 68,
    allowed_roles: ['owner', 'admin', 'project_manager'],
    notes: 'Demonstration placeholder. Never enter real production credentials in this prototype.',
  },
  {
    id: 'cred_shopify_demo',
    client_id: 'client_shopify_plus',
    client_name: 'Nordic Velocity Commerce',
    title: 'Shopify Admin API Token (Demonstration)',
    category: 'oauth_token',
    environment: 'production',
    username_or_key_id: 'demo_shopify_token_placeholder',
    plainSecret: 'DEMO_SHOPIFY_TOKEN_NOT_A_REAL_SECRET_67890',
    rotation_cadence_days: 60,
    last_rotated_days_ago: 49,
    expires_in_days: 11, // Simulated expiring soon
    allowed_roles: ['owner', 'admin', 'project_manager'],
    notes: 'Demonstration placeholder for testing scheduled rotation workflows.',
  },
  {
    id: 'cred_meta_demo',
    client_id: 'client_shopify_plus',
    client_name: 'Nordic Velocity Commerce',
    title: 'Meta Graph API User Token (Demonstration)',
    category: 'ad_account',
    environment: 'production',
    username_or_key_id: 'demo_meta_user_placeholder',
    plainSecret: 'DEMO_META_TOKEN_NOT_A_REAL_SECRET_ABCDE',
    rotation_cadence_days: 60,
    last_rotated_days_ago: 53,
    expires_in_days: 7, // Simulated urgent warning
    allowed_roles: ['owner', 'admin', 'project_manager', 'specialist'],
    notes: 'Demonstration placeholder for ad account token lifecycle simulation.',
  },
  {
    id: 'cred_arc_robotics_db_demo',
    client_id: 'client_arc_robotics',
    client_name: 'Arc Autonomous Robotics',
    title: 'PostgreSQL Telemetry URI (Demonstration)',
    category: 'database',
    environment: 'production',
    username_or_key_id: 'demo_db_user_placeholder',
    plainSecret: 'postgresql://demo_user:DEMO_NOT_REAL_PASSWORD@127.0.0.1:5432/demo_fleet',
    rotation_cadence_days: 90,
    last_rotated_days_ago: 15,
    expires_in_days: 75,
    allowed_roles: ['owner', 'admin'],
    notes: 'Demonstration connection string format for prototype testing.',
  },
  {
    id: 'cred_hyperion_aws_demo',
    client_id: 'client_hyperion',
    client_name: 'Hyperion Logistics Cloud',
    title: 'AWS Deployer Key (Demonstration)',
    category: 'api_key',
    environment: 'staging',
    username_or_key_id: 'demo_aws_access_key_placeholder',
    plainSecret: 'DEMO_AWS_SECRET_NOT_A_REAL_KEY_FGHIJ',
    rotation_cadence_days: 30,
    last_rotated_days_ago: 28,
    expires_in_days: 2, // Simulated rotation alert
    allowed_roles: ['owner', 'admin', 'project_manager'],
    notes: 'Demonstration key assigned to offboarding simulation workflow.',
  },
  {
    id: 'cred_zenflow_ssh_demo',
    client_id: 'client_zenflow',
    client_name: 'ZenFlow B2B SaaS',
    title: 'Bastion Host SSH Key (Demonstration)',
    category: 'ssh_key',
    environment: 'production',
    username_or_key_id: 'demo_bastion_user_placeholder',
    plainSecret: 'DEMO_SSH_KEY_DATA_NOT_A_REAL_PRIVATE_KEY_KLMNO',
    rotation_cadence_days: 180,
    last_rotated_days_ago: 30,
    expires_in_days: 150,
    allowed_roles: ['owner', 'admin'],
    notes: 'Demonstration SSH placeholder for infrastructure access testing.',
  },
];

// Explicit initialization helper requiring user-provided passphrase
export async function createDemoEncryptedVault(userPassphrase: string): Promise<VaultCredential[]> {
  if (!userPassphrase || userPassphrase.trim().length < 8) {
    throw new Error('User passphrase must be at least 8 characters to initialize the demo vault.');
  }

  const credentials: VaultCredential[] = [];

  for (const template of DEMO_CREDENTIAL_TEMPLATES) {
    const { encryptedSecret, iv, salt } = await encryptSecret(template.plainSecret, userPassphrase);
    const now = new Date();
    const lastRotatedDate = new Date(now.getTime() - template.last_rotated_days_ago * 24 * 60 * 60 * 1000);
    const expiresDate = new Date(now.getTime() + template.expires_in_days * 24 * 60 * 60 * 1000);

    credentials.push({
      id: template.id,
      org_id: 'org_apex_vanguard',
      client_id: template.client_id,
      client_name: template.client_name,
      title: template.title,
      category: template.category,
      environment: template.environment,
      username_or_key_id: template.username_or_key_id,
      encrypted_secret: encryptedSecret,
      iv,
      salt,
      last_rotated: lastRotatedDate.toISOString().split('T')[0],
      expires_at: expiresDate.toISOString().split('T')[0],
      rotation_cadence_days: template.rotation_cadence_days,
      allowed_roles: template.allowed_roles,
      notes: template.notes,
    });
  }

  return credentials;
}
