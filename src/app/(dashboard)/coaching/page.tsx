"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import {
  MessageCircle,
  Plus,
  Send,
  Trash2,
  Bot,
  User,
  Clock,
  ChevronRight,
  Sparkles,
} from "lucide-react";

interface CoachingMessage {
  id: string;
  role: "user" | "coach";
  content: string;
  timestamp: string;
}

interface CoachingSession {
  id: string;
  date: string;
  topic: string;
  messages: CoachingMessage[];
  status: string;
  createdAt: string;
}

const topicSuggestions = [
  { label: "Improve Pace", value: "Improve my running pace", icon: "🏃" },
  { label: "VO2Max Training", value: "VO2Max improvement training", icon: "🫁" },
  { label: "Recovery Tips", value: "Recovery and rest day advice", icon: "😌" },
  { label: "Race Strategy", value: "Race preparation strategy", icon: "🏆" },
  { label: "Speed Work", value: "Speed interval training", icon: "⚡" },
  { label: "Long Runs", value: "Long distance run advice", icon: "🗺️" },
  { label: "Beginner Plan", value: "Beginner running plan", icon: "🌱" },
  { label: "Nutrition", value: "Running nutrition advice", icon: "🥗" },
];

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function CoachingPage() {
  const [sessions, setSessions] = useState<CoachingSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeSession, setActiveSession] = useState<CoachingSession | null>(null);
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [showNewSession, setShowNewSession] = useState(false);
  const [newTopic, setNewTopic] = useState("");
  const [newMessage, setNewMessage] = useState("");
  const [creating, setCreating] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const fetchSessions = useCallback(async () => {
    try {
      const res = await fetch("/api/coaching");
      if (res.ok) setSessions(await res.json());
    } catch (err) {
      console.error("Failed to fetch sessions", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSessions();
  }, [fetchSessions]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeSession?.messages]);

  const handleCreateSession = async () => {
    if (!newTopic.trim()) return;
    setCreating(true);
    try {
      const res = await fetch("/api/coaching", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: newTopic,
          message: newMessage || undefined,
        }),
      });
      if (res.ok) {
        const session = await res.json();
        setSessions((prev) => [session, ...prev]);
        setActiveSession(session);
        setShowNewSession(false);
        setNewTopic("");
        setNewMessage("");
      }
    } catch (err) {
      console.error("Failed to create session", err);
    } finally {
      setCreating(false);
    }
  };

  const handleSendMessage = async () => {
    if (!message.trim() || !activeSession) return;
    setSending(true);
    try {
      const res = await fetch(`/api/coaching/${activeSession.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: message.trim() }),
      });
      if (res.ok) {
        const updated = await res.json();
        setActiveSession(updated);
        setSessions((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
        setMessage("");
      }
    } catch (err) {
      console.error("Failed to send message", err);
    } finally {
      setSending(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this coaching session?")) return;
    setDeleting(id);
    try {
      const res = await fetch(`/api/coaching/${id}`, { method: "DELETE" });
      if (res.ok) {
        setSessions((prev) => prev.filter((s) => s.id !== id));
        if (activeSession?.id === id) setActiveSession(null);
      }
    } catch (err) {
      console.error("Failed to delete", err);
    } finally {
      setDeleting(null);
    }
  };

  const startQuickSession = (topic: string) => {
    setNewTopic(topic);
    setShowNewSession(true);
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 w-48 bg-slate-800 rounded-lg" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="h-96 bg-slate-900 rounded-2xl border border-slate-800" />
          <div className="lg:col-span-2 h-96 bg-slate-900 rounded-2xl border border-slate-800" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-white">AI Coach</h1>
          <p className="text-slate-400 mt-1">Get personalized running advice from your AI coach.</p>
        </div>
        <button
          onClick={() => setShowNewSession(true)}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white font-medium rounded-xl transition-all hover:shadow-lg hover:shadow-emerald-500/25"
        >
          <Plus className="w-4 h-4" /> New Session
        </button>
      </div>

      {/* Main Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sessions List */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-800">
            <h2 className="text-sm font-semibold text-slate-300">Sessions</h2>
          </div>

          {sessions.length === 0 ? (
            <div className="p-6 text-center">
              <div className="w-14 h-14 bg-slate-800 rounded-2xl flex items-center justify-center mx-auto mb-3">
                <MessageCircle className="w-7 h-7 text-slate-600" />
              </div>
              <p className="text-sm text-slate-400">No sessions yet</p>
              <p className="text-xs text-slate-500 mt-1">Start a new coaching session</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-800 max-h-[600px] overflow-y-auto">
              {sessions.map((session) => (
                <button
                  key={session.id}
                  onClick={() => setActiveSession(session)}
                  className={`w-full text-left px-4 py-3 hover:bg-slate-800/50 transition group ${
                    activeSession?.id === session.id ? "bg-emerald-500/5 border-l-2 border-emerald-500" : ""
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-white truncate">{session.topic}</p>
                      <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {formatDate(session.date)}
                      </p>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(session.id);
                      }}
                      disabled={deleting === session.id}
                      className="opacity-0 group-hover:opacity-100 p-1 text-slate-500 hover:text-red-400 transition"
                    >
                      {deleting === session.id ? (
                        <div className="w-3 h-3 border border-slate-500/30 border-t-slate-500 rounded-full animate-spin" />
                      ) : (
                        <Trash2 className="w-3 h-3" />
                      )}
                    </button>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    {Array.isArray(session.messages) ? session.messages.length : 0} messages
                  </p>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Chat Area */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden flex flex-col min-h-[500px] max-h-[700px]">
          {activeSession ? (
            <>
              {/* Chat Header */}
              <div className="px-5 py-3 border-b border-slate-800 flex items-center gap-3">
                <div className="w-8 h-8 bg-emerald-500/20 rounded-lg flex items-center justify-center">
                  <Sparkles className="w-4 h-4 text-emerald-400" />
                </div>
                <div>
                  <p className="text-sm font-medium text-white">{activeSession.topic}</p>
                  <p className="text-xs text-slate-500">AI Coaching Session</p>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-5 space-y-4">
                {Array.isArray(activeSession.messages) &&
                  activeSession.messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex gap-3 animate-fade-in ${
                        msg.role === "user" ? "justify-end" : "justify-start"
                      }`}
                    >
                      {msg.role === "coach" && (
                        <div className="w-8 h-8 bg-emerald-500/20 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                          <Bot className="w-4 h-4 text-emerald-400" />
                        </div>
                      )}
                      <div
                        className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                          msg.role === "user"
                            ? "bg-emerald-500/20 text-emerald-50"
                            : "bg-slate-800 text-slate-200"
                        }`}
                      >
                        <p className="text-sm whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                        <p className="text-[10px] text-slate-500 mt-1.5">
                          {new Date(msg.timestamp).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </p>
                      </div>
                      {msg.role === "user" && (
                        <div className="w-8 h-8 bg-slate-700 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                          <User className="w-4 h-4 text-slate-400" />
                        </div>
                      )}
                    </div>
                  ))}
                <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              <div className="px-4 py-3 border-t border-slate-800">
                <div className="flex items-center gap-3">
                  <input
                    type="text"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSendMessage()}
                    className="flex-1 px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition text-sm"
                    placeholder="Ask your coach..."
                    disabled={sending}
                  />
                  <button
                    onClick={handleSendMessage}
                    disabled={sending || !message.trim()}
                    className="p-3 bg-emerald-500 hover:bg-emerald-600 disabled:bg-emerald-500/30 text-white rounded-xl transition-all"
                  >
                    {sending ? (
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <Send className="w-5 h-5" />
                    )}
                  </button>
                </div>
              </div>
            </>
          ) : (
            /* No active session */
            <div className="flex-1 flex items-center justify-center p-8">
              <div className="text-center max-w-sm">
                <div className="w-20 h-20 bg-slate-800 rounded-3xl flex items-center justify-center mx-auto mb-5">
                  <Bot className="w-10 h-10 text-slate-600" />
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">Start a Coaching Session</h3>
                <p className="text-sm text-slate-400 mb-6">
                  Choose a topic below or create a custom session to get personalized running advice.
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {topicSuggestions.slice(0, 6).map((topic) => (
                    <button
                      key={topic.value}
                      onClick={() => startQuickSession(topic.value)}
                      className="flex items-center gap-2 px-3 py-2.5 bg-slate-800 hover:bg-slate-700 rounded-xl text-sm text-slate-300 hover:text-white transition text-left"
                    >
                      <span>{topic.icon}</span>
                      <span className="truncate">{topic.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* New Session Modal */}
      {showNewSession && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={() => setShowNewSession(false)}>
          <div
            className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg p-6 animate-fade-in"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-lg font-semibold text-white mb-4">New Coaching Session</h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Topic *</label>
                <input
                  type="text"
                  value={newTopic}
                  onChange={(e) => setNewTopic(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition"
                  placeholder="e.g., How to improve my 5K time"
                />
              </div>

              {/* Quick Topics */}
              <div className="flex flex-wrap gap-2">
                {topicSuggestions.map((topic) => (
                  <button
                    key={topic.value}
                    onClick={() => setNewTopic(topic.value)}
                    className="px-3 py-1.5 bg-slate-800 hover:bg-emerald-500/10 border border-slate-700 hover:border-emerald-500/30 rounded-lg text-xs text-slate-400 hover:text-emerald-400 transition"
                  >
                    {topic.icon} {topic.label}
                  </button>
                ))}
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">First Message (optional)</label>
                <textarea
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  rows={3}
                  className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition resize-none"
                  placeholder="Tell your coach what you need help with..."
                />
              </div>
            </div>

            <div className="flex items-center gap-3 mt-6">
              <button
                onClick={handleCreateSession}
                disabled={creating || !newTopic.trim()}
                className="flex-1 py-2.5 bg-emerald-500 hover:bg-emerald-600 disabled:bg-emerald-500/50 text-white font-medium rounded-xl flex items-center justify-center gap-2 transition-all"
              >
                {creating ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" /> Start Session
                  </>
                )}
              </button>
              <button
                onClick={() => setShowNewSession(false)}
                className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl transition"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
