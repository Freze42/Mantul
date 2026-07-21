"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Wind,
  Plus,
  Calendar,
  Heart,
  Trash2,
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
  BarChart3,
  Minus,
  RefreshCw,
  Zap,
  Eye,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Link2,
} from "lucide-react";
import Link from "next/link";

interface Vo2maxRecord {
  id: string;
  date: string;
  vo2max: string;
  method: string | null;
  restingHR: number | null;
  maxHR: number | null;
  notes: string | null;
  runId: string | null;
  autoSync: boolean | null;
  confidence: string | null;
  createdAt: string;
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getVo2maxCategory(vo2max: number): { label: string; color: string; labelId: string } {
  if (vo2max >= 50) return { label: "Excellent", labelId: "Sangat Baik", color: "text-emerald-400" };
  if (vo2max >= 44) return { label: "Good", labelId: "Baik", color: "text-blue-400" };
  if (vo2max >= 38) return { label: "Fair", labelId: "Cukup", color: "text-yellow-400" };
  if (vo2max >= 32) return { label: "Poor", labelId: "Kurang", color: "text-orange-400" };
  return { label: "Very Poor", labelId: "Sangat Kurang", color: "text-red-400" };
}

function getConfidenceBadge(confidence: string | null) {
  switch (confidence) {
    case "high":
      return { icon: ShieldCheck, label: "Akurat", color: "text-emerald-400 bg-emerald-500/10" };
    case "medium":
      return { icon: Shield, label: "Sedang", color: "text-yellow-400 bg-yellow-500/10" };
    case "low":
      return { icon: ShieldAlert, label: "Estimasi", color: "text-red-400 bg-red-500/10" };
    default:
      return null;
  }
}

export default function Vo2maxPage() {
  const [records, setRecords] = useState<Vo2maxRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [syncResult, setSyncResult] = useState<string | null>(null);
  const [showAutoOnly, setShowAutoOnly] = useState(false);
  const [form, setForm] = useState({
    date: new Date().toISOString().slice(0, 10),
    vo2max: "",
    method: "Laboratorium",
    restingHR: "",
    maxHR: "",
    notes: "",
  });

  const fetchRecords = useCallback(async () => {
    try {
      const res = await fetch("/api/vo2max");
      if (res.ok) setRecords(await res.json());
    } catch (err) {
      console.error("Failed to fetch VO2Max records", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRecords();
  }, [fetchRecords]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/vo2max", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date: form.date,
          vo2max: parseFloat(form.vo2max),
          method: form.method || null,
          restingHR: form.restingHR ? parseInt(form.restingHR) : null,
          maxHR: form.maxHR ? parseInt(form.maxHR) : null,
          notes: form.notes || null,
        }),
      });
      if (res.ok) {
        const newRecord = await res.json();
        setRecords((prev) => [newRecord, ...prev]);
        setShowForm(false);
        setForm({
          date: new Date().toISOString().slice(0, 10),
          vo2max: "",
          method: "Laboratorium",
          restingHR: "",
          maxHR: "",
          notes: "",
        });
      }
    } catch (err) {
      console.error("Failed to save VO2Max record", err);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Hapus rekaman VO2Max ini?")) return;
    setDeleting(id);
    try {
      const res = await fetch(`/api/vo2max/${id}`, { method: "DELETE" });
      if (res.ok) setRecords((prev) => prev.filter((r) => r.id !== id));
    } catch (err) {
      console.error("Failed to delete", err);
    } finally {
      setDeleting(null);
    }
  };

  const handleSync = async () => {
    setSyncing(true);
    setSyncResult(null);
    try {
      const res = await fetch("/api/vo2max/sync", { method: "POST" });
      if (res.ok) {
        const data = await res.json();
        setSyncResult(data.message);
        fetchRecords();
      } else {
        setSyncResult("Gagal sinkronisasi");
      }
    } catch {
      setSyncResult("Gagal sinkronisasi");
    } finally {
      setSyncing(false);
      setTimeout(() => setSyncResult(null), 5000);
    }
  };

  const latestVo2max = records.length > 0 ? Number(records[0].vo2max) : null;
  const previousVo2max = records.length > 1 ? Number(records[1].vo2max) : null;
  const autoRecords = records.filter((r) => r.autoSync);
  const manualRecords = records.filter((r) => !r.autoSync);
  const displayedRecords = showAutoOnly ? autoRecords : records;

  const avgVo2max =
    records.length > 0
      ? records.reduce((s, r) => s + Number(r.vo2max), 0) / records.length
      : null;
  const maxVo2max =
    records.length > 0 ? Math.max(...records.map((r) => Number(r.vo2max))) : null;

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 w-48 bg-slate-800 rounded-lg" />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-32 bg-slate-900 rounded-2xl border border-slate-800" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-white">VO2Max Tracking</h1>
          <p className="text-slate-400 mt-1">
            Estimasi otomatis dari data latihan + input manual
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleSync}
            disabled={syncing}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-slate-800 hover:bg-slate-700 disabled:bg-slate-800/50 text-slate-300 font-medium rounded-xl transition"
          >
            <RefreshCw className={`w-4 h-4 ${syncing ? "animate-spin" : ""}`} />
            {syncing ? "Menyinkronkan..." : "Sync dari Latihan"}
          </button>
          <button
            onClick={() => setShowForm(!showForm)}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white font-medium rounded-xl transition-all hover:shadow-lg hover:shadow-emerald-500/25"
          >
            <Plus className="w-4 h-4" /> Input Manual
          </button>
        </div>
      </div>

      {/* Sync Result Toast */}
      {syncResult && (
        <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-2xl p-4 flex items-center gap-3 animate-fade-in">
          <RefreshCw className="w-5 h-5 text-emerald-400 flex-shrink-0" />
          <p className="text-sm text-emerald-300">{syncResult}</p>
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
          <div className="flex items-start justify-between mb-3">
            <div className="w-10 h-10 bg-purple-500/20 rounded-xl flex items-center justify-center">
              <Wind className="w-5 h-5 text-purple-400" />
            </div>
            {latestVo2max && previousVo2max && (
              <div
                className={`flex items-center gap-0.5 text-xs font-medium px-2 py-1 rounded-lg ${
                  latestVo2max >= previousVo2max
                    ? "text-emerald-400 bg-emerald-500/10"
                    : "text-red-400 bg-red-500/10"
                }`}
              >
                {latestVo2max >= previousVo2max ? (
                  <ArrowUpRight className="w-3 h-3" />
                ) : (
                  <ArrowDownRight className="w-3 h-3" />
                )}
                {Math.abs(latestVo2max - previousVo2max).toFixed(1)}
              </div>
            )}
          </div>
          <p className="text-2xl font-bold text-white">{latestVo2max?.toFixed(1) || "—"}</p>
          <p className="text-xs text-slate-500">VO2Max Terakhir</p>
          {latestVo2max && (
            <p className={`text-xs mt-1 ${getVo2maxCategory(latestVo2max).color}`}>
              {getVo2maxCategory(latestVo2max).labelId}
            </p>
          )}
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
          <div className="w-10 h-10 bg-blue-500/20 rounded-xl flex items-center justify-center mb-3">
            <BarChart3 className="w-5 h-5 text-blue-400" />
          </div>
          <p className="text-2xl font-bold text-white">{avgVo2max?.toFixed(1) || "—"}</p>
          <p className="text-xs text-slate-500">Rata-rata VO2Max</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
          <div className="w-10 h-10 bg-emerald-500/20 rounded-xl flex items-center justify-center mb-3">
            <TrendingUp className="w-5 h-5 text-emerald-400" />
          </div>
          <p className="text-2xl font-bold text-white">{maxVo2max?.toFixed(1) || "—"}</p>
          <p className="text-xs text-slate-500">Personal Best</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
          <div className="w-10 h-10 bg-cyan-500/20 rounded-xl flex items-center justify-center mb-3">
            <Zap className="w-5 h-5 text-cyan-400" />
          </div>
          <p className="text-2xl font-bold text-white">{autoRecords.length}</p>
          <p className="text-xs text-slate-500">Auto-Sync dari Latihan</p>
          <p className="text-xs text-slate-600 mt-1">{manualRecords.length} input manual</p>
        </div>
      </div>

      {/* Chart-like visualization */}
      {records.length > 1 && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-semibold text-white flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-400" />
              Tren VO2Max
            </h2>
            <div className="flex items-center gap-3 text-xs">
              <span className="flex items-center gap-1 text-cyan-400">
                <div className="w-2 h-2 rounded-full bg-cyan-400" /> Auto-Sync
              </span>
              <span className="flex items-center gap-1 text-purple-400">
                <div className="w-2 h-2 rounded-full bg-purple-400" /> Manual
              </span>
            </div>
          </div>
          <div className="flex items-end gap-1.5 h-44">
            {records.slice(0, 20).reverse().map((rec) => {
              const val = Number(rec.vo2max);
              const maxVal = Math.max(...records.slice(0, 20).map((r) => Number(r.vo2max)));
              const minVal = Math.min(...records.slice(0, 20).map((r) => Number(r.vo2max)));
              const range = maxVal - minVal || 1;
              const height = ((val - minVal) / range) * 100;
              const isAuto = rec.autoSync;
              return (
                <div
                  key={rec.id}
                  className="flex-1 flex flex-col items-center gap-1 group min-w-[8px]"
                >
                  <span className="text-[10px] text-slate-500 opacity-0 group-hover:opacity-100 transition whitespace-nowrap">
                    {val.toFixed(1)}
                  </span>
                  <div
                    className={`w-full rounded-t-lg transition-all duration-300 ${
                      isAuto
                        ? "bg-gradient-to-t from-cyan-500 to-cyan-400"
                        : "bg-gradient-to-t from-purple-500 to-purple-400"
                    } ${rec === records[0] ? "ring-2 ring-emerald-400/50" : ""}`}
                    style={{ height: `${Math.max(height, 8)}%` }}
                  />
                  <span className="text-[9px] text-slate-600 hidden sm:block whitespace-nowrap">
                    {formatDate(rec.date).split(" ").slice(0, 2).join(" ")}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => setShowAutoOnly(false)}
          className={`px-4 py-2 rounded-xl text-sm font-medium transition ${
            !showAutoOnly
              ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
              : "bg-slate-800 text-slate-400 hover:text-white border border-transparent"
          }`}
        >
          Semua ({records.length})
        </button>
        <button
          onClick={() => setShowAutoOnly(true)}
          className={`px-4 py-2 rounded-xl text-sm font-medium transition flex items-center gap-1.5 ${
            showAutoOnly
              ? "bg-cyan-500/15 text-cyan-400 border border-cyan-500/30"
              : "bg-slate-800 text-slate-400 hover:text-white border border-transparent"
          }`}
        >
          <Zap className="w-3.5 h-3.5" /> Auto-Sync ({autoRecords.length})
        </button>
        <button
          onClick={() => setShowAutoOnly(false)}
          className={`px-4 py-2 rounded-xl text-sm font-medium transition flex items-center gap-1.5 ${
            !showAutoOnly && manualRecords.length > 0
              ? "bg-slate-800 text-slate-400 border border-transparent"
              : "bg-slate-800 text-slate-400 hover:text-white border border-transparent"
          }`}
        >
          Manual ({manualRecords.length})
        </button>
      </div>

      {/* Manual Input Form */}
      {showForm && (
        <div className="bg-slate-900 border border-emerald-500/30 rounded-2xl p-6 animate-fade-in">
          <div className="flex items-center gap-2 mb-4">
            <Heart className="w-5 h-5 text-emerald-400" />
            <h2 className="font-semibold text-white">Input Manual VO2Max</h2>
            <span className="text-xs text-slate-500 ml-auto">
              Untuk hasil tes laboratorium
            </span>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Tanggal *</label>
                <input
                  type="date"
                  value={form.date}
                  onChange={(e) => setForm((p) => ({ ...p, date: e.target.value }))}
                  className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition [color-scheme:dark]"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">VO2Max (ml/kg/min) *</label>
                <input
                  type="number"
                  step="0.1"
                  min="10"
                  max="100"
                  value={form.vo2max}
                  onChange={(e) => setForm((p) => ({ ...p, vo2max: e.target.value }))}
                  className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition"
                  placeholder="42.5"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Metode Tes</label>
                <select
                  value={form.method}
                  onChange={(e) => setForm((p) => ({ ...p, method: e.target.value }))}
                  className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition"
                >
                  <option value="Laboratorium">Laboratorium</option>
                  <option value="Cooper Test">Cooper Test</option>
                  <option value="Beep Test">Beep Test</option>
                  <option value="Jack Daniels VDOT">Jack Daniels VDOT</option>
                  <option value="Rockport Walk Test">Rockport Walk Test</option>
                  <option value="Lainnya">Lainnya</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Denyut Jantung Istirahat (bpm)</label>
                <input
                  type="number"
                  value={form.restingHR}
                  onChange={(e) => setForm((p) => ({ ...p, restingHR: e.target.value }))}
                  className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition"
                  placeholder="60"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Max HR (bpm)</label>
                <input
                  type="number"
                  value={form.maxHR}
                  onChange={(e) => setForm((p) => ({ ...p, maxHR: e.target.value }))}
                  className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition"
                  placeholder="190"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Catatan</label>
                <input
                  type="text"
                  value={form.notes}
                  onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
                  className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition"
                  placeholder="Catatan opsional..."
                />
              </div>
            </div>
            <div className="flex items-center gap-3 pt-2">
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2.5 bg-emerald-500 hover:bg-emerald-600 disabled:bg-emerald-500/50 text-white font-medium rounded-xl flex items-center gap-2 transition-all"
              >
                {saving ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <Plus className="w-4 h-4" /> Simpan
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl transition"
              >
                Batal
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Info Banner */}
      {records.length > 0 && autoRecords.length === 0 && (
        <div className="bg-cyan-500/5 border border-cyan-500/20 rounded-2xl p-5 flex items-start gap-4">
          <div className="w-10 h-10 bg-cyan-500/20 rounded-xl flex items-center justify-center flex-shrink-0">
            <Zap className="w-5 h-5 text-cyan-400" />
          </div>
          <div>
            <p className="text-sm font-medium text-cyan-300">Sinkronisasi Otomatis Tersedia!</p>
            <p className="text-xs text-slate-400 mt-1">
              Klik tombol <strong className="text-cyan-400">&quot;Sync dari Latihan&quot;</strong> untuk menghitung VO2Max secara otomatis
              dari data riwayat lari Anda menggunakan formula Jack Daniels VDOT.
            </p>
          </div>
        </div>
      )}

      {/* Records List */}
      {displayedRecords.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center">
          <div className="w-20 h-20 bg-slate-800 rounded-3xl flex items-center justify-center mx-auto mb-5">
            <Wind className="w-10 h-10 text-slate-600" />
          </div>
          <h2 className="text-xl font-semibold text-white mb-2">Belum ada rekaman VO2Max</h2>
          <p className="text-slate-400 max-w-md mx-auto">
            Sync dari data latihan untuk estimasi otomatis, atau input manual dari hasil tes.
          </p>
          <div className="flex items-center justify-center gap-3 mt-6">
            <button
              onClick={handleSync}
              disabled={syncing}
              className="inline-flex items-center gap-2 px-5 py-3 bg-cyan-500 hover:bg-cyan-600 disabled:bg-cyan-500/50 text-white font-medium rounded-xl transition-all hover:shadow-lg hover:shadow-cyan-500/25"
            >
              <RefreshCw className={`w-4 h-4 ${syncing ? "animate-spin" : ""}`} />
              Sync dari Latihan
            </button>
            <button
              onClick={() => setShowForm(true)}
              className="inline-flex items-center gap-2 px-5 py-3 bg-emerald-500 hover:bg-emerald-600 text-white font-medium rounded-xl transition-all hover:shadow-lg hover:shadow-emerald-500/25"
            >
              <Plus className="w-4 h-4" /> Input Manual
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {displayedRecords.map((rec, index) => {
            const val = Number(rec.vo2max);
            const cat = getVo2maxCategory(val);
            const prevVal = index < displayedRecords.length - 1 ? Number(displayedRecords[index + 1].vo2max) : null;
            const diff = prevVal ? val - prevVal : null;
            const isAuto = rec.autoSync;
            const confidenceBadge = getConfidenceBadge(rec.confidence);

            return (
              <div
                key={rec.id}
                className={`bg-slate-900 border rounded-2xl p-5 hover:border-slate-700 transition-all animate-fade-in ${
                  isAuto ? "border-cyan-500/20" : "border-slate-800"
                }`}
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <div className="flex items-start gap-4">
                  {/* Icon */}
                  <div
                    className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${
                      isAuto ? "bg-cyan-500/10" : "bg-purple-500/10"
                    }`}
                  >
                    {isAuto ? (
                      <Zap className="w-5 h-5 text-cyan-400" />
                    ) : (
                      <Wind className="w-5 h-5 text-purple-400" />
                    )}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-lg font-bold text-white">{val.toFixed(1)}</span>
                      <span className="text-xs text-slate-500">ml/kg/min</span>
                      <span className={`text-xs font-medium ${cat.color}`}>({cat.labelId})</span>

                      {/* Auto-sync badge */}
                      {isAuto && (
                        <span className="text-[10px] font-medium px-2 py-0.5 bg-cyan-500/10 text-cyan-400 rounded-lg flex items-center gap-1">
                          <Zap className="w-3 h-3" /> Auto-Sync
                        </span>
                      )}

                      {/* Manual badge */}
                      {!isAuto && (
                        <span className="text-[10px] font-medium px-2 py-0.5 bg-purple-500/10 text-purple-400 rounded-lg">
                          Manual
                        </span>
                      )}

                      {/* Confidence badge */}
                      {confidenceBadge && (
                        <span className={`text-[10px] font-medium px-2 py-0.5 rounded-lg flex items-center gap-1 ${confidenceBadge.color}`}>
                          <confidenceBadge.icon className="w-3 h-3" />
                          {confidenceBadge.label}
                        </span>
                      )}

                      {/* Change indicator */}
                      {diff !== null && (
                        <span
                          className={`flex items-center gap-0.5 text-xs font-medium ${
                            diff > 0 ? "text-emerald-400" : diff < 0 ? "text-red-400" : "text-slate-500"
                          }`}
                        >
                          {diff > 0 ? <ArrowUpRight className="w-3 h-3" /> : diff < 0 ? <ArrowDownRight className="w-3 h-3" /> : <Minus className="w-3 h-3" />}
                          {Math.abs(diff).toFixed(1)}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-3 mt-1 text-xs text-slate-500 flex-wrap">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" /> {formatDate(rec.date)}
                      </span>
                      {rec.method && <span>· {rec.method}</span>}
                      {rec.runId && (
                        <Link
                          href={`/runs/${rec.runId}`}
                          className="flex items-center gap-1 text-cyan-400 hover:text-cyan-300 transition"
                        >
                          <Link2 className="w-3 h-3" /> Lihat Lari
                        </Link>
                      )}
                    </div>

                    {rec.notes && (
                      <p className="text-xs text-slate-500 mt-1.5">{rec.notes}</p>
                    )}

                    {/* Extra data for auto-sync */}
                    {isAuto && (rec.maxHR || rec.confidence) && (
                      <div className="flex items-center gap-3 mt-2">
                        {rec.maxHR && (
                          <span className="text-[10px] text-slate-600 flex items-center gap-1">
                            <Heart className="w-3 h-3" /> Max HR: {rec.maxHR} bpm
                          </span>
                        )}
                      </div>
                    )}

                    {/* Extra data for manual */}
                    {!isAuto && (rec.restingHR || rec.maxHR) && (
                      <div className="flex items-center gap-3 mt-2">
                        {rec.restingHR && (
                          <span className="text-[10px] text-slate-600">RHR: {rec.restingHR} bpm</span>
                        )}
                        {rec.maxHR && (
                          <span className="text-[10px] text-slate-600">MHR: {rec.maxHR} bpm</span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Delete */}
                  <button
                    onClick={() => handleDelete(rec.id)}
                    disabled={deleting === rec.id}
                    className="p-2 text-slate-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition flex-shrink-0"
                  >
                    {deleting === rec.id ? (
                      <div className="w-4 h-4 border-2 border-slate-500/30 border-t-slate-500 rounded-full animate-spin" />
                    ) : (
                      <Trash2 className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
