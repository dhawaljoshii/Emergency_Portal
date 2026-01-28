'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import Navbar from '@/components/Navbar';
import Sidebar from '@/components/Sidebar';
import EmergencyCard from '@/components/EmergencyCard';
import AlertBanner from '@/components/AlertBanner';

const sidebarItems = [
    { icon: '📊', label: 'Dashboard', href: '/resident/dashboard' },
    { icon: '🚨', label: 'Report Emergency', href: '/resident/report' },
    { icon: '📞', label: 'Emergency Contacts', href: '/resident/contacts' },
    { icon: '📋', label: 'Safety Guidelines', href: '/resident/safety' },
];

export default function ResidentDashboard() {
    const { user, loading: authLoading } = useAuth();
    const router = useRouter();
    const [emergencies, setEmergencies] = useState([]);
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!authLoading && !user) {
            router.push('/resident/login');
            return;
        }

        if (user && user.role !== 'resident') {
            router.push('/');
            return;
        }

        fetchData();
    }, [user, authLoading, router]);

    const fetchData = async () => {
        try {
            const [emergenciesRes, notificationsRes] = await Promise.all([
                fetch('/api/emergencies').then(r => r.json()),
                fetch('/api/notifications?audience=residents').then(r => r.json())
            ]);

            setEmergencies(emergenciesRes.emergencies || []);
            setNotifications(notificationsRes.notifications || []);
        } catch (error) {
            console.error('Failed to fetch data:', error);
        } finally {
            setLoading(false);
        }
    };

    if (authLoading || !user) {
        return (
            <div className="loading-container" style={{ minHeight: '100vh' }}>
                <div className="loading-spinner"></div>
                <p>Loading...</p>
            </div>
        );
    }

    const activeEmergencies = emergencies.filter(e => e.status === 'active');
    const recentNotifications = notifications.slice(0, 3);

    return (
        <div className="app-container">
            <Navbar />
            <Sidebar items={sidebarItems} />

            <main className="main-content">
                <div className="page-header">
                    <h1 className="page-title">Welcome, {user.name}!</h1>
                    <p className="page-subtitle">
                        {user.flat && `${user.building} - ${user.flat}`}
                    </p>
                </div>

                {/* Active Alerts */}
                {activeEmergencies.filter(e => e.urgency === 'critical').map(alert => (
                    <AlertBanner
                        key={alert.id}
                        alert={{
                            id: alert.id,
                            type: 'critical',
                            title: `🚨 ${alert.type} Emergency`,
                            message: `${alert.title} - ${alert.location?.building}`
                        }}
                    />
                ))}

                {/* Quick Actions */}
                <div className="stats-grid" style={{ marginBottom: '2rem' }}>
                    <Link href="/resident/report" className="stat-card" style={{ textDecoration: 'none', cursor: 'pointer' }}>
                        <div className="stat-icon" style={{ background: 'rgba(239, 68, 68, 0.2)' }}>🆘</div>
                        <div className="stat-content">
                            <h3 style={{ fontSize: '1.25rem' }}>Report Emergency</h3>
                            <p>Quick report for urgent situations</p>
                        </div>
                    </Link>

                    <Link href="/resident/contacts" className="stat-card" style={{ textDecoration: 'none' }}>
                        <div className="stat-icon" style={{ background: 'rgba(59, 130, 246, 0.2)' }}>📞</div>
                        <div className="stat-content">
                            <h3 style={{ fontSize: '1.25rem' }}>Emergency Contacts</h3>
                            <p>Quick dial important numbers</p>
                        </div>
                    </Link>

                    <Link href="/resident/safety" className="stat-card" style={{ textDecoration: 'none' }}>
                        <div className="stat-icon" style={{ background: 'rgba(16, 185, 129, 0.2)' }}>📋</div>
                        <div className="stat-content">
                            <h3 style={{ fontSize: '1.25rem' }}>Safety Guidelines</h3>
                            <p>Emergency preparedness tips</p>
                        </div>
                    </Link>
                </div>

                {/* Active Emergencies */}
                <div className="card" style={{ marginBottom: '2rem' }}>
                    <div className="card-header">
                        <h2 className="card-title">🚨 Active Emergencies</h2>
                        <span className="sidebar-badge">{activeEmergencies.length}</span>
                    </div>

                    {loading ? (
                        <div className="loading-container">
                            <div className="loading-spinner"></div>
                        </div>
                    ) : activeEmergencies.length > 0 ? (
                        <div className="grid" style={{ gap: '1rem' }}>
                            {activeEmergencies.map(emergency => (
                                <EmergencyCard key={emergency.id} emergency={emergency} />
                            ))}
                        </div>
                    ) : (
                        <div className="empty-state">
                            <div className="empty-icon">✅</div>
                            <p>No active emergencies. Stay safe!</p>
                        </div>
                    )}
                </div>

                {/* Recent Notifications */}
                <div className="card">
                    <div className="card-header">
                        <h2 className="card-title">📢 Announcements</h2>
                    </div>

                    {recentNotifications.length > 0 ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            {recentNotifications.map(notif => (
                                <div
                                    key={notif.id}
                                    style={{
                                        padding: '1rem',
                                        background: 'var(--bg-tertiary)',
                                        borderRadius: 'var(--radius-md)',
                                        borderLeft: '3px solid var(--primary)'
                                    }}
                                >
                                    <h4 style={{ margin: '0 0 0.5rem', fontSize: '1rem' }}>{notif.title}</h4>
                                    <p style={{ margin: 0, fontSize: '0.875rem' }}>{notif.message}</p>
                                    <small style={{ color: 'var(--text-muted)', marginTop: '0.5rem', display: 'block' }}>
                                        {new Date(notif.createdAt).toLocaleDateString()}
                                    </small>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="empty-state">
                            <p>No announcements at this time</p>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}
