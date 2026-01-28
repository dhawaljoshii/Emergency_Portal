'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import Navbar from '@/components/Navbar';
import Sidebar from '@/components/Sidebar';
import { formatDate } from '@/lib/utils';

const sidebarItems = [
    { icon: '📊', label: 'Dashboard', href: '/responder/dashboard' },
    { icon: '📜', label: 'Incident History', href: '/responder/history' },
];

export default function IncidentHistory() {
    const { user, loading: authLoading } = useAuth();
    const router = useRouter();
    const [emergencies, setEmergencies] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');

    useEffect(() => {
        if (!authLoading && !user) {
            router.push('/responder/login');
            return;
        }
        fetchEmergencies();
    }, [user, authLoading, router]);

    const fetchEmergencies = async () => {
        try {
            const response = await fetch('/api/emergencies');
            const data = await response.json();
            // Sort by date, newest first
            const sorted = (data.emergencies || []).sort((a, b) =>
                new Date(b.reportedAt) - new Date(a.reportedAt)
            );
            setEmergencies(sorted);
        } catch (error) {
            console.error('Failed to fetch emergencies:', error);
        } finally {
            setLoading(false);
        }
    };

    const getTypeIcon = (type) => {
        const icons = { Fire: '🔥', Medical: '🏥', Security: '🛡️', Gas: '💨', Power: '⚡', Water: '💧', Natural: '🌪️' };
        return icons[type] || '⚠️';
    };

    const filteredEmergencies = emergencies.filter(e => {
        if (filter === 'all') return true;
        if (filter === 'resolved') return e.status === 'resolved';
        if (filter === 'mine') return e.assignedTo === user?.id;
        return true;
    });

    const stats = {
        total: emergencies.length,
        resolved: emergencies.filter(e => e.status === 'resolved').length,
        mine: emergencies.filter(e => e.assignedTo === user?.id).length
    };

    if (authLoading || !user) {
        return (
            <div className="loading-container" style={{ minHeight: '100vh' }}>
                <div className="loading-spinner"></div>
            </div>
        );
    }

    return (
        <div className="app-container">
            <Navbar />
            <Sidebar items={sidebarItems} />

            <main className="main-content">
                <div className="page-header">
                    <h1 className="page-title">📜 Incident History</h1>
                    <p className="page-subtitle">All emergency incidents and responses</p>
                </div>

                {/* Stats */}
                <div className="stats-grid" style={{ marginBottom: '1.5rem' }}>
                    <div className="stat-card">
                        <div className="stat-icon" style={{ background: 'rgba(99, 102, 241, 0.2)' }}>📊</div>
                        <div className="stat-content">
                            <h3>{stats.total}</h3>
                            <p>Total Incidents</p>
                        </div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-icon" style={{ background: 'rgba(16, 185, 129, 0.2)' }}>✅</div>
                        <div className="stat-content">
                            <h3>{stats.resolved}</h3>
                            <p>Resolved</p>
                        </div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-icon" style={{ background: 'rgba(245, 158, 11, 0.2)' }}>👤</div>
                        <div className="stat-content">
                            <h3>{stats.mine}</h3>
                            <p>My Responses</p>
                        </div>
                    </div>
                </div>

                {/* Filter */}
                <div className="tabs">
                    <button
                        className={`tab ${filter === 'all' ? 'active' : ''}`}
                        onClick={() => setFilter('all')}
                    >
                        All Incidents
                    </button>
                    <button
                        className={`tab ${filter === 'resolved' ? 'active' : ''}`}
                        onClick={() => setFilter('resolved')}
                    >
                        Resolved
                    </button>
                    <button
                        className={`tab ${filter === 'mine' ? 'active' : ''}`}
                        onClick={() => setFilter('mine')}
                    >
                        My Responses
                    </button>
                </div>

                {/* Table */}
                <div className="card">
                    {loading ? (
                        <div className="loading-container">
                            <div className="loading-spinner"></div>
                        </div>
                    ) : (
                        <div className="table-container">
                            <table>
                                <thead>
                                    <tr>
                                        <th>Type</th>
                                        <th>Title</th>
                                        <th>Location</th>
                                        <th>Urgency</th>
                                        <th>Status</th>
                                        <th>Reported</th>
                                        <th>Resolved</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredEmergencies.map(emergency => (
                                        <tr
                                            key={emergency.id}
                                            onClick={() => router.push(`/responder/emergency/${emergency.id}`)}
                                            style={{ cursor: 'pointer' }}
                                        >
                                            <td>
                                                <span style={{ fontSize: '1.5rem' }}>{getTypeIcon(emergency.type)}</span>
                                            </td>
                                            <td>
                                                <strong>{emergency.title}</strong>
                                                <p style={{ margin: 0, fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                                                    {emergency.type}
                                                </p>
                                            </td>
                                            <td>
                                                {emergency.location?.building} - {emergency.location?.flat}
                                            </td>
                                            <td>
                                                <span style={{
                                                    padding: '4px 10px',
                                                    borderRadius: 'var(--radius-full)',
                                                    fontSize: '0.75rem',
                                                    fontWeight: 600,
                                                    textTransform: 'uppercase',
                                                    background: emergency.urgency === 'critical' ? 'rgba(239, 68, 68, 0.2)' :
                                                        emergency.urgency === 'high' ? 'rgba(245, 158, 11, 0.2)' :
                                                            emergency.urgency === 'medium' ? 'rgba(59, 130, 246, 0.2)' : 'rgba(16, 185, 129, 0.2)',
                                                    color: emergency.urgency === 'critical' ? 'var(--danger)' :
                                                        emergency.urgency === 'high' ? 'var(--warning)' :
                                                            emergency.urgency === 'medium' ? 'var(--info)' : 'var(--success)'
                                                }}>
                                                    {emergency.urgency}
                                                </span>
                                            </td>
                                            <td>
                                                <span className={`emergency-status status-${emergency.status}`}>
                                                    {emergency.status}
                                                </span>
                                            </td>
                                            <td style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                                                {formatDate(emergency.reportedAt)}
                                            </td>
                                            <td style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                                                {emergency.resolvedAt ? formatDate(emergency.resolvedAt) : '-'}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>

                            {filteredEmergencies.length === 0 && (
                                <div className="empty-state">
                                    <div className="empty-icon">📋</div>
                                    <p>No incidents found</p>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}
