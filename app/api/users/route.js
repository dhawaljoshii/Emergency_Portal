import { getAllUsers } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET(request) {
    try {
        const { searchParams } = new URL(request.url);
        const role = searchParams.get('role');

        const users = getAllUsers(role);

        // Remove passwords from response
        const safeUsers = users.map(({ password, ...user }) => user);

        return NextResponse.json({
            success: true,
            users: safeUsers
        });
    } catch (error) {
        console.error('Error fetching users:', error);
        return NextResponse.json(
            { error: 'Failed to fetch users' },
            { status: 500 }
        );
    }
}
