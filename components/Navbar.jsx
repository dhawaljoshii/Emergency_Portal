'use client';

import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { usePathname } from 'next/navigation';

export default function Navbar() {
    const { user, logout, isAuthenticated } = useAuth();
    const pathname = usePathname();

    const getRoleColor = (role) => {
        switch (role) {
            case 'resident': return 'var(--resident-primary)';
            case 'management': return 'var(--management-primary)';
            case 'responder': return 'var(--responder-primary)';
            default: return 'var(--primary)';
        }
    };

    const getPortalName = (role) => {
        switch (role) {
            case 'resident': return 'Resident Portal';
            case 'management': return 'Management Portal';
            case 'responder': return 'Responder Portal';
            default: return 'Emergency Portal';
        }
    };

    return (
        <nav className="navbar" style={{ '--portal-color': getRoleColor(user?.role) }}>
            <div className="navbar-brand">
                <Link href="/" className="navbar-logo">
                    <span className="logo-icon">🚨</span>
                    <span className="logo-text">EmergencyPrep</span>
                </Link>
                {isAuthenticated && (
                    <span className="portal-badge" style={{ backgroundColor: getRoleColor(user.role) }}>
                        {getPortalName(user.role)}
                    </span>
                )}
            </div>

            <div className="navbar-menu">
                {isAuthenticated ? (
                    <>
                        <div className="user-info">
                            <span className="user-avatar">
                                {user.name?.charAt(0).toUpperCase()}
                            </span>
                            <span className="user-name">{user.name}</span>
                            {user.flat && <span className="user-flat">{user.flat}</span>}
                        </div>
                        <button onClick={logout} className="btn btn-outline btn-sm">
                            Logout
                        </button>
                    </>
                ) : (
                    <div className="auth-links">
                        <Link href="/resident/login" className="btn btn-outline btn-sm">
                            Login
                        </Link>
                    </div>
                )}
            </div>
        </nav>
    );
}
