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

const categoryIcons = {
    'Fire Safety': '🧯',
    'Medical': '🏥',
    'Power': '⚡',
    'Security': '🔒'
};

const categoryColors = {
    'Fire Safety': '#ef4444',
    'Medical': '#3b82f6',
    'Power': '#f59e0b',
    'Security': '#8b5cf6'
};

export default function ResourceInventory() {
    const { user, loading: authLoading } = useAuth();
    const router = useRouter();
    const [resources, setResources] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!authLoading && !user) {
            router.push('/management/login');
            return;
        }
        fetchResources();
    }, [user, authLoading, router]);

    const fetchResources = async () => {
        try {
            const response = await fetch('/api/resources?type=resources');
            const data = await response.json();
            setResources(data.data || []);
        } catch (error) {
            console.error('Failed to fetch resources:', error);
        } finally {
            setLoading(false);
        }
    };

    if (authLoading || !user) {
        return (
            <div className="loading-container" style={{ minHeight: '100vh' }}>
                <div className="loading-spinner"></div>
            </div>
        );
    }

    // Group by category
    const groupedResources = resources.reduce((acc, resource) => {
        const category = resource.category || 'Other';
        if (!acc[category]) acc[category] = [];
        acc[category].push(resource);
        return acc;
    }, {});

    return (
        <div className="app-container">
            <Navbar />
            <Sidebar items={sidebarItems} />

            <main className="main-content">
                <div className="page-header">
                    <h1 className="page-title">📦 Resource Inventory</h1>
                    <p className="page-subtitle">Emergency equipment and supplies</p>
                </div>

                {/* Stats */}
                <div className="stats-grid" style={{ marginBottom: '2rem' }}>
                    <div className="stat-card">
                        <div className="stat-icon" style={{ background: 'rgba(99, 102, 241, 0.2)' }}>📦</div>
                        <div className="stat-content">
                            <h3>{resources.length}</h3>
                            <p>Total Resources</p>
                        </div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-icon" style={{ background: 'rgba(16, 185, 129, 0.2)' }}>✅</div>
                        <div className="stat-content">
                            <h3>{Object.keys(groupedResources).length}</h3>
                            <p>Categories</p>
                        </div>
                    </div>
                </div>

                {loading ? (
                    <div className="loading-container">
                        <div className="loading-spinner"></div>
                    </div>
                ) : (
                    Object.entries(groupedResources).map(([category, items]) => (
                        <div key={category} className="card" style={{ marginBottom: '1.5rem' }}>
                            <div className="card-header">
                                <h2 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <span>{categoryIcons[category] || '📦'}</span>
                                    {category}
                                </h2>
                                <span style={{
                                    padding: '4px 12px',
                                    background: `${categoryColors[category] || '#64748b'}20`,
                                    color: categoryColors[category] || '#64748b',
                                    borderRadius: 'var(--radius-full)',
                                    fontSize: '0.875rem',
                                    fontWeight: 500
                                }}>
                                    {items.length} items
                                </span>
                            </div>

                            <div className="table-container">
                                <table>
                                    <thead>
                                        <tr>
                                            <th>Item</th>
                                            <th>Quantity</th>
                                            <th>Location</th>
                                            <th>Last Inspection</th>
                                            <th>Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {items.map(resource => {
                                            const inspectionDate = new Date(resource.lastInspection);
                                            const daysSinceInspection = Math.floor((Date.now() - inspectionDate) / (1000 * 60 * 60 * 24));
                                            const needsInspection = daysSinceInspection > 30;

                                            return (
                                                <tr key={resource.id}>
                                                    <td><strong>{resource.name}</strong></td>
                                                    <td>
                                                        <span style={{
                                                            padding: '4px 10px',
                                                            background: resource.quantity > 5 ? 'rgba(16, 185, 129, 0.2)' : 'rgba(245, 158, 11, 0.2)',
                                                            color: resource.quantity > 5 ? 'var(--success)' : 'var(--warning)',
                                                            borderRadius: 'var(--radius-sm)',
                                                            fontWeight: 600
                                                        }}>
                                                            {resource.quantity}
                                                        </span>
                                                    </td>
                                                    <td>{resource.location}</td>
                                                    <td>{inspectionDate.toLocaleDateString()}</td>
                                                    <td>
                                                        {needsInspection ? (
                                                            <span style={{
                                                                padding: '4px 10px',
                                                                background: 'rgba(239, 68, 68, 0.2)',
                                                                color: 'var(--danger)',
                                                                borderRadius: 'var(--radius-sm)',
                                                                fontSize: '0.8125rem'
                                                            }}>
                                                                Needs Inspection
                                                            </span>
                                                        ) : (
                                                            <span style={{
                                                                padding: '4px 10px',
                                                                background: 'rgba(16, 185, 129, 0.2)',
                                                                color: 'var(--success)',
                                                                borderRadius: 'var(--radius-sm)',
                                                                fontSize: '0.8125rem'
                                                            }}>
                                                                OK
                                                            </span>
                                                        )}
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    ))
                )}
            </main>
        </div>
    );
}
