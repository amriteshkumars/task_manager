// pages/RegisterPage.jsx
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
    const { register, loading } = useAuth();
    const [form, setForm] = useState({ name: '', email: '', password: '', role: 'member' });

    const handleChange = (e) => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

    const handleSubmit = async (e) => {
        e.preventDefault();
        await register(form.name, form.email, form.password, form.role);
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 px-6 py-12">
            <div className="w-full max-w-md">
                <div className="flex items-center gap-2 mb-8">
                    <div className="w-8 h-8 bg-primary-500 rounded-lg flex items-center justify-center">
                        <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                    </div>
                    <span className="font-bold text-xl text-gray-900">TeamFlow</span>
                </div>

                <div className="card">
                    <h1 className="text-2xl font-bold text-gray-900 mb-1">Create your account</h1>
                    <p className="text-gray-500 mb-6">Start managing your team's work</p>

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1.5">Full Name</label>
                            <input name="name" type="text" required value={form.name} onChange={handleChange}
                                className="input-field" placeholder="Alex Johnson" />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
                            <input name="email" type="email" required value={form.email} onChange={handleChange}
                                className="input-field" placeholder="you@example.com" />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1.5">Password</label>
                            <input name="password" type="password" required minLength={6} value={form.password} onChange={handleChange}
                                className="input-field" placeholder="Min. 6 characters" />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1.5">Role</label>
                            <select name="role" value={form.role} onChange={handleChange} className="input-field">
                                <option value="member">Member</option>
                                <option value="admin">Admin</option>
                            </select>
                            <p className="text-xs text-gray-400 mt-1">Note: First registered user is always Admin.</p>
                        </div>

                        <button type="submit" disabled={loading} className="btn-primary w-full py-2.5">
                            {loading ? 'Creating account...' : 'Create account'}
                        </button>
                    </form>
                </div>

                <p className="mt-4 text-center text-sm text-gray-500">
                    Already have an account?{' '}
                    <Link to="/login" className="text-primary-600 font-medium hover:text-primary-700">Sign in</Link>
                </p>
            </div>
        </div>
    );
}