"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter, useParams } from "next/navigation";
import {
  ArrowLeft,
  Clock,
  MapPin,
  Heart,
  Flame,
  Mountain,
  FileText,
  Trash2,
  Edit3,
  Save,
  X,
  Zap,
  Gauge,
  Calendar,
  FileUp,
  CalendarDays,
  Play,
  Maximize2,
  Minimize2,
} from "lucide-react";
import Link from "next/link";
import dynamic from "next/dynamic";

const RouteMap = dynamic(() => import("@/components/RouteMap"), { ssr: false });

interface TrackPoint {
  time: string;
  lat?: number;
  lon?: number;
  elevation?: number;
  hr?: number;
  distance?: number;
  speed?: number;
}

interface RunRawData {
  trackPoints: TrackPoint[];
  totalDistance?: number;
  totalTime?: number;
  avgHR?: number;
  maxHR?: number;
  elevationGain?: number;
}

interface Run {
  id: string;
  title: string | null;
  date: string;
  distance: string;
  duration: number;
  avgPace: number | null;
  avgHR: number | null;
  maxHR: number | null;
  calories: number | null;
  elevation: number | null;
  notes: string | null;
  sourceType: string | null;
  sourceFile: string | null;
  rawData: RunRawData | null;
  programId: string | null;
  programWeek: number | null;
  programDay: number | null;
}

function formatDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) return `${h}h ${m}m ${s}s`;
  return `${m}m ${s}s`;
}

