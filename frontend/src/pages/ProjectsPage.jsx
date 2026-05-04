// pages/ProjectsPage.jsx
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { projectsAPI, authAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import Modal from '../components/ui/Modal';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

const PROJECT_COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#ec4899', '#14b8a6'];

const statusBadge = { active: 'bg-emerald-100 text-emerald-700', completed: 'bg-blue-100 text-blue-700', 'on-hold': 'bg-amber-100 text-amber-700', archived: 'bg-gray-100 text-gray-600' };

function ProjectForm({ initial, users, onSubmit, loading }) {
    const [form, setForm] = useState(initial || { name: '', description: '', members: [], color: '#6366f1', dueDate: '', status: 'active' });
    const set = (k, v) => setForm(p => ({ ...p, [k]: v }));
    const toggleMember = (id) => set('members', form.members.includes(id) ? form.members.filter(m => m !== id) : [...form.members, id]);

    return (
        <form onSubmit={(e) => { e.preventDefault(); onSubmit(form); }} className="space-y-4">
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Project Name *</label>
                <input required className="input-field" value={form.name} onChange={e => set('name', e.target.value)} placeholder="e.g. Website Redesign" />
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Description</label>
                <textarea rows={3} className="input-field resize-none" value={form.description} onChange={e => set('description', e.target.value)} placeholder="What's this project about?" />
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Color</label>
                <div className="flex gap-2 flex-wrap">
                    {PROJECT_COLORS.map(c => (
                        <button key={c} type="button" onClick={() => set('color', c)}
                            className={`w-8 h-8 rounded-full border-2 transition-transform ${form.color === c ? 'border-gray-900 scale-110' : 'border-transparent'}`}
                            style={{ backgroundColor: c }} />
                    ))}
                </div>
            </div>
            {initial && (
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Status</label>
                    <select className="input-field" value={form.status} onChange={e => set('status', e.target.value)}>
                        {['active', 'completed', 'on-hold', 'archived'].map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                </div>
            )}
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Due Date</label>
                <input type="date" className="input-field" value={form.dueDate} onChange={e => set('dueDate', e.target.value)} />
            </div>
            {users.length > 0 && (
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Team Members</label>
                    <div className="space-y-2 max-h-40 overflow-y-auto border border-gray-200 rounded-lg p-2">
                        {users.map(u => (
                            <label key={u._id} className="flex items-center gap-3 p-1.5 rounded hover:bg-gray-50 cursor-pointer">
                                <input type="checkbox" checked={form.members.includes(u._id)} onChange={() => toggleMember(u._id)} className="rounded text-primary-600" />
                                <div>
                                    <p className="text-sm font-medium text-gray-700">{u.name}</p>
                                    <p className="text-xs text-gray-400">{u.email} · {u.role}</p>
                                </div>
                            </label>
                        ))}
                    </div>
                </div>
            )}
            <button type="submit" disabled={loading} className="btn-primary w-full">
                {loading ? 'Saving...' : initial ? 'Update Project' : 'Create Project'}
            </button>
        </form>
    );
}

export default function ProjectsPage() {
    const { isAdmin } = useAuth();
    const [projects, setProjects] = useState([]);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [modal, setModal] = useState(null); // null | 'create' | {project}

    const load = async () => {
        try {
            const [pRes, uRes] = await Promise.all([
                projectsAPI.getAll(),
                isAdmin ? authAPI.getUsers() : Promise.resolve({ users: [] }),
            ]);
            setProjects(pRes.projects || []);
            setUsers(uRes.users || []);
        } catch (e) { toast.error('Failed to load projects'); }
        finally { setLoading(false); }
    };

    useEffect(() => { load(); }, []);

    const handleCreate = async (form) => {
        setSaving(true);
        try {
            await projectsAPI.create(form);
            toast.success('Project created!');
            setModal(null);
            load();
        } catch (e) { toast.error(e.message); }
        finally { setSaving(false); }
    };

    const handleUpdate = async (form) => {
        setSaving(true);
        try {
            await projectsAPI.update(modal.project._id, form);
            toast.success('Project updated!');
            setModal(null);
            load();
        } catch (e) { toast.error(e.message); }
        finally { setSaving(false); }
    };

    const handleDelete = async (id) => {
        if (!confirm('Delete this project and all its tasks?')) return;
        try {
            await projectsAPI.delete(id);
            toast.success('Project deleted');
            setProjects(prev => prev.filter(p => p._id !== id));
        } catch (e) { toast.error(e.message); }
    };

    if (loading) return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 animate-pulse">
            {[...Array(6)].map((_, i) => <div key={i} className="h-48 bg-gray-200 rounded-xl" />)}
        </div>
    );

    return (
        <div className="space-y-6 animate-fade-in">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Projects</h1>
                    <p className="text-gray-500 mt-1">{projects.length} project{projects.length !== 1 ? 's' : ''}</p>
                </div>
                {isAdmin && (
                    <button onClick={() => setModal('create')} className="btn-primary flex items-center gap-2">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
                        New Project
                    </button>
                )}
            </div>

            {projects.length === 0 ? (
                <div className="card text-center py-16">
                    <div className="text-5xl mb-4">📁</div>
                    <h3 className="text-lg font-semibold text-gray-900">No projects yet</h3>
                    {isAdmin && <p className="text-gray-500 mt-1">Create your first project to get started</p>}
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {projects.map(p => (
                        <div key={p._id} className="card hover:shadow-md transition-all group relative flex flex-col">
                            {/* Color bar */}
                            <div className="h-1.5 rounded-full mb-4" style={{ backgroundColor: p.color }} />

                            <div className="flex items-start justify-between mb-2">
                                <Link to={`/projects/${p._id}`} className="font-semibold text-gray-900 hover:text-primary-600 transition-colors line-clamp-1 flex-1">
                                    {p.name}
                                </Link>
                                <span className={`badge ml-2 flex-shrink-0 ${statusBadge[p.status] || 'bg-gray-100 text-gray-600'}`}>{p.status}</span>
                            </div>

                            <p className="text-sm text-gray-500 line-clamp-2 mb-4 flex-1">{p.description || 'No description'}</p>

                            {/* Task progress */}
                            {p.taskCounts && p.taskCounts.total > 0 && (
                                <div className="mb-4">
                                    <div className="flex justify-between text-xs text-gray-400 mb-1">
                                        <span>{p.taskCounts.completed}/{p.taskCounts.total} tasks</span>
                                        <span>{Math.round((p.taskCounts.completed / p.taskCounts.total) * 100)}%</span>
                                    </div>
                                    <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                                        <div className="h-full rounded-full transition-all" style={{ width: `${Math.round((p.taskCounts.completed / p.taskCounts.total) * 100)}%`, backgroundColor: p.color }} />
                                    </div>
                                </div>
                            )}

                            {/* Footer */}
                            <div className="flex items-center justify-between mt-auto pt-3 border-t border-gray-50">
                                <div className="flex -space-x-1.5">
                                    {(p.members || []).slice(0, 4).map(m => (
                                        <div key={m._id} title={m.name}
                                            className="w-7 h-7 rounded-full bg-primary-500 border-2 border-white flex items-center justify-center text-white text-xs font-semibold flex-shrink-0"
                                            style={{ backgroundColor: PROJECT_COLORS[m.name?.charCodeAt(0) % PROJECT_COLORS.length] }}>
                                            {m.name?.[0]?.toUpperCase()}
                                        </div>
                                    ))}
                                    {(p.members || []).length > 4 && <div className="w-7 h-7 rounded-full bg-gray-200 border-2 border-white flex items-center justify-center text-gray-500 text-xs">+{p.members.length - 4}</div>}
                                </div>

                                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                    {isAdmin && (
                                        <>
                                            <button onClick={() => setModal({ project: p })}
                                                className="p-1.5 rounded-lg text-gray-400 hover:text-primary-600 hover:bg-primary-50 transition-colors">
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                                            </button>
                                            <button onClick={() => handleDelete(p._id)}
                                                className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors">
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                            </button>
                                        </>
                                    )}
                                    <Link to={`/projects/${p._id}`} className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors">
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                                    </Link>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Create modal */}
            <Modal isOpen={modal === 'create'} onClose={() => setModal(null)} title="New Project">
                <ProjectForm users={users} onSubmit={handleCreate} loading={saving} />
            </Modal>

            {/* Edit modal */}
            <Modal isOpen={modal && modal !== 'create'} onClose={() => setModal(null)} title="Edit Project">
                {modal && modal !== 'create' && (
                    <ProjectForm
                        initial={{ ...modal.project, members: (modal.project.members || []).map(m => m._id || m), dueDate: modal.project.dueDate ? modal.project.dueDate.split('T')[0] : '' }}
                        users={users}
                        onSubmit={handleUpdate}
                        loading={saving}
                    />
                )}
            </Modal>
        </div>
    );
}