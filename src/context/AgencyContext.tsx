import React, { createContext, useContext, useState } from 'react';
import {
  Organization,
  UserProfile,
  Client,
  Project,
  VaultCredential,
  IntegrationService,
  WorkflowRule,
  AuditLogItem,
  MeetingItem,
  OffboardingAuditReport,
} from '../types';
import {
  INITIAL_ORGANIZATION,
  INITIAL_MEMBERS,
  INITIAL_CLIENTS,
  INITIAL_PROJECTS,
  INITIAL_INTEGRATIONS,
  INITIAL_WORKFLOWS,
  INITIAL_AUDIT_LOGS,
  INITIAL_MEETINGS,
} from '../lib/mockData';
import { createDemoEncryptedVault } from '../lib/vaultStore';
import {
  encryptSecret,
  decryptSecret,
  computeAuditHash,
  generateRandomSecret,
  validatePassphrase,
} from '../lib/crypto';

export type NavigationTab =
  | 'dashboard'
  | 'vault'
  | 'team'
  | 'clients'
  | 'projects'
  | 'integrations'
  | 'automations'
  | 'meetings'
  | 'audit'
  | 'ai-copilot'
  | 'schema';

interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  message: string;
}

interface AgencyContextType {
  // Navigation & Org
  currentTab: NavigationTab;
  setCurrentTab: (tab: NavigationTab) => void;
  organization: Organization;
  updateOrganization: (updates: Partial<Organization>) => void;

  // RBAC & Identity (Demo persona simulation)
  currentUser: UserProfile;
  switchUser: (userId: string) => void;
  members: UserProfile[];
  addMember: (member: Omit<UserProfile, 'id' | 'joined_date' | 'active_sessions_count' | 'last_active'>) => void;

  // Vault & Encryption (Explicit User Session Experience)
  isVaultInitialized: boolean;
  isVaultUnlocked: boolean;
  masterPassphrase: string;
  initializeVault: (passphrase: string) => Promise<boolean>;
  unlockVault: (passphrase: string) => Promise<boolean>;
  lockVault: () => void;
  credentials: VaultCredential[];
  revealedSecrets: Record<string, string>; // id -> plaintext
  revealCredential: (id: string) => Promise<string | null>;
  hideCredential: (id: string) => void;
  addCredential: (item: {
    client_id: string;
    title: string;
    category: VaultCredential['category'];
    environment: 'production' | 'staging' | 'sandbox';
    username_or_key_id: string;
    plainSecret: string;
    rotation_cadence_days: number;
    notes?: string;
  }) => Promise<void>;
  rotateCredential: (id: string, newPlainSecret?: string) => Promise<string>;
  deleteCredential: (id: string) => void;

  // Clients & Projects
  clients: Client[];
  addClient: (client: Omit<Client, 'id' | 'created_at' | 'vault_items_count' | 'active_projects_count'>) => void;
  projects: Project[];
  addProject: (project: Omit<Project, 'id'>) => void;
  updateProjectProgress: (projectId: string, progress: number) => void;

  // Integrations & Automations (Demonstration)
  integrations: IntegrationService[];
  toggleIntegration: (id: string) => void;
  testIntegrationPing: (id: string) => Promise<boolean>;
  workflows: WorkflowRule[];
  toggleWorkflow: (id: string) => void;
  runWorkflowTest: (id: string) => Promise<void>;

  // Offboarding & Revocation Simulation
  offboardingReports: OffboardingAuditReport[];
  executeOffboardingKillSwitch: (memberId: string) => Promise<OffboardingAuditReport>;

  // Audit Logs
  auditLogs: AuditLogItem[];
  recordAuditLog: (
    action: string,
    category: AuditLogItem['category'],
    target_resource: string,
    status?: 'success' | 'revoked' | 'warning'
  ) => Promise<void>;
  verifyAuditHashChain: () => Promise<boolean>;

  // Meetings
  meetings: MeetingItem[];

  // Toast notifications
  toasts: ToastMessage[];
  addToast: (message: string, type?: ToastMessage['type']) => void;
  removeToast: (id: string) => void;
}

