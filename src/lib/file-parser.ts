import { XMLParser } from "fast-xml-parser";
import type { TrackPoint, RunRawData } from "@/db/schema";

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "@_",
  isArray: (name) => {
    return ["Trackpoint", "trkpt", "Lap", "Track"].includes(name);
  },
});

export function parseTCX(xmlContent: string): {
  date: Date;
  duration: number;
  distance: number;
  avgHR: number | null;
  maxHR: number | null;
  calories: number | null;
  elevation: number | null;
  rawData: RunRawData;
} {
  const parsed = parser.parse(xmlContent);

  const activities =
    parsed?.TrainingCenterDatabase?.Activities?.Activity ||
    parsed?.TrainingCenterDatabase?.activities?.activity;

  const activity = Array.isArray(activities) ? activities[0] : activities;
  if (!activity) throw new Error("No activity found in TCX file");

  const laps = Array.isArray(activity.Lap) ? activity.Lap : [activity.Lap];
  const firstLap = laps[0];

  // Get start time
  const startTime = firstLap?.StartTime || firstLap?.startTime;
  const date = startTime ? new Date(startTime) : new Date();

  // Get total time and distance from laps
  let totalDuration = 0;
  let totalDistance = 0;
  let totalCalories = 0;
  let maxHR: number | null = null;
  let avgHR: number | null = null;

  const trackPoints: TrackPoint[] = [];

  for (const lap of laps) {
    const totalTime = parseFloat(lap?.TotalTimeSeconds || lap?.totalTimeSeconds || 0);
    totalDuration += totalTime;

    const dist = parseFloat(lap?.DistanceMeters || lap?.distanceMeters || 0);
    totalDistance += dist; // meters

    totalCalories += parseInt(lap?.Calories || lap?.calories || 0);

    const lapAvgHR = parseInt(
      lap?.AverageHeartRateBpm?.Value ||
        lap?.averageHeartRateBpm?.value ||
        lap?.AverageHeartRateBpm?.value ||
        0
    );
    if (lapAvgHR > 0) avgHR = lapAvgHR;

    const lapMaxHR = parseInt(
      lap?.MaximumHeartRateBpm?.Value ||
        lap?.maximumHeartRateBpm?.value ||
        lap?.MaximumHeartRateBpm?.value ||
        0
    );
    if (lapMaxHR > 0 && (maxHR === null || lapMaxHR > maxHR)) maxHR = lapMaxHR;

    // Parse track points
    const tracks = Array.isArray(lap?.Track) ? lap.Track : [lap?.Track];
    for (const track of tracks) {
      if (!track) continue;
      const tps = Array.isArray(track?.Trackpoint) ? track.Trackpoint : [track?.Trackpoint];
      for (const tp of tps) {
        if (!tp) continue;
        const point: TrackPoint = {
          time: tp.Time || tp.time || "",
        };

        const lat = parseFloat(tp.Position?.LatitudeDegrees || tp.Position?.latitudeDegrees || 0);
        const lon = parseFloat(tp.Position?.LongitudeDegrees || tp.Position?.longitudeDegrees || 0);
        if (lat && lon) {
          point.lat = lat;
          point.lon = lon;
        }

        const alt = parseFloat(tp.AltitudeMeters || tp.altitudeMeters || 0);
        if (alt) point.elevation = alt;

        const hr = parseInt(
          tp.HeartRateBpm?.Value || tp.heartRateBpm?.value || tp.HeartRateBpm?.value || 0
        );
        if (hr) point.hr = hr;

        const dist = parseFloat(tp.DistanceMeters || tp.distanceMeters || 0);
        if (dist) point.distance = dist;

        const cadence = parseInt(tp.Cadence || tp.cadence || 0);
        if (cadence) point.cadence = cadence;

        trackPoints.push(point);
      }
    }
  }

  // Calculate elevation gain
  let elevationGain = 0;
  for (let i = 1; i < trackPoints.length; i++) {
    if (
      trackPoints[i].elevation !== undefined &&
      trackPoints[i - 1].elevation !== undefined
    ) {
      const diff = trackPoints[i].elevation! - trackPoints[i - 1].elevation!;
      if (diff > 0) elevationGain += diff;
    }
  }

  // Recalculate from trackpoints if totals seem wrong
  if (totalDuration === 0 && trackPoints.length > 1) {
    const first = new Date(trackPoints[0].time);
    const last = new Date(trackPoints[trackPoints.length - 1].time);
    totalDuration = (last.getTime() - first.getTime()) / 1000;
  }

  if (totalDistance === 0 && trackPoints.length > 0) {
    const lastTp = trackPoints[trackPoints.length - 1];
    if (lastTp.distance) totalDistance = lastTp.distance;
  }

  // Recalculate avg HR from trackpoints if not in laps
  if (!avgHR && trackPoints.some((tp) => tp.hr)) {
    const hrPoints = trackPoints.filter((tp) => tp.hr);
    if (hrPoints.length > 0) {
      avgHR = Math.round(hrPoints.reduce((s, tp) => s + (tp.hr || 0), 0) / hrPoints.length);
    }
  }

  if (!maxHR && trackPoints.some((tp) => tp.hr)) {
    maxHR = Math.max(...trackPoints.filter((tp) => tp.hr).map((tp) => tp.hr || 0));
  }

  return {
    date,
    duration: Math.round(totalDuration),
    distance: Math.round((totalDistance / 1000) * 100) / 100, // meters → km
    avgHR: avgHR || null,
    maxHR: maxHR || null,
    calories: totalCalories > 0 ? totalCalories : null,
    elevation: elevationGain > 0 ? Math.round(elevationGain) : null,
    rawData: {
      trackPoints,
      totalDistance: totalDistance / 1000, // km
      totalTime: totalDuration,
      avgHR: avgHR || undefined,
      maxHR: maxHR || undefined,
      elevationGain: elevationGain > 0 ? Math.round(elevationGain) : undefined,
    },
  };
}

