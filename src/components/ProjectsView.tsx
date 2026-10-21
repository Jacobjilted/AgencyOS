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
  Pencil,
  Trash2,
  AlertTriangle,
  Lock,
} from 'lucide-react';

export const ProjectsView: React.FC = () => {
  const {
    projects,
    addProject,
    updateProject,
    deleteProject,
    updateProjectProgress,
    updateProjectStatus,
    clients,
    members,
    isSuperAdmin,
    canManageProjects,
    currentUser,
    addToast,
  } = useAgency();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showAddModal, setShowAddModal] = useState(false);

  // Edit and Delete Modals
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [deletingProject, setDeletingProject] = useState<Project | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Edit Form Fields
  const [editName, setEditName] = useState('');
  const [editClientId, setEditClientId] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editStatus, setEditStatus] = useState<Project['status']>('in_progress');
  const [editBudget, setEditBudget] = useState(0);
  const [editSpent, setEditSpent] = useState(0);
  const [editProgress, setEditProgress] = useState(0);
  const [editDeadline, setEditDeadline] = useState('');
  const [editLead, setEditLead] = useState('');
  const [editTags, setEditTags] = useState('');

  // Close modals and reset form whenever projects reset (e.g., on logout)
  React.useEffect(() => {
    setShowAddModal(false);
    setEditingProject(null);
    setDeletingProject(null);
    setNewName('');
    setNewDesc('');
  }, [projects]);

  const handleOpenEdit = (proj: Project) => {
    if (!canManageProjects) {
      addToast('Permission Denied: Only Super Admin can modify project deliverables.', 'error');
      return;
    }
    setEditingProject(proj);
    setEditName(proj.name);
    setEditClientId(proj.client_id);
    setEditDesc(proj.description);
    setEditStatus(proj.status);
    setEditBudget(proj.budget);
    setEditSpent(proj.spent);
    setEditProgress(proj.progress);
    setEditDeadline(proj.deadline);
    setEditLead(proj.lead_name);
    setEditTags(proj.tags.join(', '));
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProject || !editName.trim()) return;

    const matchedClient = clients.find((c) => c.id === editClientId);

    await updateProject(editingProject.id, {
      name: editName.trim(),
      client_id: editClientId,
      client_name: matchedClient ? matchedClient.name : editingProject.client_name,
      description: editDesc.trim(),
      status: editStatus,
      budget: Number(editBudget),
      spent: Number(editSpent),
      progress: Number(editProgress),
      deadline: editDeadline,
      lead_name: editLead.trim(),
      tags: editTags.split(',').map((t) => t.trim()).filter(Boolean),
    });

    setEditingProject(null);
  };

  const handleConfirmDelete = async () => {
    if (!deletingProject) return;
    setIsDeleting(true);
    await deleteProject(deletingProject.id);
    setIsDeleting(false);
    setDeletingProject(null);
  };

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

    if (!canManageProjects) {
      addToast('Permission Denied: Only Super Admin can create deliverables.', 'error');
      return;
    }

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
            onClick={() => {
              if (!canManageProjects) {
                addToast('Permission Denied: Only Super Admin can create deliverables.', 'error');
                return;
              }
              setShowAddModal(true);
            }}
            disabled={!canManageProjects}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shadow-xs ${
              canManageProjects
                ? 'text-white bg-[#141413] hover:bg-[#292524]'
                : 'text-[#A8A29E] bg-[#E8E4DA] cursor-not-allowed'
            }`}
            title={canManageProjects ? 'Create deliverable scope' : 'Restricted to Super Admin'}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Create Deliverable Scope</span>
          </button>
        </div>
      </div>

      {/* RBAC Notice for Non-Super Admin */}
      {!canManageProjects && (
        <div className="p-3.5 bg-amber-50/90 border border-amber-200 rounded-xl flex items-center justify-between text-xs text-amber-900 shadow-2xs">
          <div className="flex items-center gap-2.5">
            <Lock className="w-4 h-4 text-amber-700 shrink-0" />
            <span>
              <strong>Read-Only Access:</strong> You are viewing projects as <em>{currentUser.role.replace('_', ' ')}</em>. Only the <strong>Super Admin / Agency Owner</strong> can create, modify, or delete project deliverable scopes.
            </span>
          </div>
        </div>
      )}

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
            className="p-5 bg-white border border-[#E8E4DA] rounded-xl space-y-4 hover:border-[#D6D0C4] transition-colors flex flex-col justify-between shadow-xs relative group"
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-sm font-bold text-[#141413]">{proj.name}</h3>
                  <div className="text-[11px] text-[#5C5852] font-semibold mt-0.5">
                    Client: {proj.client_name}
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {/* Quick status dropdown / badge */}
                  {canManageProjects ? (
                    <select
                      value={proj.status}
                      onChange={(e) => updateProjectStatus(proj.id, e.target.value as any)}
                      className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded border font-semibold cursor-pointer focus:outline-none ${
                        proj.status === 'completed'
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : proj.status === 'review'
                          ? 'bg-amber-50 text-amber-800 border-amber-200'
                          : 'bg-[#FAF8F5] text-[#141413] border-[#E8E4DA]'
                      }`}
                    >
                      <option value="planning">Planning</option>
                      <option value="in_progress">In Progress</option>
                      <option value="review">Review Stage</option>
                      <option value="completed">Completed</option>
                    </select>
                  ) : (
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
                  )}

                  {/* Super Admin Quick Actions */}
                  {canManageProjects ? (
                    <div className="flex items-center gap-1 border-l border-[#E8E4DA] pl-1.5">
                      <button
                        onClick={() => handleOpenEdit(proj)}
                        className="p-1 text-[#78716C] hover:text-[#141413] hover:bg-[#FAF8F5] rounded transition-colors"
                        title="Edit Project Deliverable (Super Admin)"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => setDeletingProject(proj)}
                        className="p-1 text-[#78716C] hover:text-rose-700 hover:bg-rose-50 rounded transition-colors"
                        title="Delete Project Deliverable (Super Admin)"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <span className="text-[10px] text-[#A8A29E] flex items-center gap-0.5 ml-1" title="Modifications restricted to Super Admin">
                      <Lock className="w-3 h-3" />
                    </span>
                  )}
                </div>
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
              <div className="flex items-center gap-3">
                {canManageProjects && (
                  <button
                    onClick={() => handleOpenEdit(proj)}
                    className="text-[#5C5852] hover:text-[#141413] font-medium"
                  >
                    Edit Scope
                  </button>
                )}
                <span className="text-[11px] font-mono text-[#A8A29E]">ID: {proj.id.substring(0, 12)}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Edit Project Modal */}
      {editingProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <div className="w-full max-w-lg bg-white border border-[#E8E4DA] rounded-xl shadow-2xl p-6 text-[#141413] max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-[#E8E4DA]">
              <div className="flex items-center gap-2">
                <Pencil className="w-4 h-4 text-[#141413]" />
                <h3 className="text-sm font-bold text-[#141413]">Edit Deliverable Scope: {editingProject.name}</h3>
              </div>
              <button onClick={() => setEditingProject(null)} className="text-[#78716C] hover:text-[#141413]">
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-3.5 pt-4 text-xs">
              <div>
                <label className="block text-[#292524] font-semibold mb-1">Project Name</label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#D6D0C4] rounded-lg text-[#141413] focus:outline-none focus:border-[#141413]"
                  required
                />
              </div>

              <div>
                <label className="block text-[#292524] font-semibold mb-1">Client Account</label>
                <select
                  value={editClientId}
                  onChange={(e) => setEditClientId(e.target.value)}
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
                  value={editDesc}
                  onChange={(e) => setEditDesc(e.target.value)}
                  className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#D6D0C4] rounded-lg text-[#141413] focus:outline-none focus:border-[#141413]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#292524] font-semibold mb-1">Deliverable Status</label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value as any)}
                    className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#D6D0C4] rounded-lg text-[#141413] focus:outline-none focus:border-[#141413]"
                  >
                    <option value="planning">Planning</option>
                    <option value="in_progress">In Progress</option>
                    <option value="review">Review Stage</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[#292524] font-semibold mb-1">Milestone Progress (%)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={editProgress}
                    onChange={(e) => setEditProgress(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#D6D0C4] rounded-lg text-[#141413] font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#292524] font-semibold mb-1">Allocated Budget ($)</label>
                  <input
                    type="number"
                    value={editBudget}
                    onChange={(e) => setEditBudget(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#D6D0C4] rounded-lg text-[#141413] font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[#292524] font-semibold mb-1">Budget Spent ($)</label>
                  <input
                    type="number"
                    value={editSpent}
                    onChange={(e) => setEditSpent(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#D6D0C4] rounded-lg text-[#141413] font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#292524] font-semibold mb-1">Target Deadline</label>
                  <input
                    type="date"
                    value={editDeadline}
                    onChange={(e) => setEditDeadline(e.target.value)}
                    className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#D6D0C4] rounded-lg text-[#141413] font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[#292524] font-semibold mb-1">Lead Architect / PM</label>
                  <input
                    type="text"
                    value={editLead}
                    onChange={(e) => setEditLead(e.target.value)}
                    className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#D6D0C4] rounded-lg text-[#141413] focus:outline-none focus:border-[#141413]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[#292524] font-semibold mb-1">Tags (comma separated)</label>
                <input
                  type="text"
                  value={editTags}
                  onChange={(e) => setEditTags(e.target.value)}
                  className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#D6D0C4] rounded-lg text-[#141413]"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#E8E4DA]">
                <button
                  type="button"
                  onClick={() => setEditingProject(null)}
                  className="px-3.5 py-1.5 text-xs text-[#78716C] hover:text-[#141413] transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#141413] rounded-lg hover:bg-[#292524] transition-colors shadow-xs"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Project Confirmation Modal */}
      {deletingProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white border border-rose-200 rounded-xl shadow-2xl p-6 text-[#141413]">
            <div className="flex items-center gap-3 pb-3 border-b border-[#E8E4DA]">
              <div className="w-10 h-10 rounded-lg bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-700 shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#141413]">Delete Project Deliverable</h3>
                <p className="text-xs text-rose-800 font-medium">
                  {deletingProject.name} ({deletingProject.client_name})
                </p>
              </div>
            </div>

            <div className="py-4 text-xs space-y-3">
              <p className="text-[#292524] leading-relaxed">
                Are you sure you want to delete <strong>{deletingProject.name}</strong>? This will remove the project from agency deliverables and update client metrics.
              </p>
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-[11px] text-rose-900">
                <strong>Super Admin Notice:</strong> This action cannot be undone.
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#E8E4DA]">
              <button
                type="button"
                onClick={() => setDeletingProject(null)}
                className="px-3.5 py-1.5 text-xs text-[#78716C] hover:text-[#141413] transition-colors"
                disabled={isDeleting}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={isDeleting}
                className="px-4 py-2 text-xs font-semibold text-white bg-rose-700 hover:bg-rose-800 rounded-lg transition-colors shadow-xs disabled:opacity-50"
              >
                {isDeleting ? 'Deleting...' : 'Delete Deliverable'}
              </button>
            </div>
          </div>
        </div>
      )}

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
