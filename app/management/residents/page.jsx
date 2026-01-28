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

export default function ResidentsDirectory() {
    const { user, loading: authLoading } = useAuth();
    const router = useRouter();
    const [residents, setResidents] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!authLoading && !user) {
            router.push('/management/login');
            return;
        }
        fetchResidents();
    }, [user, authLoading, router]);

    const fetchResidents = async () => {
        try {
            const response = await fetch('/api/users?role=resident');
            const data = await response.json();
            setResidents(data.users || []);
        } catch (error) {
            console.error('Failed to fetch residents:', error);
        } finally {
            setLoading(false);
        }
    };

    const filteredResidents = residents.filter(r =>
        r.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.flat?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.building?.toLowerCase().includes(searchTerm.toLowerCase())
    );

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
                    <h1 className="page-title">👥 Resident Directory</h1>
                    <p className="page-subtitle">{residents.length} registered residents</p>
                </div>

                {/* Search */}
                <div className="card" style={{ marginBottom: '1.5rem', padding: '1rem' }}>
                    <input
                        type="text"
                        className="form-input"
                        placeholder="Search by name, flat, or building..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        style={{ marginBottom: 0 }}
                    />
                </div>

                {/* Residents Table */}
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
                                        <th>Name</th>
                                        <th>Building</th>
                                        <th>Flat</th>
                                        <th>Phone</th>
                                        <th>Emergency Contacts</th>
                                        <th>Joined</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredResidents.map(resident => (
                                        <tr key={resident.id}>
                                            <td>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                                    <div style={{
                                                        width: '36px',
                                                        height: '36px',
                                                        borderRadius: '50%',
                                                        background: 'linear-gradient(135deg, var(--resident-primary), var(--resident-dark))',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        fontWeight: 600,
                                                        fontSize: '0.875rem'
                                                    }}>
                                                        {resident.name.charAt(0)}
                                                    </div>
                                                    <div>
                                                        <p style={{ fontWeight: 500, margin: 0 }}>{resident.name}</p>
                                                        <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', margin: 0 }}>
                                                            {resident.email}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>{resident.building || '-'}</td>
                                            <td><strong>{resident.flat || '-'}</strong></td>
                                            <td>{resident.phone || '-'}</td>
                                            <td>
                                                {resident.emergencyContacts?.length > 0 ? (
                                                    <span style={{
                                                        padding: '4px 8px',
                                                        background: 'rgba(16, 185, 129, 0.2)',
                                                        color: 'var(--success)',
                                                        borderRadius: 'var(--radius-sm)',
                                                        fontSize: '0.8125rem'
                                                    }}>
                                                        {resident.emergencyContacts.length} contact(s)
                                                    </span>
                                                ) : (
                                                    <span style={{
                                                        padding: '4px 8px',
                                                        background: 'rgba(239, 68, 68, 0.2)',
                                                        color: 'var(--danger)',
                                                        borderRadius: 'var(--radius-sm)',
                                                        fontSize: '0.8125rem'
                                                    }}>
                                                        None
                                                    </span>
                                                )}
                                            </td>
                                            <td style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                                                {new Date(resident.createdAt).toLocaleDateString()}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>

                            {filteredResidents.length === 0 && (
                                <div className="empty-state">
                                    <div className="empty-icon">🔍</div>
                                    <p>No residents found</p>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}
