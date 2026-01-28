import { findUserByEmail, createUser } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function POST(request) {
    try {
        const userData = await request.json();

        const { email, password, name, flat, building, phone } = userData;

        if (!email || !password || !name) {
            return NextResponse.json(
                { error: 'Email, password, and name are required' },
                { status: 400 }
            );
        }

        // Check if user already exists
        const existingUser = findUserByEmail(email);
        if (existingUser) {
            return NextResponse.json(
                { error: 'User with this email already exists' },
                { status: 409 }
            );
        }

        // Create new user
        const newUser = createUser({
            email,
            password,
            name,
            role: 'resident',
            flat: flat || '',
            building: building || '',
            phone: phone || '',
            emergencyContacts: []
        });

        // Remove password from response
        const { password: _, ...safeUser } = newUser;

        return NextResponse.json({
            success: true,
            user: safeUser
        });
    } catch (error) {
        console.error('Registration error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
