"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  CalendarDays,
  Clock,
  TrendingUp,
  ChevronRight,
  Zap,
  Target,
  Flame,
  Trophy,
  Play,
  CheckCircle2,
  Pause,
} from "lucide-react";

interface TrainingProgram {
  id: string;
  name: string;
  distance: string;
  level: string;
  durationWeeks: number;
  description: string;
  createdAt: string;
}

interface UserProgramWithDetails {
  userProgram: {
    id: string;
    programId: string;
    startDate: string;
    currentWeek: number;
    currentDay: number;
    status: string;
    createdAt: string;
  };
  program: TrainingProgram;
}

const distanceConfig: Record<string, { label: string; icon: string; color: string; bgGradient: string }> = {
  "5k": { label: "5K", icon: "⚡", color: "text-emerald-400", bgGradient: "from-emerald-500/20 to-cyan-500/20" },
  "10k": { label: "10K", icon: "🔥", color: "text-blue-400", bgGradient: "from-blue-500/20 to-indigo-500/20" },
  "21k": { label: "21K", icon: "🏔️", color: "text-purple-400", bgGradient: "from-purple-500/20 to-pink-500/20" },
  "42k": { label: "42K", icon: "🏆", color: "text-amber-400", bgGradient: "from-amber-500/20 to-red-500/20" },
};

const levelLabels: Record<string, { label: string; color: string }> = {
  beginner: { label: "Pemula", color: "bg-emerald-500/10 text-emerald-400" },
  intermediate: { label: "Menengah", color: "bg-blue-500/10 text-blue-400" },
  advanced: { label: "Lanjutan", color: "bg-purple-500/10 text-purple-400" },
};

