export type WorkKind = 'drawing' | 'floorplan' | 'record' | 'commission' | 'holding';

export type ImageCategory = 'drawing' | 'copyright' | 'county' | 'historical' | 'document';

export interface WorkImage {
  src: string;
  alt: string;
  caption: string;
  category: ImageCategory;
}

export interface FirthWork {
  id: string;
  title: string;
  kind: WorkKind;
  hasDrawing: boolean;
  year: number | null;
  decade: string;
  dateLabel: string;
  statusLabel: string;
  style: string;
  neighborhood: string;
  address: string;
  locationNote: string;
  builder: string | null;
  client: string | null;
  planNumber: string | null;
  copyrightId: string | null;
  cost: string | null;
  meta: Record<string, string>;
  summary: string;
  notes: string[];
  lat: number | null;
  lng: number | null;
  images: WorkImage[];
}

export interface CorpusRecord {
  id: string;
  year: number;
  date: string;
  source: string;
  page: string;
  snippet: string;
}

export type ViewMode = 'drawings' | 'map' | 'explorer' | 'timeline';

export function getStreetViewUrl(work: FirthWork): string | null {
  if (work.lat != null && work.lng != null) {
    return `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${work.lat},${work.lng}`;
  }
  if (work.address && !work.address.toLowerCase().includes('not stated')) {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(work.address)}`;
  }
  return null;
}

export function getGoogleMapsUrl(work: FirthWork): string | null {
  if (work.lat != null && work.lng != null) {
    return `https://www.google.com/maps/search/?api=1&query=${work.lat},${work.lng}`;
  }
  return null;
}

export function getKindLabel(kind: WorkKind): string {
  switch (kind) {
    case 'drawing':
      return 'Signed Drawing';
    case 'floorplan':
      return 'Floor Plans & Rendering';
    case 'record':
      return 'Copyright Application';
    case 'commission':
      return 'Documented Commission';
    case 'holding':
      return 'Archive / Studio';
  }
}
