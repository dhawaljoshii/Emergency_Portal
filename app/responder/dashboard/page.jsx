'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import Navbar from '@/components/Navbar';
import Sidebar from '@/components/Sidebar';
import EmergencyCard from '@/components/EmergencyCard';
import { sortByUrgency } from '@/lib/utils';

const sidebarItems = [
    { icon: '📊', label: 'Dashboard', href: '/responder/dashboard' },
    { icon: '📜', label: 'Incident History', href: '/responder/history' },
];

export default function ResponderDashboard() {
    const { user, loading: authLoading } = useAuth();
    const router = useRouter();
    const [emergencies, setEmergencies] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('active');

    useEffect(() => {
        if (!authLoading && !user) {
            router.push('/responder/login');
            return;
        }

        if (user && user.role !== 'responder') {
            router.push('/');
            return;
        }

        fetchEmergencies();
    }, [user, authLoading, router]);

    const fetchEmergencies = async () => {
        try {
            const response = await fetch('/api/emergencies');
            const data = await response.json();
            setEmergencies(data.emergencies || []);
        } catch (error) {
            console.error('Failed to fetch emergencies:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleStatusChange = async (id, status) => {
        try {
            await fetch(`/api/emergencies/${id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    status,
                    assignedTo: status === 'responding' ? user.id : undefined,
                    resolvedAt: status === 'resolved' ? new Date().toISOString() : undefined
                })
            });

            // Add update message
            await fetch(`/api/emergencies/${id}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    message: status === 'responding'
                        ? `${user.name} (${user.department}) is responding to this emergency`
                        : `Emergency resolved by ${user.name}`,
                    userId: user.id
                })
            });

            fetchEmergencies();
        } catch (error) {
            console.error('Failed to update status:', error);
        }
    };

    if (authLoading || !user) {
        return (
            <div className="loading-container" style={{ minHeight: '100vh' }}>
                <div className="loading-spinner"></div>
            </div>
        );
    }

    const activeEmergencies = emergencies.filter(e => e.status === 'active');
    const respondingEmergencies = emergencies.filter(e => e.status === 'responding');
    const myEmergencies = emergencies.filter(e => e.assignedTo === user.id && e.status !== 'resolved');

    const filteredEmergencies = emergencies.filter(e => {
        if (filter === 'active') return e.status === 'active';
        if (filter === 'responding') return e.status === 'responding';
        if (filter === 'mine') return e.assignedTo === user.id && e.status !== 'resolved';
        return true;
    });

    const sortedEmergencies = sortByUrgency(filteredEmergencies);

    return (
        <div className="app-container">
            <Navbar />
            <Sidebar items={sidebarItems} />

            <main className="main-content">
                <div className="page-header">
                    <h1 className="page-title">Responder Dashboard</h1>
                    <p className="page-subtitle">{user.name} • {user.department} Department</p>
                </div>

                {/* Stats */}
                <div className="stats-grid">
                    <div className="stat-card" style={{ borderLeft: '4px solid var(--danger)' }}>
                        <div className="stat-icon" style={{ background: 'rgba(239, 68, 68, 0.2)' }}>🚨</div>
                        <div className="stat-content">
                            <h3>{activeEmergencies.length}</h3>
                            <p>Awaiting Response</p>
                        </div>
                    </div>

                    <div className="stat-card" style={{ borderLeft: '4px solid var(--warning)' }}>
                        <div className="stat-icon" style={{ background: 'rgba(245, 158, 11, 0.2)' }}>⏳</div>
                        <div className="stat-content">
                            <h3>{respondingEmergencies.length}</h3>
                            <p>Being Responded</p>
                        </div>
                    </div>

                    <div className="stat-card" style={{ borderLeft: '4px solid var(--info)' }}>
                        <div className="stat-icon" style={{ background: 'rgba(59, 130, 246, 0.2)' }}>👤</div>
                        <div className="stat-content">
                            <h3>{myEmergencies.length}</h3>
                            <p>My Active Cases</p>
                        </div>
                    </div>
                </div>

                {/* Filter Tabs */}
                <div className="tabs">
                    <button
                        className={`tab ${filter === 'active' ? 'active' : ''}`}
                        onClick={() => setFilter('active')}
                    >
                        Awaiting Response ({activeEmergencies.length})
                    </button>
                    <button
                        className={`tab ${filter === 'responding' ? 'active' : ''}`}
                        onClick={() => setFilter('responding')}
                    >
                        In Progress ({respondingEmergencies.length})
                    </button>
                    <button
                        className={`tab ${filter === 'mine' ? 'active' : ''}`}
                        onClick={() => setFilter('mine')}
                    >
                        My Cases ({myEmergencies.length})
                    </button>
                </div>

                {/* Emergencies List */}
                <div className="card">
                    {loading ? (
                        <div className="loading-container">
                            <div className="loading-spinner"></div>
                        </div>
                    ) : sortedEmergencies.length > 0 ? (
                        <div className="grid" style={{ gap: '1rem' }}>
                            {sortedEmergencies.map(emergency => (
                                <div key={emergency.id}>
                                    <EmergencyCard
                                        emergency={emergency}
                                        showActions={true}
                                        onStatusChange={handleStatusChange}
                                        onClick={() => router.push(`/responder/emergency/${emergency.id}`)}
                                    />
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="empty-state">
                            <div className="empty-icon">✅</div>
                            <p>
                                {filter === 'active' && 'No emergencies waiting for response'}
                                {filter === 'responding' && 'No emergencies being responded to'}
                                {filter === 'mine' && 'You have no active cases'}
                            </p>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}
