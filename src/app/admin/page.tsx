"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowLeft,
  BarChart3,
  Bell,
  BookOpenCheck,
  Camera,
  CheckCircle2,
  Copy,
  KeyRound,
  Link2,
  Lock,
  Mail,
  MessageSquareShare,
  MessageSquareText,
  Pencil,
  Plus,
  RefreshCw,
  Reply,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Star,
  Ticket,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { toast } from "sonner";
import type { AnalyticsSummary } from "@/lib/analytics";
import type { FeedbackCategory, UserFeedbackItem } from "@/lib/feedback";
import type { AdminNotification, TrialSummary } from "@/lib/trials";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ThemeToggle } from "@/components/layout/ThemeToggle";

export default function AdminDashboardPage() {
  const [authChecked, setAuthChecked] = useState(false);
  const [isUnlimited, setIsUnlimited] = useState(false);
  const [adminConfigured, setAdminConfigured] = useState(false);

  const [passcode, setPasscode] = useState("");
  const [isAuthSubmitting, setIsAuthSubmitting] = useState(false);

  const [trials, setTrials] = useState<TrialSummary[]>([]);
  const [notifications, setNotifications] = useState<AdminNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [feedbackItems, setFeedbackItems] = useState<UserFeedbackItem[]>([]);
  const [feedbackUnreadCount, setFeedbackUnreadCount] = useState(0);
  const [feedbackConfigured, setFeedbackConfigured] = useState(true);
  const [feedbackFilter, setFeedbackFilter] = useState<
    "all" | "unread" | FeedbackCategory
  >("all");
  const [replyingToId, setReplyingToId] = useState<string | null>(null);
  const [replyDraft, setReplyDraft] = useState("");
  const [isSendingReply, setIsSendingReply] = useState(false);
  const [analytics, setAnalytics] = useState<AnalyticsSummary | null>(null);
  const [isLoadingTrials, setIsLoadingTrials] = useState(false);
  const [isCreating, setIsCreating] = useState(false);

  // Create form state
  const [customCode, setCustomCode] = useState("");
  const [studentEmail, setStudentEmail] = useState("");
  const [sendEmail, setSendEmail] = useState(true);
  const [label, setLabel] = useState("");
  const [maxEvalOption, setMaxEvalOption] = useState<string>("10");
  const [daysValid, setDaysValid] = useState<number>(14);
  const [count, setCount] = useState<number>(1);
  const [lastCreatedBatch, setLastCreatedBatch] = useState<TrialSummary[]>([]);

  // Filter & search
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "unused" | "bound">(
    "all"
  );

  // Edit modal state
  const editDialogRef = useRef<HTMLDialogElement | null>(null);
  const [editingTrial, setEditingTrial] = useState<TrialSummary | null>(null);
  const [editLabel, setEditLabel] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editQuota, setEditQuota] = useState("10");
  const [editExpiryDate, setEditExpiryDate] = useState("");
  const [editResetUsage, setEditResetUsage] = useState(false);
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  const fetchTrials = useCallback(async () => {
    setIsLoadingTrials(true);
    try {
      const [trialsRes, notifRes, analyticsRes, feedbackRes] = await Promise.all([
        fetch("/api/admin/trials"),
        fetch("/api/admin/notifications"),
        fetch("/api/admin/analytics"),
        fetch("/api/admin/feedback"),
      ]);
      if (trialsRes.ok) {
        const data = (await trialsRes.json()) as { trials?: TrialSummary[] };
        setTrials(data.trials || []);
      }
      if (notifRes.ok) {
        const nData = (await notifRes.json()) as {
          notifications?: AdminNotification[];
          unreadCount?: number;
        };
        setNotifications(nData.notifications || []);
        setUnreadCount(nData.unreadCount || 0);
      }
      if (analyticsRes.ok) {
        const aData = (await analyticsRes.json()) as AnalyticsSummary;
        setAnalytics(aData);
      }
      if (feedbackRes.ok) {
        const fData = (await feedbackRes.json()) as {
          items?: UserFeedbackItem[];
          unreadCount?: number;
          configured?: boolean;
        };
        setFeedbackItems(fData.items || []);
        setFeedbackUnreadCount(fData.unreadCount || 0);
        setFeedbackConfigured(fData.configured ?? true);
      }
    } catch {
      toast.error("Could not load admin dashboard data.");
    } finally {
      setIsLoadingTrials(false);
    }
  }, []);

  const handleMarkNotificationsRead = async () => {
    const res = await fetch("/api/admin/notifications", { method: "PATCH" });
    if (res.ok) {
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      setUnreadCount(0);
    }
  };

  const handleClearNotifications = async () => {
    const res = await fetch("/api/admin/notifications", { method: "DELETE" });
    if (res.ok) {
      setNotifications([]);
      setUnreadCount(0);
    }
  };

  const handleMarkFeedbackRead = async () => {
    const res = await fetch("/api/admin/feedback", { method: "PATCH" });
    if (res.ok) {
      setFeedbackItems((prev) => prev.map((item) => ({ ...item, read: true })));
      setFeedbackUnreadCount(0);
      toast.success("Marked all feedback as read.");
    }
  };

  const handleDeleteFeedback = async (id: string) => {
    const res = await fetch(
      `/api/admin/feedback?id=${encodeURIComponent(id)}`,
      { method: "DELETE" }
    );
    if (res.ok) {
      setFeedbackItems((prev) => {
        const next = prev.filter((item) => item.id !== id);
        setFeedbackUnreadCount(next.filter((item) => !item.read).length);
        return next;
      });
      toast.info("Feedback deleted.");
    }
  };

  const handleClearFeedback = async () => {
    const res = await fetch("/api/admin/feedback", { method: "DELETE" });
    if (res.ok) {
      setFeedbackItems([]);
      setFeedbackUnreadCount(0);
      toast.info("Cleared all student feedback.");
    }
  };

  const getReplyEmail = (item: UserFeedbackItem): string | null => {
    const candidate = item.studentEmail || item.contact;
    if (!candidate) return null;
    const trimmed = candidate.trim().toLowerCase();
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed) ? trimmed : null;
  };

  const handleSendFeedbackReply = async (id: string) => {
    const cleaned = replyDraft.trim();
    if (cleaned.length < 2) {
      toast.error("Please write at least 2 characters.");
      return;
    }

    setIsSendingReply(true);
    try {
      const res = await fetch("/api/admin/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, message: cleaned }),
      });
      const data = (await res.json().catch(() => null)) as {
        ok?: boolean;
        item?: UserFeedbackItem;
        emailSent?: boolean;
        emailedTo?: string | null;
        warning?: string;
        error?: string;
      } | null;

      if (!res.ok || !data?.ok || !data.item) {
        toast.error(data?.error || "Failed to send reply.");
        return;
      }

      setFeedbackItems((prev) => {
        const next = prev.map((entry) =>
          entry.id === data.item!.id ? data.item! : entry
        );
        setFeedbackUnreadCount(next.filter((entry) => !entry.read).length);
        return next;
      });

      setReplyingToId(null);
      setReplyDraft("");

      if (data.warning) {
        toast.warning(`Reply saved to student inbox, but email failed: ${data.warning}`);
      } else if (data.emailSent && data.emailedTo) {
        toast.success(`Reply sent to ${data.emailedTo}`);
      } else {
        toast.success("Reply saved to student inbox.");
      }
    } catch {
      toast.error("Network error while sending reply.");
    } finally {
      setIsSendingReply(false);
    }
  };

  useEffect(() => {
    fetch("/api/admin")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { isUnlimited?: boolean; configured?: boolean } | null) => {
        if (data) {
          setIsUnlimited(Boolean(data.isUnlimited));
          setAdminConfigured(Boolean(data.configured));
          if (data.isUnlimited) {
            void fetchTrials();
          }
        }
      })
      .finally(() => setAuthChecked(true));
  }, [fetchTrials]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passcode.trim()) return;
    setIsAuthSubmitting(true);
    try {
      const res = await fetch("/api/admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passcode: passcode.trim() }),
      });
      const data = (await res.json().catch(() => null)) as {
        isUnlimited?: boolean;
        error?: string;
      } | null;

      if (!res.ok || !data?.isUnlimited) {
        toast.error(data?.error || "Invalid admin passcode.");
        return;
      }
      setIsUnlimited(true);
      setPasscode("");
      toast.success("Admin access unlocked!");
      void fetchTrials();
    } catch {
      toast.error("Network error while signing in.");
    } finally {
      setIsAuthSubmitting(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin", { method: "DELETE" });
    setIsUnlimited(false);
    setTrials([]);
    setFeedbackItems([]);
    setFeedbackUnreadCount(0);
    setAnalytics(null);
    setLastCreatedBatch([]);
    toast.info("Signed out of admin mode.");
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsCreating(true);
    try {
      const maxEvaluations =
        maxEvalOption === "unlimited" ? null : Number(maxEvalOption);
      const res = await fetch("/api/admin/trials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customCode: count === 1 && customCode.trim() ? customCode.trim() : undefined,
          studentEmail:
            count === 1 && studentEmail.trim() ? studentEmail.trim() : undefined,
          sendEmail,
          label: label.trim() || undefined,
          maxEvaluations,
          daysValid,
          count,
        }),
      });
      const data = (await res.json().catch(() => null)) as {
        trials?: TrialSummary[];
        emailDelivery?: { sentVia?: "smtp" | "dev_console"; error?: string } | null;
        error?: string;
      } | null;

      if (!res.ok || !data?.trials?.length) {
        toast.error(data?.error || "Could not create trial key(s).");
        return;
      }

      setTrials((prev) => [...data.trials!, ...prev]);
      setLastCreatedBatch(data.trials);
      setCustomCode("");
      setStudentEmail("");
      setLabel("");
      if (data.emailDelivery?.error) {
        toast.warning(
          `Created ${data.trials[0].code}, but invite email failed: ${data.emailDelivery.error}`
        );
      } else if (data.emailDelivery?.sentVia === "dev_console") {
        toast.success(
          `Created ${data.trials[0].code} & logged invite in server terminal (SMTP unset).`
        );
      } else if (data.emailDelivery?.sentVia === "smtp") {
        toast.success(`Created ${data.trials[0].code} and emailed the student!`);
      } else {
        toast.success(
          data.trials.length === 1
            ? `Created key ${data.trials[0].code}`
            : `Created ${data.trials.length} trial keys`
        );
      }
    } catch {
      toast.error("Failed to create trial keys.");
    } finally {
      setIsCreating(false);
    }
  };

  const handleRevoke = async (code: string) => {
    try {
      const res = await fetch("/api/admin/trials", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      if (!res.ok) {
        toast.error("Could not revoke trial key.");
        return;
      }
      setTrials((prev) => prev.filter((t) => t.code !== code));
      setLastCreatedBatch((prev) => prev.filter((t) => t.code !== code));
      toast.info(`Revoked ${code}`);
    } catch {
      toast.error("Could not revoke trial key.");
    }
  };

  useEffect(() => {
    const dialog = editDialogRef.current;
    if (!dialog || "closedBy" in HTMLDialogElement.prototype) return;

    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      );
    };

    let pressedOutside = false;
    const onPointerDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onPointerUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) dialog.close();
      pressedOutside = false;
    };

    dialog.addEventListener("pointerdown", onPointerDown);
    dialog.addEventListener("pointerup", onPointerUp);
    return () => {
      dialog.removeEventListener("pointerdown", onPointerDown);
      dialog.removeEventListener("pointerup", onPointerUp);
    };
  }, []);

  const openEditModal = (t: TrialSummary) => {
    setEditingTrial(t);
    setEditLabel(t.label || "");
    setEditEmail(t.boundEmail || "");
    setEditQuota(t.maxEvaluations === null ? "unlimited" : String(t.maxEvaluations));
    setEditExpiryDate(new Date(t.expiresAt).toISOString().slice(0, 10));
    setEditResetUsage(false);
    editDialogRef.current?.showModal();
  };

  const extendEditExpiry = (days: number) => {
    const baseMs = editExpiryDate
      ? Math.max(Date.now(), new Date(`${editExpiryDate}T23:59:59`).getTime())
      : Date.now();
    const next = new Date(baseMs + days * 86_400_000);
    setEditExpiryDate(next.toISOString().slice(0, 10));
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTrial) return;
    setIsSavingEdit(true);
    try {
      const parsedQuota =
        editQuota === "unlimited" ? null : Math.max(1, Number(editQuota) || 10);
      const parsedExpiry = editExpiryDate
        ? new Date(`${editExpiryDate}T23:59:59`).getTime()
        : editingTrial.expiresAt;

      const res = await fetch("/api/admin/trials", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: editingTrial.code,
          label: editLabel.trim() || null,
          studentEmail: editEmail.trim() || null,
          maxEvaluations: parsedQuota,
          expiresAt: parsedExpiry,
          resetUsage: editResetUsage,
        }),
      });
      const data = (await res.json().catch(() => null)) as {
        trial?: TrialSummary;
        error?: string;
      } | null;

      if (!res.ok || !data?.trial) {
        toast.error(data?.error || "Could not update trial info.");
        return;
      }

      setTrials((prev) =>
        prev.map((item) => (item.code === data.trial!.code ? data.trial! : item))
      );
      editDialogRef.current?.close();
      toast.success(`Updated ${data.trial.code}`);
    } catch {
      toast.error("Failed to save changes.");
    } finally {
      setIsSavingEdit(false);
    }
  };

  const getInviteUrl = (code: string, email?: string | null) => {
    const query = email
      ? `trial=${encodeURIComponent(code)}&email=${encodeURIComponent(email)}`
      : `trial=${encodeURIComponent(code)}`;
    return typeof window !== "undefined"
      ? `${window.location.origin}/?${query}`
      : `/?${query}`;
  };

  const getInviteMessage = (t: TrialSummary) => {
    const quotaText =
      t.maxEvaluations === null
        ? "unlimited evaluations"
        : `${t.maxEvaluations} essay evaluations`;
    return `Here is your Ktabti (BAC English Coach) trial key: ${t.code}\nActivate it with your email here (${quotaText}, valid until ${new Date(t.expiresAt).toLocaleDateString()}):\n${getInviteUrl(t.code, t.boundEmail)}`;
  };

  const copyText = async (text: string, msg: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(msg);
    } catch {
      toast.error("Copy failed.");
    }
  };

  const filteredTrials = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return trials.filter((t) => {
      if (statusFilter === "unused" && t.boundEmail) return false;
      if (statusFilter === "bound" && !t.boundEmail) return false;
      if (!q) return true;
      return (
        t.code.toLowerCase().includes(q) ||
        (t.label && t.label.toLowerCase().includes(q)) ||
        (t.boundEmail && t.boundEmail.toLowerCase().includes(q))
      );
    });
  }, [trials, searchQuery, statusFilter]);

  const stats = useMemo(() => {
    const unused = trials.filter((t) => !t.boundEmail).length;
    const bound = trials.length - unused;
    const totalUsed = trials.reduce((sum, t) => sum + t.usedEvaluations, 0);
    return { total: trials.length, unused, bound, totalUsed };
  }, [trials]);

  return (
    <div className="min-h-screen bg-[#EEF2F6] dark:bg-[#0B1117]">
      <header className="border-b border-slate-200/90 bg-white pt-[env(safe-area-inset-top,0px)] shadow-[0_1px_3px_rgba(15,23,42,0.06)] dark:border-slate-800 dark:bg-slate-900 dark:shadow-none">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-3.5 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A382C] text-white shadow-xs dark:bg-emerald-600">
              <BookOpenCheck className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-base font-bold text-[#0F172A] dark:text-slate-100 sm:text-lg">
                Ktabti Admin Console
              </h1>
              <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400">
                Create &amp; manage student trial keys (1 email ↔ 1 key)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link
              href="/"
              className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs md:text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Back to Coach</span>
            </Link>
            {isUnlimited && (
              <>
                <Badge variant="emerald" className="h-8 px-3">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  Unlimited Mode
                </Badge>
                <Button variant="secondary" size="sm" onClick={handleLogout}>
                  <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Log off</span>
                </Button>
              </>
            )}
          </div>
        </div>
      </header>

      <main id="main-workspace" className="mx-auto max-w-7xl px-3.5 py-4 sm:px-6 sm:py-6 lg:px-8 lg:py-8">
        {!authChecked ? (
          <Card className="mx-auto max-w-md">
            <CardContent className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
              Checking admin session...
            </CardContent>
          </Card>
        ) : !isUnlimited ? (
          <Card className="mx-auto mt-8 max-w-md">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <KeyRound className="h-5 w-5 text-[#0A382C] dark:text-emerald-400" aria-hidden="true" />
                <span>Admin Sign In</span>
              </CardTitle>
              <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400">
                Sign in with your owner passcode to generate trial keys and unlock unlimited evaluations.
              </p>
            </CardHeader>
            <CardContent>
              {!adminConfigured ? (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs md:text-sm leading-relaxed text-amber-950 dark:border-amber-800/70 dark:bg-amber-950/50 dark:text-amber-200">
                  <p className="font-bold">Admin access is not configured yet.</p>
                  <p className="mt-1">
                    Set the admin passcode in your server environment variables and redeploy (or restart your dev server) to enable this console.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleLogin} className="space-y-4">
                  <div>
                    <label
                      htmlFor="admin-page-passcode"
                      className="mb-1.5 block text-xs md:text-sm font-semibold text-slate-700 dark:text-slate-300"
                    >
                      Admin Passcode
                    </label>
                    <input
                      id="admin-page-passcode"
                      type="password"
                      required
                      autoFocus
                      autoComplete="current-password"
                      value={passcode}
                      onChange={(e) => setPasscode(e.target.value)}
                      placeholder="Enter owner passcode..."
                      className="min-h-11 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 text-base md:text-[15px] text-[#0F172A] focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:bg-slate-950"
                    />
                  </div>
                  <Button
                    type="submit"
                    size="lg"
                    className="w-full"
                    disabled={isAuthSubmitting || !passcode.trim()}
                  >
                    {isAuthSubmitting ? "Signing in..." : "Unlock Admin Console"}
                  </Button>
                </form>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            {/* Recent Student Activations / Notifications */}
            {notifications.length > 0 && (
              <Card
                className={
                  unreadCount > 0
                    ? "border-emerald-300 bg-emerald-50/40 dark:border-emerald-800/80 dark:bg-emerald-950/30"
                    : "border-slate-200 dark:border-slate-800"
                }
              >
                <CardHeader className="pb-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <CardTitle className="flex items-center gap-2 text-sm">
                      <Bell className="h-4 w-4 text-[#0A382C] dark:text-emerald-400" aria-hidden="true" />
                      <span>Student Activation Alerts</span>
                      {unreadCount > 0 && (
                        <Badge variant="default">{unreadCount} new</Badge>
                      )}
                    </CardTitle>
                    <div className="flex items-center gap-2">
                      {unreadCount > 0 && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => void handleMarkNotificationsRead()}
                        >
                          Mark all read
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => void handleClearNotifications()}
                      >
                        Clear
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="max-h-44 space-y-1.5 overflow-y-auto pt-1">
                  {notifications.slice(0, 10).map((n) => (
                    <div
                      key={n.id}
                      className={`flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs ${
                        n.read
                          ? "border-slate-200 bg-white text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400"
                          : "border-emerald-200 bg-white font-semibold text-[#0F172A] dark:border-emerald-800/70 dark:bg-slate-900 dark:text-slate-100"
                      }`}
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        {!n.read && (
                          <span
                            className="h-2 w-2 rounded-full bg-emerald-500"
                            aria-label="Unread"
                          />
                        )}
                        <span>{n.email}</span>
                        <span className="text-slate-400 dark:text-slate-500">activated</span>
                        <span className="font-mono font-bold text-[#0A382C] dark:text-emerald-400">
                          {n.code}
                        </span>
                        {n.label && <Badge variant="outline">{n.label}</Badge>}
                      </div>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400">
                        {new Date(n.activatedAt).toLocaleString()}
                      </span>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            {/* Student & User Feedback Inbox */}
            <Card
              className={
                feedbackUnreadCount > 0
                  ? "border-emerald-300 bg-emerald-50/35 dark:border-emerald-800/80 dark:bg-emerald-950/25"
                  : "border-slate-200 dark:border-slate-800"
              }
            >
              <CardHeader className="pb-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <CardTitle className="flex items-center gap-2 text-sm">
                    <MessageSquareText
                      className="h-4 w-4 text-[#0A382C] dark:text-emerald-400"
                      aria-hidden="true"
                    />
                    <span>Student &amp; User Feedback ({feedbackItems.length})</span>
                    {feedbackUnreadCount > 0 && (
                      <Badge variant="default">{feedbackUnreadCount} new</Badge>
                    )}
                  </CardTitle>
                  <div className="flex flex-wrap items-center gap-2">
                    {feedbackUnreadCount > 0 && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => void handleMarkFeedbackRead()}
                      >
                        Mark all read
                      </Button>
                    )}
                    {feedbackItems.length > 0 && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => void handleClearFeedback()}
                      >
                        Clear all
                      </Button>
                    )}
                  </div>
                </div>

                {feedbackItems.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {(
                      [
                        { id: "all", label: "All" },
                        { id: "unread", label: "Unread" },
                        { id: "suggestion", label: "Suggestions" },
                        { id: "bug", label: "Bugs" },
                        { id: "praise", label: "Praise" },
                        { id: "other", label: "Other" },
                      ] as const
                    ).map((tab) => {
                      const active = feedbackFilter === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setFeedbackFilter(tab.id)}
                          className={`rounded-full border px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                            active
                              ? "border-[#0A382C] bg-[#0A382C] text-white dark:border-emerald-500 dark:bg-emerald-600"
                              : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                          }`}
                        >
                          {tab.label}
                        </button>
                      );
                    })}
                  </div>
                )}
              </CardHeader>

              <CardContent className="pt-0">
                {!feedbackConfigured ? (
                  <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900 dark:border-amber-800/70 dark:bg-amber-950/40 dark:text-amber-200">
                    Upstash Redis is not configured in production, so student feedback is only delivered by email when SMTP is set.
                  </p>
                ) : feedbackItems.length === 0 ? (
                  <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                    No student or user feedback yet. Submissions from the Feedback button on / and /ar will appear here (and trigger an email alert if SMTP is configured).
                  </p>
                ) : (
                  <div className="max-h-96 space-y-2.5 overflow-y-auto pr-1">
                    {feedbackItems
                      .filter((item) => {
                        if (feedbackFilter === "all") return true;
                        if (feedbackFilter === "unread") return !item.read;
                        return item.category === feedbackFilter;
                      })
                      .map((item) => {
                        const catVariant =
                          item.category === "bug"
                            ? "rose"
                            : item.category === "praise"
                              ? "emerald"
                              : item.category === "suggestion"
                                ? "indigo"
                                : "secondary";
                        return (
                          <div
                            key={item.id}
                            className={`rounded-xl border p-3.5 text-sm ${
                              item.read
                                ? "border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
                                : "border-emerald-200 bg-white shadow-2xs dark:border-emerald-800/70 dark:bg-slate-900"
                            }`}
                          >
                            <div className="flex flex-wrap items-start justify-between gap-2">
                              <div className="flex flex-wrap items-center gap-1.5">
                                {!item.read && (
                                  <span
                                    className="h-2 w-2 rounded-full bg-emerald-500"
                                    aria-label="Unread"
                                  />
                                )}
                                <Badge variant={catVariant}>{item.category}</Badge>
                                {typeof item.rating === "number" && (
                                  <span className="inline-flex items-center gap-0.5 rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-xs font-bold text-amber-700 dark:border-amber-800/70 dark:bg-amber-950/60 dark:text-amber-300">
                                    <Star className="h-3 w-3 fill-current" aria-hidden="true" />
                                    {item.rating}/5
                                  </span>
                                )}
                                {item.studyYear && (
                                  <Badge variant="outline">{item.studyYear}</Badge>
                                )}
                                {item.studyBranch && (
                                  <Badge variant="outline">{item.studyBranch}</Badge>
                                )}
                                {item.locale && (
                                  <Badge variant="secondary">
                                    {item.locale.toUpperCase()}
                                  </Badge>
                                )}
                              </div>

                              <div className="flex items-center gap-2">
                                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                                  {new Date(item.createdAt).toLocaleString()}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => void handleDeleteFeedback(item.id)}
                                  aria-label="Delete feedback item"
                                  title="Delete feedback"
                                  className="inline-flex h-7 w-7 items-center justify-center rounded-md text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer dark:hover:bg-rose-950/50 dark:hover:text-rose-400"
                                >
                                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>
                              </div>
                            </div>

                            <p
                              dir="auto"
                              className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-[#0F172A] dark:text-slate-100"
                            >
                              {item.message}
                            </p>

                            {(item.name || item.contact || item.studentEmail) && (
                              <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                                <span>
                                  From:{" "}
                                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                                    {item.name || "Anonymous"}
                                  </span>
                                </span>
                                {item.studentEmail && (
                                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-800 dark:border-emerald-800/70 dark:bg-emerald-950/60 dark:text-emerald-300">
                                    <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                                    {item.studentEmail}
                                  </span>
                                )}
                                {item.contact && item.contact !== item.studentEmail && (
                                  <>
                                    <span>·</span>
                                    {item.contact.includes("@") ? (
                                      <a
                                        href={`mailto:${item.contact}`}
                                        className="font-medium text-[#0A382C] hover:underline dark:text-emerald-400"
                                      >
                                        {item.contact}
                                      </a>
                                    ) : (
                                      <span>{item.contact}</span>
                                    )}
                                  </>
                                )}
                              </div>
                            )}

                            {item.replies && item.replies.length > 0 && (
                              <div className="mt-3 space-y-2 border-t border-slate-100 pt-2.5 dark:border-slate-800">
                                {item.replies.map((reply) => {
                                  const isStudent = reply.sender === "student";
                                  return (
                                    <div
                                      key={reply.id}
                                      className={`rounded-lg border p-2.5 text-xs ${
                                        isStudent
                                          ? "border-sky-200/80 bg-sky-50/70 dark:border-sky-800/60 dark:bg-sky-950/40"
                                          : "border-emerald-200/80 bg-emerald-50/70 dark:border-emerald-800/60 dark:bg-emerald-950/40"
                                      }`}
                                    >
                                      <div
                                        className={`flex flex-wrap items-center justify-between gap-2 text-[11px] ${
                                          isStudent
                                            ? "text-sky-800 dark:text-sky-300"
                                            : "text-emerald-800 dark:text-emerald-300"
                                        }`}
                                      >
                                        <span className="inline-flex items-center gap-1 font-semibold">
                                          <Reply className="h-3 w-3" aria-hidden="true" />
                                          {isStudent
                                            ? `${item.name || "Student"} replied`
                                            : "Your Reply"}
                                          {!isStudent && reply.emailedTo && (
                                            <span className="font-normal opacity-80">
                                              · emailed to {reply.emailedTo}
                                            </span>
                                          )}
                                        </span>
                                        <span className="opacity-75">
                                          {new Date(reply.repliedAt).toLocaleString()}
                                        </span>
                                      </div>
                                      <p
                                        dir="auto"
                                        className={`mt-1 whitespace-pre-wrap text-xs leading-relaxed ${
                                          isStudent
                                            ? "text-sky-950 dark:text-sky-100"
                                            : "text-[#064E3B] dark:text-emerald-100"
                                        }`}
                                      >
                                        {reply.message}
                                      </p>
                                    </div>
                                  );
                                })}
                              </div>
                            )}

                            {(() => {
                              const replyEmail = getReplyEmail(item);
                              const canReply = Boolean(replyEmail || item.studentEmail);
                              const isReplying = replyingToId === item.id;

                              return (
                                <div className="mt-3 border-t border-slate-100 pt-2.5 dark:border-slate-800">
                                  {!isReplying ? (
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                      {canReply ? (
                                        <Button
                                          variant="outline"
                                          size="sm"
                                          onClick={() => {
                                            setReplyingToId(item.id);
                                            setReplyDraft("");
                                          }}
                                          className="h-7 gap-1.5 px-2.5 text-xs"
                                        >
                                          <Reply className="h-3 w-3" aria-hidden="true" />
                                          <span>
                                            {item.replies?.length
                                              ? "Send another reply"
                                              : "Reply"}
                                          </span>
                                        </Button>
                                      ) : (
                                        <span className="text-[11px] text-slate-400 dark:text-slate-500">
                                          No email provided — cannot send reply
                                        </span>
                                      )}
                                      {replyEmail && (
                                        <span className="inline-flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
                                          <Mail className="h-3 w-3" aria-hidden="true" />
                                          {item.studentEmail
                                            ? "Sends email + in-app reply"
                                            : "Sends email reply"}
                                        </span>
                                      )}
                                    </div>
                                  ) : (
                                    <div className="space-y-2">
                                      <textarea
                                        dir="auto"
                                        rows={3}
                                        maxLength={2000}
                                        autoFocus
                                        value={replyDraft}
                                        onChange={(e) => setReplyDraft(e.target.value)}
                                        placeholder={`Write your reply to ${replyEmail || item.studentEmail}...`}
                                        className="w-full rounded-lg border border-slate-300 bg-slate-50 p-2.5 text-xs md:text-sm text-[#0F172A] focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:bg-slate-950"
                                      />
                                      <div className="flex flex-wrap items-center justify-end gap-2">
                                        <Button
                                          variant="outline"
                                          size="sm"
                                          disabled={isSendingReply}
                                          onClick={() => {
                                            setReplyingToId(null);
                                            setReplyDraft("");
                                          }}
                                          className="h-8 text-xs"
                                        >
                                          Cancel
                                        </Button>
                                        <Button
                                          size="sm"
                                          disabled={
                                            isSendingReply ||
                                            replyDraft.trim().length < 2
                                          }
                                          onClick={() =>
                                            void handleSendFeedbackReply(item.id)
                                          }
                                          className="h-8 gap-1.5 text-xs"
                                        >
                                          <Send className="h-3 w-3" aria-hidden="true" />
                                          <span>
                                            {isSendingReply
                                              ? "Sending..."
                                              : "Send Reply"}
                                          </span>
                                        </Button>
                                      </div>
                                    </div>
                                  )}
                                </div>
                              );
                            })()}
                          </div>
                        );
                      })}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* User & Usage Analytics */}
            <section aria-label="User and usage analytics" className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <BarChart3
                    className="h-4 w-4 text-[#0A382C] dark:text-emerald-400"
                    aria-hidden="true"
                  />
                  <h2 className="text-sm md:text-base font-bold text-[#0F172A] dark:text-slate-100">
                    Students &amp; Usage Analytics
                  </h2>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    (Excludes your signed-in admin traffic)
                  </span>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={isLoadingTrials}
                  onClick={() => void fetchTrials()}
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${isLoadingTrials ? "animate-spin" : ""}`}
                    aria-hidden="true"
                  />
                  <span>Refresh Stats</span>
                </Button>
              </div>

              {analytics && !analytics.configured ? (
                <Card>
                  <CardContent className="p-4 text-xs md:text-sm text-amber-800 dark:text-amber-300">
                    Upstash Redis is not configured on this environment, so visitor and usage analytics are paused.
                  </CardContent>
                </Card>
              ) : (
                <>
                  <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                    <Card>
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-xs md:text-sm font-semibold text-slate-500 dark:text-slate-400">
                            Unique Visitors
                          </p>
                          <Users className="h-4 w-4 text-[#0A382C] dark:text-emerald-400" aria-hidden="true" />
                        </div>
                        <p className="mt-1 text-2xl font-bold text-[#0F172A] dark:text-slate-100">
                          {analytics ? analytics.totalUniqueVisitors : "—"}
                        </p>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                          Today: {analytics ? analytics.todayUniqueVisitors : "—"} · 7d:{" "}
                          {analytics ? analytics.weekUniqueVisitors : "—"}
                        </p>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-xs md:text-sm font-semibold text-slate-500 dark:text-slate-400">
                            Active Writers
                          </p>
                          <Activity className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                        </div>
                        <p className="mt-1 text-2xl font-bold text-emerald-700 dark:text-emerald-400">
                          {analytics ? analytics.totalActiveUsers : "—"}
                        </p>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                          Today: {analytics ? analytics.todayActiveUsers : "—"} · 7d:{" "}
                          {analytics ? analytics.weekActiveUsers : "—"}
                        </p>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-xs md:text-sm font-semibold text-slate-500 dark:text-slate-400">
                            Essays Evaluated
                          </p>
                          <Sparkles className="h-4 w-4 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
                        </div>
                        <p className="mt-1 text-2xl font-bold text-indigo-700 dark:text-indigo-400">
                          {analytics ? analytics.totals.evaluations : "—"}
                        </p>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                          Today: {analytics ? analytics.today.evaluations : "—"} · Free:{" "}
                          {analytics ? analytics.totals.evalsFree : "—"} · Trial:{" "}
                          {analytics ? analytics.totals.evalsTrial : "—"}
                        </p>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-xs md:text-sm font-semibold text-slate-500 dark:text-slate-400">
                            Photos Scanned
                          </p>
                          <Camera className="h-4 w-4 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                        </div>
                        <p className="mt-1 text-2xl font-bold text-amber-700 dark:text-amber-400">
                          {analytics
                            ? analytics.totals.scansEssay + analytics.totals.scansTopic
                            : "—"}
                        </p>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                          Today: {analytics ? analytics.today.scans : "—"} · Essays:{" "}
                          {analytics ? analytics.totals.scansEssay : "—"} · Topics:{" "}
                          {analytics ? analytics.totals.scansTopic : "—"}
                        </p>
                      </CardContent>
                    </Card>
                  </div>

                  {analytics && (
                    <div className="grid gap-4 lg:grid-cols-12">
                      <Card className="lg:col-span-7">
                        <CardHeader className="pb-2">
                          <CardTitle className="text-sm">
                            Last 7 Days Activity (Algeria Time)
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2">
                          {(() => {
                            const maxUv = Math.max(
                              1,
                              ...analytics.dailySeries.map((d) => d.uniqueVisitors)
                            );
                            return analytics.dailySeries.map((day, idx) => {
                              const isToday = idx === analytics.dailySeries.length - 1;
                              const barWidth = Math.round((day.uniqueVisitors / maxUv) * 100);
                              return (
                                <div
                                  key={day.date}
                                  className="grid grid-cols-[5.5rem_1fr_auto] items-center gap-3 text-xs"
                                >
                                  <span
                                    className={
                                      isToday
                                        ? "font-bold text-[#0A382C] dark:text-emerald-400"
                                        : "font-medium text-slate-600 dark:text-slate-400"
                                    }
                                  >
                                    {isToday ? "Today" : day.date.slice(5)}
                                  </span>
                                  <div className="h-2.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                                    <div
                                      className="h-full rounded-full bg-[#0A382C] transition-all dark:bg-emerald-500"
                                      style={{ width: `${barWidth}%` }}
                                    />
                                  </div>
                                  <span className="text-right text-slate-600 dark:text-slate-300">
                                    <strong>{day.uniqueVisitors}</strong> visitors ·{" "}
                                    <strong>{day.evaluations}</strong> evals ·{" "}
                                    <strong>{day.scans}</strong> scans
                                  </span>
                                </div>
                              );
                            });
                          })()}
                        </CardContent>
                      </Card>

                      <Card className="lg:col-span-5">
                        <CardHeader className="pb-2">
                          <CardTitle className="text-sm">
                            Evaluations by Year &amp; Stream
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4 text-xs">
                          <div className="grid grid-cols-3 gap-2">
                            {(["3AS", "2AS", "1AS"] as const).map((yr) => (
                              <div
                                key={yr}
                                className="rounded-lg border border-slate-200 bg-slate-50/80 px-3 py-2 text-center dark:border-slate-800 dark:bg-slate-800/60"
                              >
                                <p className="font-semibold text-slate-500 dark:text-slate-400">
                                  {yr}
                                </p>
                                <p className="mt-0.5 text-base font-bold text-[#0F172A] dark:text-slate-100">
                                  {analytics.byYear[yr]}
                                </p>
                              </div>
                            ))}
                          </div>

                          <div className="space-y-1.5">
                            {(
                              [
                                ["SCI_TECH", "Scientific / Tech"],
                                ["LETTRES_PHILO", "Lettres & Philo"],
                                ["LANGUES", "Langues Étrangères"],
                                ["GESTION", "Gestion & Économie"],
                              ] as const
                            ).map(([key, name]) => {
                              const count = analytics.byBranch[key];
                              const totalBranch = Math.max(
                                1,
                                analytics.byBranch.SCI_TECH +
                                  analytics.byBranch.LETTRES_PHILO +
                                  analytics.byBranch.LANGUES +
                                  analytics.byBranch.GESTION
                              );
                              const pct = Math.round((count / totalBranch) * 100);
                              return (
                                <div key={key} className="space-y-1">
                                  <div className="flex items-center justify-between text-slate-600 dark:text-slate-300">
                                    <span>{name}</span>
                                    <span className="font-semibold">{count}</span>
                                  </div>
                                  <div className="h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                                    <div
                                      className="h-full rounded-full bg-indigo-600 dark:bg-indigo-400"
                                      style={{ width: `${count > 0 ? Math.max(4, pct) : 0}%` }}
                                    />
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  )}
                </>
              )}
            </section>

            {/* Summary Stats */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <Card>
                <CardContent className="p-4">
                  <p className="text-xs md:text-sm font-semibold text-slate-500 dark:text-slate-400">
                    Active Keys
                  </p>
                  <p className="mt-1 text-2xl font-bold text-[#0F172A] dark:text-slate-100">
                    {stats.total}
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <p className="text-xs md:text-sm font-semibold text-slate-500 dark:text-slate-400">
                    Ready to Hand Out
                  </p>
                  <p className="mt-1 text-2xl font-bold text-[#0A382C] dark:text-emerald-400">
                    {stats.unused}
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <p className="text-xs md:text-sm font-semibold text-slate-500 dark:text-slate-400">
                    Activated Students
                  </p>
                  <p className="mt-1 text-2xl font-bold text-indigo-700 dark:text-indigo-400">
                    {stats.bound}
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <p className="text-xs md:text-sm font-semibold text-slate-500 dark:text-slate-400">
                    Trial Evals Used
                  </p>
                  <p className="mt-1 text-2xl font-bold text-emerald-700 dark:text-emerald-400">
                    {stats.totalUsed}
                  </p>
                </CardContent>
              </Card>
            </div>

            <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
              {/* Left: Create Keys Form */}
              <Card className="lg:col-span-4 lg:sticky lg:top-6">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Ticket className="h-4 w-4 text-[#0A382C] dark:text-emerald-400" aria-hidden="true" />
                    <span>Generate Trial Keys</span>
                  </CardTitle>
                  <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400">
                    Each key locks to a single student email after 6-digit verification.
                  </p>
                </CardHeader>
                <CardContent className="space-y-4">
                  <form onSubmit={handleCreate} className="space-y-3.5">
                    <div>
                      <label
                        htmlFor="create-label"
                        className="mb-1 block text-xs md:text-sm font-semibold text-slate-700 dark:text-slate-300"
                      >
                        Student / Group Label (optional)
                      </label>
                      <input
                        id="create-label"
                        type="text"
                        maxLength={60}
                        value={label}
                        onChange={(e) => setLabel(e.target.value)}
                        placeholder="e.g. Yacine or 3AS-Sci"
                        className="min-h-10 w-full rounded-lg border border-slate-300 bg-slate-50 px-3 text-base md:text-[15px] text-[#0F172A] focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:bg-slate-950"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label
                          htmlFor="create-quota"
                          className="mb-1 block text-xs md:text-sm font-semibold text-slate-700 dark:text-slate-300"
                        >
                          Quota
                        </label>
                        <select
                          id="create-quota"
                          value={maxEvalOption}
                          onChange={(e) => setMaxEvalOption(e.target.value)}
                          className="min-h-10 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-base md:text-[15px] font-semibold text-[#0F172A] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                        >
                          <option value="10">10 evals</option>
                          <option value="25">25 evals</option>
                          <option value="50">50 evals</option>
                          <option value="100">100 evals</option>
                          <option value="unlimited">Unlimited</option>
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="create-days"
                          className="mb-1 block text-xs md:text-sm font-semibold text-slate-700 dark:text-slate-300"
                        >
                          Expires In
                        </label>
                        <select
                          id="create-days"
                          value={daysValid}
                          onChange={(e) => setDaysValid(Number(e.target.value))}
                          className="min-h-10 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-base md:text-[15px] font-semibold text-[#0F172A] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                        >
                          <option value={7}>7 days</option>
                          <option value={14}>14 days</option>
                          <option value={30}>30 days</option>
                          <option value={60}>60 days</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="create-count"
                        className="mb-1 block text-xs md:text-sm font-semibold text-slate-700 dark:text-slate-300"
                      >
                        How Many Keys?
                      </label>
                      <select
                        id="create-count"
                        value={count}
                        onChange={(e) => setCount(Number(e.target.value))}
                        className="min-h-10 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-base md:text-[15px] font-semibold text-[#0F172A] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                      >
                        <option value={1}>1 key (Single student)</option>
                        <option value={5}>5 keys (Small group)</option>
                        <option value={10}>10 keys (Class batch)</option>
                        <option value={20}>20 keys (Large batch)</option>
                      </select>
                    </div>

                    {count === 1 && (
                      <>
                        <div>
                          <label
                            htmlFor="create-student-email"
                            className="mb-1 block text-xs md:text-sm font-semibold text-slate-700 dark:text-slate-300"
                          >
                            Student Email (optional — locks &amp; invites)
                          </label>
                          <input
                            id="create-student-email"
                            type="email"
                            maxLength={160}
                            value={studentEmail}
                            onChange={(e) => setStudentEmail(e.target.value)}
                            placeholder="student@gmail.com"
                            className="min-h-10 w-full rounded-lg border border-slate-300 bg-slate-50 px-3 text-base md:text-[15px] text-[#0F172A] focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:bg-slate-950"
                          />
                          {studentEmail.trim() && (
                            <label className="mt-2 flex items-center gap-2 text-xs md:text-sm text-slate-600 cursor-pointer dark:text-slate-300">
                              <input
                                type="checkbox"
                                checked={sendEmail}
                                onChange={(e) => setSendEmail(e.target.checked)}
                                className="h-4 w-4 accent-[#0A382C] dark:accent-emerald-500"
                              />
                              <span>Email key &amp; activation link right away</span>
                            </label>
                          )}
                        </div>

                        <div>
                          <label
                            htmlFor="create-custom-code"
                            className="mb-1 block text-xs md:text-sm font-semibold text-slate-700 dark:text-slate-300"
                          >
                            Custom Key (optional)
                          </label>
                          <input
                            id="create-custom-code"
                            type="text"
                            maxLength={24}
                            value={customCode}
                            onChange={(e) =>
                              setCustomCode(
                                e.target.value.toUpperCase().replace(/[^A-Z0-9-]/g, "")
                              )
                            }
                            placeholder="Leave blank for auto (e.g. BAC-7K9M)"
                            className="min-h-10 w-full rounded-lg border border-slate-300 bg-slate-50 px-3 font-mono text-base md:text-[15px] font-semibold uppercase text-[#0F172A] focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:bg-slate-950"
                          />
                        </div>
                      </>
                    )}

                    <Button
                      type="submit"
                      size="lg"
                      className="w-full"
                      disabled={isCreating}
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                      <span>
                        {isCreating
                          ? "Generating..."
                          : count === 1
                            ? "Generate Trial Key"
                            : `Generate ${count} Trial Keys`}
                      </span>
                    </Button>
                  </form>

                  {lastCreatedBatch.length > 0 && (
                    <div className="space-y-2 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 dark:border-emerald-800/70 dark:bg-emerald-950/40">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-900 dark:text-emerald-300">
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          Just Created ({lastCreatedBatch.length})
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            void copyText(
                              lastCreatedBatch
                                .map((t) => `${t.code} -> ${getInviteUrl(t.code)}`)
                                .join("\n"),
                              "Copied all new invite links!"
                            )
                          }
                          className="text-xs font-bold text-[#0A382C] hover:underline cursor-pointer dark:text-emerald-400"
                        >
                          Copy All Links
                        </button>
                      </div>
                      <div className="space-y-1.5">
                        {lastCreatedBatch.map((t) => (
                          <div
                            key={t.code}
                            className="flex items-center justify-between rounded-lg border border-emerald-200 bg-white px-2.5 py-1.5 text-xs dark:border-emerald-800/60 dark:bg-slate-900"
                          >
                            <span className="font-bold text-[#0F172A] dark:text-slate-100">
                              {t.code}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                void copyText(
                                  getInviteMessage(t),
                                  `Copied ready-to-send invite for ${t.code}`
                                )
                              }
                              className="inline-flex items-center gap-1 font-semibold text-emerald-700 hover:underline cursor-pointer dark:text-emerald-400"
                            >
                              <MessageSquareShare className="h-3 w-3" aria-hidden="true" />
                              Copy Invite
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Right: Trial Keys List */}
              <Card className="lg:col-span-8">
                <CardHeader className="border-b border-slate-100 pb-3 dark:border-slate-800">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <CardTitle>All Trial Keys ({filteredTrials.length})</CardTitle>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={isLoadingTrials}
                      onClick={() => void fetchTrials()}
                    >
                      <RefreshCw
                        className={`h-3.5 w-3.5 ${isLoadingTrials ? "animate-spin" : ""}`}
                        aria-hidden="true"
                      />
                      <span>Refresh</span>
                    </Button>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <div className="relative flex-1 min-w-[180px]">
                      <Search
                        className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400 dark:text-slate-500"
                        aria-hidden="true"
                      />
                      <input
                        type="search"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search by key, label, or student email..."
                        aria-label="Search trial keys"
                        className="min-h-10 w-full rounded-lg border border-slate-200 bg-slate-50 pr-3 pl-8 text-sm text-[#0F172A] focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:bg-slate-950"
                      />
                    </div>

                    <div
                      role="group"
                      aria-label="Filter keys by status"
                      className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs md:text-sm font-semibold dark:border-slate-700 dark:bg-slate-800"
                    >
                      {(["all", "unused", "bound"] as const).map((tab) => (
                        <button
                          key={tab}
                          type="button"
                          aria-pressed={statusFilter === tab}
                          onClick={() => setStatusFilter(tab)}
                          className={`rounded-md px-2.5 py-1 capitalize transition-colors cursor-pointer ${
                            statusFilter === tab
                              ? "bg-white text-[#0A382C] shadow-2xs dark:bg-slate-900 dark:text-emerald-400"
                              : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-slate-100"
                          }`}
                        >
                          {tab === "bound" ? "Activated" : tab}
                        </button>
                      ))}
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="p-0">
                  {isLoadingTrials && trials.length === 0 ? (
                    <p className="p-6 text-center text-sm text-slate-500 dark:text-slate-400">
                      Loading trial keys...
                    </p>
                  ) : filteredTrials.length === 0 ? (
                    <p className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
                      No trial keys match your filter.
                    </p>
                  ) : (
                    <div className="divide-y divide-slate-100 dark:divide-slate-800">
                      {filteredTrials.map((t) => (
                        <div
                          key={t.code}
                          className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-5 hover:bg-slate-50/60 dark:hover:bg-slate-800/40"
                        >
                          <div className="min-w-0 space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-mono text-sm font-bold text-[#0F172A] dark:text-slate-100">
                                {t.code}
                              </span>
                              {t.label && (
                                <Badge variant="outline">{t.label}</Badge>
                              )}
                              {t.boundEmail && t.activatedAt ? (
                                <Badge variant="indigo">
                                  Active: {t.boundEmail}
                                </Badge>
                              ) : t.boundEmail ? (
                                <Badge variant="amber">
                                  Invited: {t.boundEmail}
                                </Badge>
                              ) : (
                                <Badge variant="emerald">Unused</Badge>
                              )}
                            </div>
                            <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400">
                              Usage:{" "}
                              <span className="font-semibold text-slate-700 dark:text-slate-200">
                                {t.usedEvaluations} /{" "}
                                {t.maxEvaluations === null
                                  ? "Unlimited"
                                  : t.maxEvaluations}
                              </span>{" "}
                              · Expires{" "}
                              {new Date(t.expiresAt).toLocaleDateString()}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => openEditModal(t)}
                              title="Edit student info, quota, or expiry"
                            >
                              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Edit</span>
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() =>
                                void copyText(t.code, `Copied ${t.code}`)
                              }
                            >
                              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Key</span>
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() =>
                                void copyText(
                                  getInviteUrl(t.code, t.boundEmail),
                                  `Copied link for ${t.code}`
                                )
                              }
                            >
                              <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Link</span>
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() =>
                                void copyText(
                                  getInviteMessage(t),
                                  `Copied message for ${t.code}`
                                )
                              }
                              title="Copy ready-to-send WhatsApp/Telegram message"
                            >
                              <MessageSquareShare
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                              <span>Message</span>
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => void handleRevoke(t.code)}
                              aria-label={`Revoke ${t.code}`}
                              className="text-rose-600 hover:bg-rose-50 hover:text-rose-700 dark:text-rose-400 dark:hover:bg-rose-950/50 dark:hover:text-rose-300"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </main>

      <dialog
        ref={editDialogRef}
        aria-labelledby="edit-trial-title"
        {...({ closedby: "any" } as Record<string, string>)}
        className="m-auto max-h-[90dvh] w-[min(94vw,30rem)] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-0 shadow-xl dark:border-slate-700 dark:bg-slate-900"
      >
        <form onSubmit={handleSaveEdit} className="p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h1
                id="edit-trial-title"
                className="text-base font-bold text-[#0F172A] dark:text-slate-100"
              >
                Modify Student / Trial Info
              </h1>
              <p className="mt-0.5 font-mono text-xs font-semibold text-[#0A382C] dark:text-emerald-400">
                {editingTrial?.code}
              </p>
            </div>
            <button
              type="button"
              onClick={() => editDialogRef.current?.close()}
              aria-label="Close modal"
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-4 space-y-3.5">
            <div>
              <label
                htmlFor="edit-student-label"
                className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Student / Group Label
              </label>
              <input
                id="edit-student-label"
                type="text"
                maxLength={60}
                autoFocus
                value={editLabel}
                onChange={(e) => setEditLabel(e.target.value)}
                placeholder="e.g. Yacine or 3AS-Sci"
                className="min-h-11 sm:min-h-10 w-full rounded-lg border border-slate-300 bg-slate-50 px-3 text-base sm:text-sm text-[#0F172A] focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:bg-slate-950"
              />
            </div>

            <div>
              <label
                htmlFor="edit-student-email"
                className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Student Email (leave blank to unbind)
              </label>
              <input
                id="edit-student-email"
                type="email"
                maxLength={160}
                value={editEmail}
                onChange={(e) => setEditEmail(e.target.value)}
                placeholder="student@gmail.com"
                className="min-h-11 sm:min-h-10 w-full rounded-lg border border-slate-300 bg-slate-50 px-3 text-base sm:text-sm text-[#0F172A] focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:bg-slate-950"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="edit-quota"
                  className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Evaluations Quota
                </label>
                <select
                  id="edit-quota"
                  value={
                    ["10", "25", "50", "100", "unlimited"].includes(editQuota)
                      ? editQuota
                      : "custom"
                  }
                  onChange={(e) => {
                    if (e.target.value !== "custom") {
                      setEditQuota(e.target.value);
                    }
                  }}
                  className="min-h-11 sm:min-h-10 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-base sm:text-sm font-semibold text-[#0F172A] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                >
                  <option value="10">10 evals</option>
                  <option value="25">25 evals</option>
                  <option value="50">50 evals</option>
                  <option value="100">100 evals</option>
                  <option value="unlimited">Unlimited</option>
                  {!["10", "25", "50", "100", "unlimited"].includes(
                    editQuota
                  ) && <option value="custom">Custom ({editQuota})</option>}
                </select>
              </div>

              <div>
                <label
                  htmlFor="edit-expiry"
                  className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Expiration Date
                </label>
                <input
                  id="edit-expiry"
                  type="date"
                  required
                  value={editExpiryDate}
                  onChange={(e) => setEditExpiryDate(e.target.value)}
                  className="min-h-11 sm:min-h-10 w-full rounded-lg border border-slate-300 bg-slate-50 px-2.5 text-base sm:text-sm text-[#0F172A] focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:bg-slate-950"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                Quick extend:
              </span>
              {[7, 14, 30].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => extendEditExpiry(d)}
                  className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                >
                  +{d} days
                </button>
              ))}
            </div>

            <label className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700 cursor-pointer dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
              <input
                type="checkbox"
                checked={editResetUsage}
                onChange={(e) => setEditResetUsage(e.target.checked)}
                className="h-4 w-4 accent-[#0A382C] dark:accent-emerald-500"
              />
              <span>
                Reset used count to 0 (currently{" "}
                <strong>{editingTrial?.usedEvaluations ?? 0}</strong> used)
              </span>
            </label>
          </div>

          <div className="mt-5 flex justify-end gap-2">
            <Button
              variant="outline"
              onClick={() => editDialogRef.current?.close()}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSavingEdit}>
              {isSavingEdit ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </form>
      </dialog>
    </div>
  );
}
