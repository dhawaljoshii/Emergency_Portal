'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

export default function Sidebar({ items }) {
    const pathname = usePathname();
    const { user } = useAuth();

    const getRoleColor = (role) => {
        switch (role) {
            case 'resident': return 'var(--resident-primary)';
            case 'management': return 'var(--management-primary)';
            case 'responder': return 'var(--responder-primary)';
            default: return 'var(--primary)';
        }
    };

    return (
        <aside className="sidebar" style={{ '--sidebar-accent': getRoleColor(user?.role) }}>
            <nav className="sidebar-nav">
                {items.map((item, index) => {
                    const isActive = pathname === item.href;
                    return (
                        <Link
                            key={index}
                            href={item.href}
                            className={`sidebar-item ${isActive ? 'active' : ''}`}
                        >
                            <span className="sidebar-icon">{item.icon}</span>
                            <span className="sidebar-label">{item.label}</span>
                            {item.badge && (
                                <span className="sidebar-badge">{item.badge}</span>
                            )}
                        </Link>
                    );
                })}
            </nav>
        </aside>
    );
}
