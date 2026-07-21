"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import {
  MapContainer,
  TileLayer,
  Polyline,
  Marker,
  Popup,
  useMap,
  CircleMarker,
} from "react-leaflet";
import L from "leaflet";
import { tileSources } from "@/lib/map-tiles";

// Fix default marker icons for Leaflet in Next.js
const DefaultIcon = L.icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

const StartIcon = L.divIcon({
  html: `<div style="background:#10b981;width:16px;height:16px;border-radius:50%;border:3px solid white;box-shadow:0 2px 6px rgba(0,0,0,0.4);"></div>`,
  iconSize: [16, 16],
  iconAnchor: [8, 8],
  className: "",
});

const FinishIcon = L.divIcon({
  html: `<div style="background:#ef4444;width:16px;height:16px;border-radius:50%;border:3px solid white;box-shadow:0 2px 6px rgba(0,0,0,0.4);"></div>`,
  iconSize: [16, 16],
  iconAnchor: [8, 8],
  className: "",
});

const RunnerIcon = L.divIcon({
  html: `<div style="background:#fbbf24;width:20px;height:20px;border-radius:50%;border:3px solid white;box-shadow:0 0 12px rgba(251,191,36,0.6), 0 2px 8px rgba(0,0,0,0.4);"></div>`,
  iconSize: [20, 20],
  iconAnchor: [10, 10],
  className: "",
});

L.Marker.prototype.options.icon = DefaultIcon;

interface TrackPoint {
  time: string;
  lat?: number;
  lon?: number;
  elevation?: number;
  hr?: number;
  distance?: number;
  speed?: number;
}

type MapStyle = "dark" | "streets" | "satellite" | "topo";

interface RouteMapProps {
  trackPoints: TrackPoint[];
  animate?: boolean;
  showStats?: boolean;
  className?: string;
  onProgress?: (progress: number, point: TrackPoint | null) => void;
}

function FitBounds({ points }: { points: [number, number][] }) {
  const map = useMap();
  useEffect(() => {
    if (points.length > 1) {
      const bounds = L.latLngBounds(points);
      map.fitBounds(bounds, { padding: [40, 40] });
    }
  }, [map, points]);
  return null;
}

function PaceColor(paceSeconds: number): string {
  // < 4:00/km → red hot
  // 4:00-5:00 → orange
  // 5:00-6:00 → yellow-green
  // > 6:00 → green (easy)
  if (paceSeconds < 240) return "#ef4444";       // red
  if (paceSeconds < 300) return "#f97316";       // orange
  if (paceSeconds < 360) return "#fbbf24";       // yellow
  if (paceSeconds < 420) return "#22c55e";       // green
  if (paceSeconds < 480) return "#06b6d4";       // cyan
  return "#3b82f6";                               // blue
}

function KMIcon(km: number): L.DivIcon {
  return L.divIcon({
    html: `<div style="background:#1e293b;color:#e2e8f0;font-size:10px;font-weight:700;width:22px;height:22px;border-radius:50%;display:flex;align-items:center;justify-content:center;border:2px solid #475569;box-shadow:0 1px 4px rgba(0,0,0,0.4);">${km}</div>`,
    iconSize: [22, 22],
    iconAnchor: [11, 11],
    className: "",
  });
}

