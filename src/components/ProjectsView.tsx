import React, { useState } from 'react';
import { useAgency } from '../context/AgencyContext';
import { Project } from '../types';
import {
  Layers,
  Plus,
  Clock,
  User,
  Tag,
  CheckCircle,
  TrendingUp,
  Search,
} from 'lucide-react';

export const ProjectsView: React.FC = () => {
  const { projects, addProject, updateProjectProgress, clients, members } = useAgency();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showAddModal, setShowAddModal] = useState(false);

  // New Project Form
  const [newName, setNewName] = useState('');
  const [newClientId, setNewClientId] = useState(clients[0]?.id || '');
  const [newDesc, setNewDesc] = useState('');
  const [newBudget, setNewBudget] = useState(45000);
  const [newDeadline, setNewDeadline] = useState('2026-12-01');
  const [newLead, setNewLead] = useState(members[1]?.name || 'Marcus Vance');
  const [newTags, setNewTags] = useState('React, Next.js, API');

  const filteredProjects = projects.filter((p) => {
    if (statusFilter !== 'all' && p.status !== statusFilter) return false;
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      return (
        p.name.toLowerCase().includes(q) ||
        p.client_name.toLowerCase().includes(q) ||
        p.lead_name.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleCreateProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName) return;

    const client = clients.find((c) => c.id === newClientId);

    addProject({
      client_id: newClientId,
      client_name: client ? client.name : 'Agency Internal',
      name: newName,
      description: newDesc,
      status: 'in_progress',
      budget: Number(newBudget),
      spent: 0,
      progress: 0,
      deadline: newDeadline,
      lead_name: newLead,
      tags: newTags.split(',').map((t) => t.trim()).filter(Boolean),
    });

    setNewName('');
    setNewDesc('');
    setShowAddModal(false);
  };

  return (
    <div className="space-y-6">
      {/* View Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-[#E8E4DA]">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[#141413] flex items-center gap-2">
            <Layers className="w-5 h-5 text-[#141413]" />
            <span>Projects & Deliverable Milestones</span>
          </h1>
          <div className="flex items-center gap-2 text-xs text-[#5C5852] mt-1">
            <span>Budget Burn & Pacing</span>
            <span aria-hidden="true">·</span>
            <span>Sprint Deadlines</span>
            <span aria-hidden="true">·</span>
            <span>Squad Lead Accountability</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-[#141413] hover:bg-[#292524] rounded-lg transition-colors whitespace-nowrap shadow-xs"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Create Deliverable Scope</span>
          </button>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="p-4 bg-white border border-[#E8E4DA] rounded-xl space-y-3 shadow-xs">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-[#78716C]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search deliverables, clients, leads..."
              className="w-full pl-9 pr-3 py-2 bg-[#FAF8F5] border border-[#D6D0C4] rounded-lg text-[#141413] placeholder-[#A8A29E] focus:outline-none focus:border-[#141413]"
            />
          </div>

          <div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#D6D0C4] rounded-lg text-[#141413] focus:outline-none focus:border-[#141413]"
            >
              <option value="all">All Statuses ({projects.length})</option>
              <option value="in_progress">In Progress</option>
              <option value="review">Review Stage</option>
              <option value="completed">Completed</option>
              <option value="planning">Planning</option>
            </select>
          </div>

          <div className="flex items-center justify-end text-[11px] text-[#5C5852]">
            Total Active Project Budget:{' '}
            <span className="font-mono text-[#141413] font-bold ml-1 tabular-nums">
              ${projects.reduce((acc, p) => acc + p.budget, 0).toLocaleString()}
            </span>
          </div>
        </div>
      </div>

      {/* Project Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredProjects.map((proj) => (
          <div
            key={proj.id}
            className="p-5 bg-white border border-[#E8E4DA] rounded-xl space-y-4 hover:border-[#D6D0C4] transition-colors flex flex-col justify-between shadow-xs"
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-sm font-bold text-[#141413]">{proj.name}</h3>
                  <div className="text-[11px] text-[#5C5852] font-semibold mt-0.5">
                    Client: {proj.client_name}
                  </div>
                </div>
                <span
                  className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded border font-semibold ${
                    proj.status === 'completed'
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      : proj.status === 'review'
                      ? 'bg-amber-50 text-amber-800 border-amber-200'
                      : 'bg-[#FAF8F5] text-[#141413] border-[#E8E4DA]'
                  }`}
                >
                  {proj.status.replace('_', ' ')}
                </span>
              </div>

              <p className="text-xs text-[#57534E] leading-relaxed">{proj.description}</p>

              {/* Progress Bar & Interactive Step Controls */}
              <div className="space-y-1.5 p-3.5 bg-[#FAF8F5] border border-[#E8E4DA] rounded-lg">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#78716C]">Milestone Progress:</span>
                  <span className="font-mono text-[#141413] font-bold tabular-nums">
                    {proj.progress}%
                  </span>
                </div>
                <div className="w-full h-2 bg-[#E8E4DA] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#141413] rounded-full transition-all duration-300"
                    style={{ width: `${proj.progress}%` }}
                  />
                </div>
                <div className="flex items-center justify-between pt-1">
                  <span className="text-[10px] text-[#78716C]">Update live progress:</span>
                  <div className="flex items-center gap-1.5">
                    {[25, 50, 75, 100].map((step) => (
                      <button
                        key={step}
                        onClick={() => updateProjectProgress(proj.id, step)}
                        className={`text-[10px] font-mono px-2 py-0.5 rounded border transition-colors ${
                          proj.progress === step
                            ? 'bg-[#141413] text-white border-[#141413] font-bold'
                            : 'bg-white text-[#57534E] border-[#D6D0C4] hover:text-[#141413]'
                        }`}
                      >
                        {step}%
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Financial & Deadline Grid */}
              <div className="grid grid-cols-2 gap-2 text-[11px] p-3 bg-[#FAF8F5] border border-[#E8E4DA] rounded-lg">
                <div>
                  <span className="text-[#78716C]">Budget Spent:</span>
                  <div className="font-mono text-[#141413] font-bold tabular-nums">
                    ${proj.spent.toLocaleString()} / ${proj.budget.toLocaleString()}
                  </div>
                </div>
                <div>
                  <span className="text-[#78716C]">Deadline:</span>
                  <div className="font-mono text-[#141413] font-semibold">{proj.deadline}</div>
                </div>
              </div>

              {/* Tags */}
              <div className="flex flex-wrap gap-1 pt-1">
                {proj.tags.map((tag) => (
                  <span
                    key={tag}
                    className="text-[10px] font-mono text-[#57534E] bg-[#F7F5F0] px-2 py-0.5 rounded border border-[#E8E4DA]"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Footer */}
            <div className="pt-3 border-t border-[#E8E4DA] flex items-center justify-between text-xs text-[#78716C]">
              <div className="flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-[#A8A29E]" />
                <span>Lead: {proj.lead_name}</span>
              </div>
              <span className="text-[11px] font-mono text-[#A8A29E]">ID: {proj.id}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Add Project Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white border border-[#E8E4DA] rounded-xl shadow-2xl p-6 text-[#141413]">
            <div className="flex items-center justify-between pb-3 border-b border-[#E8E4DA]">
              <h3 className="text-sm font-bold text-[#141413]">Create Deliverable Scope</h3>
              <button onClick={() => setShowAddModal(false)} className="text-[#78716C] hover:text-[#141413]">
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateProject} className="space-y-3.5 pt-4 text-xs">
              <div>
                <label className="block text-[#292524] font-semibold mb-1">Project Name</label>
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. NextGen Mobile Checkout Redesign"
                  className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#D6D0C4] rounded-lg text-[#141413] focus:outline-none focus:border-[#141413]"
                  required
                />
              </div>

              <div>
                <label className="block text-[#292524] font-semibold mb-1">Client Account</label>
                <select
                  value={newClientId}
                  onChange={(e) => setNewClientId(e.target.value)}
                  className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#D6D0C4] rounded-lg text-[#141413] focus:outline-none focus:border-[#141413]"
                >
                  {clients.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[#292524] font-semibold mb-1">Description</label>
                <textarea
                  rows={2}
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Scope deliverables and expected business outcome..."
                  className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#D6D0C4] rounded-lg text-[#141413] focus:outline-none focus:border-[#141413]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#292524] font-semibold mb-1">Budget ($)</label>
                  <input
                    type="number"
                    value={newBudget}
                    onChange={(e) => setNewBudget(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#D6D0C4] rounded-lg text-[#141413] font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[#292524] font-semibold mb-1">Target Deadline</label>
                  <input
                    type="date"
                    value={newDeadline}
                    onChange={(e) => setNewDeadline(e.target.value)}
                    className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#D6D0C4] rounded-lg text-[#141413] font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[#292524] font-semibold mb-1">Lead Architect / PM</label>
                <select
                  value={newLead}
                  onChange={(e) => setNewLead(e.target.value)}
                  className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#D6D0C4] rounded-lg text-[#141413] focus:outline-none focus:border-[#141413]"
                >
                  {members.map((m) => (
                    <option key={m.id} value={m.name}>
                      {m.name} ({m.title})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[#292524] font-semibold mb-1">Tags (comma separated)</label>
                <input
                  type="text"
                  value={newTags}
                  onChange={(e) => setNewTags(e.target.value)}
                  placeholder="React, GraphQL, High Concurrency"
                  className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#D6D0C4] rounded-lg text-[#141413]"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#E8E4DA]">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-3.5 py-1.5 text-xs text-[#78716C] hover:text-[#141413] transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#141413] rounded-lg hover:bg-[#292524] transition-colors shadow-xs"
                >
                  Launch Project
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
