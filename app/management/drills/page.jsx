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

export default function EmergencyDrills() {
    const { user, loading: authLoading } = useAuth();
    const router = useRouter();
    const [drills, setDrills] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [newDrill, setNewDrill] = useState({ type: 'Fire', scheduledDate: '' });

    useEffect(() => {
        if (!authLoading && !user) {
            router.push('/management/login');
            return;
        }
        fetchDrills();
    }, [user, authLoading, router]);

    const fetchDrills = async () => {
        try {
            const response = await fetch('/api/resources?type=drills');
            const data = await response.json();
            setDrills(data.data || []);
        } catch (error) {
            console.error('Failed to fetch drills:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateDrill = async () => {
        try {
            await fetch('/api/resources', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...newDrill,
                    createdBy: user.id
                })
            });
            setShowModal(false);
            setNewDrill({ type: 'Fire', scheduledDate: '' });
            fetchDrills();
        } catch (error) {
            console.error('Failed to create drill:', error);
        }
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
                <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                        <h1 className="page-title">🗓️ Emergency Drills</h1>
                        <p className="page-subtitle">Schedule and manage safety drills</p>
                    </div>
                    <button className="btn btn-primary" onClick={() => setShowModal(true)}>
                        + Schedule Drill
                    </button>
                </div>

                {/* Drills Grid */}
                <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.5rem' }}>
                    {loading ? (
                        <div className="loading-container">
                            <div className="loading-spinner"></div>
                        </div>
                    ) : drills.length > 0 ? (
                        drills.map(drill => (
                            <div key={drill.id} className="card">
                                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                                    <span style={{
                                        fontSize: '2rem',
                                        padding: '0.75rem',
                                        background: drill.type === 'Fire' ? 'rgba(239, 68, 68, 0.2)' : 'rgba(59, 130, 246, 0.2)',
                                        borderRadius: 'var(--radius-lg)'
                                    }}>
                                        {drill.type === 'Fire' ? '🔥' : drill.type === 'Medical' ? '🏥' : '🌪️'}
                                    </span>
                                    <div>
                                        <h3 style={{ margin: 0 }}>{drill.type} Drill</h3>
                                        <span className={`emergency-status ${drill.status === 'scheduled' ? 'status-responding' : 'status-resolved'}`}>
                                            {drill.status}
                                        </span>
                                    </div>
                                </div>

                                <div style={{ fontSize: '0.9rem' }}>
                                    <p style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                        <span>📅</span>
                                        <strong>Date:</strong> {new Date(drill.scheduledDate).toLocaleDateString()}
                                    </p>
                                    <p style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                        <span>🕐</span>
                                        <strong>Time:</strong> {new Date(drill.scheduledDate).toLocaleTimeString()}
                                    </p>
                                    <p style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                        <span>👥</span>
                                        <strong>Attendees:</strong> {drill.attendees?.length || 0} participants
                                    </p>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="empty-state" style={{ gridColumn: '1 / -1' }}>
                            <div className="empty-icon">📅</div>
                            <p>No drills scheduled</p>
                            <button className="btn btn-primary btn-sm" onClick={() => setShowModal(true)}>
                                Schedule First Drill
                            </button>
                        </div>
                    )}
                </div>

                {/* Modal */}
                {showModal && (
                    <div style={{
                        position: 'fixed',
                        inset: 0,
                        background: 'rgba(0,0,0,0.7)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        zIndex: 1100
                    }}>
                        <div className="card" style={{ width: '100%', maxWidth: '450px' }}>
                            <h2 style={{ marginBottom: '1.5rem' }}>Schedule New Drill</h2>

                            <div className="form-group">
                                <label className="form-label">Drill Type</label>
                                <select
                                    className="form-select"
                                    value={newDrill.type}
                                    onChange={(e) => setNewDrill({ ...newDrill, type: e.target.value })}
                                >
                                    <option value="Fire">Fire Drill</option>
                                    <option value="Medical">Medical Emergency Drill</option>
                                    <option value="Earthquake">Earthquake Drill</option>
                                    <option value="Evacuation">General Evacuation</option>
                                </select>
                            </div>

                            <div className="form-group">
                                <label className="form-label">Date & Time</label>
                                <input
                                    type="datetime-local"
                                    className="form-input"
                                    value={newDrill.scheduledDate}
                                    onChange={(e) => setNewDrill({ ...newDrill, scheduledDate: e.target.value })}
                                />
                            </div>

                            <div style={{ display: 'flex', gap: '1rem' }}>
                                <button className="btn btn-secondary" onClick={() => setShowModal(false)}>
                                    Cancel
                                </button>
                                <button
                                    className="btn btn-primary"
                                    style={{ flex: 1 }}
                                    onClick={handleCreateDrill}
                                    disabled={!newDrill.scheduledDate}
                                >
                                    Schedule Drill
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}
