// pages/TasksPage.jsx
import React, { useEffect, useState } from 'react';
import { tasksAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { format, isValid, isPast } from 'date-fns';

const priorityStyles = { high: 'bg-red-100 text-red-700', medium: 'bg-amber-100 text-amber-700', low: 'bg-green-100 text-green-700' };
const statusStyles = { pending: 'bg-gray-100 text-gray-600', 'in-progress': 'bg-blue-100 text-blue-700', completed: 'bg-emerald-100 text-emerald-700' };

export default function TasksPage() {
    const { isAdmin } = useAuth();
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({ status: '', priority: '' });

    const load = async () => {
        setLoading(true);
        try {
            const params = {};
            if (filters.status) params.status = filters.status;
            if (filters.priority) params.priority = filters.priority;
            const res = await tasksAPI.getAll(params);
            setTasks(res.tasks || []);
        } catch { toast.error('Failed to load tasks'); }
        finally { setLoading(false); }
    };

    useEffect(() => { load(); }, [filters]);

    const handleStatusChange = async (taskId, status) => {
        try {
            await tasksAPI.update(taskId, { status });
            setTasks(prev => prev.map(t => t._id === taskId ? { ...t, status } : t));
            toast.success('Status updated!');
        } catch (e) { toast.error(e.message); }
    };

    const handleDelete = async (taskId) => {
        if (!confirm('Delete this task?')) return;
        try {
            await tasksAPI.delete(taskId);
            setTasks(prev => prev.filter(t => t._id !== taskId));
            toast.success('Task deleted');
        } catch (e) { toast.error(e.message); }
    };

    const grouped = tasks.reduce((acc, task) => {
        const projectName = task.project?.name || 'Unassigned';
        if (!acc[projectName]) acc[projectName] = { color: task.project?.color || '#94a3b8', tasks: [] };
        acc[projectName].tasks.push(task);
        return acc;
    }, {});

    return (
        <div className="space-y-6 animate-fade-in">
            <div className="flex items-center justify-between flex-wrap gap-3">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">{isAdmin ? 'All Tasks' : 'My Tasks'}</h1>
                    <p className="text-gray-500 mt-1">{tasks.length} task{tasks.length !== 1 ? 's' : ''}</p>
                </div>

                {/* Filters */}
                <div className="flex gap-2">
                    <select className="input-field !w-auto text-sm" value={filters.status} onChange={e => setFilters(p => ({ ...p, status: e.target.value }))}>
                        <option value="">All Status</option>
                        <option value="pending">Pending</option>
                        <option value="in-progress">In Progress</option>
                        <option value="completed">Completed</option>
                    </select>
                    <select className="input-field !w-auto text-sm" value={filters.priority} onChange={e => setFilters(p => ({ ...p, priority: e.target.value }))}>
                        <option value="">All Priority</option>
                        <option value="high">High</option>
                        <option value="medium">Medium</option>
                        <option value="low">Low</option>
                    </select>
                </div>
            </div>

            {loading ? (
                <div className="space-y-2 animate-pulse">
                    {[...Array(6)].map((_, i) => <div key={i} className="h-16 bg-gray-200 rounded-xl" />)}
                </div>
            ) : tasks.length === 0 ? (
                <div className="card text-center py-16">
                    <div className="text-5xl mb-4">✅</div>
                    <h3 className="text-lg font-semibold text-gray-900">
                        {filters.status || filters.priority ? 'No tasks match your filters' : 'No tasks assigned yet'}
                    </h3>
                </div>
            ) : (
                <div className="space-y-6">
                    {Object.entries(grouped).map(([projectName, { color, tasks: projectTasks }]) => (
                        <div key={projectName}>
                            <div className="flex items-center gap-2 mb-3">
                                <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: color }} />
                                <h2 className="text-sm font-semibold text-gray-700">{projectName}</h2>
                                <span className="text-xs text-gray-400">({projectTasks.length})</span>
                            </div>

                            <div className="space-y-2">
                                {projectTasks.map(task => {
                                    const overdue = task.dueDate && isPast(new Date(task.dueDate)) && task.status !== 'completed';
                                    return (
                                        <div key={task._id} className={`card p-4 group flex items-center gap-3 hover:shadow-md transition-all ${overdue ? 'border-red-100 bg-red-50/30' : ''}`}>
                                            {/* Checkbox */}
                                            <button
                                                onClick={() => handleStatusChange(task._id, task.status === 'completed' ? 'pending' : task.status === 'pending' ? 'in-progress' : 'completed')}
                                                className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all ${task.status === 'completed' ? 'bg-emerald-500 border-emerald-500' : task.status === 'in-progress' ? 'border-blue-400' : 'border-gray-300 hover:border-primary-400'}`}>
                                                {task.status === 'completed' && (
                                                    <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                                                )}
                                            </button>

                                            <div className="flex-1 min-w-0">
                                                <p className={`font-medium text-sm ${task.status === 'completed' ? 'line-through text-gray-400' : 'text-gray-900'}`}>{task.title}</p>
                                                <div className="flex items-center gap-3 mt-1 flex-wrap">
                                                    {task.assignedTo && (
                                                        <span className="text-xs text-gray-400">{task.assignedTo.name}</span>
                                                    )}
                                                    {task.dueDate && isValid(new Date(task.dueDate)) && (
                                                        <span className={`text-xs ${overdue ? 'text-red-500 font-medium' : 'text-gray-400'}`}>
                                                            {overdue ? '⚠️ Overdue · ' : ''}{format(new Date(task.dueDate), 'MMM d, yyyy')}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-2 flex-shrink-0">
                                                <span className={`badge ${priorityStyles[task.priority]}`}>{task.priority}</span>
                                                <span className={`badge ${statusStyles[task.status]}`}>{task.status}</span>

                                                {isAdmin && (
                                                    <button onClick={() => handleDelete(task._id)}
                                                        className="p-1.5 rounded text-gray-300 hover:text-red-500 hover:bg-red-50 transition-colors opacity-0 group-hover:opacity-100">
                                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}