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

const safetyTips = {
    fire: {
        icon: '🔥',
        title: 'Fire Safety',
        color: '#ef4444',
        tips: [
            'Know the location of fire extinguishers on your floor',
            'Never use elevators during a fire - use stairs',
            'Feel doors before opening - if hot, don\'t open',
            'Stay low if there\'s smoke - crawl to safety',
            'Close doors behind you to slow fire spread',
            'Meet at the designated assembly point',
            'Do not go back inside for belongings'
        ]
    },
    medical: {
        icon: '🏥',
        title: 'Medical Emergency',
        color: '#3b82f6',
        tips: [
            'Call for medical help immediately',
            'Keep first aid kits accessible',
            'Learn basic CPR and first aid',
            'Keep a list of allergies and medications handy',
            'Know the blood types of family members',
            'Have emergency contacts easily accessible',
            'Stay calm and provide clear information to responders'
        ]
    },
    earthquake: {
        icon: '🌍',
        title: 'Earthquake Safety',
        color: '#10b981',
        tips: [
            'Drop, Cover, and Hold On',
            'Stay away from windows and heavy objects',
            'If indoors, stay indoors until shaking stops',
            'If outdoors, move to open area away from buildings',
            'After shaking stops, check for injuries and damage',
            'Be prepared for aftershocks',
            'Have an emergency kit ready with supplies for 72 hours'
        ]
    },
    gas: {
        icon: '💨',
        title: 'Gas Leak Safety',
        color: '#f59e0b',
        tips: [
            'Do not switch on/off any electrical appliances',
            'Do not light matches or lighters',
            'Open all windows and doors immediately',
            'Turn off gas supply at the main valve',
            'Evacuate the area immediately',
            'Call gas emergency helpline from outside',
            'Do not re-enter until declared safe by authorities'
        ]
    }
};

const emergencyKit = [
    { item: 'Water (1 gallon per person per day for 3 days)', essential: true },
    { item: 'Non-perishable food supply for 3 days', essential: true },
    { item: 'First aid kit with basic medications', essential: true },
    { item: 'Flashlight with extra batteries', essential: true },
    { item: 'Battery-powered or hand crank radio', essential: false },
    { item: 'Important documents (copies)', essential: true },
    { item: 'Cash in small denominations', essential: true },
    { item: 'Whistle to signal for help', essential: false },
    { item: 'Dust masks', essential: false },
    { item: 'Phone charger/power bank', essential: true },
    { item: 'Blankets or sleeping bags', essential: false },
    { item: 'Change of clothes', essential: false },
    { item: 'Personal hygiene items', essential: false },
    { item: 'Pet supplies (if applicable)', essential: false }
];

