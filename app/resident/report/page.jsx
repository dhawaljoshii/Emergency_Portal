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

const emergencyTypes = [
    { type: 'Fire', icon: '🔥', color: '#ef4444', description: 'Fire outbreak, smoke, or gas leak' },
    { type: 'Medical', icon: '🏥', color: '#3b82f6', description: 'Medical emergency or injury' },
    { type: 'Security', icon: '🛡️', color: '#8b5cf6', description: 'Theft, intrusion, or suspicious activity' },
    { type: 'Gas', icon: '💨', color: '#f59e0b', description: 'Gas leak or smell' },
    { type: 'Power', icon: '⚡', color: '#eab308', description: 'Power outage or electrical hazard' },
    { type: 'Water', icon: '💧', color: '#06b6d4', description: 'Water leak, flooding, or pipe burst' },
    { type: 'Natural', icon: '🌪️', color: '#10b981', description: 'Natural disaster or severe weather' },
    { type: 'Other', icon: '⚠️', color: '#64748b', description: 'Other emergency situation' },
];

const urgencyLevels = [
    { level: 'critical', label: 'Critical', color: '#ef4444', description: 'Immediate life-threatening danger' },
    { level: 'high', label: 'High', color: '#f59e0b', description: 'Urgent, needs quick response' },
    { level: 'medium', label: 'Medium', color: '#3b82f6', description: 'Important but not immediately dangerous' },
    { level: 'low', label: 'Low', color: '#10b981', description: 'Non-urgent, can wait for assistance' },
];

