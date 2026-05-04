// pages/ProjectDetailPage.jsx
import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { projectsAPI, tasksAPI, authAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import Modal from '../components/ui/Modal';
import toast from 'react-hot-toast';
import { format, isValid, isPast } from 'date-fns';

const priorityStyles = { high: 'bg-red-100 text-red-700', medium: 'bg-amber-100 text-amber-700', low: 'bg-green-100 text-green-700' };
const statusStyles = { pending: 'bg-gray-100 text-gray-600', 'in-progress': 'bg-blue-100 text-blue-700', completed: 'bg-emerald-100 text-emerald-700' };

function TaskForm({ projectMembers, onSubmit, loading, initial }) {
    const [form, setForm] = useState(initial || { title: '', description: '', assignedTo: '', priority: 'medium', dueDate: '', status: 'pending' });
    const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

    return (
        <form onSubmit={(e) => { e.preventDefault(); onSubmit(form); }} className="space-y-4">
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Title *</label>
                <input required className="input-field" value={form.title} onChange={e => set('title', e.target.value)} placeholder="Task title" />
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Description</label>
                <textarea rows={3} className="input-field resize-none" value={form.description} onChange={e => set('description', e.target.value)} placeholder="Task details..." />
            </div>
            <div className="grid grid-cols-2 gap-3">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Priority</label>
                    <select className="input-field" value={form.priority} onChange={e => set('priority', e.target.value)}>
                        {['low', 'medium', 'high'].map(p => <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>)}
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Status</label>
                    <select className="input-field" value={form.status} onChange={e => set('status', e.target.value)}>
                        {['pending', 'in-progress', 'completed'].map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                </div>
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Assign To</label>
                <select className="input-field" value={form.assignedTo} onChange={e => set('assignedTo', e.target.value)}>
                    <option value="">Unassigned</option>
                    {projectMembers.map(m => <option key={m._id} value={m._id}>{m.name} ({m.role})</option>)}
                </select>
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Due Date</label>
                <input type="date" className="input-field" value={form.dueDate} onChange={e => set('dueDate', e.target.value)} />
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full">
                {loading ? 'Saving...' : initial ? 'Update Task' : 'Create Task'}
            </button>
        </form>
    );
}

export default function ProjectDetailPage() {
    const { id } = useParams();
    const { isAdmin } = useAuth();
    const [project, setProject] = useState(null);
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [modal, setModal] = useState(null);
    const [filter, setFilter] = useState('all');

    const load = async () => {
        try {
            const res = await projectsAPI.getById(id);
            setProject(res.project);
            setTasks(res.tasks || []);
        } catch { toast.error('Failed to load project'); }
        finally { setLoading(false); }
    };

    useEffect(() => { load(); }, [id]);

    const handleCreateTask = async (form) => {
        setSaving(true);
        try {
            await tasksAPI.create({ ...form, project: id });
            toast.success('Task created!');
            setModal(null);
            load();
        } catch (e) { toast.error(e.message); }
        finally { setSaving(false); }
    };

    const handleUpdateTask = async (form) => {
        setSaving(true);
        try {
            await tasksAPI.update(modal.task._id, form);
            toast.success('Task updated!');
            setModal(null);
            load();
        } catch (e) { toast.error(e.message); }
        finally { setSaving(false); }
    };

    const handleUpdateStatus = async (taskId, status) => {
        try {
            await tasksAPI.update(taskId, { status });
            setTasks(prev => prev.map(t => t._id === taskId ? { ...t, status } : t));
            toast.success('Status updated!');
        } catch (e) { toast.error(e.message); }
    };

    const handleDeleteTask = async (taskId) => {
        if (!confirm('Delete this task?')) return;
        try {
            await tasksAPI.delete(taskId);
            setTasks(prev => prev.filter(t => t._id !== taskId));
            toast.success('Task deleted');
        } catch (e) { toast.error(e.message); }
    };

    if (loading) return <div className="animate-pulse space-y-4"><div className="h-8 bg-gray-200 rounded w-48" /><div className="h-32 bg-gray-200 rounded-xl" /></div>;
    if (!project) return <div className="text-center py-16"><p className="text-gray-500">Project not found.</p><Link to="/projects" className="text-primary-600 mt-2 inline-block">← Back to projects</Link></div>;

    const filteredTasks = filter === 'all' ? tasks : tasks.filter(t => t.status === filter);
    const counts = { all: tasks.length, pending: tasks.filter(t => t.status === 'pending').length, 'in-progress': tasks.filter(t => t.status === 'in-progress').length, completed: tasks.filter(t => t.status === 'completed').length };

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Breadcrumb */}
            <div className="flex items-center gap-2 text-sm text-gray-400">
                <Link to="/projects" className="hover:text-gray-600">Projects</Link>
                <span>/</span>
                <span className="text-gray-700 font-medium">{project.name}</span>
            </div>

            {/* Project header */}
            <div className="card">
                <div className="flex items-start gap-3">
                    <div className="w-3 h-12 rounded-full flex-shrink-0 mt-1" style={{ backgroundColor: project.color }} />
                    <div className="flex-1">
                        <h1 className="text-2xl font-bold text-gray-900">{project.name}</h1>
                        {project.description && <p className="text-gray-500 mt-1">{project.description}</p>}
                        <div className="flex items-center gap-4 mt-3 flex-wrap text-sm text-gray-400">
                            <span>Created by <strong className="text-gray-600">{project.createdBy?.name}</strong></span>
                            {project.dueDate && isValid(new Date(project.dueDate)) && (
                                <span className={isPast(new Date(project.dueDate)) ? 'text-red-500' : ''}>
                                    Due {format(new Date(project.dueDate), 'MMM d, yyyy')}
                                </span>
                            )}
                            <span>{(project.members || []).length} member{project.members?.length !== 1 ? 's' : ''}</span>
                        </div>
                    </div>
                    {isAdmin && (
                        <button onClick={() => setModal('create')} className="btn-primary flex items-center gap-2 flex-shrink-0">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
                            Add Task
                        </button>
                    )}
                </div>
            </div>

            {/* Filter tabs */}
            <div className="flex gap-2 flex-wrap">
                {Object.entries(counts).map(([key, count]) => (
                    <button key={key} onClick={() => setFilter(key)}
                        className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${filter === key ? 'bg-primary-600 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:border-primary-300'}`}>
                        {key === 'all' ? 'All' : key.charAt(0).toUpperCase() + key.slice(1)} ({count})
                    </button>
                ))}
            </div>

            {/* Tasks */}
            {filteredTasks.length === 0 ? (
                <div className="card text-center py-12">
                    <div className="text-4xl mb-3">📋</div>
                    <p className="text-gray-500">{filter === 'all' ? 'No tasks yet' : `No ${filter} tasks`}</p>
                </div>
            ) : (
                <div className="space-y-3">
                    {filteredTasks.map(task => {
                        const overdue = task.dueDate && isPast(new Date(task.dueDate)) && task.status !== 'completed';
                        return (
                            <div key={task._id} className={`card hover:shadow-md transition-all group ${overdue ? 'border-red-100' : ''}`}>
                                <div className="flex items-start gap-3">
                                    {/* Status toggle */}
                                    <button
                                        onClick={() => handleUpdateStatus(task._id, task.status === 'completed' ? 'pending' : task.status === 'pending' ? 'in-progress' : 'completed')}
                                        title="Cycle status"
                                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 mt-0.5 transition-all ${task.status === 'completed' ? 'bg-emerald-500 border-emerald-500' : 'border-gray-300 hover:border-primary-400'}`}>
                                        {task.status === 'completed' && (
                                            <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                                        )}
                                    </button>

                                    <div className="flex-1 min-w-0">
                                        <p className={`font-medium ${task.status === 'completed' ? 'line-through text-gray-400' : 'text-gray-900'}`}>{task.title}</p>
                                        {task.description && <p className="text-sm text-gray-500 mt-0.5 line-clamp-1">{task.description}</p>}
                                        <div className="flex items-center gap-3 mt-2 flex-wrap">
                                            {task.assignedTo && (
                                                <span className="text-xs text-gray-400 flex items-center gap-1">
                                                    <span className="w-4 h-4 rounded-full bg-primary-200 text-primary-700 text-xs flex items-center justify-center font-semibold">
                                                        {task.assignedTo.name?.[0]}
                                                    </span>
                                                    {task.assignedTo.name}
                                                </span>
                                            )}
                                            {task.dueDate && isValid(new Date(task.dueDate)) && (
                                                <span className={`text-xs ${overdue ? 'text-red-500 font-medium' : 'text-gray-400'}`}>
                                                    {overdue ? '⚠️ ' : ''}{format(new Date(task.dueDate), 'MMM d')}
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-1.5 flex-shrink-0">
                                        <span className={`badge ${priorityStyles[task.priority]}`}>{task.priority}</span>
                                        <span className={`badge ${statusStyles[task.status]}`}>{task.status}</span>
                                        {isAdmin && (
                                            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button onClick={() => setModal({ task })} className="p-1.5 rounded text-gray-400 hover:text-primary-600 hover:bg-primary-50 transition-colors">
                                                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                                                </button>
                                                <button onClick={() => handleDeleteTask(task._id)} className="p-1.5 rounded text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors">
                                                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Create task modal */}
            <Modal isOpen={modal === 'create'} onClose={() => setModal(null)} title="New Task">
                <TaskForm projectMembers={project.members || []} onSubmit={handleCreateTask} loading={saving} />
            </Modal>

            {/* Edit task modal */}
            <Modal isOpen={modal && modal !== 'create'} onClose={() => setModal(null)} title="Edit Task">
                {modal && modal !== 'create' && (
                    <TaskForm
                        initial={{ ...modal.task, assignedTo: modal.task.assignedTo?._id || '', dueDate: modal.task.dueDate ? modal.task.dueDate.split('T')[0] : '' }}
                        projectMembers={project.members || []}
                        onSubmit={handleUpdateTask}
                        loading={saving}
                    />
                )}
            </Modal>
        </div>
    );
}