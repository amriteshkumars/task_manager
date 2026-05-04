// App.jsx - Root component with routing
import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';

// Layout
import AppLayout from './components/layout/AppLayout';

// Pages
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import ProjectsPage from './pages/ProjectsPage';
import ProjectDetailPage from './pages/ProjectDetailPage';
import TasksPage from './pages/TasksPage';

// Loading spinner
const Spinner = () => (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center gap-3">
            <div className="w-10 h-10 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin" />
            <p className="text-sm text-gray-500">Loading TeamFlow...</p>
        </div>
    </div>
);

// Protected route wrapper
const PrivateRoute = ({ children }) => {
    const { user, initialLoading } = useAuth();
    if (initialLoading) return <Spinner />;
    return user ? children : <Navigate to="/login" replace />;
};

// Redirect if already logged in
const PublicRoute = ({ children }) => {
    const { user, initialLoading } = useAuth();
    if (initialLoading) return <Spinner />;
    return user ? <Navigate to="/dashboard" replace /> : children;
};

const AppRoutes = () => (
    <Routes>
        {/* Public routes */}
        <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
        <Route path="/register" element={<PublicRoute><RegisterPage /></PublicRoute>} />

        {/* Protected routes inside layout */}
        <Route path="/" element={<PrivateRoute><AppLayout /></PrivateRoute>}>
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<DashboardPage />} />
            <Route path="projects" element={<ProjectsPage />} />
            <Route path="projects/:id" element={<ProjectDetailPage />} />
            <Route path="tasks" element={<TasksPage />} />
        </Route>

        {/* Catch all */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
);

export default function App() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <AppRoutes />
                <Toaster
                    position="top-right"
                    toastOptions={{
                        duration: 3000,
                        style: { background: '#1f2937', color: '#f9fafb', fontSize: '14px', borderRadius: '10px' },
                        success: { iconTheme: { primary: '#10b981', secondary: '#f9fafb' } },
                        error: { iconTheme: { primary: '#ef4444', secondary: '#f9fafb' } },
                    }}
                />
            </BrowserRouter>
        </AuthProvider>
    );
}