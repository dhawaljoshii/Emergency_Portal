import { getEmergencyById, updateEmergency, addEmergencyUpdate } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET(request, { params }) {
    try {
        const { id } = await params;
        const emergency = getEmergencyById(id);

        if (!emergency) {
            return NextResponse.json(
                { error: 'Emergency not found' },
                { status: 404 }
            );
        }

        return NextResponse.json({
            success: true,
            emergency
        });
    } catch (error) {
        console.error('Error fetching emergency:', error);
        return NextResponse.json(
            { error: 'Failed to fetch emergency' },
            { status: 500 }
        );
    }
}

export async function PATCH(request, { params }) {
    try {
        const { id } = await params;
        const updates = await request.json();

        const updated = updateEmergency(id, updates);

        if (!updated) {
            return NextResponse.json(
                { error: 'Emergency not found' },
                { status: 404 }
            );
        }

        return NextResponse.json({
            success: true,
            emergency: updated
        });
    } catch (error) {
        console.error('Error updating emergency:', error);
        return NextResponse.json(
            { error: 'Failed to update emergency' },
            { status: 500 }
        );
    }
}

export async function POST(request, { params }) {
    try {
        const { id } = await params;
        const { message, userId } = await request.json();

        if (!message) {
            return NextResponse.json(
                { error: 'Message is required' },
                { status: 400 }
            );
        }

        const updated = addEmergencyUpdate(id, message, userId);

        if (!updated) {
            return NextResponse.json(
                { error: 'Emergency not found' },
                { status: 404 }
            );
        }

        return NextResponse.json({
            success: true,
            emergency: updated
        });
    } catch (error) {
        console.error('Error adding update:', error);
        return NextResponse.json(
            { error: 'Failed to add update' },
            { status: 500 }
        );
    }
}
