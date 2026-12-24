import CatalogoUsadosClient from './CatalogoUsadosClient';

const DEFAULT_OG_IMAGE = 'https://www.cognoautomotores.com.ar/logo cuadrado.png';

export async function generateMetadata({ searchParams }) {
  const sp = await searchParams;
  const autoId = sp?.auto || sp?.id;

  const defaultMetadata = {
    title: 'Usados Seleccionados | Cogno Automotores',
    description:
      'Explorá nuestro catálogo de usados seleccionados con 6 meses de garantía total. Financiación a medida y entrega inmediata en Río Cuarto.',
    openGraph: {
      title: 'Usados Seleccionados | Cogno Automotores',
      description: '6 meses de garantía total, financiación a medida y entrega inmediata.',
      url: 'https://www.cognoautomotores.com.ar/usados',
      siteName: 'Cogno Automotores',
      images: [
        {
          url: DEFAULT_OG_IMAGE,
          width: 1200,
          height: 630,
          alt: 'Usados Seleccionados - Cogno Automotores',
        },
      ],
      locale: 'es_AR',
      type: 'website',
    },
  };

  if (!autoId) return defaultMetadata;

  try {
    const apiUrl =
      process.env.NEXT_PUBLIC_LOCAL_API_URL ||
      'https://api.cognoautomotores.com.ar/api/vehicles';

    const res = await fetch(apiUrl, { cache: 'no-store' });
    if (!res.ok) return defaultMetadata;

    const data = await res.json();
    if (!Array.isArray(data)) return defaultMetadata;

    const vehicle = data.find((v) => String(v.id) === String(autoId));
    if (!vehicle) return defaultMetadata;

    const titulo = `${vehicle.brand || ''} ${vehicle.line || ''} ${vehicle.version || ''}${
      vehicle.year ? ` (${vehicle.year})` : ''
    }`.replace(/\s+/g, ' ').trim();

    const kmTexto = vehicle.km
      ? `${Number(vehicle.km).toLocaleString('es-AR')} km · `
      : '';

    const descripcion = `${kmTexto}6 meses de garantía total, financiación a medida y entrega inmediata en Río Cuarto.`;
    const fotoPortada =
      vehicle.photos && vehicle.photos.length > 0
        ? vehicle.photos[0]
        : 'https://www.cognoautomotores.com.ar/logo cuadrado.png';
    return {
      title: `${titulo} | Cogno Automotores`,
      description: descripcion,
      openGraph: {
        title: `${titulo} | Cogno Automotores`,
        description: descripcion,
        url: `https://www.cognoautomotores.com.ar/usados?auto=${vehicle.id}`,
        siteName: 'Cogno Automotores',
        images: [
          {
            url: fotoPortada,
            width: 1200,
            height: 630,
            alt: titulo,
          },
        ],
        locale: 'es_AR',
        type: 'website',
      },
      twitter: {
        card: 'summary_large_image',
        title: `${titulo} | Cogno Automotores`,
        description: descripcion,
        images: [fotoPortada],
      },
    };
  } catch {
    return defaultMetadata;
  }
}

export default function UsadosPage() {
  return <CatalogoUsadosClient />;
}
