export interface Marker {
  id: number;
  latitude: number;
  longitude: number;
  title?: string;
  description?: string;
}

export interface MarkerImage {
  id: number;
  marker_id: number;
  uri: string;
}