"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";

const MiniMap = dynamic(() => import("@/components/MiniMap"), { ssr: false });
import {
  Plus,
  Search,
  Footprints,
  Calendar,
  Clock,
  Zap,
  ChevronRight,
  Trash2,
  Filter,
  SortDesc,
  FileUp,
  CalendarDays,
} from "lucide-react";

interface TrackPoint {
  lat?: number;
  lon?: number;
  elevation?: number;
  hr?: number;
  distance?: number;
  time?: string;
}

interface RunRawData {
  trackPoints: TrackPoint[];
}

interface Run {
  id: string;
  title: string | null;
  date: string;
  distance: string;
  duration: number;
  avgPace: number | null;
  avgHR: number | null;
  calories: number | null;
  elevation: number | null;
  notes: string | null;
  sourceType: string | null;
  sourceFile: string | null;
  programId: string | null;
  programWeek: number | null;
  programDay: number | null;
  rawData: RunRawData | null;
  createdAt: string;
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
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatRelativeDate(dateStr: string): string {
  const d = new Date(dateStr);
  const now = new Date();
  const diffDays = Math.floor((now.getTime() - d.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays} days ago`;
  return formatDate(dateStr);
}

export default function RunsPage() {
  const [runs, setRuns] = useState<Run[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [deleting, setDeleting] = useState<string | null>(null);

  const fetchRuns = useCallback(async () => {
    try {
      const res = await fetch("/api/runs");
      if (res.ok) setRuns(await res.json());
    } catch (err) {
      console.error("Failed to fetch runs", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRuns();
  }, [fetchRuns]);

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this run?")) return;
    setDeleting(id);
    try {
      const res = await fetch(`/api/runs/${id}`, { method: "DELETE" });
      if (res.ok) {
        setRuns((prev) => prev.filter((r) => r.id !== id));
      }
    } catch (err) {
      console.error("Failed to delete run", err);
    } finally {
      setDeleting(null);
    }
  };

  const filteredRuns = runs.filter((run) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      (run.title?.toLowerCase().includes(q)) ||
      run.distance.includes(q) ||
      formatDate(run.date).toLowerCase().includes(q)
    );
  });

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 w-48 bg-slate-800 rounded-lg" />
        <div className="grid gap-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-24 bg-slate-900 rounded-2xl border border-slate-800" />
          ))}
        </div>
      </div>
    );
  }

  const totalDistance = runs.reduce((sum, r) => sum + Number(r.distance), 0);
  const totalTime = runs.reduce((sum, r) => sum + r.duration, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-white">Run History</h1>
          <p className="text-slate-400 mt-1">
            {runs.length} runs · {totalDistance.toFixed(1)} km total · {formatDuration(totalTime)}
          </p>
        </div>
        <Link
          href="/runs/new"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white font-medium rounded-xl transition-all hover:shadow-lg hover:shadow-emerald-500/25"
        >
          <Plus className="w-4 h-4" /> Log Run
        </Link>
      </div>

      {/* Search */}
      {runs.length > 0 && (
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
          <input
            type="text"
            placeholder="Search runs..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-slate-900 border border-slate-800 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition"
          />
        </div>
      )}

      {/* Empty State */}
      {runs.length === 0 && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center">
          <div className="w-20 h-20 bg-slate-800 rounded-3xl flex items-center justify-center mx-auto mb-5">
            <Footprints className="w-10 h-10 text-slate-600" />
          </div>
          <h2 className="text-xl font-semibold text-white mb-2">No runs logged yet</h2>
          <p className="text-slate-400 max-w-md mx-auto">
            Start tracking your runs to see your history, pace trends, and performance improvements over time.
          </p>
          <Link
            href="/runs/new"
            className="inline-flex items-center gap-2 mt-6 px-6 py-3 bg-emerald-500 hover:bg-emerald-600 text-white font-medium rounded-xl transition-all hover:shadow-lg hover:shadow-emerald-500/25"
          >
            <Plus className="w-4 h-4" /> Log Your First Run
          </Link>
        </div>
      )}

      {/* No search results */}
      {runs.length > 0 && filteredRuns.length === 0 && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center">
          <p className="text-slate-400">No runs matching &ldquo;{search}&rdquo;</p>
        </div>
      )}

      {/* Run List */}
      <div className="space-y-3">
        {filteredRuns.map((run, index) => (
          <div
            key={run.id}
            className="bg-slate-900 border border-slate-800 rounded-2xl hover:border-slate-700 transition-all duration-200 animate-fade-in"
            style={{ animationDelay: `${index * 50}ms` }}
          >
            <div className="flex items-center gap-4 p-4 md:p-5">
              {/* Icon */}
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${
                run.sourceType ? "bg-blue-500/10" : run.programWeek ? "bg-purple-500/10" : "bg-emerald-500/10"
              }`}>
                {run.sourceType === "tcx" || run.sourceType === "gpx" ? (
                  <FileUp className="w-5 h-5 text-blue-400" />
                ) : run.programWeek ? (
                  <CalendarDays className="w-5 h-5 text-purple-400" />
                ) : (
                  <Zap className="w-5 h-5 text-emerald-400" />
                )}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <Link
                        href={`/runs/${run.id}`}
                        className="text-sm font-medium text-white hover:text-emerald-400 transition"
                      >
                        {run.title || `${Number(run.distance).toFixed(1)} km Run`}
                      </Link>
                      {run.sourceType && (
                        <span className="text-[10px] font-medium px-1.5 py-0.5 bg-blue-500/10 text-blue-400 rounded">
                          {run.sourceType.toUpperCase()}
                        </span>
                      )}
                      {run.programWeek && (
                        <span className="text-[10px] font-medium px-1.5 py-0.5 bg-purple-500/10 text-purple-400 rounded">
                          W{run.programWeek}D{run.programDay}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 flex items-center gap-1.5 mt-0.5">
                      <Calendar className="w-3 h-3" />
                      {formatRelativeDate(run.date)}
                      {run.sourceFile && (
                        <span className="text-slate-600">· {run.sourceFile}</span>
                      )}
                    </p>
                  </div>
                </div>
              </div>

              {/* Stats */}
              <div className="hidden sm:flex items-center gap-6">
                <div className="text-center">
                  <p className="text-sm font-semibold text-white">{Number(run.distance).toFixed(2)}</p>
                  <p className="text-xs text-slate-500">km</p>
                </div>
                <div className="text-center">
                  <p className="text-sm font-semibold text-white">{formatDuration(run.duration)}</p>
                  <p className="text-xs text-slate-500">time</p>
                </div>
                <div className="text-center">
                  <p className="text-sm font-semibold text-white">{formatPace(run.avgPace)}</p>
                  <p className="text-xs text-slate-500">pace</p>
                </div>
                {run.avgHR && (
                  <div className="text-center">
                    <p className="text-sm font-semibold text-white">{run.avgHR}</p>
                    <p className="text-xs text-slate-500">bpm</p>
                  </div>
                )}
                {run.calories && (
                  <div className="text-center">
                    <p className="text-sm font-semibold text-white">{run.calories}</p>
                    <p className="text-xs text-slate-500">cal</p>
                  </div>
                )}
              </div>

              {/* Mobile stats */}
              <div className="sm:hidden text-right">
                <p className="text-sm font-semibold text-white">{Number(run.distance).toFixed(1)} km</p>
                <p className="text-xs text-slate-500">{formatDuration(run.duration)}</p>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-1 flex-shrink-0">
                <Link
                  href={`/runs/${run.id}`}
                  className="p-2 text-slate-500 hover:text-emerald-400 hover:bg-emerald-500/10 rounded-lg transition"
                >
                  <ChevronRight className="w-4 h-4" />
                </Link>
                <button
                  onClick={() => handleDelete(run.id)}
                  disabled={deleting === run.id}
                  className="p-2 text-slate-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition"
                >
                  {deleting === run.id ? (
                    <div className="w-4 h-4 border-2 border-slate-500/30 border-t-slate-500 rounded-full animate-spin" />
                  ) : (
                    <Trash2 className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            {/* Mini Route Map */}
            {run.rawData?.trackPoints?.some(tp => tp.lat && tp.lon) && (
              <div className="h-32 -mt-1 mx-4 mb-4 rounded-xl overflow-hidden border border-slate-800">
                <MiniMap trackPoints={run.rawData.trackPoints} />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
