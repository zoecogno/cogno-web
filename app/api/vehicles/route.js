import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

// Evita que Next.js guarde una copia vieja (caché) y lea siempre en tiempo real
export const dynamic = 'force-dynamic';

const prisma = new PrismaClient();

export async function GET() {
  try {
    // Buscamos los vehículos directamente de tu base de datos local
    const vehiculosBD = await prisma.vehiculoLegajo.findMany({
      include: {
        ciclos: { orderBy: { fechaCreacion: 'desc' } }
      },
      orderBy: [
        { marca: 'asc' },
        { linea: 'asc' }
      ]
    });

    // Filtramos y adaptamos el formato para que la página web los dibuje perfecto
   const vehicles = vehiculosBD
   .filter((v) => {
     if (v.pasarReventa) return false;

     // Solo mostramos los vehículos que estén En Stock para los clientes
     const estado = String(v.estadoActual || '').trim().toLowerCase();
     return estado === 'en stock' || estado.includes('stock');
   })

      .map((v) => {
        // Obtenemos el último ciclo de ingreso para sacar el KM real si hiciera falta
        const ultimoIngreso = v.ciclos?.find((c) => !c.esBaja) || {};
        const kmReal = ultimoIngreso.km || v.km || '';

        // Procesamos las fotos locales (/uploads/autos/...)
        let photos = [];
        if (v.fotos) {
          photos = v.fotos.split(',').filter(Boolean);
        }

        return {
          id: v.id,
          brand: String(v.marca || '').trim(),
          line: String(v.linea || '').trim(),
          version: String(v.version || '').trim(),
          year: String(v.modelo || '').trim(),
          km: kmReal ? String(kmReal) : '',
          equipment: String(v.equipamientoAdicional || '').trim(),
          status: String(v.estadoActual || '').trim(),
          photos: photos,
          precio: v.precio || 0,
          nota: v.nota || ''
        };
      });

    return NextResponse.json(vehicles);
  } catch (error) {
    console.error("❌ Error leyendo vehículos para la web:", error);
    return NextResponse.json({ error: 'Excepción interna', message: error.message }, { status: 500 });
  }
}
