'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';

export default function ResidentLogin() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const router = useRouter();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        const result = await login(email, password, 'resident');

        if (result.success) {
            router.push('/resident/dashboard');
        } else {
            setError(result.error);
        }

        setLoading(false);
    };

    return (
        <div className="auth-page">
            <div className="auth-card" style={{ '--portal-color': 'var(--resident-primary)' }}>
                <div className="auth-header">
                    <div className="auth-logo">🏠</div>
                    <h1 className="auth-title">Resident Portal</h1>
                    <p className="auth-subtitle">Sign in to access your emergency dashboard</p>
                </div>

                {error && <div className="auth-error">{error}</div>}

                <form className="auth-form" onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label className="form-label">Email Address</label>
                        <input
                            type="email"
                            className="form-input"
                            placeholder="Enter your email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Password</label>
                        <input
                            type="password"
                            className="form-input"
                            placeholder="Enter your password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        className="btn btn-lg"
                        style={{ background: 'linear-gradient(135deg, var(--resident-primary), var(--resident-dark))' }}
                        disabled={loading}
                    >
                        {loading ? 'Signing in...' : 'Sign In'}
                    </button>
                </form>

                <div className="auth-footer">
                    <p>Don't have an account? <Link href="/resident/register">Register here</Link></p>
                    <p style={{ marginTop: '1rem' }}>
                        <Link href="/">← Back to Home</Link>
                    </p>
                </div>

                <div style={{ marginTop: '1.5rem', padding: '1rem', background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-md)', fontSize: '0.8125rem' }}>
                    <p style={{ color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Demo Credentials:</p>
                    <p style={{ color: 'var(--text-secondary)' }}>Email: resident@test.com</p>
                    <p style={{ color: 'var(--text-secondary)' }}>Password: password123</p>
                </div>
            </div>
        </div>
    );
}