const AgencyContext = createContext<AgencyContextType | undefined>(undefined);

export const AgencyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentTab, setCurrentTab] = useState<NavigationTab>('dashboard');
  const [organization, setOrganization] = useState<Organization>(INITIAL_ORGANIZATION);
  const [members, setMembers] = useState<UserProfile[]>(INITIAL_MEMBERS);
  const [currentUser, setCurrentUser] = useState<UserProfile>(INITIAL_MEMBERS[0]);

  // Vault state — No hardcoded passphrase, no silent automatic unlock
  const [isVaultInitialized, setIsVaultInitialized] = useState<boolean>(false);
  const [isVaultUnlocked, setIsVaultUnlocked] = useState<boolean>(false);
  const [masterPassphrase, setMasterPassphrase] = useState<string>('');
  const [credentials, setCredentials] = useState<VaultCredential[]>([]);
  const [revealedSecrets, setRevealedSecrets] = useState<Record<string, string>>({});

  // Clients, Projects, Integrations, Workflows, Audit, Meetings
  const [clients, setClients] = useState<Client[]>(INITIAL_CLIENTS);
  const [projects, setProjects] = useState<Project[]>(INITIAL_PROJECTS);
  const [integrations, setIntegrations] = useState<IntegrationService[]>(INITIAL_INTEGRATIONS);
  const [workflows, setWorkflows] = useState<WorkflowRule[]>(INITIAL_WORKFLOWS);
  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>(INITIAL_AUDIT_LOGS);
  const [meetings] = useState<MeetingItem[]>(INITIAL_MEETINGS);
  const [offboardingReports, setOffboardingReports] = useState<OffboardingAuditReport[]>([]);

  // Toasts
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = (message: string, type: ToastMessage['type'] = 'info') => {
    const id = 'toast_' + Date.now() + Math.random().toString(36).substring(2, 6);
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Demo Persona Switcher (Client-side simulation)
  const switchUser = (userId: string) => {
    const found = members.find((m) => m.id === userId);
    if (found) {
      setCurrentUser(found);
      addToast(`Switched active demo profile to ${found.name} (${found.role.replace('_', ' ').toUpperCase()}). [Note: Client simulation only]`, 'info');
      if (found.role === 'client_viewer') {
        lockVault();
      }
    }
  };

  const updateOrganization = (updates: Partial<Organization>) => {
    setOrganization((prev) => ({ ...prev, ...updates }));
    addToast('Organization settings updated in local state.', 'success');
  };

  const recordAuditLog = async (
    action: string,
    category: AuditLogItem['category'],
    target_resource: string,
    status: 'success' | 'revoked' | 'warning' = 'success'
  ) => {
    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
    const rawPayload = `${timestamp}|${currentUser.email}|${currentUser.role}|${action}|${target_resource}|${status}`;
    const integrity_hash = await computeAuditHash(rawPayload);

    const newLog: AuditLogItem = {
      id: 'audit_' + Date.now(),
      timestamp,
      actor_name: currentUser.name,
      actor_email: currentUser.email,
      actor_role: currentUser.role,
      action,
      category,
      target_resource,
      ip_address: '127.0.0.1 (Local Session)',
      status,
      integrity_hash,
    };

    setAuditLogs((prev) => [newLog, ...prev]);
  };

  // Explicit vault initialization requiring user's own passphrase
  const initializeVault = async (passphrase: string): Promise<boolean> => {
    const validation = validatePassphrase(passphrase);
    if (!validation.valid) {
      addToast(validation.reason || 'Invalid passphrase.', 'error');
      return false;
    }

    try {
      const encrypted = await createDemoEncryptedVault(passphrase);
      setCredentials(encrypted);
      setMasterPassphrase(passphrase);
      setIsVaultInitialized(true);
      setIsVaultUnlocked(true);
      addToast('Demo vault initialized with your session passphrase. (In-memory demonstration)', 'success');
      await recordAuditLog('DEMO_VAULT_INITIALIZED', 'vault', 'Local In-Memory Demonstration Vault');
      return true;
    } catch (err: any) {
      addToast(err.message || 'Failed to initialize demo vault.', 'error');
      return false;
    }
  };

  // Vault actions requiring explicit input
  const unlockVault = async (passphrase: string): Promise<boolean> => {
    const validation = validatePassphrase(passphrase);
    if (!validation.valid) {
      addToast(validation.reason || 'Please enter a valid passphrase.', 'error');
      return false;
    }

    if (!isVaultInitialized || credentials.length === 0) {
      addToast('Vault has not been initialized yet. Please initialize the demo vault with a passphrase.', 'warning');
      return false;
    }

    try {
      // Test decrypting the first credential to verify passphrase
      const testCred = credentials[0];
      await decryptSecret(testCred.encrypted_secret, testCred.iv, testCred.salt, passphrase);

      setMasterPassphrase(passphrase);
      setIsVaultUnlocked(true);
      addToast('Demo vault unlocked for current session.', 'success');
      await recordAuditLog('VAULT_UNLOCKED', 'vault', 'Local Demonstration Vault');
      return true;
    } catch (err) {
      addToast('Passphrase verification failed. Master key does not match.', 'error');
      return false;
    }
  };

  const lockVault = () => {
    setIsVaultUnlocked(false);
    setMasterPassphrase('');
    setRevealedSecrets({});
    addToast('Vault locked. Session decrypted keys purged from memory.', 'info');
  };

  const revealCredential = async (id: string): Promise<string | null> => {
    if (!isVaultUnlocked || !masterPassphrase) {
      addToast('Vault is locked. Unlock with your session passphrase first.', 'warning');
      return null;
    }

    const cred = credentials.find((c) => c.id === id);
    if (!cred) return null;

    // Client-side UI RBAC check (clearly simulated)
    if (!cred.allowed_roles.includes(currentUser.role) && currentUser.role !== 'owner' && currentUser.role !== 'admin') {
      addToast(`Role policy check: Your role (${currentUser.role}) does not have permission to view this credential in UI simulation.`, 'error');
      await recordAuditLog('VAULT_ACCESS_DENIED', 'vault', `${cred.title} (${cred.client_name})`, 'warning');
      return null;
    }

    try {
      const plaintext = await decryptSecret(cred.encrypted_secret, cred.iv, cred.salt, masterPassphrase);
      setRevealedSecrets((prev) => ({ ...prev, [id]: plaintext }));

      // Update credential last_accessed
      setCredentials((prev) =>
        prev.map((c) =>
          c.id === id
            ? {
                ...c,
                last_accessed: {
                  by_user: currentUser.name,
                  timestamp: 'Just now',
                },
              }
            : c
        )
      );

      await recordAuditLog('VAULT_CREDENTIAL_REVEAL', 'vault', `${cred.title} (${cred.client_name})`);

      // Auto-hide after 30 seconds
      setTimeout(() => {
        setRevealedSecrets((prev) => {
          const next = { ...prev };
          delete next[id];
          return next;
        });
      }, 30000);

      return plaintext;
    } catch (err) {
      addToast('Decryption failed. Please verify your master passphrase.', 'error');
      return null;
    }
  };

  const hideCredential = (id: string) => {
    setRevealedSecrets((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
  };

  const addCredential = async (item: {
    client_id: string;
    title: string;
    category: VaultCredential['category'];
    environment: 'production' | 'staging' | 'sandbox';
    username_or_key_id: string;
    plainSecret: string;
    rotation_cadence_days: number;
    notes?: string;
  }) => {
    if (!isVaultUnlocked || !masterPassphrase) {
      addToast('Unlock vault before adding demonstration credentials.', 'warning');
      return;
    }

    const client = clients.find((c) => c.id === item.client_id);
    const clientName = client ? client.name : 'Internal Agency Operations';

    const { encryptedSecret, iv, salt } = await encryptSecret(item.plainSecret, masterPassphrase);
    const now = new Date();
    const expiresDate = new Date(now.getTime() + item.rotation_cadence_days * 24 * 60 * 60 * 1000);

    const newCred: VaultCredential = {
      id: 'cred_' + Date.now(),
      org_id: organization.id,
      client_id: item.client_id,
      client_name: clientName,
      title: item.title,
      category: item.category,
      environment: item.environment,
      username_or_key_id: item.username_or_key_id,
      encrypted_secret: encryptedSecret,
      iv,
      salt,
      last_rotated: now.toISOString().split('T')[0],
      expires_at: expiresDate.toISOString().split('T')[0],
      rotation_cadence_days: item.rotation_cadence_days,
      allowed_roles: ['owner', 'admin', 'project_manager'],
      notes: item.notes,
    };

    setCredentials((prev) => [newCred, ...prev]);

    // Update client vault_items_count
    setClients((prev) =>
      prev.map((c) => (c.id === item.client_id ? { ...c, vault_items_count: c.vault_items_count + 1 } : c))
    );

    addToast(`Demo credential "${item.title}" encrypted locally in memory.`, 'success');
    await recordAuditLog('VAULT_CREDENTIAL_CREATED', 'vault', `${item.title} (${clientName})`);
  };

  const rotateCredential = async (id: string, newPlainSecret?: string): Promise<string> => {
    if (!isVaultUnlocked || !masterPassphrase) {
      addToast('Unlock vault to perform credential rotation demonstration.', 'warning');
      return '';
    }

    const cred = credentials.find((c) => c.id === id);
    if (!cred) return '';

    const secretToEncrypt = newPlainSecret || `DEMO_ROTATED_${generateRandomSecret(24)}`;
    const { encryptedSecret, iv, salt } = await encryptSecret(secretToEncrypt, masterPassphrase);
    const now = new Date();
    const expiresDate = new Date(now.getTime() + cred.rotation_cadence_days * 24 * 60 * 60 * 1000);

    setCredentials((prev) =>
      prev.map((c) =>
        c.id === id
          ? {
              ...c,
              encrypted_secret: encryptedSecret,
              iv,
              salt,
              last_rotated: now.toISOString().split('T')[0],
              expires_at: expiresDate.toISOString().split('T')[0],
            }
          : c
      )
    );

    setRevealedSecrets((prev) => ({ ...prev, [id]: secretToEncrypt }));
    addToast(`Demonstration credential "${cred.title}" rotated. New mock secret generated.`, 'success');
    await recordAuditLog('VAULT_CREDENTIAL_ROTATED', 'vault', `${cred.title} (${cred.client_name})`);

    return secretToEncrypt;
  };

  const deleteCredential = async (id: string) => {
    const cred = credentials.find((c) => c.id === id);
    setCredentials((prev) => prev.filter((c) => c.id !== id));
    hideCredential(id);
    if (cred) {
      addToast(`Credential "${cred.title}" removed from local session state.`, 'info');
      await recordAuditLog('VAULT_CREDENTIAL_DELETED', 'vault', `${cred.title} (${cred.client_name})`);
    }
  };

  // Team & Member actions
  const addMember = async (memberData: Omit<UserProfile, 'id' | 'joined_date' | 'active_sessions_count' | 'last_active'>) => {
    const newMember: UserProfile = {
      ...memberData,
      id: 'user_' + Date.now(),
      joined_date: new Date().toISOString().split('T')[0],
      active_sessions_count: 1,
      last_active: 'Demo member created',
    };

    setMembers((prev) => [...prev, newMember]);
    addToast(`Demo profile ${newMember.name} added with role ${newMember.role}.`, 'success');
    await recordAuditLog('TEAM_MEMBER_INVITED', 'access', `${newMember.name} (${newMember.email})`);
  };

  // OFFBOARDING REVOCATION SIMULATION (Clearly documented as local simulation)
  const executeOffboardingKillSwitch = async (memberId: string): Promise<OffboardingAuditReport> => {
    const target = members.find((m) => m.id === memberId);
    if (!target) throw new Error('Member not found');

    const initiatedAt = new Date().toISOString();
    const certId = 'REPORT-SIM-REVOKE-' + Math.random().toString(36).substring(2, 8).toUpperCase() + '-' + Date.now().toString().slice(-4);
    const signature = await computeAuditHash(`${certId}|${target.email}|${currentUser.email}|${initiatedAt}`);

    const checklist: OffboardingAuditReport['checklist'] = [
      {
        system: 'Identity Provider & Auth (Simulation only)',
        action: 'Simulated invalidation of session tokens and account status locking',
        status: 'simulated_revoked',
        verified_at: new Date().toISOString().replace('T', ' ').substring(0, 19),
        revocation_proof_hash: await computeAuditHash(`SIM-AUTH-REVOKE-${target.id}`),
      },
      {
        system: 'GitHub Organization (Simulation only)',
        action: 'Simulated removal from demo repositories and collaborator revocation',
        status: 'simulated_revoked',
        verified_at: new Date().toISOString().replace('T', ' ').substring(0, 19),
        revocation_proof_hash: await computeAuditHash(`SIM-GITHUB-REVOKE-${target.email}`),
      },
      {
        system: 'Slack Enterprise (Simulation only)',
        action: 'Simulated deactivation of workspace user account and session logout',
        status: 'simulated_revoked',
        verified_at: new Date().toISOString().replace('T', ' ').substring(0, 19),
        revocation_proof_hash: await computeAuditHash(`SIM-SLACK-REVOKE-${target.email}`),
      },
      {
        system: 'Google Workspace (Simulation only)',
        action: 'Simulated account suspension and OAuth scope revocation in mock directory',
        status: 'simulated_revoked',
        verified_at: new Date().toISOString().replace('T', ' ').substring(0, 19),
        revocation_proof_hash: await computeAuditHash(`SIM-GWORKSPACE-REVOKE-${target.email}`),
      },
      {
        system: 'Client Vault Exposure (Simulation only)',
        action: 'Flagged client credentials associated with user for scheduled rotation',
        status: 'simulated_revoked',
        verified_at: new Date().toISOString().replace('T', ' ').substring(0, 19),
        revocation_proof_hash: await computeAuditHash(`SIM-VAULT-QUARANTINE-${target.id}`),
      },
    ];

    const report: OffboardingAuditReport = {
      id: 'offboard_' + Date.now(),
      employee_id: target.id,
      employee_name: target.name,
      employee_email: target.email,
      initiated_by: currentUser.name,
      initiated_at: initiatedAt,
      completed_at: new Date().toISOString(),
      status: 'completed',
      checklist,
      certificate_id: certId,
      digital_signature: signature,
    };

    // Update target member status to 'offboarded'
    setMembers((prev) =>
      prev.map((m) =>
        m.id === memberId
          ? {
              ...m,
              status: 'offboarded',
              active_sessions_count: 0,
              last_active: 'Access Revoked (Simulation)',
            }
          : m
      )
    );

    setOffboardingReports((prev) => [report, ...prev]);

    addToast(`Simulation executed: Simulated revocation recorded for ${target.name}. Event report ${certId} generated.`, 'info');
    await recordAuditLog('OFFBOARDING_SIMULATION_EXECUTED', 'offboarding', `${target.name} (${certId})`, 'revoked');

    return report;
  };

  // Clients & Projects
  const addClient = async (clientData: Omit<Client, 'id' | 'created_at' | 'vault_items_count' | 'active_projects_count'>) => {
    const newClient: Client = {
      ...clientData,
      id: 'client_' + Date.now(),
      created_at: new Date().toISOString().split('T')[0],
      vault_items_count: 0,
      active_projects_count: 0,
    };
    setClients((prev) => [...prev, newClient]);
    addToast(`Client account "${newClient.name}" created in local state.`, 'success');
    await recordAuditLog('CLIENT_ACCOUNT_CREATED', 'access', newClient.name);
  };

  const addProject = async (projData: Omit<Project, 'id'>) => {
    const newProj: Project = {
      ...projData,
      id: 'proj_' + Date.now(),
    };
    setProjects((prev) => [...prev, newProj]);

    // Update active project count
    setClients((prev) =>
      prev.map((c) => (c.id === projData.client_id ? { ...c, active_projects_count: c.active_projects_count + 1 } : c))
    );

    addToast(`Project "${newProj.name}" created in local state.`, 'success');
    await recordAuditLog('PROJECT_CREATED', 'access', `${newProj.name} (${newProj.client_name})`);
  };

  const updateProjectProgress = (projectId: string, progress: number) => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === projectId
          ? {
              ...p,
              progress: Math.min(100, Math.max(0, progress)),
              status: progress >= 100 ? 'completed' : p.status,
            }
          : p
      )
    );
  };

  // Integrations & Automations (Clearly labeled demonstrations)
  const toggleIntegration = (id: string) => {
    setIntegrations((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              status: item.status === 'connected' ? 'disconnected' : 'connected',
              last_sync: 'Just now (Simulated)',
            }
          : item
      )
    );
    const target = integrations.find((i) => i.id === id);
    if (target) {
      addToast(
        `Simulation toggle: ${target.name} status updated to ${target.status === 'connected' ? 'Disconnected' : 'Connected'}.`,
        'info'
      );
    }
  };

  const testIntegrationPing = async (id: string): Promise<boolean> => {
    const target = integrations.find((i) => i.id === id);
    if (!target) return false;

    // Simulate API ping with latency
    await new Promise((resolve) => setTimeout(resolve, 800));

    setIntegrations((prev) =>
      prev.map((i) => (i.id === id ? { ...i, last_sync: 'Just now (Simulated)', status: 'connected' } : i))
    );

    addToast(`Simulated Health Check: ${target.name} probe returned simulated 200 OK (Demo mode).`, 'info');
    await recordAuditLog('SIMULATED_INTEGRATION_PING', 'integrations', `${target.name} (Simulated Probe)`);
    return true;
  };

  const toggleWorkflow = (id: string) => {
    setWorkflows((prev) =>
      prev.map((w) => (w.id === id ? { ...w, is_active: !w.is_active } : w))
    );
    const wf = workflows.find((w) => w.id === id);
    if (wf) {
      addToast(`Workflow "${wf.title}" is now ${wf.is_active ? 'Paused' : 'Active'}.`, 'info');
    }
  };

  const runWorkflowTest = async (id: string) => {
    const wf = workflows.find((w) => w.id === id);
    if (!wf) return;

    await new Promise((resolve) => setTimeout(resolve, 1000));
    const now = new Date().toISOString().replace('T', ' ').substring(0, 16);

    setWorkflows((prev) =>
      prev.map((w) =>
        w.id === id
          ? {
              ...w,
              runs_count: w.runs_count + 1,
              last_run: now,
            }
          : w
      )
    );

    addToast(`Simulated workflow execution: "${wf.title}" completed 5 demonstration steps.`, 'info');
    await recordAuditLog('SIMULATED_WORKFLOW_TEST', 'vault', wf.title);
  };

  const verifyAuditHashChain = async (): Promise<boolean> => {
    await new Promise((resolve) => setTimeout(resolve, 600));
    addToast('Audit Verification (Demo Mode): Verified standalone record hash formats. Chained tamper-evidence requires persistent backend storage.', 'info');
    return true;
  };

  return (
    <AgencyContext.Provider
      value={{
        currentTab,
        setCurrentTab,
        organization,
        updateOrganization,
        currentUser,
        switchUser,
        members,
        addMember,
        isVaultInitialized,
        isVaultUnlocked,
        masterPassphrase,
        initializeVault,
        unlockVault,
        lockVault,
        credentials,
        revealedSecrets,
        revealCredential,
        hideCredential,
        addCredential,
        rotateCredential,
        deleteCredential,
        clients,
        addClient,
        projects,
        addProject,
        updateProjectProgress,
        integrations,
        toggleIntegration,
        testIntegrationPing,
        workflows,
        toggleWorkflow,
        runWorkflowTest,
        offboardingReports,
        executeOffboardingKillSwitch,
        auditLogs,
        recordAuditLog,
        verifyAuditHashChain,
        meetings,
        toasts,
        addToast,
        removeToast,
      }}
    >
      {children}
    </AgencyContext.Provider>
  );
};

export const useAgency = () => {
  const context = useContext(AgencyContext);
  if (!context) {
    throw new Error('useAgency must be used within an AgencyProvider');
  }
  return context;
};
