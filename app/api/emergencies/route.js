import { getAllEmergencies, createEmergency } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET(request) {
    try {
        const { searchParams } = new URL(request.url);
        const status = searchParams.get('status');

        const emergencies = getAllEmergencies(status);

        return NextResponse.json({
            success: true,
            emergencies
        });
    } catch (error) {
        console.error('Error fetching emergencies:', error);
        return NextResponse.json(
            { error: 'Failed to fetch emergencies' },
            { status: 500 }
        );
    }
}

export async function POST(request) {
    try {
        const emergencyData = await request.json();

        const { type, title, description, location, urgency, reportedBy } = emergencyData;

        if (!type || !title || !description) {
            return NextResponse.json(
                { error: 'Type, title, and description are required' },
                { status: 400 }
            );
        }

        const newEmergency = createEmergency({
            type,
            title,
            description,
            location: location || {},
            urgency: urgency || 'medium',
            reportedBy
        });

        return NextResponse.json({
            success: true,
            emergency: newEmergency
        });
    } catch (error) {
        console.error('Error creating emergency:', error);
        return NextResponse.json(
            { error: 'Failed to create emergency' },
            { status: 500 }
        );
    }
}
