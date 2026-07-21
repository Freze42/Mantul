"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter, useParams } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  Clock,
  Play,
  CheckCircle2,
  ChevronRight,
  ChevronDown,
  Zap,
  Heart,
  Wind,
  Coffee,
  Mountain,
  Timer,
  Dumbbell,
  Flag,
  Footprints,
  TrendingUp,
  Upload,
  FileUp,
  X,
  Activity,
  MapPin,
  Eye,
} from "lucide-react";
import Link from "next/link";

interface ProgramDay {
  day: number;
  type: string;
  title: string;
  titleId: string;
  distance?: number;
  duration?: number;
  description: string;
  descriptionId: string;
  pace?: string;
  completed?: boolean;
}

interface ProgramWeek {
  week: number;
  label: string;
  labelId: string;
  totalDistance: number;
  days: ProgramDay[];
}

interface TrainingProgram {
  id: string;
  name: string;
  distance: string;
  level: string;
  durationWeeks: number;
  description: string;
  schedule: { weeks: ProgramWeek[] };
  createdAt: string;
}

interface CompletedRun {
  id: string;
  date: string;
  title: string | null;
  distance: string;
  duration: number;
  sourceType: string | null;
  sourceFile: string | null;
  programWeek: number | null;
  programDay: number | null;
}

interface UserProgramInfo {
  userProgram: {
    id: string;
    programId: string;
    startDate: string;
    currentWeek: number;
    currentDay: number;
    status: string;
  };
  program: TrainingProgram;
}

const typeConfig: Record<string, { icon: typeof Zap; color: string; bgColor: string; label: string }> = {
  easy: { icon: Footprints, color: "text-emerald-400", bgColor: "bg-emerald-500/15", label: "Easy" },
  tempo: { icon: Timer, color: "text-blue-400", bgColor: "bg-blue-500/15", label: "Tempo" },
  interval: { icon: Zap, color: "text-yellow-400", bgColor: "bg-yellow-500/15", label: "Interval" },
  long: { icon: TrendingUp, color: "text-cyan-400", bgColor: "bg-cyan-500/15", label: "Long Run" },
  rest: { icon: Coffee, color: "text-slate-400", bgColor: "bg-slate-500/15", label: "Rest" },
  cross: { icon: Dumbbell, color: "text-orange-400", bgColor: "bg-orange-500/15", label: "Cross Train" },
  race: { icon: Flag, color: "text-red-400", bgColor: "bg-red-500/15", label: "Race Day" },
  recovery: { icon: Heart, color: "text-pink-400", bgColor: "bg-pink-500/15", label: "Recovery" },
  stride: { icon: Zap, color: "text-violet-400", bgColor: "bg-violet-500/15", label: "Strides" },
  hill: { icon: Mountain, color: "text-amber-400", bgColor: "bg-amber-500/15", label: "Hills" },
  progression: { icon: TrendingUp, color: "text-teal-400", bgColor: "bg-teal-500/15", label: "Progression" },
};

const dayNames = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"];

function formatDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m ${s}s`;
}

export default function ProgramDetailPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;
  const [program, setProgram] = useState<TrainingProgram | null>(null);
  const [userPrograms, setUserPrograms] = useState<UserProgramInfo[]>([]);
  const [completedRuns, setCompletedRuns] = useState<CompletedRun[]>([]);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);
  const [expandedWeek, setExpandedWeek] = useState<number>(1);
  const [markingDay, setMarkingDay] = useState<string | null>(null);

  // Upload modal state
  const [uploadModal, setUploadModal] = useState<{ week: number; day: number } | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchData = useCallback(async () => {
    try {
      const [progRes, userProgRes, runsRes] = await Promise.all([
        fetch(`/api/programs/${id}`),
        fetch("/api/user-programs"),
        fetch("/api/runs"),
      ]);
      if (progRes.ok) {
        const data = await progRes.json();
        setProgram(data);
        const userProg = (await userProgRes.json()) as UserProgramInfo[];
        setUserPrograms(userProg);
        const current = userProg.find((up) => up.program.id === id);
        if (current) {
          setExpandedWeek(current.userProgram.currentWeek);
        }
      } else {
        router.push("/programs");
      }
      if (runsRes.ok) {
        const allRuns = await runsRes.json();
        // Filter runs linked to this program
        const progRuns = allRuns.filter((r: CompletedRun) => r.programWeek && r.programDay);
        setCompletedRuns(progRuns);
      }
    } catch {
      router.push("/programs");
    } finally {
      setLoading(false);
    }
  }, [id, router]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleStartProgram = async () => {
    setStarting(true);
    try {
      const res = await fetch("/api/user-programs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ programId: id }),
      });
      if (res.ok) {
        const userProgRes = await fetch("/api/user-programs");
        if (userProgRes.ok) setUserPrograms(await userProgRes.json());
      } else {
        const data = await res.json();
        alert(data.error || "Gagal memulai program");
      }
    } catch (err) {
      console.error("Failed to start program", err);
    } finally {
      setStarting(false);
    }
  };

  const handleCompleteDay = async (weekNum: number, dayNum: number) => {
    const key = `${weekNum}-${dayNum}`;
    setMarkingDay(key);
    const currentProgram = userPrograms.find((up) => up.program.id === id);
    if (!currentProgram) { setMarkingDay(null); return; }

    const up = currentProgram.userProgram;
    let newWeek = up.currentWeek;
    let newDay = up.currentDay;
    let newStatus = up.status;

    if (dayNum === up.currentDay && weekNum === up.currentWeek) {
      const schedule = program!.schedule;
      const currentWeekData = schedule.weeks.find((w) => w.week === weekNum);
      if (currentWeekData && dayNum < currentWeekData.days.length) {
        newDay = dayNum + 1;
      } else if (weekNum < program!.durationWeeks) {
        newWeek = weekNum + 1;
        newDay = 1;
        setExpandedWeek(newWeek);
      } else {
        newStatus = "completed";
      }

      try {
        await fetch(`/api/user-programs/${up.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ currentWeek: newWeek, currentDay: newDay, status: newStatus }),
        });
        const userProgRes = await fetch("/api/user-programs");
        if (userProgRes.ok) setUserPrograms(await userProgRes.json());
      } catch (err) {
        console.error("Failed to update progress", err);
      }
    }
    setMarkingDay(null);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const ext = file.name.toLowerCase();
      if (!ext.endsWith(".tcx") && !ext.endsWith(".gpx")) {
        setUploadError("File harus berformat .tcx atau .gpx");
        return;
      }
      setSelectedFile(file);
      setUploadError("");
    }
  };

  const handleUpload = async () => {
    if (!selectedFile || !uploadModal) return;
    setUploading(true);
    setUploadError("");
    setUploadSuccess(false);

    try {
      const formData = new FormData();
      formData.append("file", selectedFile);
      formData.append("programId", id);
      formData.append("programWeek", String(uploadModal.week));
      formData.append("programDay", String(uploadModal.day));
      formData.append("title", program?.schedule.weeks.find(w => w.week === uploadModal.week)?.days.find(d => d.day === uploadModal.day)?.titleId || "");

      const res = await fetch("/api/runs/upload", {
        method: "POST",
        body: formData,
      });

      if (res.ok) {
        setUploadSuccess(true);
        // Refresh data
        await fetchData();
        // Close modal after a brief delay
        setTimeout(() => {
          setUploadModal(null);
          setSelectedFile(null);
          setUploadSuccess(false);
        }, 1500);
      } else {
        const data = await res.json();
        setUploadError(data.error || "Upload gagal");
      }
    } catch (err) {
      setUploadError("Terjadi kesalahan saat upload");
    } finally {
      setUploading(false);
    }
  };

  const openUploadModal = (week: number, day: number) => {
    // Check if already completed for this day
    const existing = completedRuns.find(
      (r) => r.programWeek === week && r.programDay === day
    );
    if (existing) return; // Already completed
    setUploadModal({ week, day });
    setSelectedFile(null);
    setUploadError("");
    setUploadSuccess(false);
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto space-y-6 animate-pulse">
        <div className="h-8 w-64 bg-slate-800 rounded-lg" />
        <div className="h-48 bg-slate-900 rounded-2xl border border-slate-800" />
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-24 bg-slate-900 rounded-2xl border border-slate-800" />
          ))}
        </div>
      </div>
    );
  }

  if (!program) return null;

  const currentUserProgram = userPrograms.find((up) => up.program.id === id);
  const isActive = currentUserProgram?.userProgram.status === "active";
  const isPaused = currentUserProgram?.userProgram.status === "paused";
  const currentWeek = currentUserProgram?.userProgram.currentWeek || 1;
  const currentDay = currentUserProgram?.userProgram.currentDay || 1;

  const distanceLabel: Record<string, string> = {
    "5k": "5 Kilometer",
    "10k": "10 Kilometer",
    "21k": "Half Marathon (21.1K)",
    "42k": "Full Marathon (42.2K)",
  };

  const isDayCompleted = (week: number, day: number) => {
    return completedRuns.some((r) => r.programWeek === week && r.programDay === day);
  };

  const getCompletedRun = (week: number, day: number): CompletedRun | undefined => {
    return completedRuns.find((r) => r.programWeek === week && r.programDay === day);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-start gap-4">
        <Link
          href="/programs"
          className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition mt-1"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div className="flex-1">
          <h1 className="text-2xl md:text-3xl font-bold text-white">{program.name}</h1>
          <p className="text-slate-400 mt-1">{distanceLabel[program.distance] || program.distance} · {program.durationWeeks} Minggu</p>
        </div>
        {!currentUserProgram && (
          <button
            onClick={handleStartProgram}
            disabled={starting}
            className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-600 disabled:bg-emerald-500/50 text-white font-medium rounded-xl transition-all flex items-center gap-2 flex-shrink-0"
          >
            {starting ? (
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <Play className="w-4 h-4" /> Mulai Program
              </>
            )}
          </button>
        )}
      </div>

      {/* Program Overview */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
        <p className="text-slate-300 leading-relaxed">{program.description}</p>
        {isActive && (
          <div className="mt-4 pt-4 border-t border-slate-800">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-slate-400">Progress</span>
              <span className="text-sm font-medium text-emerald-400">
                Minggu {currentWeek} / {program.durationWeeks}
              </span>
            </div>
            <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-emerald-500 to-cyan-400 rounded-full transition-all duration-500"
                style={{ width: `${Math.min(((currentWeek - 1) / program.durationWeeks) * 100, 100)}%` }}
              />
            </div>
          </div>
        )}
        {!currentUserProgram && (
          <div className="mt-4 pt-4 border-t border-slate-800">
            <div className="flex items-center gap-2 text-sm text-emerald-400">
              <Upload className="w-4 h-4" />
              <span>Mulai program untuk upload TCX/GPX setiap hari latihan</span>
            </div>
          </div>
        )}
      </div>

      {/* Weekly Schedule */}
      <div className="space-y-3">
        <h2 className="text-lg font-semibold text-white">Jadwal Latihan</h2>
        {program.schedule.weeks.map((week) => {
          const isExpanded = expandedWeek === week.week;
          const isCurrentWeek = isActive && currentWeek === week.week;

          return (
            <div
              key={week.week}
              className={`bg-slate-900 border rounded-2xl overflow-hidden transition-all ${
                isCurrentWeek ? "border-emerald-500/40" : "border-slate-800"
              }`}
            >
              {/* Week Header */}
              <button
                onClick={() => setExpandedWeek(isExpanded ? -1 : week.week)}
                className="w-full flex items-center gap-4 p-4 md:p-5 hover:bg-slate-800/50 transition"
              >
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm ${
                    isCurrentWeek
                      ? "bg-emerald-500/20 text-emerald-400"
                      : "bg-slate-800 text-slate-500"
                  }`}
                >
                  {week.week}
                </div>
                <div className="flex-1 min-w-0 text-left">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-white">{week.labelId}</span>
                    {isCurrentWeek && (
                      <span className="text-[10px] font-medium px-1.5 py-0.5 bg-emerald-500/20 text-emerald-400 rounded-md">
                        MINGGU INI
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Total jarak: {week.totalDistance} km · {week.days.filter(d => d.type !== 'rest').length} hari latihan
                  </p>
                </div>
                <ChevronDown
                  className={`w-5 h-5 text-slate-500 transition-transform ${isExpanded ? "rotate-180" : ""}`}
                />
              </button>

              {/* Expanded Days */}
              {isExpanded && (
                <div className="border-t border-slate-800 divide-y divide-slate-800/50">
                  {week.days.map((day) => {
                    const config = typeConfig[day.type] || typeConfig.easy;
                    const IconComp = config.icon;
                    const isCurrentDay = isActive && isCurrentWeek && currentDay === day.day;
                    const dayCompleted = isDayCompleted(week.week, day.day);
                    const completedRun = getCompletedRun(week.week, day.day);
                    const isPast = isActive && (week.week < currentWeek || (isCurrentWeek && day.day < currentDay));
                    const isRest = day.type === "rest";

                    return (
                      <div
                        key={day.day}
                        className={`p-4 md:p-5 transition ${
                          dayCompleted ? "bg-emerald-500/5" : isCurrentDay ? "bg-cyan-500/5" : ""
                        }`}
                      >
                        <div className="flex items-start gap-4">
                          {/* Day Icon */}
                          <div className="flex flex-col items-center gap-1 flex-shrink-0 w-12">
                            <span className="text-[10px] text-slate-500 uppercase">
                              {dayNames[day.day - 1] || `Hari ${day.day}`}
                            </span>
                            <div
                              className={`w-10 h-10 ${dayCompleted ? "bg-emerald-500/20" : config.bgColor} rounded-xl flex items-center justify-center`}
                            >
                              {dayCompleted ? (
                                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                              ) : (
                                <IconComp className={`w-5 h-5 ${config.color}`} />
                              )}
                            </div>
                          </div>

                          {/* Day Content */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className={`text-sm font-medium ${dayCompleted ? "text-emerald-400" : "text-white"}`}>
                                {day.titleId}
                              </span>
                              {isCurrentDay && !dayCompleted && (
                                <span className="text-[10px] font-medium px-1.5 py-0.5 bg-cyan-500/20 text-cyan-400 rounded-md">
                                  HARI INI
                                </span>
                              )}
                              {dayCompleted && (
                                <span className="text-[10px] font-medium px-1.5 py-0.5 bg-emerald-500/20 text-emerald-400 rounded-md">
                                  SELESAI
                                </span>
                              )}
                              <span className={`text-[10px] font-medium px-1.5 py-0.5 ${config.bgColor} ${config.color} rounded-md`}>
                                {config.label}
                              </span>
                            </div>
                            <p className="text-xs mt-1 leading-relaxed text-slate-400">
                              {day.descriptionId}
                            </p>
                            <div className="flex items-center gap-3 mt-2">
                              {day.distance && (
                                <span className="text-xs text-slate-500 flex items-center gap-1">
                                  <Footprints className="w-3 h-3" /> {day.distance} km
                                </span>
                              )}
                              {day.duration && (
                                <span className="text-xs text-slate-500 flex items-center gap-1">
                                  <Clock className="w-3 h-3" /> {day.duration} min
                                </span>
                              )}
                              {day.pace && (
                                <span className="text-xs text-slate-500 flex items-center gap-1">
                                  <Zap className="w-3 h-3" /> {day.pace}
                                </span>
                              )}
                            </div>

                            {/* Completed run info */}
                            {dayCompleted && completedRun && (
                              <div className="mt-3 p-3 bg-slate-800/80 rounded-xl border border-slate-700/50">
                                <div className="flex items-center gap-2 text-xs text-slate-400">
                                  {completedRun.sourceType && (
                                    <span className="flex items-center gap-1 px-1.5 py-0.5 bg-blue-500/10 text-blue-400 rounded">
                                      <FileUp className="w-3 h-3" />
                                      {completedRun.sourceType.toUpperCase()}
                                    </span>
                                  )}
                                  <span className="flex items-center gap-1">
                                    <MapPin className="w-3 h-3" /> {Number(completedRun.distance).toFixed(2)} km
                                  </span>
                                  <span className="flex items-center gap-1">
                                    <Clock className="w-3 h-3" /> {formatDuration(completedRun.duration)}
                                  </span>
                                </div>
                                <Link
                                  href={`/runs/${completedRun.id}`}
                                  className="inline-flex items-center gap-1 mt-2 text-xs text-emerald-400 hover:text-emerald-300 transition"
                                >
                                  <Eye className="w-3 h-3" /> Lihat Detail
                                </Link>
                              </div>
                            )}
                          </div>

                          {/* Upload / Complete Button */}
                          {isActive && !isRest && !dayCompleted && (
                            <button
                              onClick={() => openUploadModal(week.week, day.day)}
                              className="px-3 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-medium rounded-xl transition flex items-center gap-1.5 flex-shrink-0"
                            >
                              <Upload className="w-3.5 h-3.5" />
                              Upload
                            </button>
                          )}
                          {isActive && isRest && !dayCompleted && isCurrentDay && (
                            <button
                              onClick={() => handleCompleteDay(week.week, day.day)}
                              disabled={markingDay === `${week.week}-${day.day}`}
                              className="px-3 py-2.5 bg-slate-700 hover:bg-slate-600 text-slate-300 text-xs font-medium rounded-xl transition flex items-center gap-1.5 flex-shrink-0"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Selesai
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Upload Modal */}
      {uploadModal && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4" onClick={() => !uploading && setUploadModal(null)}>
          <div
            className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-md animate-fade-in"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between p-5 border-b border-slate-800">
              <div>
                <h3 className="text-lg font-semibold text-white">Upload Latihan</h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  {program.schedule.weeks.find(w => w.week === uploadModal.week)?.days.find(d => d.day === uploadModal.day)?.titleId}
                  {" · "}Minggu {uploadModal.week}, Hari {uploadModal.day}
                </p>
              </div>
              {!uploading && (
                <button onClick={() => setUploadModal(null)} className="text-slate-400 hover:text-white transition">
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>

            {/* Modal Body */}
            <div className="p-5 space-y-4">
              {uploadSuccess ? (
                <div className="text-center py-6">
                  <div className="w-16 h-16 bg-emerald-500/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <CheckCircle2 className="w-8 h-8 text-emerald-400" />
                  </div>
                  <p className="text-lg font-semibold text-white">Latihan Selesai! 🎉</p>
                  <p className="text-sm text-slate-400 mt-1">Data berhasil diupload dan disimpan</p>
                </div>
              ) : (
                <>
                  {/* File drop zone */}
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all ${
                      selectedFile
                        ? "border-emerald-500/50 bg-emerald-500/5"
                        : "border-slate-700 hover:border-slate-600 hover:bg-slate-800/50"
                    }`}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".tcx,.gpx"
                      onChange={handleFileSelect}
                      className="hidden"
                    />
                    {selectedFile ? (
                      <div>
                        <div className="w-14 h-14 bg-emerald-500/20 rounded-2xl flex items-center justify-center mx-auto mb-3">
                          <FileUp className="w-7 h-7 text-emerald-400" />
                        </div>
                        <p className="text-sm font-medium text-white">{selectedFile.name}</p>
                        <p className="text-xs text-slate-400 mt-1">
                          {(selectedFile.size / 1024).toFixed(1)} KB
                        </p>
                      </div>
                    ) : (
                      <div>
                        <div className="w-14 h-14 bg-slate-800 rounded-2xl flex items-center justify-center mx-auto mb-3">
                          <Upload className="w-7 h-7 text-slate-500" />
                        </div>
                        <p className="text-sm font-medium text-slate-300">
                          Klik untuk upload file TCX/GPX
                        </p>
                        <p className="text-xs text-slate-500 mt-1">
                          File dari Garmin, Strava, Wahoo, Polar, dll.
                        </p>
                      </div>
                    )}
                  </div>

                  {uploadError && (
                    <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm">
                      {uploadError}
                    </div>
                  )}

                  {/* Or mark as complete without file */}
                  <div className="text-center">
                    <p className="text-xs text-slate-500 mb-2">atau</p>
                    <button
                      onClick={() => handleCompleteDay(uploadModal.week, uploadModal.day)}
                      disabled={markingDay === `${uploadModal.week}-${uploadModal.day}`}
                      className="text-xs text-slate-400 hover:text-slate-300 underline underline-offset-2 transition"
                    >
                      {markingDay === `${uploadModal.week}-${uploadModal.day}` ? "Menyimpan..." : "Tandai selesai tanpa upload file"}
                    </button>
                  </div>
                </>
              )}
            </div>

            {/* Modal Footer */}
            {!uploadSuccess && (
              <div className="flex items-center gap-3 p-5 border-t border-slate-800">
                <button
                  onClick={handleUpload}
                  disabled={!selectedFile || uploading}
                  className="flex-1 py-3 bg-emerald-500 hover:bg-emerald-600 disabled:bg-emerald-500/30 disabled:text-emerald-400/50 text-white font-semibold rounded-xl flex items-center justify-center gap-2 transition-all"
                >
                  {uploading ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>
                      <Upload className="w-4 h-4" /> Upload & Selesai
                    </>
                  )}
                </button>
                {!uploading && (
                  <button
                    onClick={() => setUploadModal(null)}
                    className="px-5 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium rounded-xl transition"
                  >
                    Batal
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