export function parseGPX(xmlContent: string): {
  date: Date;
  duration: number;
  distance: number;
  avgHR: number | null;
  maxHR: number | null;
  calories: number | null;
  elevation: number | null;
  rawData: RunRawData;
} {
  const parsed = parser.parse(xmlContent);

  const gpx = parsed?.gpx || parsed?.GPX;
  if (!gpx) throw new Error("No GPX data found");

  const tracks = Array.isArray(gpx.trk) ? gpx.trk : [gpx.trk];
  const track = tracks[0];
  if (!track) throw new Error("No track found in GPX file");

  const segments = Array.isArray(track.trkseg) ? track.trkseg : [track.trkseg];
  const trackPoints: TrackPoint[] = [];

  for (const seg of segments) {
    if (!seg) continue;
    const points = Array.isArray(seg.trkpt) ? seg.trkpt : [seg.trkpt];
    for (const pt of points) {
      if (!pt) continue;
      const point: TrackPoint = {
        time: pt.time || "",
      };

      const lat = parseFloat(pt["@_lat"] || pt.lat || 0);
      const lon = parseFloat(pt["@_lon"] || pt.lon || 0);
      if (lat && lon) {
        point.lat = lat;
        point.lon = lon;
      }

      const ele = parseFloat(pt.ele || 0);
      if (ele) point.elevation = ele;

      // GPX extensions for HR (Garmin format)
      const hr =
        parseInt(
          pt.extensions?.["gpxtpx:TrackPointExtension"]?.["gpxtpx:hr"] ||
            pt.extensions?.TrackPointExtension?.hr ||
            pt.extensions?.["gpxtrkx:TrackPointExtension"]?.hr ||
            0
        ) ||
        parseInt(
          pt.extensions?.["ns3:TrackPointExtension"]?.["ns3:hr"] ||
            0
        );
      if (hr) point.hr = hr;

      // Distance in extensions
      const dist = parseFloat(
        pt.extensions?.distance ||
          pt.extensions?.["gpxdata:distance"] ||
          0
      );
      if (dist) point.distance = dist;

      trackPoints.push(point);
    }
  }

  // Calculate values from trackpoints
  let totalDistance = 0;
  let elevationGain = 0;

  for (let i = 1; i < trackPoints.length; i++) {
    const prev = trackPoints[i - 1];
    const curr = trackPoints[i];

    // Calculate distance using Haversine formula if no explicit distance
    if (curr.distance !== undefined) {
      totalDistance = curr.distance;
    } else if (prev.lat && prev.lon && curr.lat && curr.lon) {
      totalDistance += haversineDistance(prev.lat, prev.lon, curr.lat, curr.lon);
    }

    if (
      curr.elevation !== undefined &&
      prev.elevation !== undefined
    ) {
      const diff = curr.elevation - prev.elevation;
      if (diff > 0) elevationGain += diff;
    }
  }

  // Duration
  let duration = 0;
  if (trackPoints.length > 1) {
    const first = new Date(trackPoints[0].time);
    const last = new Date(trackPoints[trackPoints.length - 1].time);
    duration = (last.getTime() - first.getTime()) / 1000;
  }

  const date = trackPoints[0]?.time ? new Date(trackPoints[0].time) : new Date();

  // HR calculations
  let avgHR: number | null = null;
  let maxHR: number | null = null;
  const hrPoints = trackPoints.filter((tp) => tp.hr);
  if (hrPoints.length > 0) {
    avgHR = Math.round(hrPoints.reduce((s, tp) => s + (tp.hr || 0), 0) / hrPoints.length);
    maxHR = Math.max(...hrPoints.map((tp) => tp.hr || 0));
  }

  return {
    date,
    duration: Math.round(duration),
    distance: Math.round(totalDistance * 100) / 100,
    avgHR: avgHR || null,
    maxHR: maxHR || null,
    calories: null,
    elevation: elevationGain > 0 ? Math.round(elevationGain) : null,
    rawData: {
      trackPoints,
      totalDistance,
      totalTime: duration,
      avgHR: avgHR || undefined,
      maxHR: maxHR || undefined,
      elevationGain: elevationGain > 0 ? Math.round(elevationGain) : undefined,
    },
  };
}

function haversineDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371000; // Earth's radius in meters
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return (R * c) / 1000; // Distance in km
}

export function detectFileType(filename: string, content: string): "tcx" | "gpx" | null {
  const lower = filename.toLowerCase();
  if (lower.endsWith(".tcx")) return "tcx";
  if (lower.endsWith(".gpx")) return "gpx";

  // Try from content
  const trimmed = content.trimStart();
  if (trimmed.includes("<TrainingCenterDatabase")) return "tcx";
  if (trimmed.includes("<gpx") || trimmed.includes("<GPX")) return "gpx";

  return null;
}
