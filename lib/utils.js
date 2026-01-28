// Utility functions

export function formatDistanceToNow(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now - date) / 1000);

    if (diffInSeconds < 60) return 'just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} min ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`;
    if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)} days ago`;

    return date.toLocaleDateString();
}

export function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

export function getUrgencyLevel(urgency) {
    const levels = {
        critical: 4,
        high: 3,
        medium: 2,
        low: 1
    };
    return levels[urgency] || 0;
}

export function sortByUrgency(emergencies) {
    return [...emergencies].sort((a, b) =>
        getUrgencyLevel(b.urgency) - getUrgencyLevel(a.urgency)
    );
}

export function filterEmergenciesByStatus(emergencies, status) {
    if (!status) return emergencies;
    return emergencies.filter(e => e.status === status);
}

export function generateId(prefix = 'id') {
    return `${prefix}${Date.now()}${Math.random().toString(36).substr(2, 9)}`;
}
