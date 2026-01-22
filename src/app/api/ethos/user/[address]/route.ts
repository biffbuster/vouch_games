import { NextRequest, NextResponse } from 'next/server';
import { ethosClient } from '@/lib/ethos/client';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ address: string }> }
) {
  try {
    const { address } = await params;

    if (!address) {
      return NextResponse.json(
        { error: 'Address is required' },
        { status: 400 }
      );
    }

    // Fetch user stats from Ethos
    const stats = await ethosClient.safeGetUserStats(address);

    if (!stats) {
      return NextResponse.json(
        { error: 'Failed to fetch user stats' },
        { status: 404 }
      );
    }

    return NextResponse.json(stats);
  } catch (error) {
    console.error('Error fetching Ethos user:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
