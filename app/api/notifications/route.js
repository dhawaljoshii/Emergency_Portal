import { getAllNotifications, createNotification, markNotificationRead } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET(request) {
    try {
        const { searchParams } = new URL(request.url);
        const audience = searchParams.get('audience');

        const notifications = getAllNotifications(audience);

        return NextResponse.json({
            success: true,
            notifications: notifications.sort((a, b) =>
                new Date(b.createdAt) - new Date(a.createdAt)
            )
        });
    } catch (error) {
        console.error('Error fetching notifications:', error);
        return NextResponse.json(
            { error: 'Failed to fetch notifications' },
            { status: 500 }
        );
    }
}

export async function POST(request) {
    try {
        const notificationData = await request.json();

        const { title, message, type, createdBy, targetAudience } = notificationData;

        if (!title || !message) {
            return NextResponse.json(
                { error: 'Title and message are required' },
                { status: 400 }
            );
        }

        const newNotification = createNotification({
            title,
            message,
            type: type || 'announcement',
            createdBy,
            targetAudience: targetAudience || 'all'
        });

        return NextResponse.json({
            success: true,
            notification: newNotification
        });
    } catch (error) {
        console.error('Error creating notification:', error);
        return NextResponse.json(
            { error: 'Failed to create notification' },
            { status: 500 }
        );
    }
}

export async function PATCH(request) {
    try {
        const { notificationId, userId } = await request.json();

        if (!notificationId || !userId) {
            return NextResponse.json(
                { error: 'Notification ID and user ID are required' },
                { status: 400 }
            );
        }

        const notification = markNotificationRead(notificationId, userId);

        return NextResponse.json({
            success: true,
            notification
        });
    } catch (error) {
        console.error('Error marking notification as read:', error);
        return NextResponse.json(
            { error: 'Failed to update notification' },
            { status: 500 }
        );
    }
}