export default function ReportEmergency() {
    const { user, loading: authLoading } = useAuth();
    const router = useRouter();
    const [step, setStep] = useState(1);
    const [submitting, setSubmitting] = useState(false);
    const [success, setSuccess] = useState(false);
    const [formData, setFormData] = useState({
        type: '',
        urgency: '',
        title: '',
        description: '',
        building: '',
        flat: '',
        floor: ''
    });

    useEffect(() => {
        if (!authLoading && !user) {
            router.push('/resident/login');
        }
        if (user) {
            setFormData(prev => ({
                ...prev,
                building: user.building || '',
                flat: user.flat || ''
            }));
        }
    }, [user, authLoading, router]);

    const handleSubmit = async () => {
        setSubmitting(true);

        try {
            const response = await fetch('/api/emergencies', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...formData,
                    location: {
                        building: formData.building,
                        flat: formData.flat,
                        floor: parseInt(formData.floor) || 0
                    },
                    reportedBy: user.id
                })
            });

            if (response.ok) {
                setSuccess(true);
                setTimeout(() => router.push('/resident/dashboard'), 2000);
            }
        } catch (error) {
            console.error('Failed to submit emergency:', error);
        } finally {
            setSubmitting(false);
        }
    };

    if (authLoading || !user) {
        return (
            <div className="loading-container" style={{ minHeight: '100vh' }}>
                <div className="loading-spinner"></div>
            </div>
        );
    }

    if (success) {
        return (
            <div className="app-container">
                <Navbar />
                <Sidebar items={sidebarItems} />
                <main className="main-content">
                    <div className="card" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
                        <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>✅</div>
                        <h2>Emergency Reported Successfully!</h2>
                        <p style={{ color: 'var(--text-muted)' }}>
                            Your emergency has been reported. Help is on the way.
                        </p>
                        <p style={{ color: 'var(--text-muted)', marginTop: '1rem' }}>
                            Redirecting to dashboard...
                        </p>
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
                <div className="page-header">
                    <h1 className="page-title">🚨 Report Emergency</h1>
                    <p className="page-subtitle">Step {step} of 3</p>
                </div>

                {/* Progress Bar */}
                <div style={{
                    display: 'flex',
                    gap: '0.5rem',
                    marginBottom: '2rem'
                }}>
                    {[1, 2, 3].map(s => (
                        <div
                            key={s}
                            style={{
                                flex: 1,
                                height: '4px',
                                borderRadius: '2px',
                                background: s <= step ? 'var(--danger)' : 'var(--bg-tertiary)',
                                transition: 'background 0.3s'
                            }}
                        />
                    ))}
                </div>

                <div className="card">
                    {/* Step 1: Emergency Type */}
                    {step === 1 && (
                        <>
                            <h2 style={{ marginBottom: '1.5rem' }}>What type of emergency?</h2>
                            <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem' }}>
                                {emergencyTypes.map(et => (
                                    <div
                                        key={et.type}
                                        onClick={() => {
                                            setFormData({ ...formData, type: et.type });
                                            setStep(2);
                                        }}
                                        style={{
                                            padding: '1.5rem',
                                            background: formData.type === et.type ? `${et.color}20` : 'var(--bg-tertiary)',
                                            border: `2px solid ${formData.type === et.type ? et.color : 'transparent'}`,
                                            borderRadius: 'var(--radius-lg)',
                                            cursor: 'pointer',
                                            textAlign: 'center',
                                            transition: 'all 0.2s'
                                        }}
                                    >
                                        <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>{et.icon}</div>
                                        <h4 style={{ margin: '0 0 0.25rem' }}>{et.type}</h4>
                                        <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', margin: 0 }}>
                                            {et.description}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </>
                    )}

                    {/* Step 2: Urgency & Details */}
                    {step === 2 && (
                        <>
                            <h2 style={{ marginBottom: '1.5rem' }}>Emergency Details</h2>

                            <div className="form-group">
                                <label className="form-label">Urgency Level *</label>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.75rem' }}>
                                    {urgencyLevels.map(ul => (
                                        <div
                                            key={ul.level}
                                            onClick={() => setFormData({ ...formData, urgency: ul.level })}
                                            style={{
                                                padding: '1rem',
                                                background: formData.urgency === ul.level ? `${ul.color}20` : 'var(--bg-tertiary)',
                                                border: `2px solid ${formData.urgency === ul.level ? ul.color : 'transparent'}`,
                                                borderRadius: 'var(--radius-md)',
                                                cursor: 'pointer'
                                            }}
                                        >
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                                <span style={{
                                                    width: '12px',
                                                    height: '12px',
                                                    borderRadius: '50%',
                                                    background: ul.color
                                                }} />
                                                <strong>{ul.label}</strong>
                                            </div>
                                            <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', margin: '0.25rem 0 0' }}>
                                                {ul.description}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="form-group">
                                <label className="form-label">Brief Title *</label>
                                <input
                                    type="text"
                                    className="form-input"
                                    placeholder="e.g., Kitchen fire in flat A-101"
                                    value={formData.title}
                                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                />
                            </div>

                            <div className="form-group">
                                <label className="form-label">Description *</label>
                                <textarea
                                    className="form-textarea"
                                    placeholder="Describe what happened, current situation, and any immediate dangers..."
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                />
                            </div>

                            <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
                                <button className="btn btn-secondary" onClick={() => setStep(1)}>
                                    ← Back
                                </button>
                                <button
                                    className="btn btn-primary"
                                    style={{ flex: 1 }}
                                    onClick={() => setStep(3)}
                                    disabled={!formData.urgency || !formData.title || !formData.description}
                                >
                                    Continue →
                                </button>
                            </div>
                        </>
                    )}

                    {/* Step 3: Location */}
                    {step === 3 && (
                        <>
                            <h2 style={{ marginBottom: '1.5rem' }}>Location Details</h2>

                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem' }}>
                                <div className="form-group">
                                    <label className="form-label">Building/Tower</label>
                                    <select
                                        className="form-select"
                                        value={formData.building}
                                        onChange={(e) => setFormData({ ...formData, building: e.target.value })}
                                    >
                                        <option value="">Select Building</option>
                                        <option value="Tower A">Tower A</option>
                                        <option value="Tower B">Tower B</option>
                                        <option value="Tower C">Tower C</option>
                                    </select>
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Flat Number</label>
                                    <input
                                        type="text"
                                        className="form-input"
                                        placeholder="e.g., A-101"
                                        value={formData.flat}
                                        onChange={(e) => setFormData({ ...formData, flat: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="form-group">
                                <label className="form-label">Floor Number</label>
                                <input
                                    type="number"
                                    className="form-input"
                                    placeholder="e.g., 3"
                                    value={formData.floor}
                                    onChange={(e) => setFormData({ ...formData, floor: e.target.value })}
                                />
                            </div>

                            {/* Summary */}
                            <div style={{
                                padding: '1.5rem',
                                background: 'var(--bg-tertiary)',
                                borderRadius: 'var(--radius-md)',
                                marginTop: '1.5rem',
                                marginBottom: '1.5rem'
                            }}>
                                <h4 style={{ margin: '0 0 1rem', color: 'var(--text-muted)' }}>Summary</h4>
                                <p><strong>Type:</strong> {formData.type}</p>
                                <p><strong>Urgency:</strong> {formData.urgency}</p>
                                <p><strong>Title:</strong> {formData.title}</p>
                                <p><strong>Location:</strong> {formData.building} - {formData.flat}</p>
                            </div>

                            <div style={{ display: 'flex', gap: '1rem' }}>
                                <button className="btn btn-secondary" onClick={() => setStep(2)}>
                                    ← Back
                                </button>
                                <button
                                    className="btn btn-danger"
                                    style={{ flex: 1 }}
                                    onClick={handleSubmit}
                                    disabled={submitting}
                                >
                                    {submitting ? 'Submitting...' : '🚨 Submit Emergency Report'}
                                </button>
                            </div>
                        </>
                    )}
                </div>
            </main>
        </div>
    );
}
