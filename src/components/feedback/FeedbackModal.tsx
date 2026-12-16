"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  Clock,
  Mail,
  MessageSquarePlus,
  MessageSquareReply,
  Reply,
  Send,
  Star,
  X,
} from "lucide-react";
import { toast } from "sonner";
import type { FeedbackCategory, UserFeedbackItem } from "@/lib/feedback";
import type { StudyBranch, StudyYear } from "@/schemas/evaluation";
import { formatMessage, useLocale } from "@/components/providers/LocaleContext";
import { Button } from "@/components/ui/button";

interface FeedbackModalProps {
  studyYear: StudyYear;
  studyBranch: StudyBranch;
  variant?: "icon" | "footer";
  trialEmail?: string | null;
  unreadRepliesCount?: number;
  onRepliesRead?: () => void;
}

const CATEGORIES: FeedbackCategory[] = ["suggestion", "bug", "praise", "other"];

export function FeedbackModal({
  studyYear,
  studyBranch,
  variant = "icon",
  trialEmail = null,
  unreadRepliesCount = 0,
  onRepliesRead,
}: FeedbackModalProps) {
  const { locale, messages } = useLocale();
  const { userFeedback: uf } = messages;
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  const [activeTab, setActiveTab] = useState<"send" | "replies">("send");
  const [category, setCategory] = useState<FeedbackCategory>("suggestion");
  const [rating, setRating] = useState<number>(0);
  const [message, setMessage] = useState("");
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [loggedInEmail, setLoggedInEmail] = useState<string | null>(trialEmail);
  const [myFeedback, setMyFeedback] = useState<UserFeedbackItem[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [modalUnreadCount, setModalUnreadCount] = useState(unreadRepliesCount);
  const [replyingToId, setReplyingToId] = useState<string | null>(null);
  const [replyDraft, setReplyDraft] = useState("");
  const [isSendingReply, setIsSendingReply] = useState(false);

  useEffect(() => {
    setLoggedInEmail(trialEmail);
  }, [trialEmail]);

  useEffect(() => {
    setModalUnreadCount(unreadRepliesCount);
  }, [unreadRepliesCount]);

  // Light-dismiss fallback for browsers without native <dialog closedby="any">
  useEffect(() => {
    const dialog = dialogRef.current;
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

  const markRepliesAsRead = useCallback(async () => {
    try {
      await fetch("/api/feedback", { method: "PATCH" });
      setMyFeedback((prev) =>
        prev.map((item) => ({
          ...item,
          replies: item.replies?.map((r) => ({ ...r, readByStudent: true })),
        }))
      );
      setModalUnreadCount(0);
      onRepliesRead?.();
    } catch {
      // Ignore background mark-read failure
    }
  }, [onRepliesRead]);

  const loadStudentFeedback = useCallback(async () => {
    setIsLoadingHistory(true);
    try {
      const res = await fetch("/api/feedback");
      if (!res.ok) return;
      const data = (await res.json()) as {
        items?: UserFeedbackItem[];
        unreadRepliesCount?: number;
        loggedInEmail?: string | null;
      };
      setLoggedInEmail(data.loggedInEmail ?? null);
      setMyFeedback(data.items ?? []);
      const unread = data.unreadRepliesCount ?? 0;
      setModalUnreadCount(unread);
      if (unread > 0) {
        setActiveTab("replies");
        void markRepliesAsRead();
      }
    } catch {
      // Ignore network error when opening modal
    } finally {
      setIsLoadingHistory(false);
    }
  }, [markRepliesAsRead]);

  const openModal = () => {
    setActiveTab(modalUnreadCount > 0 ? "replies" : "send");
    setReplyingToId(null);
    setReplyDraft("");
    dialogRef.current?.showModal();
    void loadStudentFeedback();
  };

  const handleSendStudentReply = async (id: string) => {
    const cleaned = replyDraft.trim();
    if (cleaned.length < 2) {
      toast.error(uf.replyMinLengthHint);
      return;
    }

    setIsSendingReply(true);
    try {
      const res = await fetch("/api/feedback", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, message: cleaned }),
      });

      const data = (await res.json().catch(() => null)) as {
        ok?: boolean;
        item?: UserFeedbackItem;
        error?: string;
      } | null;

      if (!res.ok || !data?.ok || !data.item) {
        toast.error(data?.error || uf.replyErrorToast);
        return;
      }

      setMyFeedback((prev) =>
        prev.map((entry) => (entry.id === data.item!.id ? data.item! : entry))
      );
      setReplyingToId(null);
      setReplyDraft("");
      toast.success(uf.replySuccessToast);
    } catch {
      toast.error(uf.networkErrorToast);
    } finally {
      setIsSendingReply(false);
    }
  };

  const closeModal = () => {
    dialogRef.current?.close();
  };

  const handleSelectTab = (tab: "send" | "replies") => {
    setActiveTab(tab);
    if (tab === "replies" && modalUnreadCount > 0) {
      void markRepliesAsRead();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = message.trim();
    if (cleaned.length < 5) {
      toast.error(uf.minLengthHint);
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category,
          rating: rating > 0 ? rating : undefined,
          message: cleaned,
          name: name.trim() || undefined,
          contact: loggedInEmail ? undefined : contact.trim() || undefined,
          studyYear,
          studyBranch,
          locale,
        }),
      });

      const data = (await res.json().catch(() => null)) as {
        ok?: boolean;
        error?: string;
        item?: UserFeedbackItem;
      } | null;

      if (!res.ok || !data?.ok) {
        toast.error(data?.error || uf.errorToast);
        return;
      }

      if (data.item && loggedInEmail) {
        setMyFeedback((prev) => [data.item!, ...prev]);
      }

      setMessage("");
      setRating(0);
      closeModal();
      toast.success(uf.successToast);
    } catch {
      toast.error(uf.networkErrorToast);
    } finally {
      setIsSubmitting(false);
    }
  };

  const badgeUnread = Math.max(unreadRepliesCount, modalUnreadCount);
  const showTabs = Boolean(loggedInEmail) && (myFeedback.length > 0 || badgeUnread > 0);

  return (
    <>
      {variant === "icon" ? (
        <button
          type="button"
          onClick={openModal}
          aria-label={
            badgeUnread > 0
              ? `${uf.navButtonLabel} (${formatMessage(uf.unreadRepliesAria, { count: badgeUnread })})`
              : uf.navButtonLabel
          }
          title={uf.navButtonTitle}
          className="relative inline-flex min-h-10 min-w-10 shrink-0 items-center justify-center rounded-xl sm:rounded-lg border border-slate-200 bg-white px-2.5 text-slate-600 transition-colors hover:bg-slate-50 hover:text-[#0A382C] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-emerald-300 cursor-pointer"
        >
          <MessageSquarePlus className="h-4 w-4" aria-hidden="true" />
          {badgeUnread > 0 && (
            <span className="absolute -top-1 -right-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#0A382C] px-1 text-[10px] font-bold leading-none text-white dark:bg-emerald-500 dark:text-slate-950">
              {badgeUnread}
            </span>
          )}
        </button>
      ) : (
        <Button variant="outline" size="sm" onClick={openModal}>
          <MessageSquarePlus className="h-4 w-4" aria-hidden="true" />
          <span>{uf.footerButton}</span>
          {badgeUnread > 0 && (
            <span className="rounded-full bg-[#0A382C] px-1.5 py-0.5 text-[10px] font-bold leading-none text-white dark:bg-emerald-500 dark:text-slate-950">
              {badgeUnread}
            </span>
          )}
        </Button>
      )}

      <dialog
        ref={dialogRef}
        aria-labelledby="feedback-modal-title"
        {...({ closedby: "any" } as Record<string, string>)}
        className="m-auto max-h-[90dvh] w-[min(94vw,34rem)] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-0 shadow-xl dark:border-slate-700 dark:bg-slate-900"
      >
        <div className="p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h1
                id="feedback-modal-title"
                className="text-base font-bold text-[#0F172A] dark:text-slate-100"
              >
                {uf.modalTitle}
              </h1>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                {uf.modalSubtitle}
              </p>
            </div>
            <button
              type="button"
              onClick={closeModal}
              aria-label={uf.closeModalAria}
              className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {showTabs && (
            <div
              role="tablist"
              className="mt-4 grid grid-cols-2 gap-1.5 rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-slate-700 dark:bg-slate-800/80"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "send"}
                onClick={() => handleSelectTab("send")}
                className={`min-h-9 rounded-lg px-3 text-xs md:text-sm font-semibold transition-colors cursor-pointer ${
                  activeTab === "send"
                    ? "bg-white text-[#0A382C] shadow-2xs dark:bg-slate-900 dark:text-emerald-300"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
                }`}
              >
                {uf.tabSend}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "replies"}
                onClick={() => handleSelectTab("replies")}
                className={`inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg px-3 text-xs md:text-sm font-semibold transition-colors cursor-pointer ${
                  activeTab === "replies"
                    ? "bg-white text-[#0A382C] shadow-2xs dark:bg-slate-900 dark:text-emerald-300"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
                }`}
              >
                <span>{uf.tabMyReplies}</span>
                {badgeUnread > 0 && (
                  <span className="rounded-full bg-[#0A382C] px-1.5 py-0.5 text-[10px] font-bold leading-none text-white dark:bg-emerald-500 dark:text-slate-950">
                    {badgeUnread}
                  </span>
                )}
              </button>
            </div>
          )}

          {activeTab === "replies" && loggedInEmail ? (
            <div className="mt-4 space-y-3">
              {isLoadingHistory ? (
                <p className="py-6 text-center text-sm text-slate-500 dark:text-slate-400">
                  ...
                </p>
              ) : myFeedback.length === 0 ? (
                <p className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
                  {uf.noRepliesYet}
                </p>
              ) : (
                <div className="max-h-[52dvh] space-y-3 overflow-y-auto pr-1">
                  {myFeedback.map((item) => {
                    const replies = item.replies ?? [];
                    return (
                      <div
                        key={item.id}
                        className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-sm dark:border-slate-700 dark:bg-slate-800/50"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                          <span className="font-semibold text-slate-700 dark:text-slate-200">
                            {uf.categories[item.category]}
                          </span>
                          <span>
                            {new Date(item.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <p
                          dir="auto"
                          className="mt-1.5 whitespace-pre-wrap text-sm text-[#0F172A] dark:text-slate-100"
                        >
                          {item.message}
                        </p>

                        {replies.length === 0 ? (
                          <div className="mt-2.5 inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{uf.waitingReply}</span>
                          </div>
                        ) : (
                          <div className="mt-3 space-y-2 border-t border-slate-200 pt-2.5 dark:border-slate-700">
                            {replies.map((reply) => {
                              const isStudent = reply.sender === "student";
                              return (
                                <div
                                  key={reply.id}
                                  className={`rounded-lg border p-2.5 ${
                                    isStudent
                                      ? "border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900/80"
                                      : "border-emerald-200 bg-emerald-50/90 dark:border-emerald-800/70 dark:bg-emerald-950/50"
                                  }`}
                                >
                                  <div className="flex items-center justify-between gap-2 text-xs">
                                    <span
                                      className={`inline-flex items-center gap-1 font-semibold ${
                                        isStudent
                                          ? "text-slate-700 dark:text-slate-200"
                                          : "text-[#0A382C] dark:text-emerald-300"
                                      }`}
                                    >
                                      {isStudent ? (
                                        <Reply
                                          className="h-3.5 w-3.5"
                                          aria-hidden="true"
                                        />
                                      ) : (
                                        <MessageSquareReply
                                          className="h-3.5 w-3.5"
                                          aria-hidden="true"
                                        />
                                      )}
                                      {isStudent
                                        ? uf.studentReplyLabel
                                        : uf.teacherReplyLabel}
                                    </span>
                                    <span
                                      className={`text-[11px] ${
                                        isStudent
                                          ? "text-slate-500 dark:text-slate-400"
                                          : "text-emerald-800/80 dark:text-emerald-300/80"
                                      }`}
                                    >
                                      {new Date(reply.repliedAt).toLocaleString()}
                                    </span>
                                  </div>
                                  <p
                                    dir="auto"
                                    className={`mt-1 whitespace-pre-wrap text-sm leading-relaxed ${
                                      isStudent
                                        ? "text-[#0F172A] dark:text-slate-100"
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

                        <div className="mt-3 border-t border-slate-200/80 pt-2.5 dark:border-slate-700/80">
                          {replyingToId === item.id ? (
                            <div className="space-y-2">
                              <textarea
                                dir="auto"
                                rows={3}
                                maxLength={1500}
                                autoFocus
                                value={replyDraft}
                                onChange={(e) => setReplyDraft(e.target.value)}
                                placeholder={uf.replyPlaceholder}
                                className="w-full rounded-xl border border-slate-300 bg-white p-2.5 text-sm text-[#0F172A] dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
                              />
                              <div className="flex justify-end gap-2">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  disabled={isSendingReply}
                                  onClick={() => {
                                    setReplyingToId(null);
                                    setReplyDraft("");
                                  }}
                                >
                                  {uf.cancel}
                                </Button>
                                <Button
                                  size="sm"
                                  disabled={
                                    isSendingReply ||
                                    replyDraft.trim().length < 2
                                  }
                                  onClick={() =>
                                    void handleSendStudentReply(item.id)
                                  }
                                >
                                  <Send
                                    className="h-3.5 w-3.5"
                                    aria-hidden="true"
                                  />
                                  <span>
                                    {isSendingReply
                                      ? uf.sendingReply
                                      : uf.sendReply}
                                  </span>
                                </Button>
                              </div>
                            </div>
                          ) : (
                            <div className="flex justify-end">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  setReplyingToId(item.id);
                                  setReplyDraft("");
                                }}
                                className="h-8 gap-1.5 px-3 text-xs"
                              >
                                <Reply
                                  className="h-3.5 w-3.5"
                                  aria-hidden="true"
                                />
                                <span>{uf.replyButton}</span>
                              </Button>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="flex justify-end pt-1">
                <Button variant="outline" onClick={closeModal}>
                  {uf.cancel}
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              {loggedInEmail && (
                <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-900 dark:border-emerald-800/70 dark:bg-emerald-950/40 dark:text-emerald-200">
                  <CheckCircle2
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700 dark:text-emerald-400"
                    aria-hidden="true"
                  />
                  <span>
                    {formatMessage(uf.signedInReplyNote, { email: loggedInEmail })}
                  </span>
                </div>
              )}

              {/* Optional 1-5 Star Rating */}
              <div>
                <p className="mb-1.5 text-xs md:text-sm font-semibold text-slate-700 dark:text-slate-300">
                  {uf.ratingLabel}{" "}
                  <span className="font-normal text-slate-500 dark:text-slate-400">
                    {uf.ratingOptional}
                  </span>
                </p>
                <div
                  className="flex items-center gap-1.5"
                  role="group"
                  aria-label={uf.ratingLabel}
                >
                  {[1, 2, 3, 4, 5].map((star) => {
                    const active = star <= rating;
                    return (
                      <button
                        key={star}
                        type="button"
                        aria-pressed={rating === star}
                        aria-label={formatMessage(uf.starAria, { star })}
                        onClick={() =>
                          setRating((prev) => (prev === star ? 0 : star))
                        }
                        className={`inline-flex min-h-10 min-w-10 items-center justify-center rounded-xl border transition-colors cursor-pointer ${
                          active
                            ? "border-amber-300 bg-amber-50 text-amber-500 dark:border-amber-700/70 dark:bg-amber-950/50 dark:text-amber-400"
                            : "border-slate-200 bg-slate-50 text-slate-400 hover:text-amber-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-500 dark:hover:text-amber-400"
                        }`}
                      >
                        <Star
                          className={`h-4 w-4 ${active ? "fill-current" : ""}`}
                          aria-hidden="true"
                        />
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Category */}
              <div>
                <p className="mb-1.5 text-xs md:text-sm font-semibold text-slate-700 dark:text-slate-300">
                  {uf.categoryLabel}
                </p>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {CATEGORIES.map((cat) => {
                    const selected = category === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => setCategory(cat)}
                        className={`min-h-10 rounded-xl border px-2.5 text-xs md:text-sm font-semibold transition-colors cursor-pointer ${
                          selected
                            ? "border-[#0A382C] bg-[#0A382C] text-white dark:border-emerald-500 dark:bg-emerald-600"
                            : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                        }`}
                      >
                        {uf.categories[cat]}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Message */}
              <div>
                <label
                  htmlFor={`feedback-message-${variant}`}
                  className="mb-1.5 block text-xs md:text-sm font-semibold text-slate-700 dark:text-slate-300"
                >
                  {uf.messageLabel}
                </label>
                <textarea
                  id={`feedback-message-${variant}`}
                  name="message"
                  dir="auto"
                  required
                  minLength={5}
                  maxLength={1500}
                  rows={4}
                  autoFocus
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={uf.messagePlaceholder}
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 p-3 text-base md:text-[15px] text-[#0F172A] focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:bg-slate-950"
                />
              </div>

              {/* Optional Name & Visitor Email */}
              <div
                className={`grid grid-cols-1 gap-3 ${loggedInEmail ? "" : "sm:grid-cols-2"}`}
              >
                <div className="flex flex-col">
                  <label
                    htmlFor={`feedback-name-${variant}`}
                    className="mb-1.5 block text-xs md:text-sm font-semibold text-slate-700 dark:text-slate-300"
                  >
                    {uf.nameLabel}{" "}
                    <span className="font-normal text-slate-500 dark:text-slate-400">
                      {uf.optionalHint}
                    </span>
                  </label>
                  <input
                    id={`feedback-name-${variant}`}
                    name="name"
                    type="text"
                    maxLength={80}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={uf.namePlaceholder}
                    className="mt-auto min-h-10 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 text-base md:text-[15px] text-[#0F172A] focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:bg-slate-950"
                  />
                </div>

                {!loggedInEmail && (
                  <div className="flex flex-col">
                    <label
                      htmlFor={`feedback-contact-${variant}`}
                      className="mb-1.5 block text-xs md:text-sm font-semibold text-slate-700 dark:text-slate-300"
                    >
                      {uf.contactLabel}{" "}
                      <span className="font-normal text-slate-500 dark:text-slate-400">
                        {uf.optionalHint}
                      </span>
                    </label>
                    <input
                      id={`feedback-contact-${variant}`}
                      name="contact"
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      dir="ltr"
                      maxLength={120}
                      value={contact}
                      onChange={(e) => setContact(e.target.value)}
                      placeholder={uf.contactPlaceholder}
                      className="mt-auto min-h-10 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 text-base md:text-[15px] text-[#0F172A] focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:bg-slate-950"
                    />
                  </div>
                )}
              </div>

              {!loggedInEmail && (
                <p className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                  <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{uf.visitorEmailHint}</span>
                </p>
              )}

              <div className="mt-5 flex justify-end gap-2">
                <Button variant="outline" onClick={closeModal}>
                  {uf.cancel}
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmitting || message.trim().length < 5}
                >
                  {isSubmitting ? uf.submitting : uf.submit}
                </Button>
              </div>
            </form>
          )}
        </div>
      </dialog>
    </>
  );
}
