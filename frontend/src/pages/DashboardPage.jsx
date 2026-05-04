// pages/DashboardPage.jsx
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { tasksAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { format, isValid } from 'date-fns';

const priorityStyles = {
    high: 'bg-red-100 text-red-700',
    medium: 'bg-amber-100 text-amber-700',
    low: 'bg-green-100 text-green-700',
};

const statusStyles = {
    pending: 'bg-gray-100 text-gray-600',
    'in-progress': 'bg-blue-100 text-blue-700',
    completed: 'bg-emerald-100 text-emerald-700',
};

const StatCard = ({ label, value, icon, color, sub }) => (
    <div className="card flex items-start gap-4">
        <div className={`w-12 h-12 ${color} rounded-xl flex items-center justify-center text-2xl flex-shrink-0`}>{icon}</div>
        <div>
            <p className="text-2xl font-bold text-gray-900">{value}</p>
            <p className="text-sm font-medium text-gray-600">{label}</p>
            {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
        </div>
    </div>
);

export default function DashboardPage() {
    const { user, isAdmin } = useAuth();
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const load = async () => {
            try {
                const res = await tasksAPI.getDashboard();
                setData(res);
            } catch (e) {
                console.error(e);
            } finally {
                setLoading(false);
            }
        };
        load();
    }, []);

    if (loading) {
        return (
            <div className="space-y-4 animate-pulse">
                <div className="h-8 bg-gray-200 rounded w-48" />
                <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
                    {[...Array(6)].map((_, i) => <div key={i} className="h-24 bg-gray-200 rounded-xl" />)}
                </div>
            </div>
        );
    }

    const { stats = {}, recentTasks = [] } = data || {};

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-gray-900">
                    Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'}, {user?.name?.split(' ')[0]} 👋
                </h1>
                <p className="text-gray-500 mt-1">Here's what's happening with your team today.</p>
            </div>

            {/* Stats grid */}
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
                <StatCard label="Total Projects" value={stats.totalProjects ?? 0} icon="📁" color="bg-primary-50" />
                <StatCard label="Total Tasks" value={stats.totalTasks ?? 0} icon="📋" color="bg-blue-50" />
                <StatCard label="Completed" value={stats.completedTasks ?? 0} icon="✅" color="bg-emerald-50"
                    sub={stats.totalTasks ? `${Math.round((stats.completedTasks / stats.totalTasks) * 100)}% done` : ''} />
                <StatCard label="In Progress" value={stats.inProgressTasks ?? 0} icon="🔄" color="bg-indigo-50" />
                <StatCard label="Pending" value={stats.pendingTasks ?? 0} icon="⏳" color="bg-amber-50" />
                <StatCard label="Overdue" value={stats.overdueTasks ?? 0} icon="🔴" color="bg-red-50"
                    sub={stats.overdueTasks > 0 ? 'Need attention!' : 'All on track'} />
            </div>

            {/* Completion bar */}
            {stats.totalTasks > 0 && (
                <div className="card">
                    <div className="flex justify-between items-center mb-3">
                        <h3 className="font-semibold text-gray-900">Overall Progress</h3>
                        <span className="text-sm font-medium text-primary-600">
                            {Math.round(((stats.completedTasks || 0) / stats.totalTasks) * 100)}% complete
                        </span>
                    </div>
                    <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                        <div
                            className="h-full bg-gradient-to-r from-primary-500 to-primary-400 rounded-full transition-all duration-700"
                            style={{ width: `${Math.round(((stats.completedTasks || 0) / stats.totalTasks) * 100)}%` }}
                        />
                    </div>
                    <div className="flex gap-4 mt-3 text-xs text-gray-500">
                        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" /> {stats.completedTasks} Completed</span>
                        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-blue-400 inline-block" /> {stats.inProgressTasks} In Progress</span>
                        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-gray-300 inline-block" /> {stats.pendingTasks} Pending</span>
                    </div>
                </div>
            )}

            {/* Recent tasks */}
            <div className="card">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-gray-900">Recent Tasks</h3>
                    <Link to="/tasks" className="text-sm text-primary-600 hover:text-primary-700 font-medium">View all →</Link>
                </div>

                {recentTasks.length === 0 ? (
                    <div className="text-center py-8 text-gray-400">
                        <p className="text-4xl mb-2">📭</p>
                        <p>No tasks yet</p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {recentTasks.map(task => (
                            <div key={task._id} className="flex items-start gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors">
                                <div className="flex-1 min-w-0">
                                    <p className={`text-sm font-medium ${task.status === 'completed' ? 'line-through text-gray-400' : 'text-gray-900'}`}>
                                        {task.title}
                                    </p>
                                    <div className="flex items-center gap-2 mt-1 flex-wrap">
                                        {task.project && (
                                            <span className="text-xs text-gray-400 flex items-center gap-1">
                                                <span className="w-2 h-2 rounded-full inline-block" style={{ backgroundColor: task.project.color }} />
                                                {task.project.name}
                                            </span>
                                        )}
                                        {task.dueDate && isValid(new Date(task.dueDate)) && (
                                            <span className="text-xs text-gray-400">{format(new Date(task.dueDate), 'MMM d')}</span>
                                        )}
                                    </div>
                                </div>
                                <div className="flex gap-1.5 flex-shrink-0">
                                    <span className={`badge ${priorityStyles[task.priority] || ''}`}>{task.priority}</span>
                                    <span className={`badge ${statusStyles[task.status] || ''}`}>{task.status}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Quick links */}
            <div className="grid grid-cols-2 gap-4">
                <Link to="/projects" className="card hover:shadow-md transition-all hover:border-primary-200 group">
                    <div className="text-3xl mb-2">📁</div>
                    <h3 className="font-semibold text-gray-900 group-hover:text-primary-600">View Projects</h3>
                    <p className="text-sm text-gray-500 mt-1">{isAdmin ? 'Manage all projects' : 'See your assigned projects'}</p>
                </Link>
                <Link to="/tasks" className="card hover:shadow-md transition-all hover:border-primary-200 group">
                    <div className="text-3xl mb-2">✅</div>
                    <h3 className="font-semibold text-gray-900 group-hover:text-primary-600">View Tasks</h3>
                    <p className="text-sm text-gray-500 mt-1">{isAdmin ? 'Manage all tasks' : 'See your assigned tasks'}</p>
                </Link>
            </div>
        </div>
    );
}