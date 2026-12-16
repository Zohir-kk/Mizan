"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  BookOpenCheck,
  Globe,
  Languages,
  LogOut,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import {
  BRANCH_RUBRIC_CONFIG,
  VALID_BRANCHES_BY_YEAR,
  type StudyBranch,
  type StudyYear,
} from "@/schemas/evaluation";
import {
  getLocalizedBranchLabel,
  useLocale,
} from "@/components/providers/LocaleContext";
import {
  TrialKeyModal,
  type ActiveTrialInfo,
} from "@/components/layout/TrialKeyModal";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { OnboardingTutorial } from "@/components/layout/OnboardingTutorial";
import { FeedbackModal } from "@/components/feedback/FeedbackModal";

interface NavbarProps {
  studyYear: StudyYear;
  onYearChange: (year: StudyYear) => void;
  studyBranch: StudyBranch;
  onBranchChange: (branch: StudyBranch) => void;
  showDarja: boolean;
  onToggleDarja: () => void;
  onTrySample?: () => void;
  trialRefreshSignal?: number;
}

const YEARS: StudyYear[] = ["1AS", "2AS", "3AS"];

export function Navbar({
  studyYear,
  onYearChange,
  studyBranch,
  onBranchChange,
  showDarja,
  onToggleDarja,
  onTrySample,
  trialRefreshSignal = 0,
}: NavbarProps) {
  const { locale, messages } = useLocale();
  const { navbar } = messages;
  const validBranches = VALID_BRANCHES_BY_YEAR[studyYear];

  const [isUnlimited, setIsUnlimited] = useState(false);
  const [unreadAlerts, setUnreadAlerts] = useState(0);
  const [unreadReplies, setUnreadReplies] = useState(0);
  const [activeTrial, setActiveTrial] = useState<ActiveTrialInfo | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetch("/api/admin")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { isUnlimited?: boolean } | null) => {
        if (!data) return;
        setIsUnlimited(Boolean(data.isUnlimited));
        if (data.isUnlimited) {
          Promise.all([
            fetch("/api/admin/notifications")
              .then((r) => (r.ok ? r.json() : null))
              .catch(() => null),
            fetch("/api/admin/feedback")
              .then((r) => (r.ok ? r.json() : null))
              .catch(() => null),
          ])
            .then(
              ([n, fb]: [
                { unreadCount?: number } | null,
                { unreadCount?: number } | null,
              ]) => {
                const totalUnread =
                  (typeof n?.unreadCount === "number" ? n.unreadCount : 0) +
                  (typeof fb?.unreadCount === "number" ? fb.unreadCount : 0);
                setUnreadAlerts(totalUnread);
              }
            )
            .catch(() => {});
        }
      })
      .catch(() => {
        // Ignore network error on initial check
      });
  }, []);

  useEffect(() => {
    fetch("/api/trial")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { active?: boolean; trial?: ActiveTrialInfo } | null) => {
        if (data?.active && data.trial) {
          setActiveTrial(data.trial);
        } else {
          setActiveTrial(null);
        }
      })
      .catch(() => {
        // Ignore network error
      });
  }, [trialRefreshSignal]);

  useEffect(() => {
    if (!activeTrial?.email) {
      setUnreadReplies(0);
      return;
    }
    fetch("/api/feedback")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { unreadRepliesCount?: number } | null) => {
        setUnreadReplies(
          typeof data?.unreadRepliesCount === "number"
            ? data.unreadRepliesCount
            : 0
        );
      })
      .catch(() => {
        // Ignore network error
      });
  }, [activeTrial?.email]);

  const handleLock = async () => {
    setIsSubmitting(true);
    try {
      await fetch("/api/admin", { method: "DELETE" });
      setIsUnlimited(false);
      setUnreadAlerts(0);
      toast.info(navbar.logOffSuccess);
    } catch {
      toast.error(navbar.logOffError);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <header className="border-b border-slate-200/90 bg-white pt-[env(safe-area-inset-top,0px)] shadow-[0_1px_3px_rgba(15,23,42,0.06)] dark:border-slate-800 dark:bg-slate-900 dark:shadow-none">
      <nav
        aria-label="Study calibration controls"
        className="mx-auto flex max-w-[86rem] flex-col gap-2.5 px-3.5 py-2.5 sm:px-6 sm:py-3 xl:flex-row xl:items-center xl:justify-between xl:gap-4"
      >
        <div className="flex min-w-0 shrink-0 items-center gap-2.5 sm:gap-3">
          <div className="flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl bg-[#0A382C] text-white shadow-xs dark:bg-emerald-600">
            <BookOpenCheck className="h-4.5 w-4.5 sm:h-5 sm:w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h1 className="whitespace-nowrap text-base font-bold tracking-tight text-[#0F172A] dark:text-slate-100 sm:text-lg">
              {locale === "ar" ? "كتبتي · Ktabti" : "Ktabti"}
            </h1>
            <p className="hidden sm:block whitespace-nowrap text-xs text-slate-600 dark:text-slate-400">
              {navbar.subtitle}
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between lg:gap-3 xl:justify-end">
          <div className="grid grid-cols-[6.75rem_1fr] gap-2 sm:flex sm:items-center sm:gap-2.5">
            <div className="flex min-w-0 shrink-0 items-center sm:gap-1.5">
              <label
                htmlFor="study-year-select"
                className="sr-only sm:not-sr-only whitespace-nowrap sm:text-xs md:text-sm sm:font-semibold sm:text-slate-600 dark:sm:text-slate-300"
              >
                {navbar.yearLabel}
              </label>
              <select
                id="study-year-select"
                aria-label={navbar.yearAriaLabel}
                value={studyYear}
                onChange={(e) => onYearChange(e.target.value as StudyYear)}
                className="min-h-10 w-full sm:w-auto rounded-xl sm:rounded-lg border border-slate-200 bg-white px-2 text-base sm:text-sm font-semibold text-[#0F172A] shadow-2xs hover:border-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:border-slate-600"
              >
                {YEARS.map((yr) => (
                  <option key={yr} value={yr}>
                    {yr === "3AS" ? navbar.year3asLabel : yr}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex min-w-0 flex-1 items-center sm:flex-initial sm:gap-1.5">
              <label
                htmlFor="study-branch-select"
                className="sr-only sm:not-sr-only whitespace-nowrap sm:text-xs md:text-sm sm:font-semibold sm:text-slate-600 dark:sm:text-slate-300"
              >
                {navbar.streamLabel}
              </label>
              <select
                id="study-branch-select"
                aria-label={navbar.streamAriaLabel}
                value={studyBranch}
                onChange={(e) => onBranchChange(e.target.value as StudyBranch)}
                className="min-h-10 w-full sm:w-auto sm:max-w-[215px] xl:max-w-[230px] rounded-xl sm:rounded-lg border border-slate-200 bg-white px-2.5 text-base sm:text-sm font-semibold text-[#0F172A] shadow-2xs hover:border-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:border-slate-600"
              >
                {validBranches.map((branch) => {
                  const cfg = BRANCH_RUBRIC_CONFIG[branch];
                  return (
                    <option key={branch} value={branch}>
                      {getLocalizedBranchLabel(messages, branch, studyYear)} ({cfg.maxTotal}{" "}
                      {navbar.pointsShort})
                    </option>
                  );
                })}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-1.5 sm:justify-end sm:gap-2">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-pressed={showDarja}
                onClick={onToggleDarja}
                title={`${navbar.darjaTitlePrefix}: ${showDarja ? navbar.on : navbar.off}`}
                className={`inline-flex min-h-10 shrink-0 whitespace-nowrap items-center justify-center gap-1.5 rounded-xl sm:rounded-lg border px-2.5 text-xs md:text-sm font-semibold transition-colors cursor-pointer ${showDarja
                  ? "border-[#0A382C] bg-[#0A382C]/5 text-[#0A382C] dark:border-emerald-500/70 dark:bg-emerald-950/60 dark:text-emerald-300"
                  : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                  }`}
              >
                <Languages className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="sm:hidden">
                  {showDarja ? navbar.darjaOnShort : navbar.darjaOffShort}
                </span>
                <span className="hidden sm:inline">
                  {navbar.darjaLabel}: {showDarja ? navbar.on : navbar.off}
                </span>
              </button>

              <Link
                href={locale === "ar" ? "/" : "/ar"}
                title={navbar.switchLangTitle}
                aria-label={navbar.switchLangTitle}
                className="inline-flex min-h-10 shrink-0 whitespace-nowrap items-center justify-center gap-1.5 rounded-xl sm:rounded-lg border border-slate-200 bg-white px-2.5 text-xs md:text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 hover:text-[#0A382C] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-emerald-300"
              >
                <Globe className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{navbar.switchLangLabel}</span>
              </Link>

              <ThemeToggle />
              <FeedbackModal
                studyYear={studyYear}
                studyBranch={studyBranch}
                variant="icon"
                trialEmail={activeTrial?.email ?? null}
                unreadRepliesCount={unreadReplies}
                onRepliesRead={() => setUnreadReplies(0)}
              />
              <OnboardingTutorial showDarja={showDarja} onTrySample={onTrySample} />
            </div>

            {!isUnlimited && (
              <TrialKeyModal
                trial={activeTrial}
                onTrialChanged={setActiveTrial}
              />
            )}

            {isUnlimited && (
              <div className="flex items-center gap-1.5">
                <Link
                  href="/admin"
                  className="inline-flex min-h-10 shrink-0 whitespace-nowrap items-center gap-1.5 rounded-xl sm:rounded-lg border border-emerald-300 bg-emerald-50 px-2.5 text-xs md:text-sm font-semibold text-emerald-800 hover:bg-emerald-100 dark:border-emerald-800/80 dark:bg-emerald-950/60 dark:text-emerald-300 dark:hover:bg-emerald-900/60"
                  title={navbar.adminTitle}
                >
                  <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
                  <span className="hidden sm:inline">{navbar.adminKeys}</span>
                  <span className="sm:hidden">{navbar.adminShort}</span>
                  {unreadAlerts > 0 && (
                    <span className="rounded-full bg-[#0A382C] px-1.5 py-0.5 text-[10px] font-bold leading-none text-white dark:bg-emerald-500 dark:text-slate-950">
                      {unreadAlerts}
                    </span>
                  )}
                </Link>
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={handleLock}
                  title={navbar.logOffTitle}
                  className="inline-flex min-h-10 shrink-0 whitespace-nowrap items-center gap-1.5 rounded-xl sm:rounded-lg border border-slate-200 bg-white px-2.5 text-xs md:text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <LogOut className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{navbar.logOff}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </nav>
    </header>
  );
}
