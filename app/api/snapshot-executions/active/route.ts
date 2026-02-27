import { NextRequest, NextResponse } from 'next/server';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export async function GET(request: NextRequest) {
  const accessToken = request.cookies.get('access_token')?.value;

  if (!accessToken) {
    return NextResponse.json(
      { statusCode: 401, message: 'Not authenticated' },
      { status: 401 }
    );
  }

  try {
    const res = await fetch(`${API_URL}/api/snapshot-executions/active`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch (error) {
    console.error('Error fetching active executions:', error);
    return NextResponse.json(
      { statusCode: 500, message: 'Failed to fetch active executions' },
      { status: 500 }
    );
  }
}
