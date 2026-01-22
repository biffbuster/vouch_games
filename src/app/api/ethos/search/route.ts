import { NextRequest, NextResponse } from 'next/server';
import { ethosClient } from '@/lib/ethos/client';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const address = searchParams.get('address');

    if (!address) {
      return NextResponse.json(
        { error: 'Address query parameter is required' },
        { status: 400 }
      );
    }

    // Try to get user by address
    const user = await ethosClient.getUserByAddress(address);

    if (!user) {
      return NextResponse.json(
        { error: 'User not found', address },
        { status: 404 }
      );
    }

    // Get full stats for the user
    const stats = await ethosClient.safeGetUserStats(address);

    return NextResponse.json({
      user,
      stats,
    });
  } catch (error) {
    console.error('Error searching Ethos user:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
