import { NextRequest, NextResponse } from 'next/server';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const accessToken = request.cookies.get('access_token')?.value;
  const { id } = await params;

  if (!accessToken) {
    return NextResponse.json(
      { statusCode: 401, message: 'Not authenticated' },
      { status: 401 }
    );
  }

  try {
    const res = await fetch(`${API_URL}/api/snapshot-configs/${id}`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch (error) {
    console.error('Error fetching snapshot config:', error);
    return NextResponse.json(
      { statusCode: 500, message: 'Failed to fetch snapshot config' },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const accessToken = request.cookies.get('access_token')?.value;
  const { id } = await params;

  if (!accessToken) {
    return NextResponse.json(
      { statusCode: 401, message: 'Not authenticated' },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();

    const res = await fetch(`${API_URL}/api/snapshot-configs/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify(body),
    });

    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch (error) {
    console.error('Error updating snapshot config:', error);
    return NextResponse.json(
      { statusCode: 500, message: 'Failed to update snapshot config' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const accessToken = request.cookies.get('access_token')?.value;
  const { id } = await params;

  if (!accessToken) {
    return NextResponse.json(
      { statusCode: 401, message: 'Not authenticated' },
      { status: 401 }
    );
  }

  try {
    const res = await fetch(`${API_URL}/api/snapshot-configs/${id}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch (error) {
    console.error('Error deleting snapshot config:', error);
    return NextResponse.json(
      { statusCode: 500, message: 'Failed to delete snapshot config' },
      { status: 500 }
    );
  }
}
