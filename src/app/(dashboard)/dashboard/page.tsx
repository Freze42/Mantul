"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Footprints,
  Wind,
  Flame,
  TrendingUp,
  Plus,
  Calendar,
  Clock,
  Zap,
  ChevronRight,
  ArrowUpRight,
  ArrowDownRight,
  Target,
  MessageCircle,
  CalendarDays,
  Play,
} from "lucide-react";
import Link from "next/link";

interface Run {
  id: string;
  title: string | null;
  date: string;
  distance: string;
  duration: number;
  avgPace: number | null;
  avgHR: number | null;
  calories: number | null;
  createdAt: string;
}

interface Vo2maxRecord {
  id: string;
  date: string;
  vo2max: string;
  method: string | null;
}

function formatDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) return `${h}h ${m}m`;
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
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

interface ActiveProgram {
  userProgram: { id: string; programId: string; startDate: string; currentWeek: number; currentDay: number; status: string };
  program: { id: string; name: string; distance: string; durationWeeks: number };
}

export default function DashboardPage() {
  const [runs, setRuns] = useState<Run[]>([]);
  const [vo2maxRecords, setVo2maxRecords] = useState<Vo2maxRecord[]>([]);
  const [activeProgram, setActiveProgram] = useState<ActiveProgram | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      const [runsRes, vo2Res, progRes] = await Promise.all([
        fetch("/api/runs"),
        fetch("/api/vo2max"),
        fetch("/api/user-programs"),
      ]);
      if (runsRes.ok) setRuns(await runsRes.json());
      if (vo2Res.ok) setVo2maxRecords(await vo2Res.json());
      if (progRes.ok) {
        const progs = await progRes.json();
        const active = progs.find((p: ActiveProgram) => p.userProgram.status === "active");
        setActiveProgram(active || null);
      }
    } catch (err) {
      console.error("Failed to fetch dashboard data", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 w-48 bg-slate-800 rounded-lg" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-32 bg-slate-900 rounded-2xl border border-slate-800" />
          ))}
        </div>
        <div className="h-64 bg-slate-900 rounded-2xl border border-slate-800" />
      </div>
    );
  }

  // Calculate stats
  const thisWeek = runs.filter((r) => {
    const d = new Date(r.date);
    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    return d >= weekAgo;
  });

  const thisMonth = runs.filter((r) => {
    const d = new Date(r.date);
    const now = new Date();
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });

  const totalDistanceThisWeek = thisWeek.reduce((sum, r) => sum + Number(r.distance), 0);
  const totalDistanceThisMonth = thisMonth.reduce((sum, r) => sum + Number(r.distance), 0);
  const totalTimeThisWeek = thisWeek.reduce((sum, r) => sum + r.duration, 0);
  const totalCaloriesThisWeek = thisWeek.reduce((sum, r) => sum + (r.calories || 0), 0);
  const latestVo2max = vo2maxRecords.length > 0 ? Number(vo2maxRecords[0].vo2max) : null;
  const previousVo2max = vo2maxRecords.length > 1 ? Number(vo2maxRecords[1].vo2max) : null;
  const recentRuns = runs.slice(0, 5);

  const stats = [
    {
      label: "Weekly Distance",
      value: `${totalDistanceThisWeek.toFixed(1)} km`,
      change: thisWeek.length > 0 ? `${thisWeek.length} runs` : "No runs yet",
      icon: Footprints,
      color: "emerald",
      trend: null,
    },
    {
      label: "Weekly Time",
      value: formatDuration(totalTimeThisWeek),
      change: totalDistanceThisWeek > 0 ? `${(totalDistanceThisWeek / (totalTimeThisWeek / 3600)).toFixed(1)} km/h avg` : "—",
      icon: Clock,
      color: "blue",
      trend: null,
    },
    {
      label: "VO2Max",
      value: latestVo2max ? `${latestVo2max.toFixed(1)}` : "—",
      change: latestVo2max
        ? previousVo2max
          ? latestVo2max > previousVo2max
            ? `+${(latestVo2max - previousVo2max).toFixed(1)} from last`
            : `${(latestVo2max - previousVo2max).toFixed(1)} from last`
          : "First measurement"
        : "No data yet",
      icon: Wind,
      color: "purple",
      trend:
        latestVo2max && previousVo2max
          ? latestVo2max > previousVo2max
            ? "up"
            : "down"
          : null,
    },
    {
      label: "Calories Burned",
      value: totalCaloriesThisWeek > 0 ? `${totalCaloriesThisWeek.toLocaleString()}` : "—",
      change: totalCaloriesThisWeek > 0 ? "This week" : "No data",
      icon: Flame,
      color: "orange",
      trend: null,
    },
  ];

  const colorMap: Record<string, { bg: string; text: string; iconBg: string }> = {
    emerald: { bg: "bg-emerald-500/10", text: "text-emerald-400", iconBg: "bg-emerald-500/20" },
    blue: { bg: "bg-blue-500/10", text: "text-blue-400", iconBg: "bg-blue-500/20" },
    purple: { bg: "bg-purple-500/10", text: "text-purple-400", iconBg: "bg-purple-500/20" },
    orange: { bg: "bg-orange-500/10", text: "text-orange-400", iconBg: "bg-orange-500/20" },
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-white">Dashboard</h1>
          <p className="text-slate-400 mt-1">Track your progress and stay on pace.</p>
        </div>
        <Link
          href="/runs/new"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white font-medium rounded-xl transition-all hover:shadow-lg hover:shadow-emerald-500/25"
        >
          <Plus className="w-4 h-4" /> Log Run
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const colors = colorMap[stat.color];
          return (
            <div
              key={stat.label}
              className="bg-slate-900 border border-slate-800 rounded-2xl p-5 hover:border-slate-700 transition-all duration-200"
            >
              <div className="flex items-start justify-between mb-3">
                <div className={`w-10 h-10 ${colors.iconBg} rounded-xl flex items-center justify-center`}>
                  <stat.icon className={`w-5 h-5 ${colors.text}`} />
                </div>
                {stat.trend && (
                  <div
                    className={`flex items-center gap-0.5 text-xs font-medium px-2 py-1 rounded-lg ${
                      stat.trend === "up"
                        ? "text-emerald-400 bg-emerald-500/10"
                        : "text-red-400 bg-red-500/10"
                    }`}
                  >
                    {stat.trend === "up" ? (
                      <ArrowUpRight className="w-3 h-3" />
                    ) : (
                      <ArrowDownRight className="w-3 h-3" />
                    )}
                  </div>
                )}
              </div>
              <p className="text-2xl font-bold text-white">{stat.value}</p>
              <p className="text-xs text-slate-500 mt-1">{stat.change}</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Runs */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl">
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
            <h2 className="font-semibold text-white flex items-center gap-2">
              <Footprints className="w-4 h-4 text-emerald-400" />
              Recent Runs
            </h2>
            <Link
              href="/runs"
              className="text-xs text-emerald-400 hover:text-emerald-300 flex items-center gap-1 transition"
            >
              View all <ChevronRight className="w-3 h-3" />
            </Link>
          </div>

          {recentRuns.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <div className="w-16 h-16 bg-slate-800 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Footprints className="w-8 h-8 text-slate-600" />
              </div>
              <p className="text-slate-400 font-medium">No runs yet</p>
              <p className="text-slate-500 text-sm mt-1">Log your first run to see it here</p>
              <Link
                href="/runs/new"
                className="inline-flex items-center gap-2 mt-4 px-4 py-2 bg-emerald-500/10 text-emerald-400 rounded-xl text-sm font-medium hover:bg-emerald-500/20 transition"
              >
                <Plus className="w-4 h-4" /> Log Your First Run
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-slate-800">
              {recentRuns.map((run) => (
                <Link
                  key={run.id}
                  href={`/runs/${run.id}`}
                  className="flex items-center gap-4 px-6 py-4 hover:bg-slate-800/50 transition group"
                >
                  <div className="w-12 h-12 bg-emerald-500/10 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Zap className="w-5 h-5 text-emerald-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white truncate">
                      {run.title || `${Number(run.distance).toFixed(1)} km Run`}
                    </p>
                    <p className="text-xs text-slate-500 flex items-center gap-2 mt-0.5">
                      <Calendar className="w-3 h-3" /> {formatDate(run.date)}
                    </p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-sm font-semibold text-white">
                      {Number(run.distance).toFixed(2)} km
                    </p>
                    <p className="text-xs text-slate-500">
                      {formatDuration(run.duration)} · {formatPace(run.avgPace)}
                    </p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-600 group-hover:text-slate-400 transition flex-shrink-0" />
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Right column */}
        <div className="space-y-6">
          {/* Monthly Summary */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
            <h2 className="font-semibold text-white flex items-center gap-2 mb-4">
              <Target className="w-4 h-4 text-blue-400" />
              This Month
            </h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-400">Distance</span>
                <span className="text-sm font-semibold text-white">{totalDistanceThisMonth.toFixed(1)} km</span>
              </div>
              <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-emerald-500 to-cyan-400 rounded-full transition-all duration-500"
                  style={{ width: `${Math.min((totalDistanceThisMonth / 100) * 100, 100)}%` }}
                />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-400">Runs</span>
                <span className="text-sm font-semibold text-white">{thisMonth.length}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-400">Avg Pace</span>
                <span className="text-sm font-semibold text-white">
                  {thisMonth.length > 0
                    ? formatPace(
                        Math.round(
                          thisMonth.reduce((s, r) => s + (r.avgPace || 0), 0) / thisMonth.length
                        )
                      )
                    : "—"}
                </span>
              </div>
            </div>
          </div>

          {/* VO2Max Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
            <h2 className="font-semibold text-white flex items-center gap-2 mb-4">
              <Wind className="w-4 h-4 text-purple-400" />
              VO2Max Trend
            </h2>
            {vo2maxRecords.length === 0 ? (
              <div className="text-center py-4">
                <p className="text-slate-500 text-sm">No measurements yet</p>
                <Link
                  href="/vo2max"
                  className="inline-flex items-center gap-1 mt-2 text-xs text-purple-400 hover:text-purple-300 transition"
                >
                  Add first <ChevronRight className="w-3 h-3" />
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {vo2maxRecords.slice(0, 4).map((rec, i) => (
                  <div key={rec.id} className="flex items-center justify-between">
                    <span className="text-xs text-slate-500">{formatDate(rec.date)}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-purple-400">
                        {Number(rec.vo2max).toFixed(1)}
                      </span>
                      <span className="text-xs text-slate-600">ml/kg/min</span>
                    </div>
                  </div>
                ))}
                <Link
                  href="/vo2max"
                  className="flex items-center gap-1 text-xs text-purple-400 hover:text-purple-300 transition mt-2"
                >
                  View all <ChevronRight className="w-3 h-3" />
                </Link>
              </div>
            )}
          </div>

          {/* Active Training Program */}
          {activeProgram ? (
            <Link
              href={`/programs/${activeProgram.program.id}`}
              className="bg-gradient-to-br from-emerald-500/10 via-cyan-500/10 to-blue-500/10 border border-emerald-500/30 rounded-2xl p-6 hover:border-emerald-500/50 transition-all group block"
            >
              <h2 className="font-semibold text-white flex items-center gap-2 mb-3">
                <CalendarDays className="w-4 h-4 text-emerald-400" />
                Active Program
              </h2>
              <p className="text-sm font-medium text-white">{activeProgram.program.name}</p>
              <p className="text-xs text-slate-400 mt-1">
                Minggu {activeProgram.userProgram.currentWeek} / {activeProgram.program.durationWeeks} · Hari {activeProgram.userProgram.currentDay}
              </p>
              <div className="mt-3 w-full h-1.5 bg-slate-700 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-emerald-500 to-cyan-400 rounded-full"
                  style={{
                    width: `${Math.min(
                      ((activeProgram.userProgram.currentWeek - 1) / activeProgram.program.durationWeeks) * 100,
                      100
                    )}%`,
                  }}
                />
              </div>
              <p className="text-xs text-emerald-400 mt-2 flex items-center gap-1">
                Lanjutkan <ChevronRight className="w-3 h-3" />
              </p>
            </Link>
          ) : (
            <Link
              href="/programs"
              className="bg-slate-900 border border-slate-800 rounded-2xl p-6 hover:border-slate-700 transition-all group block"
            >
              <h2 className="font-semibold text-white flex items-center gap-2 mb-3">
                <CalendarDays className="w-4 h-4 text-cyan-400" />
                Training Programs
              </h2>
              <p className="text-sm text-slate-400">Pilih program latihan 5K, 10K, 21K, atau 42K</p>
              <p className="text-xs text-emerald-400 mt-3 flex items-center gap-1">
                Lihat Program <ChevronRight className="w-3 h-3" />
              </p>
            </Link>
          )}

          {/* Quick Actions */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
            <h2 className="font-semibold text-white flex items-center gap-2 mb-4">
              <TrendingUp className="w-4 h-4 text-orange-400" />
              Quick Actions
            </h2>
            <div className="space-y-2">
              <Link
                href="/runs/new"
                className="flex items-center gap-3 px-4 py-3 bg-slate-800 hover:bg-slate-700 rounded-xl text-sm text-slate-300 hover:text-white transition"
              >
                <Plus className="w-4 h-4 text-emerald-400" />
                Log a new run
              </Link>
              <Link
                href="/programs"
                className="flex items-center gap-3 px-4 py-3 bg-slate-800 hover:bg-slate-700 rounded-xl text-sm text-slate-300 hover:text-white transition"
              >
                <CalendarDays className="w-4 h-4 text-cyan-400" />
                Training Programs
              </Link>
              <Link
                href="/coaching"
                className="flex items-center gap-3 px-4 py-3 bg-slate-800 hover:bg-slate-700 rounded-xl text-sm text-slate-300 hover:text-white transition"
              >
                <MessageCircle className="w-4 h-4 text-blue-400" />
                AI Coaching session
              </Link>
              <Link
                href="/vo2max"
                className="flex items-center gap-3 px-4 py-3 bg-slate-800 hover:bg-slate-700 rounded-xl text-sm text-slate-300 hover:text-white transition"
              >
                <Wind className="w-4 h-4 text-purple-400" />
                Record VO2Max
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