export default function RouteMap({
  trackPoints,
  animate = false,
  showStats = true,
  className = "",
  onProgress,
}: RouteMapProps) {
  const [mapStyle, setMapStyle] = useState<MapStyle>("dark");
  const [animating, setAnimating] = useState(false);
  const [animProgress, setAnimProgress] = useState(0);
  const [currentPoint, setCurrentPoint] = useState<TrackPoint | null>(null);
  const [speed, setSpeed] = useState(1);
  const animRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const animIndexRef = useRef(0);

  // Filter valid points with lat/lon
  const validPoints = trackPoints.filter(
    (tp) => tp.lat !== undefined && tp.lon !== undefined
  );

  const routeCoords: [number, number][] = validPoints.map(
    (tp) => [tp.lat!, tp.lon!]
  );

  // Calculate pace segments for color coding
  const paceSegments: { coords: [number, number][]; color: string; pace: number }[] = [];
  if (validPoints.length > 1) {
    let segCoords: [number, number][] = [[validPoints[0].lat!, validPoints[0].lon!]];
    let lastPace = 0;

    for (let i = 1; i < validPoints.length; i++) {
      const prev = validPoints[i - 1];
      const curr = validPoints[i];
      const dt = (new Date(curr.time).getTime() - new Date(prev.time).getTime()) / 1000;
      const dDist = (curr.distance !== undefined && prev.distance !== undefined)
        ? (curr.distance - prev.distance)
        : haversineKm(prev.lat!, prev.lon!, curr.lat!, curr.lon!);

      const pace = dDist > 0 ? dt / dDist : lastPace; // sec/km
      lastPace = pace;

      segCoords.push([curr.lat!, curr.lon!]);

      // Check if pace changed category
      const currColor = PaceColor(pace);
      if (paceSegments.length === 0) {
        paceSegments.push({ coords: [...segCoords], color: currColor, pace });
      } else {
        const lastSeg = paceSegments[paceSegments.length - 1];
        if (lastSeg.color === currColor) {
          lastSeg.coords.push([curr.lat!, curr.lon!]);
          lastSeg.pace = (lastSeg.pace + pace) / 2;
        } else {
          // Start new segment, overlap by one point for continuity
          paceSegments.push({
            coords: [[prev.lat!, prev.lon!], [curr.lat!, curr.lon!]],
            color: currColor,
            pace,
          });
        }
      }
    }
  }

  // KM markers
  const kmMarkers: { km: number; lat: number; lon: number }[] = [];
  if (validPoints.length > 0) {
    let nextKm = 1;
    for (const tp of validPoints) {
      if (tp.distance !== undefined && tp.distance >= nextKm * 1000) {
        kmMarkers.push({ km: nextKm, lat: tp.lat!, lon: tp.lon! });
        nextKm++;
      }
    }
  }

  // Animation
  const startAnimation = useCallback(() => {
    if (validPoints.length < 2) return;
    setAnimating(true);
    animIndexRef.current = 0;
    setAnimProgress(0);

    const animate = () => {
      const idx = animIndexRef.current;
      if (idx >= validPoints.length) {
        setAnimating(false);
        setAnimProgress(100);
        return;
      }

      const progress = (idx / (validPoints.length - 1)) * 100;
      setAnimProgress(progress);
      setCurrentPoint(validPoints[idx]);
      if (onProgress) onProgress(progress, validPoints[idx]);
      animIndexRef.current += speed;
      animRef.current = setTimeout(animate, 30);
    };

    animate();
  }, [validPoints, speed, onProgress]);

  const stopAnimation = useCallback(() => {
    if (animRef.current) clearTimeout(animRef.current);
    setAnimating(false);
  }, []);

  useEffect(() => {
    return () => {
      if (animRef.current) clearTimeout(animRef.current);
    };
  }, []);

  // Animated route (partial)
  const animCoords = animating || animProgress > 0
    ? routeCoords.slice(0, Math.ceil((animProgress / 100) * routeCoords.length))
    : routeCoords;

  if (validPoints.length < 2) {
    return (
      <div className={`bg-slate-900 border border-slate-800 rounded-2xl flex items-center justify-center ${className}`}>
        <div className="text-center p-8">
          <p className="text-slate-500 text-sm">Data GPS tidak tersedia untuk peta</p>
          <p className="text-slate-600 text-xs mt-1">Upload file TCX/GPX dengan data lokasi</p>
        </div>
      </div>
    );
  }

  const center: [number, number] = routeCoords[0];
  const startPoint = routeCoords[0];
  const endPoint = routeCoords[routeCoords.length - 1];
  const runnerPos: [number, number] | null = animating && currentPoint
    ? [currentPoint.lat!, currentPoint.lon!]
    : null;

  const tile = tileSources[mapStyle];

  return (
    <div className={`relative ${className}`}>
      {/* Map Controls */}
      <div className="absolute top-3 right-3 z-[1000] flex flex-col gap-2">
        {/* Map style switcher */}
        <div className="bg-slate-900/90 backdrop-blur-sm rounded-xl border border-slate-700/50 overflow-hidden shadow-lg">
          {(["dark", "streets", "satellite", "topo"] as MapStyle[]).map((style) => (
            <button
              key={style}
              onClick={() => setMapStyle(style)}
              className={`block w-full px-3 py-1.5 text-xs text-left transition ${
                mapStyle === style
                  ? "bg-emerald-500/20 text-emerald-400"
                  : "text-slate-400 hover:text-white hover:bg-slate-800/50"
              }`}
            >
              {style === "dark" ? "🌙 Gelap" : style === "streets" ? "🗺️ Jalan" : style === "satellite" ? "🛰️ Satelit" : "⛰️ Topo"}
            </button>
          ))}
        </div>

        {/* Animation controls */}
        {animate && (
          <div className="bg-slate-900/90 backdrop-blur-sm rounded-xl border border-slate-700/50 p-2 shadow-lg">
            {!animating ? (
              <button
                onClick={startAnimation}
                className="w-full px-3 py-2 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-medium rounded-lg transition flex items-center justify-center gap-1.5"
              >
                ▶ Relive
              </button>
            ) : (
              <button
                onClick={stopAnimation}
                className="w-full px-3 py-2 bg-red-500 hover:bg-red-600 text-white text-xs font-medium rounded-lg transition flex items-center justify-center gap-1.5"
              >
                ⏹ Stop
              </button>
            )}
            <div className="flex items-center gap-1 mt-2">
              <span className="text-[10px] text-slate-500">Speed:</span>
              {[1, 2, 4, 8].map((s) => (
                <button
                  key={s}
                  onClick={() => setSpeed(s)}
                  className={`px-1.5 py-0.5 text-[10px] rounded ${
                    speed === s
                      ? "bg-emerald-500/20 text-emerald-400"
                      : "text-slate-500 hover:text-slate-300"
                  }`}
                >
                  {s}x
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Progress bar */}
      {(animating || animProgress > 0) && (
        <div className="absolute bottom-0 left-0 right-0 z-[1000]">
          <div className="h-1 bg-slate-800">
            <div
              className="h-full bg-gradient-to-r from-emerald-500 to-cyan-400 transition-all duration-100"
              style={{ width: `${animProgress}%` }}
            />
          </div>
        </div>
      )}

      {/* Current stats overlay during animation */}
      {animating && currentPoint && showStats && (
        <div className="absolute bottom-4 left-4 z-[1000] bg-slate-900/90 backdrop-blur-sm rounded-xl border border-slate-700/50 p-3 shadow-lg">
          <div className="flex items-center gap-4 text-xs">
            {currentPoint.distance !== undefined && (
              <div>
                <span className="text-slate-500">Jarak</span>
                <p className="text-white font-bold">{(currentPoint.distance / 1000).toFixed(2)} km</p>
              </div>
            )}
            {currentPoint.hr && (
              <div>
                <span className="text-slate-500">HR</span>
                <p className="text-red-400 font-bold">{currentPoint.hr} bpm</p>
              </div>
            )}
            {currentPoint.elevation !== undefined && (
              <div>
                <span className="text-slate-500">Elevasi</span>
                <p className="text-amber-400 font-bold">{Math.round(currentPoint.elevation)} m</p>
              </div>
            )}
          </div>
        </div>
      )}

      <MapContainer
        center={center}
        zoom={14}
        className="w-full h-full rounded-2xl"
        zoomControl={false}
        attributionControl={false}
      >
        <TileLayer url={tile.url} attribution={tile.attribution} />

        <FitBounds points={routeCoords} />

        {/* Pace-colored route segments */}
        {(!animating && animProgress === 0)
          ? paceSegments.map((seg, i) => (
              <Polyline
                key={i}
                positions={seg.coords}
                pathOptions={{
                  color: seg.color,
                  weight: 4,
                  opacity: 0.85,
                  lineCap: "round",
                  lineJoin: "round",
                }}
              />
            ))
          : // During animation, show completed path in color + remaining in dim
            <>
              {/* Completed route */}
              <Polyline
                positions={animCoords}
                pathOptions={{
                  color: "#10b981",
                  weight: 4,
                  opacity: 0.9,
                  lineCap: "round",
                  lineJoin: "round",
                }}
              />
              {/* Remaining route (dimmed) */}
              {animProgress < 100 && (
                <Polyline
                  positions={routeCoords.slice(Math.ceil((animProgress / 100) * routeCoords.length) - 1)}
                  pathOptions={{
                    color: "#475569",
                    weight: 3,
                    opacity: 0.4,
                    dashArray: "8 6",
                    lineCap: "round",
                  }}
                />
              )}
            </>
        }

        {/* KM Markers */}
        {kmMarkers.map((m) => (
          <Marker key={m.km} position={[m.lat, m.lon]} icon={KMIcon(m.km)}>
            <Popup>KM {m.km}</Popup>
          </Marker>
        ))}

        {/* Start marker */}
        <Marker position={startPoint} icon={StartIcon}>
          <Popup>🟢 Start</Popup>
        </Marker>

        {/* Finish marker */}
        {(!animating && animProgress === 0) && (
          <Marker position={endPoint} icon={FinishIcon}>
            <Popup>🔴 Finish</Popup>
          </Marker>
        )}

        {/* Runner marker during animation */}
        {runnerPos && (
          <Marker position={runnerPos} icon={RunnerIcon}>
            <Popup>
              <div className="text-xs">
                <p className="font-bold">🏃 Runner</p>
                {currentPoint?.hr && <p>HR: {currentPoint.hr} bpm</p>}
                {currentPoint?.distance !== undefined && <p>{(currentPoint.distance / 1000).toFixed(2)} km</p>}
              </div>
            </Popup>
          </Marker>
        )}
      </MapContainer>

      {/* Pace Legend */}
      {(!animating && animProgress === 0) && paceSegments.length > 1 && (
        <div className="absolute bottom-4 right-4 z-[1000] bg-slate-900/90 backdrop-blur-sm rounded-xl border border-slate-700/50 p-2.5 shadow-lg">
          <p className="text-[10px] text-slate-500 mb-1.5 font-medium">PACE</p>
          <div className="flex items-center gap-2 text-[10px]">
            <span className="flex items-center gap-1"><span className="w-2.5 h-1 rounded" style={{background:"#ef4444"}}></span> &lt;4:00</span>
            <span className="flex items-center gap-1"><span className="w-2.5 h-1 rounded" style={{background:"#f97316"}}></span> 4-5</span>
            <span className="flex items-center gap-1"><span className="w-2.5 h-1 rounded" style={{background:"#fbbf24"}}></span> 5-6</span>
            <span className="flex items-center gap-1"><span className="w-2.5 h-1 rounded" style={{background:"#22c55e"}}></span> 6-7</span>
            <span className="flex items-center gap-1"><span className="w-2.5 h-1 rounded" style={{background:"#06b6d4"}}></span> &gt;7</span>
          </div>
        </div>
      )}
    </div>
  );
}

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371000;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return (R * c) / 1000;
}