function formatPace(secondsPerKm: number | null): string {
  if (!secondsPerKm) return "—";
  const min = Math.floor(secondsPerKm / 60);
  const sec = secondsPerKm % 60;
  return `${min}:${sec.toString().padStart(2, "0")}/km`;
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export default function RunDetailPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;
  const [run, setRun] = useState<Run | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [mapExpanded, setMapExpanded] = useState(false);
  const [form, setForm] = useState({
    title: "",
    date: "",
    distance: "",
    durationHours: "",
    durationMinutes: "",
    durationSeconds: "",
    avgHR: "",
    maxHR: "",
    calories: "",
    elevation: "",
    notes: "",
  });

  const fetchRun = useCallback(async () => {
    try {
      const res = await fetch(`/api/runs/${id}`);
      if (res.ok) {
        const data = await res.json();
        setRun(data);
        const dur = data.duration;
        setForm({
          title: data.title || "",
          date: new Date(data.date).toISOString().slice(0, 16),
          distance: data.distance,
          durationHours: String(Math.floor(dur / 3600)),
          durationMinutes: String(Math.floor((dur % 3600) / 60)),
          durationSeconds: String(dur % 60),
          avgHR: data.avgHR ? String(data.avgHR) : "",
          maxHR: data.maxHR ? String(data.maxHR) : "",
          calories: data.calories ? String(data.calories) : "",
          elevation: data.elevation ? String(data.elevation) : "",
          notes: data.notes || "",
        });
      } else {
        router.push("/runs");
      }
    } catch {
      router.push("/runs");
    } finally {
      setLoading(false);
    }
  }, [id, router]);

  useEffect(() => {
    fetchRun();
  }, [fetchRun]);

  const update = (key: string, value: string) => setForm((prev) => ({ ...prev, [key]: value }));

  const handleSave = async () => {
    setSaving(true);
    try {
      const distance = parseFloat(form.distance);
      const duration =
        (parseInt(form.durationHours || "0") || 0) * 3600 +
        (parseInt(form.durationMinutes || "0") || 0) * 60 +
        (parseInt(form.durationSeconds || "0") || 0);

      const res = await fetch(`/api/runs/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: form.title || null,
          date: form.date,
          distance,
          duration,
          avgHR: form.avgHR ? parseInt(form.avgHR) : null,
          maxHR: form.maxHR ? parseInt(form.maxHR) : null,
          calories: form.calories ? parseInt(form.calories) : null,
          elevation: form.elevation ? parseInt(form.elevation) : null,
          notes: form.notes || null,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setRun(data);
        setEditing(false);
      }
    } catch {
      // Handle error
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this run? This action cannot be undone.")) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/runs/${id}`, { method: "DELETE" });
      if (res.ok) router.push("/runs");
    } catch {
      // Handle error
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto space-y-6 animate-pulse">
        <div className="h-8 w-64 bg-slate-800 rounded-lg" />
        <div className="h-64 bg-slate-900 rounded-2xl border border-slate-800" />
      </div>
    );
  }

  if (!run) return null;

  const metrics = [
    { icon: MapPin, label: "Distance", value: `${Number(run.distance).toFixed(2)} km`, color: "emerald" },
    { icon: Clock, label: "Duration", value: formatDuration(run.duration), color: "blue" },
    { icon: Gauge, label: "Avg Pace", value: formatPace(run.avgPace), color: "cyan" },
    { icon: Heart, label: "Avg HR", value: run.avgHR ? `${run.avgHR} bpm` : "—", color: "red" },
    { icon: Flame, label: "Calories", value: run.calories ? `${run.calories} kcal` : "—", color: "orange" },
    { icon: Mountain, label: "Elevation", value: run.elevation ? `${run.elevation} m` : "—", color: "amber" },
  ];

  const colorMap: Record<string, string> = {
    emerald: "text-emerald-400",
    blue: "text-blue-400",
    cyan: "text-cyan-400",
    red: "text-red-400",
    orange: "text-orange-400",
    amber: "text-amber-400",
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link
            href="/runs"
            className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-white">
              {editing ? "Edit Run" : run.title || `${Number(run.distance).toFixed(1)} km Run`}
            </h1>
            <p className="text-slate-400 text-sm flex items-center gap-1.5 mt-0.5">
              <Calendar className="w-3 h-3" /> {formatDate(run.date)}
            </p>
          </div>
        </div>
        {!editing && (
          <div className="flex items-center gap-2">
            <button
              onClick={() => setEditing(true)}
              className="p-2 text-slate-400 hover:text-emerald-400 hover:bg-emerald-500/10 rounded-xl transition"
            >
              <Edit3 className="w-5 h-5" />
            </button>
            <button
              onClick={handleDelete}
              disabled={deleting}
              className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-xl transition"
            >
              {deleting ? (
                <div className="w-5 h-5 border-2 border-slate-500/30 border-t-slate-500 rounded-full animate-spin" />
              ) : (
                <Trash2 className="w-5 h-5" />
              )}
            </button>
          </div>
        )}
      </div>

      {editing ? (
        /* Edit Form */
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Run Title</label>
              <input
                type="text"
                value={form.title}
                onChange={(e) => update("title", e.target.value)}
                className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition"
                placeholder="e.g., Morning Easy Run"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Date & Time</label>
              <input
                type="datetime-local"
                value={form.date}
                onChange={(e) => update("date", e.target.value)}
                className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition [color-scheme:dark]"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Distance (km)</label>
              <input
                type="number"
                step="0.01"
                value={form.distance}
                onChange={(e) => update("distance", e.target.value)}
                className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Duration</label>
              <div className="grid grid-cols-3 gap-3">
                <input
                  type="number"
                  min="0"
                  value={form.durationHours}
                  onChange={(e) => update("durationHours", e.target.value)}
                  className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white text-center focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition"
                  placeholder="h"
                />
                <input
                  type="number"
                  min="0"
                  max="59"
                  value={form.durationMinutes}
                  onChange={(e) => update("durationMinutes", e.target.value)}
                  className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white text-center focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition"
                  placeholder="m"
                />
                <input
                  type="number"
                  min="0"
                  max="59"
                  value={form.durationSeconds}
                  onChange={(e) => update("durationSeconds", e.target.value)}
                  className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white text-center focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition"
                  placeholder="s"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Avg HR</label>
                <input
                  type="number"
                  value={form.avgHR}
                  onChange={(e) => update("avgHR", e.target.value)}
                  className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition"
                  placeholder="bpm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Max HR</label>
                <input
                  type="number"
                  value={form.maxHR}
                  onChange={(e) => update("maxHR", e.target.value)}
                  className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition"
                  placeholder="bpm"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Calories</label>
                <input
                  type="number"
                  value={form.calories}
                  onChange={(e) => update("calories", e.target.value)}
                  className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition"
                  placeholder="kcal"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Elevation (m)</label>
                <input
                  type="number"
                  value={form.elevation}
                  onChange={(e) => update("elevation", e.target.value)}
                  className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition"
                  placeholder="m"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Notes</label>
              <textarea
                value={form.notes}
                onChange={(e) => update("notes", e.target.value)}
                rows={3}
                className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition resize-none"
                placeholder="How did the run feel?"
              />
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={handleSave}
              disabled={saving}
              className="flex-1 py-3 bg-emerald-500 hover:bg-emerald-600 disabled:bg-emerald-500/50 text-white font-semibold rounded-xl flex items-center justify-center gap-2 transition-all"
            >
              {saving ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <Save className="w-5 h-5" /> Save Changes
                </>
              )}
            </button>
            <button
              onClick={() => setEditing(false)}
              className="px-6 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium rounded-xl transition flex items-center gap-2"
            >
              <X className="w-4 h-4" /> Cancel
            </button>
          </div>
        </div>
      ) : (
        /* View Mode */
        <div className="space-y-6">
          {/* Route Map */}
          {run.rawData && run.rawData.trackPoints && run.rawData.trackPoints.some(tp => tp.lat && tp.lon) && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
              <div className="flex items-center justify-between px-5 py-3 border-b border-slate-800">
                <h2 className="text-sm font-semibold text-slate-300 flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-emerald-400" />
                  Rute Lari
                </h2>
                <button
                  onClick={() => setMapExpanded(!mapExpanded)}
                  className="text-xs text-slate-500 hover:text-emerald-400 transition flex items-center gap-1"
                >
                  {mapExpanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
                  {mapExpanded ? "Kecilkan" : "Perbesar"}
                </button>
              </div>
              <div className={`relative ${mapExpanded ? "h-[500px]" : "h-[300px]"} transition-all duration-300`}>
                <RouteMap
                  trackPoints={run.rawData.trackPoints}
                  animate={true}
                  showStats={true}
                  className="w-full h-full"
                />
              </div>
            </div>
          )}

          {/* Source Info Banner */}
          {(run.sourceType || run.programWeek) && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
              <div className="flex items-center gap-3 flex-wrap">
                {run.sourceType && (
                  <div className="flex items-center gap-2 px-3 py-2 bg-blue-500/10 border border-blue-500/20 rounded-xl">
                    <FileUp className="w-4 h-4 text-blue-400" />
                    <div>
                      <p className="text-xs font-medium text-blue-400">Diupload dari {run.sourceType.toUpperCase()}</p>
                      {run.sourceFile && (
                        <p className="text-[10px] text-slate-500">{run.sourceFile}</p>
                      )}
                    </div>
                  </div>
                )}
                {run.programWeek && (
                  <div className="flex items-center gap-2 px-3 py-2 bg-purple-500/10 border border-purple-500/20 rounded-xl">
                    <CalendarDays className="w-4 h-4 text-purple-400" />
                    <div>
                      <p className="text-xs font-medium text-purple-400">Program Latihan</p>
                      <p className="text-[10px] text-slate-500">Minggu {run.programWeek}, Hari {run.programDay}</p>
                    </div>
                  </div>
                )}
                {!run.sourceType && (
                  <div className="flex items-center gap-2 px-3 py-2 bg-emerald-500/10 border border-emerald-500/20 rounded-xl">
                    <Zap className="w-4 h-4 text-emerald-400" />
                    <p className="text-xs font-medium text-emerald-400">Input Manual</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Metrics Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {metrics.map((metric) => (
              <div
                key={metric.label}
                className="bg-slate-900 border border-slate-800 rounded-2xl p-4"
              >
                <div className="flex items-center gap-2 mb-2">
                  <metric.icon className={`w-4 h-4 ${colorMap[metric.color]}`} />
                  <span className="text-xs text-slate-500 uppercase tracking-wider">{metric.label}</span>
                </div>
                <p className="text-lg font-bold text-white">{metric.value}</p>
              </div>
            ))}
          </div>

          {/* Heart Rate & Elevation Chart (from uploaded data) */}
          {run.rawData && run.rawData.trackPoints && run.rawData.trackPoints.length > 1 && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-2 mb-4">
                <Heart className="w-4 h-4 text-red-400" /> Data dari {run.sourceType?.toUpperCase() || "File"}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* HR Chart */}
                {run.rawData.trackPoints.some(tp => tp.hr) && (
                  <div>
                    <p className="text-xs text-slate-500 mb-2">Heart Rate (bpm)</p>
                    <div className="h-24 flex items-end gap-px">
                      {run.rawData.trackPoints
                        .filter(tp => tp.hr)
                        .filter((_, i) => i % Math.max(1, Math.floor(run.rawData!.trackPoints.filter(tp => tp.hr).length / 60)) === 0)
                        .map((tp, i, arr) => {
                          const maxHR = Math.max(...arr.map(t => t.hr || 0));
                          const minHR = Math.min(...arr.map(t => t.hr || 0));
                          const range = maxHR - minHR || 1;
                          const height = ((tp.hr! - minHR) / range) * 100;
                          return (
                            <div
                              key={i}
                              className="flex-1 bg-gradient-to-t from-red-500/60 to-red-400/30 rounded-t-sm min-w-[1px]"
                              style={{ height: `${Math.max(height, 5)}%` }}
                              title={`${tp.hr} bpm`}
                            />
                          );
                        })}
                    </div>
                    <div className="flex justify-between mt-1 text-[10px] text-slate-600">
                      <span>Mulai</span>
                      <span>Selesai</span>
                    </div>
                  </div>
                )}
                {/* Elevation Chart */}
                {run.rawData.trackPoints.some(tp => tp.elevation) && (
                  <div>
                    <p className="text-xs text-slate-500 mb-2">Elevasi (m)</p>
                    <div className="h-24 flex items-end gap-px">
                      {run.rawData.trackPoints
                        .filter(tp => tp.elevation)
                        .filter((_, i) => i % Math.max(1, Math.floor(run.rawData!.trackPoints.filter(tp => tp.elevation).length / 60)) === 0)
                        .map((tp, i, arr) => {
                          const maxE = Math.max(...arr.map(t => t.elevation || 0));
                          const minE = Math.min(...arr.map(t => t.elevation || 0));
                          const range = maxE - minE || 1;
                          const height = ((tp.elevation! - minE) / range) * 100;
                          return (
                            <div
                              key={i}
                              className="flex-1 bg-gradient-to-t from-amber-500/60 to-amber-400/30 rounded-t-sm min-w-[1px]"
                              style={{ height: `${Math.max(height, 5)}%` }}
                              title={`${tp.elevation?.toFixed(0)} m`}
                            />
                          );
                        })}
                    </div>
                    <div className="flex justify-between mt-1 text-[10px] text-slate-600">
                      <span>Mulai</span>
                      <span>Selesai</span>
                    </div>
                  </div>
                )}
              </div>
              <p className="text-[10px] text-slate-600 mt-3">
                {run.rawData.trackPoints.length} data points dari file {run.sourceType?.toUpperCase()}
              </p>
            </div>
          )}

          {/* Notes */}
          {run.notes && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-2 mb-3">
                <FileText className="w-4 h-4 text-slate-500" /> Notes
              </h2>
              <p className="text-slate-300 whitespace-pre-wrap">{run.notes}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
