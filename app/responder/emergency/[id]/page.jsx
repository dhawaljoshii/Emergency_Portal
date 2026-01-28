'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import Navbar from '@/components/Navbar';
import Sidebar from '@/components/Sidebar';
import { formatDate } from '@/lib/utils';

const sidebarItems = [
    { icon: '📊', label: 'Dashboard', href: '/responder/dashboard' },
    { icon: '📜', label: 'Incident History', href: '/responder/history' },
];

export default function EmergencyDetail() {
    const { user, loading: authLoading } = useAuth();
    const router = useRouter();
    const params = useParams();
    const [emergency, setEmergency] = useState(null);
    const [loading, setLoading] = useState(true);
    const [updateMessage, setUpdateMessage] = useState('');
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        if (!authLoading && !user) {
            router.push('/responder/login');
            return;
        }
        fetchEmergency();
    }, [user, authLoading, router, params.id]);

    const fetchEmergency = async () => {
        try {
            const response = await fetch(`/api/emergencies/${params.id}`);
            const data = await response.json();
            setEmergency(data.emergency);
        } catch (error) {
            console.error('Failed to fetch emergency:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleStatusChange = async (status) => {
        setSubmitting(true);
        try {
            await fetch(`/api/emergencies/${params.id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    status,
                    assignedTo: status === 'responding' ? user.id : emergency.assignedTo,
                    resolvedAt: status === 'resolved' ? new Date().toISOString() : undefined
                })
            });

            await fetch(`/api/emergencies/${params.id}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    message: status === 'responding'
                        ? `${user.name} (${user.department}) is responding`
                        : `Emergency resolved by ${user.name}`,
                    userId: user.id
                })
            });

            fetchEmergency();
        } catch (error) {
            console.error('Failed to update status:', error);
        } finally {
            setSubmitting(false);
        }
    };

    const handleAddUpdate = async () => {
        if (!updateMessage.trim()) return;
        setSubmitting(true);

        try {
            await fetch(`/api/emergencies/${params.id}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    message: updateMessage,
                    userId: user.id
                })
            });
            setUpdateMessage('');
            fetchEmergency();
        } catch (error) {
            console.error('Failed to add update:', error);
        } finally {
            setSubmitting(false);
        }
    };

    const getUrgencyColor = (urgency) => {
        const colors = { critical: '#ef4444', high: '#f59e0b', medium: '#3b82f6', low: '#10b981' };
        return colors[urgency] || '#64748b';
    };

    const getTypeIcon = (type) => {
        const icons = { Fire: '🔥', Medical: '🏥', Security: '🛡️', Gas: '💨', Power: '⚡', Water: '💧', Natural: '🌪️' };
        return icons[type] || '⚠️';
    };

    if (authLoading || !user || loading) {
        return (
            <div className="loading-container" style={{ minHeight: '100vh' }}>
                <div className="loading-spinner"></div>
            </div>
        );
    }

    if (!emergency) {
        return (
            <div className="app-container">
                <Navbar />
                <Sidebar items={sidebarItems} />
                <main className="main-content">
                    <div className="empty-state">
                        <div className="empty-icon">❌</div>
                        <p>Emergency not found</p>
                        <button className="btn btn-primary" onClick={() => router.back()}>
                            Go Back
                        </button>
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
                <button
                    onClick={() => router.back()}
                    className="btn btn-outline btn-sm"
                    style={{ marginBottom: '1rem' }}
                >
                    ← Back to Dashboard
                </button>

                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem' }}>
                    {/* Main Details */}
                    <div>
                        <div className="card" style={{ marginBottom: '1.5rem' }}>
                            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem', marginBottom: '1.5rem' }}>
                                <span style={{
                                    fontSize: '3rem',
                                    padding: '1rem',
                                    background: `${getUrgencyColor(emergency.urgency)}20`,
                                    borderRadius: 'var(--radius-lg)'
                                }}>
                                    {getTypeIcon(emergency.type)}
                                </span>
                                <div style={{ flex: 1 }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
                                        <span style={{
                                            padding: '4px 12px',
                                            background: getUrgencyColor(emergency.urgency),
                                            color: 'white',
                                            borderRadius: 'var(--radius-full)',
                                            fontSize: '0.75rem',
                                            fontWeight: 600,
                                            textTransform: 'uppercase'
                                        }}>
                                            {emergency.urgency}
                                        </span>
                                        <span className={`emergency-status status-${emergency.status}`}>
                                            {emergency.status}
                                        </span>
                                    </div>
                                    <h1 style={{ margin: '0 0 0.5rem', fontSize: '1.5rem' }}>{emergency.title}</h1>
                                    <p style={{ margin: 0, color: 'var(--text-muted)' }}>
                                        {emergency.type} Emergency • Reported {formatDate(emergency.reportedAt)}
                                    </p>
                                </div>
                            </div>

                            <div style={{
                                padding: '1rem',
                                background: 'var(--bg-tertiary)',
                                borderRadius: 'var(--radius-md)',
                                marginBottom: '1.5rem'
                            }}>
                                <h4 style={{ margin: '0 0 0.5rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>DESCRIPTION</h4>
                                <p style={{ margin: 0 }}>{emergency.description}</p>
                            </div>

                            <div style={{
                                display: 'grid',
                                gridTemplateColumns: 'repeat(3, 1fr)',
                                gap: '1rem'
                            }}>
                                <div style={{ padding: '1rem', background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-md)' }}>
                                    <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', margin: '0 0 0.25rem' }}>BUILDING</p>
                                    <p style={{ fontWeight: 600, margin: 0 }}>{emergency.location?.building || 'N/A'}</p>
                                </div>
                                <div style={{ padding: '1rem', background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-md)' }}>
                                    <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', margin: '0 0 0.25rem' }}>FLAT</p>
                                    <p style={{ fontWeight: 600, margin: 0 }}>{emergency.location?.flat || 'N/A'}</p>
                                </div>
                                <div style={{ padding: '1rem', background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-md)' }}>
                                    <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', margin: '0 0 0.25rem' }}>FLOOR</p>
                                    <p style={{ fontWeight: 600, margin: 0 }}>{emergency.location?.floor || 'N/A'}</p>
                                </div>
                            </div>
                        </div>

                        {/* Updates Timeline */}
                        <div className="card">
                            <div className="card-header">
                                <h2 className="card-title">📋 Response Timeline</h2>
                            </div>

                            {emergency.updates && emergency.updates.length > 0 ? (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                    {emergency.updates.map((update, index) => (
                                        <div
                                            key={index}
                                            style={{
                                                display: 'flex',
                                                gap: '1rem',
                                                paddingLeft: '1rem',
                                                borderLeft: '2px solid var(--border-color)'
                                            }}
                                        >
                                            <div>
                                                <p style={{ margin: '0 0 0.25rem', fontWeight: 500 }}>{update.message}</p>
                                                <p style={{ margin: 0, fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                                                    {formatDate(update.time)}
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p style={{ color: 'var(--text-muted)' }}>No updates yet</p>
                            )}

                            {/* Add Update */}
                            {emergency.status !== 'resolved' && (
                                <div style={{ marginTop: '1.5rem', paddingTop: '1.5rem', borderTop: '1px solid var(--border-color)' }}>
                                    <div className="form-group" style={{ marginBottom: '0.75rem' }}>
                                        <input
                                            type="text"
                                            className="form-input"
                                            placeholder="Add a status update..."
                                            value={updateMessage}
                                            onChange={(e) => setUpdateMessage(e.target.value)}
                                        />
                                    </div>
                                    <button
                                        className="btn btn-primary btn-sm"
                                        onClick={handleAddUpdate}
                                        disabled={!updateMessage.trim() || submitting}
                                    >
                                        Add Update
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Sidebar Actions */}
                    <div>
                        <div className="card">
                            <h3 style={{ margin: '0 0 1rem' }}>Actions</h3>

                            {emergency.status === 'active' && (
                                <button
                                    className="btn btn-warning w-full"
                                    style={{ marginBottom: '0.75rem' }}
                                    onClick={() => handleStatusChange('responding')}
                                    disabled={submitting}
                                >
                                    🚑 Start Responding
                                </button>
                            )}

                            {emergency.status === 'responding' && (
                                <button
                                    className="btn btn-success w-full"
                                    style={{ marginBottom: '0.75rem' }}
                                    onClick={() => handleStatusChange('resolved')}
                                    disabled={submitting}
                                >
                                    ✅ Mark as Resolved
                                </button>
                            )}

                            {emergency.status === 'resolved' && (
                                <div style={{
                                    padding: '1rem',
                                    background: 'rgba(16, 185, 129, 0.1)',
                                    borderRadius: 'var(--radius-md)',
                                    textAlign: 'center'
                                }}>
                                    <span style={{ fontSize: '2rem' }}>✅</span>
                                    <p style={{ margin: '0.5rem 0 0', color: 'var(--success)' }}>
                                        Resolved on {formatDate(emergency.resolvedAt)}
                                    </p>
                                </div>
                            )}
                        </div>

                        {/* Quick Contacts */}
                        <div className="card" style={{ marginTop: '1rem' }}>
                            <h3 style={{ margin: '0 0 1rem' }}>Quick Contacts</h3>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                                <a href="tel:+919876500001" style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '0.75rem',
                                    padding: '0.75rem',
                                    background: 'var(--bg-tertiary)',
                                    borderRadius: 'var(--radius-md)',
                                    textDecoration: 'none',
                                    color: 'inherit'
                                }}>
                                    <span>👨‍💼</span>
                                    <div>
                                        <p style={{ margin: 0, fontWeight: 500 }}>Society Manager</p>
                                        <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--primary-light)' }}>+91 98765 00001</p>
                                    </div>
                                </a>
                                <a href="tel:+919876500000" style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '0.75rem',
                                    padding: '0.75rem',
                                    background: 'var(--bg-tertiary)',
                                    borderRadius: 'var(--radius-md)',
                                    textDecoration: 'none',
                                    color: 'inherit'
                                }}>
                                    <span>👮</span>
                                    <div>
                                        <p style={{ margin: 0, fontWeight: 500 }}>Security Office</p>
                                        <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--primary-light)' }}>+91 98765 00000</p>
                                    </div>
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
