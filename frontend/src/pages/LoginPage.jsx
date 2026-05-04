// pages/LoginPage.jsx
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
    const { login, loading } = useAuth();
    const [form, setForm] = useState({ email: '', password: '' });
    const [error, setError] = useState('');

    const handleChange = (e) => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        const res = await login(form.email, form.password);
        if (!res.success) setError('Invalid email or password');
    };

    const fillDemo = (role) => {
        if (role === 'admin') setForm({ email: 'admin@example.com', password: 'password123' });
        else setForm({ email: 'alice@example.com', password: 'password123' });
    };

    return (
        <div className="min-h-screen flex bg-gray-50">
            {/* Left panel */}
            <div className="hidden lg:flex w-1/2 bg-gray-900 flex-col justify-center px-16">
                <div className="max-w-md">
                    <div className="flex items-center gap-3 mb-10">
                        <div className="w-10 h-10 bg-primary-500 rounded-xl flex items-center justify-center">
                            <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                                <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z" />
                                <path fillRule="evenodd" d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm9.707 5.707a1 1 0 00-1.414-1.414L9 12.586l-1.293-1.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                            </svg>
                        </div>
                        <span className="text-white font-bold text-2xl">TeamFlow</span>
                    </div>
                    <h2 className="text-4xl font-bold text-white mb-4 leading-tight">Manage projects.<br />Ship faster together.</h2>
                    <p className="text-gray-400 text-lg mb-10">Assign tasks, track progress, and keep your team aligned — all in one place.</p>
                    <div className="space-y-4">
                        {['Role-based access control', 'Real-time task tracking', 'Dashboard analytics', 'Team collaboration'].map(f => (
                            <div key={f} className="flex items-center gap-3 text-gray-300">
                                <div className="w-5 h-5 bg-primary-500/20 rounded-full flex items-center justify-center flex-shrink-0">
                                    <svg className="w-3 h-3 text-primary-400" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                                </div>
                                <span>{f}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Right panel */}
            <div className="flex-1 flex items-center justify-center px-6 py-12">
                <div className="w-full max-w-md">
                    <div className="lg:hidden flex items-center gap-2 mb-8">
                        <div className="w-8 h-8 bg-primary-500 rounded-lg flex items-center justify-center">
                            <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                        </div>
                        <span className="font-bold text-xl">TeamFlow</span>
                    </div>

                    <h1 className="text-2xl font-bold text-gray-900 mb-1">Welcome back</h1>
                    <p className="text-gray-500 mb-8">Sign in to your account</p>

                    {/* Demo credentials */}
                    <div className="bg-primary-50 border border-primary-100 rounded-lg p-4 mb-6">
                        <p className="text-xs font-semibold text-primary-700 mb-2">🔑 Demo Accounts</p>
                        <div className="flex gap-2">
                            <button onClick={() => fillDemo('admin')} className="text-xs bg-primary-600 text-white px-3 py-1.5 rounded-md hover:bg-primary-700 transition-colors">
                                Fill Admin
                            </button>
                            <button onClick={() => fillDemo('member')} className="text-xs bg-white border border-primary-300 text-primary-600 px-3 py-1.5 rounded-md hover:bg-primary-50 transition-colors">
                                Fill Member
                            </button>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5">
                        {error && (
                            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">{error}</div>
                        )}

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
                            <input name="email" type="email" required value={form.email} onChange={handleChange}
                                className="input-field" placeholder="you@example.com" />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1.5">Password</label>
                            <input name="password" type="password" required value={form.password} onChange={handleChange}
                                className="input-field" placeholder="••••••••" />
                        </div>

                        <button type="submit" disabled={loading} className="btn-primary w-full py-2.5">
                            {loading ? 'Signing in...' : 'Sign in'}
                        </button>
                    </form>

                    <p className="mt-6 text-center text-sm text-gray-500">
                        Don't have an account?{' '}
                        <Link to="/register" className="text-primary-600 font-medium hover:text-primary-700">Create one</Link>
                    </p>
                </div>
            </div>
        </div>
    );
}