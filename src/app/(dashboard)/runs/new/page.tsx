"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Save,
  Clock,
  MapPin,
  Heart,
  Flame,
  Mountain,
  FileText,
  Tag,
} from "lucide-react";
import Link from "next/link";

export default function NewRunPage() {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    title: "",
    date: new Date().toISOString().slice(0, 16),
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

  const update = (key: string, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const distance = parseFloat(form.distance);
    if (!distance || distance <= 0) {
      setError("Please enter a valid distance");
      return;
    }

    const duration =
      (parseInt(form.durationHours || "0") || 0) * 3600 +
      (parseInt(form.durationMinutes || "0") || 0) * 60 +
      (parseInt(form.durationSeconds || "0") || 0);

    if (!duration || duration <= 0) {
      setError("Please enter a valid duration");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/runs", {
        method: "POST",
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

      if (!res.ok) {
        const data = await res.json();
        setError(data.error || "Failed to save run");
        return;
      }

      router.push("/runs");
    } catch {
      setError("Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link
          href="/runs"
          className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-white">Log New Run</h1>
          <p className="text-slate-400 text-sm mt-0.5">Record your run details</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {error && (
          <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm">
            {error}
          </div>
        )}

        {/* Basic Info */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5">
          <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">Basic Info</h2>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              <Tag className="w-4 h-4 inline mr-1.5 text-slate-500" />
              Run Title (optional)
            </label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => update("title", e.target.value)}
              className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition"
              placeholder="e.g., Morning Easy Run"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              <Clock className="w-4 h-4 inline mr-1.5 text-slate-500" />
              Date & Time
            </label>
            <input
              type="datetime-local"
              value={form.date}
              onChange={(e) => update("date", e.target.value)}
              className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition [color-scheme:dark]"
              required
            />
          </div>
        </div>

        {/* Distance & Duration */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5">
          <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">Distance & Duration</h2>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              <MapPin className="w-4 h-4 inline mr-1.5 text-slate-500" />
              Distance (km) *
            </label>
            <input
              type="number"
              step="0.01"
              min="0.01"
              value={form.distance}
              onChange={(e) => update("distance", e.target.value)}
              className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition"
              placeholder="5.00"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              <Clock className="w-4 h-4 inline mr-1.5 text-slate-500" />
              Duration *
            </label>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <input
                  type="number"
                  min="0"
                  value={form.durationHours}
                  onChange={(e) => update("durationHours", e.target.value)}
                  className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition text-center"
                  placeholder="0"
                />
                <p className="text-xs text-slate-500 text-center mt-1">Hours</p>
              </div>
              <div>
                <input
                  type="number"
                  min="0"
                  max="59"
                  value={form.durationMinutes}
                  onChange={(e) => update("durationMinutes", e.target.value)}
                  className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition text-center"
                  placeholder="30"
                />
                <p className="text-xs text-slate-500 text-center mt-1">Minutes</p>
              </div>
              <div>
                <input
                  type="number"
                  min="0"
                  max="59"
                  value={form.durationSeconds}
                  onChange={(e) => update("durationSeconds", e.target.value)}
                  className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition text-center"
                  placeholder="0"
                />
                <p className="text-xs text-slate-500 text-center mt-1">Seconds</p>
              </div>
            </div>
          </div>
        </div>

        {/* Optional Metrics */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5">
          <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">Optional Metrics</h2>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                <Heart className="w-4 h-4 inline mr-1.5 text-slate-500" />
                Avg HR (bpm)
              </label>
              <input
                type="number"
                min="0"
                value={form.avgHR}
                onChange={(e) => update("avgHR", e.target.value)}
                className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition"
                placeholder="155"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                <Heart className="w-4 h-4 inline mr-1.5 text-red-500" />
                Max HR (bpm)
              </label>
              <input
                type="number"
                min="0"
                value={form.maxHR}
                onChange={(e) => update("maxHR", e.target.value)}
                className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition"
                placeholder="178"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                <Flame className="w-4 h-4 inline mr-1.5 text-slate-500" />
                Calories
              </label>
              <input
                type="number"
                min="0"
                value={form.calories}
                onChange={(e) => update("calories", e.target.value)}
                className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition"
                placeholder="350"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                <Mountain className="w-4 h-4 inline mr-1.5 text-slate-500" />
                Elevation (m)
              </label>
              <input
                type="number"
                min="0"
                value={form.elevation}
                onChange={(e) => update("elevation", e.target.value)}
                className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition"
                placeholder="45"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              <FileText className="w-4 h-4 inline mr-1.5 text-slate-500" />
              Notes
            </label>
            <textarea
              value={form.notes}
              onChange={(e) => update("notes", e.target.value)}
              rows={3}
              className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition resize-none"
              placeholder="How did the run feel? Weather conditions, route details..."
            />
          </div>
        </div>

        {/* Submit */}
        <div className="flex items-center gap-3 pt-2">
          <button
            type="submit"
            disabled={saving}
            className="flex-1 py-3 bg-emerald-500 hover:bg-emerald-600 disabled:bg-emerald-500/50 text-white font-semibold rounded-xl flex items-center justify-center gap-2 transition-all hover:shadow-lg hover:shadow-emerald-500/25"
          >
            {saving ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <Save className="w-5 h-5" /> Save Run
              </>
            )}
          </button>
          <Link
            href="/runs"
            className="px-6 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium rounded-xl transition"
          >
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
