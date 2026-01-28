'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import Navbar from '@/components/Navbar';
import Sidebar from '@/components/Sidebar';

const sidebarItems = [
    { icon: '📊', label: 'Dashboard', href: '/management/dashboard' },
    { icon: '📢', label: 'Broadcast Alert', href: '/management/broadcast' },
    { icon: '👥', label: 'Residents', href: '/management/residents' },
    { icon: '🗓️', label: 'Emergency Drills', href: '/management/drills' },
    { icon: '📦', label: 'Resources', href: '/management/resources' },
];

const alertTypes = [
    { type: 'emergency', label: 'Emergency Alert', icon: '🚨', color: '#ef4444' },
    { type: 'warning', label: 'Warning', icon: '⚠️', color: '#f59e0b' },
    { type: 'announcement', label: 'Announcement', icon: '📢', color: '#3b82f6' },
    { type: 'info', label: 'Information', icon: 'ℹ️', color: '#10b981' },
];

export default function BroadcastAlert() {
    const { user, loading: authLoading } = useAuth();
    const router = useRouter();
    const [success, setSuccess] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [formData, setFormData] = useState({
        type: '',
        title: '',
        message: '',
        targetAudience: 'all'
    });

    useEffect(() => {
        if (!authLoading && !user) {
            router.push('/management/login');
        }
    }, [user, authLoading, router]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);

        try {
            const response = await fetch('/api/notifications', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...formData,
                    createdBy: user.id
                })
            });

            if (response.ok) {
                setSuccess(true);
                setTimeout(() => router.push('/management/dashboard'), 2000);
            }
        } catch (error) {
            console.error('Failed to send broadcast:', error);
        } finally {
            setSubmitting(false);
        }
    };

    if (authLoading || !user) {
        return (
            <div className="loading-container" style={{ minHeight: '100vh' }}>
                <div className="loading-spinner"></div>
            </div>
        );
    }

    if (success) {
        return (
            <div className="app-container">
                <Navbar />
                <Sidebar items={sidebarItems} />
                <main className="main-content">
                    <div className="card" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
                        <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>✅</div>
                        <h2>Broadcast Sent Successfully!</h2>
                        <p style={{ color: 'var(--text-muted)' }}>
                            Your message has been sent to all {formData.targetAudience === 'all' ? 'users' : formData.targetAudience}.
                        </p>
                    </div>
                </main>
            </div>
        );
    }

    return (
        <div className="app-container">
            <Navbar />
            <Sidebar items={sidebarItems} />

            <main className="main-content">
                <div className="page-header">
                    <h1 className="page-title">📢 Broadcast Alert</h1>
                    <p className="page-subtitle">Send notifications to residents and staff</p>
                </div>

                <div className="card">
                    <form onSubmit={handleSubmit}>
                        {/* Alert Type */}
                        <div className="form-group">
                            <label className="form-label">Alert Type *</label>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.75rem' }}>
                                {alertTypes.map(at => (
                                    <div
                                        key={at.type}
                                        onClick={() => setFormData({ ...formData, type: at.type })}
                                        style={{
                                            padding: '1rem',
                                            background: formData.type === at.type ? `${at.color}20` : 'var(--bg-tertiary)',
                                            border: `2px solid ${formData.type === at.type ? at.color : 'transparent'}`,
                                            borderRadius: 'var(--radius-md)',
                                            cursor: 'pointer',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '0.75rem'
                                        }}
                                    >
                                        <span style={{ fontSize: '1.5rem' }}>{at.icon}</span>
                                        <span style={{ fontWeight: 500 }}>{at.label}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Target Audience */}
                        <div className="form-group">
                            <label className="form-label">Target Audience *</label>
                            <select
                                className="form-select"
                                value={formData.targetAudience}
                                onChange={(e) => setFormData({ ...formData, targetAudience: e.target.value })}
                            >
                                <option value="all">All Users</option>
                                <option value="residents">Residents Only</option>
                                <option value="responders">Responders Only</option>
                            </select>
                        </div>

                        {/* Title */}
                        <div className="form-group">
                            <label className="form-label">Alert Title *</label>
                            <input
                                type="text"
                                className="form-input"
                                placeholder="e.g., Monthly Fire Drill Scheduled"
                                value={formData.title}
                                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                required
                            />
                        </div>

                        {/* Message */}
                        <div className="form-group">
                            <label className="form-label">Message *</label>
                            <textarea
                                className="form-textarea"
                                placeholder="Enter the full message to be sent..."
                                value={formData.message}
                                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                                required
                                style={{ minHeight: '150px' }}
                            />
                        </div>

                        {/* Preview */}
                        {formData.type && formData.title && (
                            <div style={{
                                marginBottom: '1.5rem',
                                padding: '1rem',
                                background: `${alertTypes.find(a => a.type === formData.type)?.color}20`,
                                borderRadius: 'var(--radius-md)',
                                borderLeft: `4px solid ${alertTypes.find(a => a.type === formData.type)?.color}`
                            }}>
                                <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginBottom: '0.5rem' }}>PREVIEW</p>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                                    <span>{alertTypes.find(a => a.type === formData.type)?.icon}</span>
                                    <strong>{formData.title}</strong>
                                </div>
                                <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{formData.message}</p>
                            </div>
                        )}

                        <div style={{ display: 'flex', gap: '1rem' }}>
                            <button
                                type="button"
                                className="btn btn-secondary"
                                onClick={() => router.back()}
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="btn btn-danger"
                                style={{ flex: 1 }}
                                disabled={!formData.type || !formData.title || !formData.message || submitting}
                            >
                                {submitting ? 'Sending...' : '📢 Send Broadcast'}
                            </button>
                        </div>
                    </form>
                </div>
            </main>
        </div>
    );
}
