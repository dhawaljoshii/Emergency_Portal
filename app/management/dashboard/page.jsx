'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import Navbar from '@/components/Navbar';
import Sidebar from '@/components/Sidebar';
import EmergencyCard from '@/components/EmergencyCard';

const sidebarItems = [
    { icon: '📊', label: 'Dashboard', href: '/management/dashboard' },
    { icon: '📢', label: 'Broadcast Alert', href: '/management/broadcast' },
    { icon: '👥', label: 'Residents', href: '/management/residents' },
    { icon: '🗓️', label: 'Emergency Drills', href: '/management/drills' },
    { icon: '📦', label: 'Resources', href: '/management/resources' },
];

export default function ManagementDashboard() {
    const { user, loading: authLoading } = useAuth();
    const router = useRouter();
    const [data, setData] = useState({
        emergencies: [],
        users: [],
        resources: []
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!authLoading && !user) {
            router.push('/management/login');
            return;
        }

        if (user && user.role !== 'management') {
            router.push('/');
            return;
        }

        fetchData();
    }, [user, authLoading, router]);

    const fetchData = async () => {
        try {
            const [emergenciesRes, usersRes, resourcesRes] = await Promise.all([
                fetch('/api/emergencies').then(r => r.json()),
                fetch('/api/users').then(r => r.json()),
                fetch('/api/resources').then(r => r.json())
            ]);

            setData({
                emergencies: emergenciesRes.emergencies || [],
                users: usersRes.users || [],
                resources: resourcesRes.data || {}
            });
        } catch (error) {
            console.error('Failed to fetch data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleStatusChange = async (id, status) => {
        try {
            await fetch(`/api/emergencies/${id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status })
            });
            fetchData();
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

    const activeEmergencies = data.emergencies.filter(e => e.status === 'active');
    const respondingEmergencies = data.emergencies.filter(e => e.status === 'responding');
    const residents = data.users.filter(u => u.role === 'resident');
    const responders = data.users.filter(u => u.role === 'responder');

    return (
        <div className="app-container">
            <Navbar />
            <Sidebar items={sidebarItems} />

            <main className="main-content">
                <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                        <h1 className="page-title">Management Dashboard</h1>
                        <p className="page-subtitle">Welcome, {user.name} • {user.designation}</p>
                    </div>
                    <Link href="/management/broadcast" className="btn btn-danger">
                        📢 Broadcast Alert
                    </Link>
                </div>

                {/* Stats Grid */}
                <div className="stats-grid">
                    <div className="stat-card">
                        <div className="stat-icon" style={{ background: 'rgba(239, 68, 68, 0.2)' }}>🚨</div>
                        <div className="stat-content">
                            <h3>{activeEmergencies.length}</h3>
                            <p>Active Emergencies</p>
                        </div>
                    </div>

                    <div className="stat-card">
                        <div className="stat-icon" style={{ background: 'rgba(245, 158, 11, 0.2)' }}>⏳</div>
                        <div className="stat-content">
                            <h3>{respondingEmergencies.length}</h3>
                            <p>Being Responded</p>
                        </div>
                    </div>

                    <div className="stat-card">
                        <div className="stat-icon" style={{ background: 'rgba(16, 185, 129, 0.2)' }}>👥</div>
                        <div className="stat-content">
                            <h3>{residents.length}</h3>
                            <p>Registered Residents</p>
                        </div>
                    </div>

                    <div className="stat-card">
                        <div className="stat-icon" style={{ background: 'rgba(59, 130, 246, 0.2)' }}>🚑</div>
                        <div className="stat-content">
                            <h3>{responders.length}</h3>
                            <p>Active Responders</p>
                        </div>
                    </div>
                </div>

                {/* Active Emergencies */}
                <div className="card" style={{ marginBottom: '2rem' }}>
                    <div className="card-header">
                        <h2 className="card-title">🚨 Active Emergencies</h2>
                        <span className="sidebar-badge">{activeEmergencies.length + respondingEmergencies.length}</span>
                    </div>

                    {loading ? (
                        <div className="loading-container">
                            <div className="loading-spinner"></div>
                        </div>
                    ) : activeEmergencies.length + respondingEmergencies.length > 0 ? (
                        <div className="grid" style={{ gap: '1rem' }}>
                            {[...activeEmergencies, ...respondingEmergencies].map(emergency => (
                                <EmergencyCard
                                    key={emergency.id}
                                    emergency={emergency}
                                    showActions={true}
                                    onStatusChange={handleStatusChange}
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="empty-state">
                            <div className="empty-icon">✅</div>
                            <p>No active emergencies</p>
                        </div>
                    )}
                </div>

                {/* Quick Links */}
                <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem' }}>
                    <Link href="/management/residents" className="card" style={{ textDecoration: 'none' }}>
                        <h3>👥 Resident Directory</h3>
                        <p>View and manage all registered residents</p>
                    </Link>

                    <Link href="/management/drills" className="card" style={{ textDecoration: 'none' }}>
                        <h3>🗓️ Emergency Drills</h3>
                        <p>Schedule and manage safety drills</p>
                    </Link>

                    <Link href="/management/resources" className="card" style={{ textDecoration: 'none' }}>
                        <h3>📦 Resource Inventory</h3>
                        <p>Track emergency equipment and supplies</p>
                    </Link>
                </div>
            </main>
        </div>
    );
}
