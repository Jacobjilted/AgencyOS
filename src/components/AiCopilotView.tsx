import React, { useState } from 'react';
import { useAgency } from '../context/AgencyContext';
import { useAuth } from '../context/AuthContext';
import {
  Sparkles,
  Send,
  ShieldCheck,
  FileText,
  AlertTriangle,
  Lightbulb,
  CheckCircle2,
  RefreshCw,
  Copy,
  Check,
} from 'lucide-react';

interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  source?: string;
}

export const AiCopilotView: React.FC = () => {
  const { clients, projects, credentials, members, organization, addToast } = useAgency();
  const { session, authToken } = useAuth();

  const [inputQuery, setInputQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome_msg',
      sender: 'assistant',
      text: `Hello! I am **AgencyOS Copilot**, your AI Operations Director and Information Security Advisor.

I am connected to your agency's real-time operations telemetry:
- **Clients**: ${clients.length} active retainers ($${clients.reduce((acc, c) => acc + c.mrr, 0).toLocaleString()} MRR)
- **Vault**: ${credentials.length} encrypted demonstration keys in session memory
- **Team**: ${members.length} members across Leadership, Engineering, and Growth
- **Integrations**: Google Workspace, GitHub, Slack, Meta Ads, Figma, Stripe, AWS (Demonstration)

How can I assist your operations workflow today? Select a quick agency recipe below or type your prompt.`,
      timestamp: 'Just now',
      source: 'gemini-3.8-flash',
    },
  ]);

  // Purge copilot conversation when user logs out
  React.useEffect(() => {
    if (!session) {
      setMessages([
        {
          id: 'welcome_msg',
          sender: 'assistant',
          text: `Hello! I am **AgencyOS Copilot**, your AI Operations Director and Information Security Advisor.

I am connected to your agency's real-time operations telemetry:
- **Clients**: ${clients.length} active retainers ($${clients.reduce((acc, c) => acc + c.mrr, 0).toLocaleString()} MRR)
- **Vault**: ${credentials.length} encrypted demonstration keys in session memory
- **Team**: ${members.length} members across Leadership, Engineering, and Growth
- **Integrations**: Google Workspace, GitHub, Slack, Meta Ads, Figma, Stripe, AWS (Demonstration)

How can I assist your operations workflow today? Select a quick agency recipe below or type your prompt.`,
          timestamp: 'Just now',
          source: 'gemini-3.8-flash',
        },
      ]);
      setInputQuery('');
    }
  }, [session]);

  const quickPrompts = [
    {
      title: 'Credential Risk Audit',
      prompt: 'Perform a comprehensive security audit of our encrypted vault credentials. Identify which keys are expiring soon, flag contractor exposure risks, and generate an immediate rotation schedule.',
      icon: <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />,
    },
    {
      title: 'Contractor Offboarding SOP',
      prompt: 'Draft an urgent Standard Operating Procedure (SOP) for offboarding contract developers with credential protection and verified internal access revocation sign-off.',
      icon: <FileText className="w-3.5 h-3.5 text-[#141413]" />,
    },
    {
      title: 'Weekly Retainer Digest',
      prompt: 'Draft an executive weekly status update email to Sarah Sterling-Price for the Nordic Velocity Commerce (Shopify Plus) retainer highlighting deliverable sprint progress and SLA uptime.',
      icon: <Sparkles className="w-3.5 h-3.5 text-amber-700" />,
    },
    {
      title: 'Project Budget & Burn Analysis',
      prompt: 'Analyze current deliverable budget burn rates across all active client projects and recommend resource reallocations to avoid margin erosion.',
      icon: <AlertTriangle className="w-3.5 h-3.5 text-rose-700" />,
    },
  ];

  const handleSendMessage = async (queryText?: string) => {
    const textToSend = queryText || inputQuery;
    if (!textToSend.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: 'msg_' + Date.now(),
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputQuery('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/ai/copilot', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        },
        body: JSON.stringify({
          prompt: textToSend,
          mode: 'operations_director',
          context: {
            agencyName: organization.name,
            clientsCount: clients.length,
            credentialsCount: credentials.length,
            teamCount: members.length,
            expiringCredentials: credentials.filter((c) => {
              if (!c.expires_at) return false;
              const days = Math.ceil((new Date(c.expires_at).getTime() - new Date().getTime()) / 86400000);
              return days <= 14;
            }).map((c) => ({ title: c.title, client: c.client_name, expires_at: c.expires_at })),
            offboardingTarget: members.find((m) => m.status === 'offboarding')?.name,
            activeProjects: projects.map((p) => ({ name: p.name, client: p.client_name, progress: p.progress })),
          },
        }),
      });

      const data = await response.json();

      const aiMsg: ChatMessage = {
        id: 'msg_' + (Date.now() + 1),
        sender: 'assistant',
        text: data.response || 'No response returned from operations engine.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        source: data.source || 'gemini-3.8-flash',
      };

      setMessages((prev) => [...prev, aiMsg]);
    } catch (err: any) {
      const errorMsg: ChatMessage = {
        id: 'msg_err_' + Date.now(),
        sender: 'assistant',
        text: `Error connecting to AI Copilot: ${err.message || 'Service temporarily unavailable'}. Please verify backend server status.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopyText = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      addToast('Copied AI response to clipboard.', 'success');
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      addToast('Failed to copy.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-[#E8E4DA]">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[#141413] flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#141413]" />
            <span>Agency Operations AI Copilot</span>
          </h1>
          <div className="flex items-center gap-2 text-xs text-[#5C5852] mt-1">
            <span>Server-Side Gemini 3.8 Flash Integration</span>
            <span aria-hidden="true">·</span>
            <span>Zero Data Leakage (No secrets exposed)</span>
            <span aria-hidden="true">·</span>
            <span>Executive Operations Advisory</span>
          </div>
        </div>
      </div>

      {/* Quick Prompts Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {quickPrompts.map((qp, idx) => (
          <button
            key={idx}
            onClick={() => handleSendMessage(qp.prompt)}
            disabled={isLoading}
            className="p-4 bg-white border border-[#E8E4DA] hover:border-[#D6D0C4] rounded-xl text-left transition-all hover:bg-[#FAF8F5] disabled:opacity-50 space-y-1.5 flex flex-col justify-between shadow-xs"
          >
            <div className="flex items-center gap-2 text-xs font-bold text-[#141413]">
              {qp.icon}
              <span>{qp.title}</span>
            </div>
            <p className="text-[11px] text-[#5C5852] line-clamp-2 leading-relaxed">
              {qp.prompt}
            </p>
          </button>
        ))}
      </div>

      {/* Chat Area */}
      <div className="bg-white border border-[#E8E4DA] rounded-xl flex flex-col h-[600px] overflow-hidden shadow-xs">
        {/* Messages Stream */}
        <div className="flex-1 p-5 overflow-y-auto space-y-4 text-xs">
          {messages.map((msg) => {
            const isAi = msg.sender === 'assistant';

            return (
              <div
                key={msg.id}
                className={`flex gap-3 max-w-3xl ${isAi ? 'mr-auto' : 'ml-auto flex-row-reverse'}`}
              >
                {isAi ? (
                  <div className="w-7 h-7 rounded-lg bg-[#FAF8F5] border border-[#E8E4DA] flex items-center justify-center text-[#141413] shrink-0 mt-0.5 shadow-2xs">
                    <Sparkles className="w-3.5 h-3.5" />
                  </div>
                ) : (
                  <div className="w-7 h-7 rounded-lg bg-[#141413] flex items-center justify-center text-[#FAF8F5] font-bold shrink-0 mt-0.5 text-[10px] shadow-2xs">
                    YOU
                  </div>
                )}

                <div
                  className={`p-4 rounded-xl border space-y-2 leading-relaxed ${
                    isAi
                      ? 'bg-[#FAF8F5] border-[#E8E4DA] text-[#292524]'
                      : 'bg-[#141413] text-[#FAF8F5] border-[#141413] font-medium'
                  }`}
                >
                  <div className="whitespace-pre-wrap leading-relaxed text-xs">
                    {msg.text}
                  </div>

                  <div className={`flex items-center justify-between pt-1 border-t text-[10px] ${isAi ? 'border-[#E8E4DA] text-[#78716C]' : 'border-[#3D3A36] text-[#A8A29E]'}`}>
                    <div className="flex items-center gap-2">
                      <span>{msg.timestamp}</span>
                      {msg.source && (
                        <span className="font-mono font-medium">· Model: {msg.source}</span>
                      )}
                    </div>

                    {isAi && (
                      <button
                        onClick={() => handleCopyText(msg.id, msg.text)}
                        className="text-[#78716C] hover:text-[#141413] flex items-center gap-1 transition-colors font-medium"
                      >
                        {copiedId === msg.id ? (
                          <Check className="w-3 h-3 text-emerald-700" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                        <span>{copiedId === msg.id ? 'Copied' : 'Copy'}</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}

          {isLoading && (
            <div className="flex gap-3 max-w-md mr-auto">
              <div className="w-7 h-7 rounded-lg bg-[#FAF8F5] border border-[#E8E4DA] flex items-center justify-center text-[#141413] shrink-0">
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              </div>
              <div className="p-3.5 bg-[#FAF8F5] border border-[#E8E4DA] rounded-xl text-[#78716C] text-xs flex items-center gap-2 font-medium">
                <span>Analyzing agency telemetry and synthesizing response...</span>
              </div>
            </div>
          )}
        </div>

        {/* Input Bar */}
        <div className="p-3.5 border-t border-[#E8E4DA] bg-[#FAF8F5] flex items-center gap-2">
          <input
            type="text"
            value={inputQuery}
            onChange={(e) => setInputQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSendMessage();
              }
            }}
            placeholder="Ask AgencyOS Copilot about clients, vault security, offboarding, or SOPs..."
            className="flex-1 px-3.5 py-2.5 bg-white border border-[#D6D0C4] rounded-lg text-xs text-[#141413] placeholder-[#A8A29E] focus:outline-none focus:border-[#141413] shadow-2xs"
          />
          <button
            onClick={() => handleSendMessage()}
            disabled={!inputQuery.trim() || isLoading}
            className="px-4 py-2.5 text-xs font-semibold text-white bg-[#141413] hover:bg-[#292524] rounded-lg transition-colors disabled:opacity-40 flex items-center gap-1.5 shadow-xs"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Send</span>
          </button>
        </div>
      </div>
    </div>
  );
};
