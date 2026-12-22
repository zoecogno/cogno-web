import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const apiUrl =
      process.env.NEXT_PUBLIC_LOCAL_API_URL ||
      'https://api.cognoautomotores.com.ar/api/vehicles';

    const res = await fetch(apiUrl, {
      cache: 'no-store',
    });

    if (!res.ok) {
      throw new Error(`Error al consultar la API local: ${res.status}`);
    }

    const vehicles = await res.json();
    return NextResponse.json(vehicles);
  } catch (error) {
    console.error('❌ Error leyendo vehículos desde API local:', error);
    return NextResponse.json(
      { error: 'Error al obtener vehículos', message: error.message },
      { status: 500 }
    );
  }
}