export default function SafetyGuidelines() {
    const { user, loading: authLoading } = useAuth();
    const router = useRouter();
    const [activeTab, setActiveTab] = useState('guidelines');
    const [checkedItems, setCheckedItems] = useState([]);

    useEffect(() => {
        if (!authLoading && !user) {
            router.push('/resident/login');
        }
        // Load checked items from localStorage
        const saved = localStorage.getItem('emergencyKitChecklist');
        if (saved) setCheckedItems(JSON.parse(saved));
    }, [user, authLoading, router]);

    const toggleCheckItem = (index) => {
        const newChecked = checkedItems.includes(index)
            ? checkedItems.filter(i => i !== index)
            : [...checkedItems, index];
        setCheckedItems(newChecked);
        localStorage.setItem('emergencyKitChecklist', JSON.stringify(newChecked));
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
                    <h1 className="page-title">📋 Safety Guidelines</h1>
                    <p className="page-subtitle">Be prepared for any emergency situation</p>
                </div>

                {/* Tabs */}
                <div className="tabs">
                    <button
                        className={`tab ${activeTab === 'guidelines' ? 'active' : ''}`}
                        onClick={() => setActiveTab('guidelines')}
                    >
                        Safety Guidelines
                    </button>
                    <button
                        className={`tab ${activeTab === 'kit' ? 'active' : ''}`}
                        onClick={() => setActiveTab('kit')}
                    >
                        Emergency Kit Checklist
                    </button>
                    <button
                        className={`tab ${activeTab === 'evacuation' ? 'active' : ''}`}
                        onClick={() => setActiveTab('evacuation')}
                    >
                        Evacuation Plan
                    </button>
                </div>

                {/* Guidelines Tab */}
                {activeTab === 'guidelines' && (
                    <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '1.5rem' }}>
                        {Object.entries(safetyTips).map(([key, category]) => (
                            <div key={key} className="card">
                                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
                                    <span style={{
                                        fontSize: '2.5rem',
                                        background: `${category.color}20`,
                                        padding: '0.75rem',
                                        borderRadius: 'var(--radius-lg)'
                                    }}>
                                        {category.icon}
                                    </span>
                                    <h3 style={{ margin: 0 }}>{category.title}</h3>
                                </div>

                                <ul style={{
                                    listStyle: 'none',
                                    padding: 0,
                                    margin: 0,
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: '0.75rem'
                                }}>
                                    {category.tips.map((tip, index) => (
                                        <li key={index} style={{
                                            display: 'flex',
                                            alignItems: 'flex-start',
                                            gap: '0.75rem',
                                            padding: '0.5rem',
                                            background: 'var(--bg-tertiary)',
                                            borderRadius: 'var(--radius-md)',
                                            fontSize: '0.9rem'
                                        }}>
                                            <span style={{ color: category.color }}>✓</span>
                                            <span>{tip}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>
                )}

                {/* Emergency Kit Tab */}
                {activeTab === 'kit' && (
                    <div className="card">
                        <div className="card-header">
                            <h2 className="card-title">🎒 Emergency Kit Checklist</h2>
                            <span style={{ color: 'var(--text-muted)' }}>
                                {checkedItems.length} / {emergencyKit.length} items ready
                            </span>
                        </div>

                        <div style={{
                            width: '100%',
                            height: '8px',
                            background: 'var(--bg-tertiary)',
                            borderRadius: '4px',
                            overflow: 'hidden',
                            marginBottom: '1.5rem'
                        }}>
                            <div style={{
                                width: `${(checkedItems.length / emergencyKit.length) * 100}%`,
                                height: '100%',
                                background: 'linear-gradient(90deg, var(--success), var(--success-light))',
                                transition: 'width 0.3s'
                            }} />
                        </div>

                        <div className="checklist">
                            {emergencyKit.map((item, index) => (
                                <div
                                    key={index}
                                    className={`checklist-item ${checkedItems.includes(index) ? 'checked' : ''}`}
                                    onClick={() => toggleCheckItem(index)}
                                >
                                    <div className="checklist-checkbox">
                                        {checkedItems.includes(index) && '✓'}
                                    </div>
                                    <span className="checklist-label">
                                        {item.item}
                                        {item.essential && (
                                            <span style={{
                                                marginLeft: '0.5rem',
                                                padding: '2px 6px',
                                                background: 'rgba(239, 68, 68, 0.2)',
                                                color: 'var(--danger)',
                                                fontSize: '0.7rem',
                                                borderRadius: 'var(--radius-sm)'
                                            }}>
                                                ESSENTIAL
                                            </span>
                                        )}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Evacuation Tab */}
                {activeTab === 'evacuation' && (
                    <div className="card">
                        <div className="card-header">
                            <h2 className="card-title">🚪 Evacuation Plan</h2>
                        </div>

                        <div style={{ display: 'grid', gap: '1.5rem' }}>
                            <div style={{
                                padding: '1.5rem',
                                background: 'var(--bg-tertiary)',
                                borderRadius: 'var(--radius-lg)',
                                borderLeft: '4px solid var(--danger)'
                            }}>
                                <h4 style={{ margin: '0 0 1rem' }}>🚨 During Emergency Evacuation:</h4>
                                <ol style={{ margin: 0, paddingLeft: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                    <li>Stay calm and alert others</li>
                                    <li>Follow the designated evacuation route for your floor</li>
                                    <li>Use stairs, never elevators</li>
                                    <li>Help elderly and children if safe to do so</li>
                                    <li>Proceed to the assembly point in the parking area</li>
                                    <li>Do not re-enter the building until cleared by authorities</li>
                                </ol>
                            </div>

                            <div style={{
                                padding: '1.5rem',
                                background: 'var(--bg-tertiary)',
                                borderRadius: 'var(--radius-lg)',
                                borderLeft: '4px solid var(--success)'
                            }}>
                                <h4 style={{ margin: '0 0 1rem' }}>📍 Assembly Points:</h4>
                                <ul style={{ margin: 0, paddingLeft: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                    <li><strong>Primary:</strong> Main Parking Area (near Gate 1)</li>
                                    <li><strong>Secondary:</strong> Garden Area (near Clubhouse)</li>
                                    <li><strong>Emergency:</strong> Neighboring Society Grounds</li>
                                </ul>
                            </div>

                            <div style={{
                                padding: '1.5rem',
                                background: 'var(--bg-tertiary)',
                                borderRadius: 'var(--radius-lg)',
                                borderLeft: '4px solid var(--info)'
                            }}>
                                <h4 style={{ margin: '0 0 1rem' }}>ℹ️ Important Notes:</h4>
                                <ul style={{ margin: 0, paddingLeft: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                    <li>Know your exit routes - there are 2 staircases per tower</li>
                                    <li>Emergency exits are marked with green signs</li>
                                    <li>Fire extinguishers are located on every floor</li>
                                    <li>Emergency response time: 5-10 minutes</li>
                                </ul>
                            </div>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}
