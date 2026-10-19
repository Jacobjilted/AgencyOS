import React, { useState } from 'react';
import { useAgency } from '../context/AgencyContext';
import {
  Cpu,
  Play,
  CheckCircle2,
  Clock,
  Layers,
  ArrowRight,
  Shield,
  Activity,
} from 'lucide-react';

export const AutomationsView: React.FC = () => {
  const { workflows, toggleWorkflow, runWorkflowTest } = useAgency();
  const [runningId, setRunningId] = useState<string | null>(null);

  const handleRun = async (id: string) => {
    setRunningId(id);
    await runWorkflowTest(id);
    setRunningId(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-[#E8E4DA]">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[#141413] flex items-center gap-2">
            <Cpu className="w-5 h-5 text-[#141413]" />
            <span>Automated Operations & Security Workflows</span>
          </h1>
          <div className="flex items-center gap-2 text-xs text-[#5C5852] mt-1">
            <span>Event-Driven Workflow Models</span>
            <span aria-hidden="true">·</span>
            <span>Simulation Engine</span>
            <span aria-hidden="true">·</span>
            <span>Credential Rotation Watchdogs</span>
          </div>
        </div>
      </div>

      {/* Workflows List */}
      <div className="space-y-4">
        {workflows.map((wf) => {
          const isRunning = runningId === wf.id;

          return (
            <div
              key={wf.id}
              className={`p-5 bg-white border rounded-xl space-y-4 transition-all shadow-xs ${
                wf.is_active ? 'border-[#E8E4DA] hover:border-[#D6D0C4]' : 'border-[#E8E4DA] opacity-65 bg-[#FAF8F5]'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-bold text-[#141413]">{wf.title}</h3>
                    <span
                      className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded border font-semibold ${
                        wf.is_active
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : 'bg-[#F2EFE8] text-[#78716C] border-[#D6D0C4]'
                      }`}
                    >
                      {wf.is_active ? 'Active' : 'Paused'}
                    </span>
                  </div>
                  <p className="text-xs text-[#57534E] leading-relaxed">{wf.description}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => handleRun(wf.id)}
                    disabled={isRunning || !wf.is_active}
                    className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-[#141413] hover:bg-[#292524] rounded-lg transition-colors disabled:opacity-40 shadow-xs"
                  >
                    <Play className={`w-3.5 h-3.5 fill-white ${isRunning ? 'animate-pulse' : ''}`} />
                    <span>{isRunning ? 'Simulating Steps...' : 'Simulate Workflow Run'}</span>
                  </button>

                  <button
                    onClick={() => toggleWorkflow(wf.id)}
                    className="px-3.5 py-1.5 text-xs font-semibold text-[#141413] bg-[#F7F5F0] hover:bg-[#EFECE4] border border-[#D6D0C4] rounded-lg transition-colors"
                  >
                    {wf.is_active ? 'Pause Rule' : 'Activate'}
                  </button>
                </div>
              </div>

              {/* Action Pipeline Steps */}
              <div className="p-3.5 bg-[#FAF8F5] border border-[#E8E4DA] rounded-lg space-y-2">
                <div className="flex items-center justify-between text-[11px] text-[#78716C]">
                  <span className="font-bold uppercase tracking-wider text-[#78716C]">
                    Sequential Action Steps ({wf.action_steps.length}):
                  </span>
                  <span className="font-mono text-[#57534E] font-medium">Trigger: {wf.trigger_event}</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                  {wf.action_steps.map((step, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-2 p-2.5 bg-white border border-[#E8E4DA] rounded shadow-2xs"
                    >
                      <span className="text-[10px] font-mono text-[#141413] font-bold mt-0.5">
                        0{idx + 1}.
                      </span>
                      <span className="text-[#292524] text-[11px] leading-relaxed font-medium">{step}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Execution Telemetry Footer */}
              <div className="flex items-center justify-between text-[11px] text-[#5C5852] pt-1">
                <div className="flex items-center gap-2 font-mono">
                  <span>Total Executions: {wf.runs_count}</span>
                  <span aria-hidden="true">·</span>
                  <span>Last Executed: {wf.last_run || 'Never'}</span>
                </div>
                <div className="flex items-center gap-1 text-emerald-800 font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Error Rate: 0.00%</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
