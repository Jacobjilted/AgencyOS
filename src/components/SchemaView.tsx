import React, { useState } from 'react';
import { useAgency } from '../context/AgencyContext';
import {
  Database,
  Copy,
  Check,
  ShieldCheck,
  Layers,
  Lock,
  Server,
  Cloud,
  FileCode,
  ExternalLink,
} from 'lucide-react';
import { SUPABASE_POSTGRES_SCHEMA, SCHEMA_TABLES } from '../lib/schemaDefinition';

export const SchemaView: React.FC = () => {
  const { addToast } = useAgency();
  const [activeTab, setActiveTab] = useState<'tables' | 'sql' | 'architecture' | 'deployment'>('tables');
  const [copiedSql, setCopiedSql] = useState(false);

  const handleCopySql = async () => {
    try {
      await navigator.clipboard.writeText(SUPABASE_POSTGRES_SCHEMA);
      setCopiedSql(true);
      addToast('PostgreSQL / Supabase DDL SQL copied to clipboard.', 'success');
      setTimeout(() => setCopiedSql(false), 2500);
    } catch {
      addToast('Failed to copy SQL.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-[#E8E4DA]">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[#141413] flex items-center gap-2">
            <Database className="w-5 h-5 text-[#141413]" />
            <span>Database Design & PostgreSQL / Supabase Schema</span>
          </h1>
          <div className="flex items-center gap-2 text-xs text-[#5C5852] mt-1">
            <span>PostgreSQL 15+ & Supabase RLS</span>
            <span aria-hidden="true">·</span>
            <span>Client-Side Vault Encryption</span>
            <span aria-hidden="true">·</span>
            <span>Append-Only Tamper-Evident Ledger</span>
          </div>
        </div>

        {/* Tab Selector */}
        <div className="flex items-center gap-1 p-1 bg-white border border-[#E8E4DA] rounded-lg text-xs font-medium shadow-xs">
          <button
            onClick={() => setActiveTab('tables')}
            className={`px-3 py-1.5 rounded-md transition-colors ${
              activeTab === 'tables'
                ? 'bg-[#141413] text-[#FAF8F5] font-semibold shadow-xs'
                : 'text-[#5C5852] hover:text-[#141413]'
            }`}
          >
            Table Catalog ({SCHEMA_TABLES.length})
          </button>
          <button
            onClick={() => setActiveTab('sql')}
            className={`px-3 py-1.5 rounded-md transition-colors ${
              activeTab === 'sql'
                ? 'bg-[#141413] text-[#FAF8F5] font-semibold shadow-xs'
                : 'text-[#5C5852] hover:text-[#141413]'
            }`}
          >
            Complete DDL SQL
          </button>
          <button
            onClick={() => setActiveTab('architecture')}
            className={`px-3 py-1.5 rounded-md transition-colors ${
              activeTab === 'architecture'
                ? 'bg-[#141413] text-[#FAF8F5] font-semibold shadow-xs'
                : 'text-[#5C5852] hover:text-[#141413]'
            }`}
          >
            System Architecture
          </button>
          <button
            onClick={() => setActiveTab('deployment')}
            className={`px-3 py-1.5 rounded-md transition-colors ${
              activeTab === 'deployment'
                ? 'bg-[#141413] text-[#FAF8F5] font-semibold shadow-xs'
                : 'text-[#5C5852] hover:text-[#141413]'
            }`}
          >
            Free-Tier Deployment
          </button>
        </div>
      </div>

      {/* Tab 1: Table Catalog */}
      {activeTab === 'tables' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {SCHEMA_TABLES.map((t) => (
            <div
              key={t.name}
              className="p-5 bg-white border border-[#E8E4DA] rounded-xl space-y-3.5 hover:border-[#D6D0C4] transition-colors shadow-xs"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Database className="w-4 h-4 text-[#141413] shrink-0" />
                  <span className="font-mono text-sm font-bold text-[#141413] select-all">{t.name}</span>
                </div>
                <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-[#FAF8F5] text-[#57534E] border border-[#E8E4DA] font-semibold">
                  {t.category}
                </span>
              </div>

              <p className="text-xs text-[#57534E] leading-relaxed">{t.description}</p>

              <div className="p-3 bg-[#FAF8F5] border border-[#E8E4DA] rounded-lg space-y-1.5 text-[11px] font-mono">
                <div className="flex items-center justify-between text-[#78716C]">
                  <span>Primary Key:</span>
                  <span className="text-[#141413] font-semibold">{t.primaryKey}</span>
                </div>
                <div className="flex items-center justify-between text-[#78716C]">
                  <span>Columns Count:</span>
                  <span className="text-[#141413] font-bold tabular-nums">{t.columnsCount} columns</span>
                </div>
              </div>

              <div className="p-3 bg-[#FBF9F5] border border-[#E8E4DA] rounded-lg text-[11px] text-[#57534E] leading-relaxed">
                <span className="font-bold text-[#141413]">Security & RLS Rule:</span> {t.securityRule}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tab 2: SQL DDL */}
      {activeTab === 'sql' && (
        <div className="bg-white border border-[#E8E4DA] rounded-xl overflow-hidden space-y-3 p-5 shadow-xs">
          <div className="flex items-center justify-between pb-3 border-b border-[#E8E4DA]">
            <div>
              <h3 className="text-sm font-bold text-[#141413]">Full Supabase & PostgreSQL Migration Script</h3>
              <p className="text-xs text-[#78716C]">
                Ready to execute directly inside the Supabase SQL Editor or via psql CLI.
              </p>
            </div>

            <button
              onClick={handleCopySql}
              className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-[#141413] hover:bg-[#292524] rounded-lg transition-colors shadow-xs"
            >
              {copiedSql ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedSql ? 'Copied to Clipboard' : 'Copy SQL Script'}</span>
            </button>
          </div>

          <pre className="p-5 bg-[#141413] border border-[#292524] rounded-lg text-[#FAF8F5] font-mono text-xs overflow-x-auto max-h-[550px] leading-relaxed selection:bg-[#FAF8F5] selection:text-[#141413]">
            {SUPABASE_POSTGRES_SCHEMA}
          </pre>
        </div>
      )}

      {/* Tab 3: System Architecture */}
      {activeTab === 'architecture' && (
        <div className="space-y-4">
          <div className="p-5 bg-white border border-[#E8E4DA] rounded-xl space-y-3.5 shadow-xs">
            <h3 className="text-sm font-bold text-[#141413] flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-700" />
              <span>Client-Side Credential Vault Architecture</span>
            </h3>
            <p className="text-xs text-[#57534E] leading-relaxed">
              AgencyOS demonstrates a client-side encryption boundary. Client credentials (Stripe secret keys, Meta tokens, AWS access keys) are encrypted locally using Web Crypto PBKDF2 + AES-GCM before transmission.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs pt-2">
              <div className="p-3.5 bg-[#FAF8F5] border border-[#E8E4DA] rounded-lg space-y-1.5">
                <div className="font-bold text-[#141413]">1. Client-Side Key Derivation</div>
                <p className="text-[#5C5852] leading-relaxed text-[11px]">
                  User enters Master Passphrase. Browser derives 256-bit AES-GCM encryption key using Web Crypto PBKDF2 with 100,000 iterations and SHA-256.
                </p>
              </div>

              <div className="p-3.5 bg-[#FAF8F5] border border-[#E8E4DA] rounded-lg space-y-1.5">
                <div className="font-bold text-[#141413]">2. AES-GCM 256-bit Encryption</div>
                <p className="text-[#5C5852] leading-relaxed text-[11px]">
                  Raw secrets are encrypted with a 96-bit random IV and authentication tag. Only ciphertext, IV, and salt are stored in the PostgreSQL database.
                </p>
              </div>

              <div className="p-3.5 bg-[#FAF8F5] border border-[#E8E4DA] rounded-lg space-y-1.5">
                <div className="font-bold text-[#141413]">3. Ephemeral In-Memory Decryption</div>
                <p className="text-[#5C5852] leading-relaxed text-[11px]">
                  When a credential is intentionally revealed, it decrypts locally in browser memory and auto-purges after 30 seconds with an internal audit entry.
                </p>
              </div>
            </div>
          </div>

          <div className="p-5 bg-white border border-[#E8E4DA] rounded-xl space-y-3.5 shadow-xs">
            <h3 className="text-sm font-bold text-[#141413] flex items-center gap-2">
              <Lock className="w-4 h-4 text-rose-700" />
              <span>Simulated Access Revocation Pipeline</span>
            </h3>
            <p className="text-xs text-[#57534E] leading-relaxed">
              When a team member or contractor offboards, the revocation pipeline executes a simulated 5-step revocation across identity, version control, communications, workspace, and exposed credentials, producing an exportable Internal Access Event Report (Simulation only).
            </p>
          </div>
        </div>
      )}

      {/* Tab 4: Free-Tier Deployment Guidance */}
      {activeTab === 'deployment' && (
        <div className="space-y-4">
          <div className="p-5 bg-white border border-[#E8E4DA] rounded-xl space-y-3.5 shadow-xs">
            <h3 className="text-sm font-bold text-[#141413] flex items-center gap-2">
              <Cloud className="w-4 h-4 text-[#141413]" />
              <span>Free-Tier Deployment Blueprint</span>
            </h3>
            <p className="text-xs text-[#57534E] leading-relaxed">
              AgencyOS can be deployed completely on production-grade generous free tiers:
            </p>

            <div className="space-y-3 pt-2 text-xs">
              <div className="p-4 bg-[#FAF8F5] border border-[#E8E4DA] rounded-lg space-y-1">
                <div className="font-bold text-[#141413] flex items-center justify-between">
                  <span>1. Supabase (Free Tier)</span>
                  <span className="font-mono text-emerald-800 text-[11px] font-bold">$0 / month</span>
                </div>
                <p className="text-[#5C5852] leading-relaxed text-[11px]">
                  Provides 500MB PostgreSQL 15 database, built-in Authentication with JWT, Row Level Security (RLS), and up to 50,000 monthly active users.
                </p>
              </div>

              <div className="p-4 bg-[#FAF8F5] border border-[#E8E4DA] rounded-lg space-y-1">
                <div className="font-bold text-[#141413] flex items-center justify-between">
                  <span>2. Google AI Studio / Gemini API (Free Tier)</span>
                  <span className="font-mono text-emerald-800 text-[11px] font-bold">$0 / month</span>
                </div>
                <p className="text-[#5C5852] leading-relaxed text-[11px]">
                  Free tier provides up to 15 RPM (Requests Per Minute) for Gemini 3.8 Flash, powering the Agency Operations AI Copilot without credit card requirements.
                </p>
              </div>

              <div className="p-4 bg-[#FAF8F5] border border-[#E8E4DA] rounded-lg space-y-1">
                <div className="font-bold text-[#141413] flex items-center justify-between">
                  <span>3. GitHub & Vercel / Cloud Run</span>
                  <span className="font-mono text-emerald-800 text-[11px] font-bold">$0 / month</span>
                </div>
                <p className="text-[#5C5852] leading-relaxed text-[11px]">
                  Host frontend on Vercel or full-stack container on Google Cloud Run with generous free monthly invocation tiers.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
