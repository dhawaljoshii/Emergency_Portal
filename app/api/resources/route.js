import { getAllResources, getEmergencyContacts, getAllDrills, createDrill } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET(request) {
    try {
        const { searchParams } = new URL(request.url);
        const type = searchParams.get('type');

        let data;

        switch (type) {
            case 'resources':
                data = getAllResources();
                break;
            case 'contacts':
                data = getEmergencyContacts();
                break;
            case 'drills':
                data = getAllDrills();
                break;
            default:
                data = {
                    resources: getAllResources(),
                    contacts: getEmergencyContacts(),
                    drills: getAllDrills()
                };
        }

        return NextResponse.json({
            success: true,
            data
        });
    } catch (error) {
        console.error('Error fetching resources:', error);
        return NextResponse.json(
            { error: 'Failed to fetch resources' },
            { status: 500 }
        );
    }
}

export async function POST(request) {
    try {
        const drillData = await request.json();

        const { type, scheduledDate, createdBy } = drillData;

        if (!type || !scheduledDate) {
            return NextResponse.json(
                { error: 'Type and scheduled date are required' },
                { status: 400 }
            );
        }

        const newDrill = createDrill({
            type,
            scheduledDate,
            createdBy
        });

        return NextResponse.json({
            success: true,
            drill: newDrill
        });
    } catch (error) {
        console.error('Error creating drill:', error);
        return NextResponse.json(
            { error: 'Failed to create drill' },
            { status: 500 }
        );
    }
}
