import { NextRequest, NextResponse } from "next/server";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export async function POST(request: NextRequest) {
  const accessToken = request.cookies.get("access_token")?.value;

  if (!accessToken) {
    return NextResponse.json(
      { statusCode: 401, message: "Token no proporcionado", error: "Unauthorized" },
      { status: 401 },
    );
  }

  try {
    const body = await request.json();
    
    const res = await fetch(`${API_URL}/api/netcup/auth/device-flow/complete`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch {
    return NextResponse.json(
      { statusCode: 500, message: "Error al completar flujo de autenticación" },
      { status: 500 },
    );
  }
}
