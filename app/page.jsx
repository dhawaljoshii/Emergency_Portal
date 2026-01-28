'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

export default function UnifiedLogin() {
  const [activeTab, setActiveTab] = useState('resident');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, user, loading: authLoading } = useAuth();
  const router = useRouter();

  // Redirect if already logged in
  useEffect(() => {
    if (!authLoading && user) {
      redirectToDashboard(user.role);
    }
  }, [user, authLoading]);

  const redirectToDashboard = (role) => {
    switch (role) {
      case 'resident':
        router.push('/resident/dashboard');
        break;
      case 'management':
        router.push('/management/dashboard');
        break;
      case 'responder':
        router.push('/responder/dashboard');
        break;
      default:
        router.push('/');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const result = await login(email, password, activeTab);

    if (result.success) {
      redirectToDashboard(result.user.role);
    } else {
      setError(result.error);
    }

    setLoading(false);
  };

  const tabs = [
    { id: 'resident', label: 'Resident', icon: '🏠', color: '#10b981', demo: 'resident@test.com' },
    { id: 'management', label: 'Management', icon: '🏢', color: '#3b82f6', demo: 'manager@test.com' },
    { id: 'responder', label: 'Responder', icon: '🚑', color: '#f59e0b', demo: 'responder@test.com' },
  ];

  const activeTabData = tabs.find(t => t.id === activeTab);

  if (authLoading) {
    return (
      <div className="login-page">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="login-page">
      {/* Animated Background */}
      <div className="login-bg-pattern"></div>

      <div className="login-container">
        {/* Left Side - Branding */}
        <div className="login-branding">
          <div className="brand-content">
            <div className="brand-logo">
              <span className="logo-emoji">🚨</span>
              <h1>EmergencyPrep</h1>
            </div>
            <p className="brand-tagline">
              Smart Emergency Preparedness System for Residential Societies
            </p>

            <div className="brand-features">
              <div className="feature-item">
                <span className="feature-icon">⚡</span>
                <div>
                  <h4>Instant Alerts</h4>
                  <p>Real-time emergency notifications</p>
                </div>
              </div>
              <div className="feature-item">
                <span className="feature-icon">🔗</span>
                <div>
                  <h4>Connected</h4>
                  <p>Residents, Management & Responders</p>
                </div>
              </div>
              <div className="feature-item">
                <span className="feature-icon">🛡️</span>
                <div>
                  <h4>Secure</h4>
                  <p>Role-based access control</p>
                </div>
              </div>
            </div>

            <div className="emergency-numbers">
              <p>Emergency Helplines</p>
              <div className="numbers-row">
                <span>🔥 101</span>
                <span>🏥 102</span>
                <span>🚔 100</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side - Login Form */}
        <div className="login-form-section">
          <div className="login-card">
            <div className="login-header">
              <h2>Welcome Back</h2>
              <p>Sign in to continue to your portal</p>
            </div>

            {/* Role Tabs */}
            <div className="role-tabs">
              {tabs.map(tab => (
                <button
                  key={tab.id}
                  className={`role-tab ${activeTab === tab.id ? 'active' : ''}`}
                  onClick={() => {
                    setActiveTab(tab.id);
                    setError('');
                  }}
                  style={{
                    '--tab-color': tab.color,
                    '--tab-bg': `${tab.color}15`
                  }}
                >
                  <span className="tab-icon">{tab.icon}</span>
                  <span className="tab-label">{tab.label}</span>
                </button>
              ))}
            </div>

            {error && (
              <div className="login-error">
                <span>⚠️</span> {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="login-form">
              <div className="input-group">
                <label>Email Address</label>
                <div className="input-wrapper">
                  <span className="input-icon">✉️</span>
                  <input
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="input-group">
                <label>Password</label>
                <div className="input-wrapper">
                  <span className="input-icon">🔒</span>
                  <input
                    type="password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                className="login-btn"
                style={{ background: `linear-gradient(135deg, ${activeTabData.color}, ${activeTabData.color}dd)` }}
                disabled={loading}
              >
                {loading ? (
                  <span className="btn-loading">
                    <span className="spinner"></span>
                    Signing in...
                  </span>
                ) : (
                  <>Sign In to {activeTabData.label} Portal</>
                )}
              </button>
            </form>

            {activeTab === 'resident' && (
              <div className="register-link">
                <p>New resident? <a href="/resident/register">Register here</a></p>
              </div>
            )}

            <div className="demo-credentials">
              <p className="demo-title">🧪 Demo Credentials</p>
              <div className="demo-info">
                <span><strong>Email:</strong> {activeTabData.demo}</span>
                <span><strong>Password:</strong> password123</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
