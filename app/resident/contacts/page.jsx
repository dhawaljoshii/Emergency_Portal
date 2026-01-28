'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import Navbar from '@/components/Navbar';
import Sidebar from '@/components/Sidebar';

const sidebarItems = [
    { icon: '📊', label: 'Dashboard', href: '/resident/dashboard' },
    { icon: '🚨', label: 'Report Emergency', href: '/resident/report' },
    { icon: '📞', label: 'Emergency Contacts', href: '/resident/contacts' },
    { icon: '📋', label: 'Safety Guidelines', href: '/resident/safety' },
];

export default function EmergencyContacts() {
    const { user, loading: authLoading } = useAuth();
    const router = useRouter();
    const [contacts, setContacts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!authLoading && !user) {
            router.push('/resident/login');
            return;
        }
        fetchContacts();
    }, [user, authLoading, router]);

    const fetchContacts = async () => {
        try {
            const response = await fetch('/api/resources?type=contacts');
            const data = await response.json();
            setContacts(data.data || []);
        } catch (error) {
            console.error('Failed to fetch contacts:', error);
        } finally {
            setLoading(false);
        }
    };

    const getContactIcon = (type) => {
        const icons = {
            'Fire': '🔥',
            'Medical': '🏥',
            'Security': '🚔',
            'Gas': '💨',
            'Power': '⚡',
            'Water': '💧'
        };
        return icons[type] || '📞';
    };

    const getContactColor = (type) => {
        const colors = {
            'Fire': '#ef4444',
            'Medical': '#3b82f6',
            'Security': '#8b5cf6',
            'Gas': '#f59e0b',
            'Power': '#eab308',
            'Water': '#06b6d4'
        };
        return colors[type] || '#64748b';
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
                    <h1 className="page-title">📞 Emergency Contacts</h1>
                    <p className="page-subtitle">Quick dial important emergency numbers</p>
                </div>

                {/* Emergency Hotlines */}
                <div className="card" style={{ marginBottom: '2rem' }}>
                    <div className="card-header">
                        <h2 className="card-title">🆘 Emergency Hotlines</h2>
                    </div>

                    {loading ? (
                        <div className="loading-container">
                            <div className="loading-spinner"></div>
                        </div>
                    ) : (
                        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1rem' }}>
                            {contacts.map(contact => (
                                <a
                                    key={contact.id}
                                    href={`tel:${contact.phone}`}
                                    className="contact-card"
                                    style={{ textDecoration: 'none' }}
                                >
                                    <div
                                        className="contact-icon"
                                        style={{ background: `${getContactColor(contact.type)}20` }}
                                    >
                                        {getContactIcon(contact.type)}
                                    </div>
                                    <div className="contact-info">
                                        <h4>{contact.name}</h4>
                                        <p className="contact-phone">{contact.phone}</p>
                                    </div>
                                </a>
                            ))}
                        </div>
                    )}
                </div>

                {/* Society Contacts */}
                <div className="card" style={{ marginBottom: '2rem' }}>
                    <div className="card-header">
                        <h2 className="card-title">🏢 Society Contacts</h2>
                    </div>

                    <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1rem' }}>
                        <div className="contact-card">
                            <div className="contact-icon" style={{ background: 'rgba(16, 185, 129, 0.2)' }}>
                                👨‍💼
                            </div>
                            <div className="contact-info">
                                <h4>Society Manager</h4>
                                <p className="contact-phone">+91 98765 00001</p>
                            </div>
                        </div>

                        <div className="contact-card">
                            <div className="contact-icon" style={{ background: 'rgba(139, 92, 246, 0.2)' }}>
                                👮
                            </div>
                            <div className="contact-info">
                                <h4>Security Office</h4>
                                <p className="contact-phone">+91 98765 00000</p>
                            </div>
                        </div>

                        <div className="contact-card">
                            <div className="contact-icon" style={{ background: 'rgba(59, 130, 246, 0.2)' }}>
                                🔧
                            </div>
                            <div className="contact-info">
                                <h4>Maintenance</h4>
                                <p className="contact-phone">+91 98765 00003</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Personal Emergency Contacts */}
                <div className="card">
                    <div className="card-header">
                        <h2 className="card-title">👨‍👩‍👧‍👦 Personal Emergency Contacts</h2>
                        <button className="btn btn-sm btn-outline">+ Add Contact</button>
                    </div>

                    {user.emergencyContacts && user.emergencyContacts.length > 0 ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            {user.emergencyContacts.map((contact, index) => (
                                <div key={index} className="contact-card">
                                    <div className="contact-icon" style={{ background: 'rgba(99, 102, 241, 0.2)' }}>
                                        👤
                                    </div>
                                    <div className="contact-info" style={{ flex: 1 }}>
                                        <h4>{contact.name}</h4>
                                        <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>{contact.relation}</p>
                                        <p className="contact-phone">{contact.phone}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="empty-state">
                            <div className="empty-icon">👤</div>
                            <p>No personal emergency contacts added yet</p>
                            <button className="btn btn-primary btn-sm" style={{ marginTop: '1rem' }}>
                                Add Emergency Contact
                            </button>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}
