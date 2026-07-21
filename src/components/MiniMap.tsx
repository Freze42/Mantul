"use client";

import { MapContainer, TileLayer, Polyline, useMap } from "react-leaflet";
import L from "leaflet";
import { useEffect } from "react";

interface TrackPoint {
  lat?: number;
  lon?: number;
}

function FitBounds({ points }: { points: [number, number][] }) {
  const map = useMap();
  useEffect(() => {
    if (points.length > 1) {
      const bounds = L.latLngBounds(points);
      map.fitBounds(bounds, { padding: [4, 4] });
    }
  }, [map, points]);
  return null;
}

export default function MiniMap({ trackPoints }: { trackPoints: TrackPoint[] }) {
  const validPoints = trackPoints.filter(
    (tp) => tp.lat !== undefined && tp.lon !== undefined
  );

  if (validPoints.length < 2) return null;

  const routeCoords: [number, number][] = validPoints.map(
    (tp) => [tp.lat!, tp.lon!]
  );

  const center: [number, number] = [
    (Math.min(...validPoints.map(p => p.lat!)) + Math.max(...validPoints.map(p => p.lat!))) / 2,
    (Math.min(...validPoints.map(p => p.lon!)) + Math.max(...validPoints.map(p => p.lon!))) / 2,
  ];

  return (
    <MapContainer
      center={center}
      zoom={14}
      className="w-full h-full rounded-xl"
      zoomControl={false}
      attributionControl={false}
      dragging={false}
      scrollWheelZoom={false}
      doubleClickZoom={false}
      touchZoom={false}
      keyboard={false}
    >
      <TileLayer
        url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
      />
      <FitBounds points={routeCoords} />
      <Polyline
        positions={routeCoords}
        pathOptions={{
          color: "#10b981",
          weight: 3,
          opacity: 0.9,
          lineCap: "round",
          lineJoin: "round",
        }}
      />
    </MapContainer>
  );
}