export default function ProgramsPage() {
  const [programs, setPrograms] = useState<TrainingProgram[]>([]);
  const [userPrograms, setUserPrograms] = useState<UserProgramWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState<string | null>(null);
  const [filter, setFilter] = useState<string>("all");

  const fetchData = useCallback(async () => {
    try {
      const [programsRes, userProgramsRes] = await Promise.all([
        fetch("/api/programs"),
        fetch("/api/user-programs"),
      ]);
      if (programsRes.ok) setPrograms(await programsRes.json());
      if (userProgramsRes.ok) setUserPrograms(await userProgramsRes.json());
    } catch (err) {
      console.error("Failed to fetch", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleStartProgram = async (programId: string) => {
    setStarting(programId);
    try {
      const res = await fetch("/api/user-programs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ programId }),
      });
      if (res.ok) {
        const newUserProgram = await res.json();
        // Refetch to get joined data
        const userProgramsRes = await fetch("/api/user-programs");
        if (userProgramsRes.ok) setUserPrograms(await userProgramsRes.json());
      } else {
        const data = await res.json();
        alert(data.error || "Failed to start program");
      }
    } catch (err) {
      console.error("Failed to start program", err);
    } finally {
      setStarting(null);
    }
  };

  const handlePauseProgram = async (id: string) => {
    try {
      const res = await fetch(`/api/user-programs/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "paused" }),
      });
      if (res.ok) {
        const userProgramsRes = await fetch("/api/user-programs");
        if (userProgramsRes.ok) setUserPrograms(await userProgramsRes.json());
      }
    } catch (err) {
      console.error("Failed to pause", err);
    }
  };

  const handleResumeProgram = async (id: string) => {
    try {
      const res = await fetch(`/api/user-programs/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "active" }),
      });
      if (res.ok) {
        const userProgramsRes = await fetch("/api/user-programs");
        if (userProgramsRes.ok) setUserPrograms(await userProgramsRes.json());
      }
    } catch (err) {
      console.error("Failed to resume", err);
    }
  };

  const activeProgram = userPrograms.find((up) => up.userProgram.status === "active");
  const activeProgramId = activeProgram?.program.id;

  const filteredPrograms = filter === "all"
    ? programs
    : programs.filter((p) => p.distance === filter);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 w-48 bg-slate-800 rounded-lg" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-48 bg-slate-900 rounded-2xl border border-slate-800" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-white">Training Programs</h1>
        <p className="text-slate-400 mt-1">Pilih program latihan sesuai target jarak lari Anda.</p>
      </div>

      {/* Active Program Banner */}
      {activeProgram && (
        <Link
          href={`/programs/${activeProgram.program.id}`}
          className="block bg-gradient-to-r from-emerald-500/10 via-cyan-500/10 to-blue-500/10 border border-emerald-500/30 rounded-2xl p-5 hover:border-emerald-500/50 transition-all group"
        >
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-emerald-500/20 rounded-2xl flex items-center justify-center flex-shrink-0">
              <Play className="w-7 h-7 text-emerald-400" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium px-2 py-0.5 bg-emerald-500/20 text-emerald-400 rounded-lg">
                  ACTIVE PROGRAM
                </span>
              </div>
              <p className="text-lg font-semibold text-white mt-1">{activeProgram.program.name}</p>
              <p className="text-sm text-slate-400">
                Minggu {activeProgram.userProgram.currentWeek} dari {activeProgram.program.durationWeeks} · Hari {activeProgram.userProgram.currentDay}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div className="hidden sm:block">
                <div className="w-24 h-2 bg-slate-700 rounded-full overflow-hidden">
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
                <p className="text-xs text-slate-500 mt-1 text-center">
                  {Math.round(((activeProgram.userProgram.currentWeek - 1) / activeProgram.program.durationWeeks) * 100)}%
                </p>
              </div>
              <ChevronRight className="w-5 h-5 text-slate-500 group-hover:text-emerald-400 transition" />
            </div>
          </div>
        </Link>
      )}

      {/* Distance Filter */}
      <div className="flex items-center gap-2 flex-wrap">
        <button
          onClick={() => setFilter("all")}
          className={`px-4 py-2 rounded-xl text-sm font-medium transition ${
            filter === "all"
              ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
              : "bg-slate-800 text-slate-400 hover:text-white border border-transparent hover:border-slate-700"
          }`}
        >
          Semua Program
        </button>
        {Object.entries(distanceConfig).map(([key, config]) => (
          <button
            key={key}
            onClick={() => setFilter(key)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition flex items-center gap-1.5 ${
              filter === key
                ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                : "bg-slate-800 text-slate-400 hover:text-white border border-transparent hover:border-slate-700"
            }`}
          >
            <span>{config.icon}</span>
            {config.label}
          </button>
        ))}
      </div>

      {/* Program Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredPrograms.map((program, index) => {
          const config = distanceConfig[program.distance] || distanceConfig["5k"];
          const level = levelLabels[program.level] || levelLabels.beginner;
          const isUserProgram = userPrograms.some(
            (up) => up.program.id === program.id && up.userProgram.status !== "completed"
          );
          const userProg = userPrograms.find((up) => up.program.id === program.id);
          const isActive = activeProgramId === program.id;
          const isPaused = userProg?.userProgram.status === "paused";

          return (
            <div
              key={program.id}
              className={`bg-slate-900 border rounded-2xl overflow-hidden hover:border-slate-600 transition-all duration-200 animate-fade-in ${
                isActive ? "border-emerald-500/40" : "border-slate-800"
              }`}
              style={{ animationDelay: `${index * 75}ms` }}
            >
              {/* Card Header with Gradient */}
              <div className={`bg-gradient-to-r ${config.bgGradient} p-5 pb-4`}>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">{config.icon}</span>
                    <div>
                      <h3 className="text-lg font-bold text-white">{program.name}</h3>
                      <div className="flex items-center gap-2 mt-1">
                        <span className={`text-xs font-medium px-2 py-0.5 rounded-lg ${level.color}`}>
                          {level.label}
                        </span>
                        <span className="text-xs text-slate-400 flex items-center gap-1">
                          <Clock className="w-3 h-3" /> {program.durationWeeks} minggu
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Card Body */}
              <div className="p-5 pt-3">
                <p className="text-sm text-slate-400 leading-relaxed line-clamp-3">
                  {program.description}
                </p>

                {/* Stats */}
                <div className="flex items-center gap-4 mt-4 pt-4 border-t border-slate-800">
                  <div className="flex items-center gap-1.5 text-xs text-slate-500">
                    <Target className="w-3.5 h-3.5" />
                    <span>{config.label}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-slate-500">
                    <CalendarDays className="w-3.5 h-3.5" />
                    <span>{program.durationWeeks} minggu</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-slate-500">
                    <Flame className="w-3.5 h-3.5" />
                    <span>{program.level}</span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 mt-4">
                  <Link
                    href={`/programs/${program.id}`}
                    className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium rounded-xl text-center text-sm transition flex items-center justify-center gap-1.5"
                  >
                    Lihat Detail <ChevronRight className="w-4 h-4" />
                  </Link>
                  {isActive ? (
                    <button
                      onClick={() => handlePauseProgram(userProg!.userProgram.id)}
                      className="px-4 py-2.5 bg-amber-500/10 text-amber-400 font-medium rounded-xl text-sm transition hover:bg-amber-500/20 flex items-center gap-1.5"
                    >
                      <Pause className="w-4 h-4" /> Pause
                    </button>
                  ) : isPaused ? (
                    <button
                      onClick={() => handleResumeProgram(userProg!.userProgram.id)}
                      className="px-4 py-2.5 bg-emerald-500/10 text-emerald-400 font-medium rounded-xl text-sm transition hover:bg-emerald-500/20 flex items-center gap-1.5"
                    >
                      <Play className="w-4 h-4" /> Lanjutkan
                    </button>
                  ) : (
                    <button
                      onClick={() => handleStartProgram(program.id)}
                      disabled={starting === program.id || !!activeProgramId}
                      className="px-4 py-2.5 bg-emerald-500 hover:bg-emerald-600 disabled:bg-emerald-500/30 disabled:text-emerald-400/50 text-white font-medium rounded-xl text-sm transition flex items-center gap-1.5"
                    >
                      {starting === program.id ? (
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      ) : (
                        <Play className="w-4 h-4" />
                      )}
                      Mulai
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filteredPrograms.length === 0 && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center">
          <p className="text-slate-400">Tidak ada program untuk filter ini.</p>
        </div>
      )}
    </div>
  );
}
