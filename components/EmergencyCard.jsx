'use client';

import { formatDistanceToNow } from '@/lib/utils';

export default function EmergencyCard({ emergency, onClick, showActions = false, onStatusChange }) {
    const getUrgencyColor = (urgency) => {
        switch (urgency) {
            case 'critical': return 'var(--danger)';
            case 'high': return 'var(--warning)';
            case 'medium': return 'var(--info)';
            case 'low': return 'var(--success)';
            default: return 'var(--text-muted)';
        }
    };

    const getTypeIcon = (type) => {
        switch (type) {
            case 'Fire': return '🔥';
            case 'Medical': return '🏥';
            case 'Security': return '🛡️';
            case 'Gas': return '💨';
            case 'Power': return '⚡';
            case 'Water': return '💧';
            case 'Natural': return '🌪️';
            default: return '⚠️';
        }
    };

    const getStatusClass = (status) => {
        switch (status) {
            case 'active': return 'status-active';
            case 'responding': return 'status-responding';
            case 'resolved': return 'status-resolved';
            default: return '';
        }
    };

    return (
        <div
            className={`emergency-card ${getStatusClass(emergency.status)}`}
            onClick={() => onClick?.(emergency)}
            style={{ '--urgency-color': getUrgencyColor(emergency.urgency) }}
        >
            <div className="emergency-header">
                <span className="emergency-type-icon">{getTypeIcon(emergency.type)}</span>
                <div className="emergency-meta">
                    <span className="emergency-type">{emergency.type}</span>
                    <span className="emergency-urgency" style={{ backgroundColor: getUrgencyColor(emergency.urgency) }}>
                        {emergency.urgency}
                    </span>
                </div>
            </div>

            <h3 className="emergency-title">{emergency.title}</h3>
            <p className="emergency-description">{emergency.description}</p>

            <div className="emergency-location">
                <span className="location-icon">📍</span>
                <span>{emergency.location?.building} - {emergency.location?.flat}</span>
            </div>

            <div className="emergency-footer">
                <span className="emergency-time">
                    {formatDistanceToNow(emergency.reportedAt)}
                </span>
                <span className={`emergency-status ${getStatusClass(emergency.status)}`}>
                    {emergency.status}
                </span>
            </div>

            {showActions && emergency.status === 'active' && (
                <div className="emergency-actions">
                    <button
                        className="btn btn-sm btn-warning"
                        onClick={(e) => { e.stopPropagation(); onStatusChange?.(emergency.id, 'responding'); }}
                    >
                        Respond
                    </button>
                    <button
                        className="btn btn-sm btn-success"
                        onClick={(e) => { e.stopPropagation(); onStatusChange?.(emergency.id, 'resolved'); }}
                    >
                        Resolve
                    </button>
                </div>
            )}
        </div>
    );
}
