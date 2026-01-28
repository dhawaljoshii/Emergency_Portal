'use client';

import { useState } from 'react';

export default function AlertBanner({ alert, onDismiss, onAcknowledge }) {
    const [isVisible, setIsVisible] = useState(true);

    const getAlertStyle = (type) => {
        switch (type) {
            case 'critical': return { bg: 'var(--danger)', icon: '🚨' };
            case 'warning': return { bg: 'var(--warning)', icon: '⚠️' };
            case 'info': return { bg: 'var(--info)', icon: 'ℹ️' };
            case 'success': return { bg: 'var(--success)', icon: '✅' };
            default: return { bg: 'var(--primary)', icon: '📢' };
        }
    };

    if (!isVisible) return null;

    const style = getAlertStyle(alert.type);

    return (
        <div className="alert-banner" style={{ backgroundColor: style.bg }}>
            <span className="alert-icon">{style.icon}</span>
            <div className="alert-content">
                <strong className="alert-title">{alert.title}</strong>
                <p className="alert-message">{alert.message}</p>
            </div>
            <div className="alert-actions">
                {onAcknowledge && (
                    <button className="btn btn-sm btn-light" onClick={() => onAcknowledge(alert.id)}>
                        Acknowledge
                    </button>
                )}
                <button
                    className="btn btn-sm btn-icon"
                    onClick={() => { setIsVisible(false); onDismiss?.(alert.id); }}
                >
                    ✕
                </button>
            </div>
        </div>
    );
}
