"use client";

import React, { useEffect, useState } from "react";
import { Show, useUser } from "@clerk/nextjs";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import {
  Calendar,
  Check,
  Clock,
  EyeOff,
  Footprints,
  Loader2,
  MapPin,
  Pencil,
  Shield,
  Timer,
  X,
} from "lucide-react";

type TimeLeft = {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isPast: boolean;
};

function calculateTimeLeft(dateStr: string, timeStr: string): TimeLeft {
  const safeTime = timeStr && /^\d{2}:\d{2}$/.test(timeStr) ? timeStr : "07:00";
  const target = new Date(`${dateStr}T${safeTime}:00`);
  const diff = target.getTime() - Date.now();

  if (Number.isNaN(diff) || diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: true };
  }

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);

  return { days, hours, minutes, seconds, isPast: false };
}

function formatHebrewDate(dateStr: string): string {
  const parts = dateStr.split("-");
  if (parts.length !== 3) return dateStr;
  return `${parts[2]}.${parts[1]}.${parts[0]}`;
}

/**
 * תגית סטטוס דינמית בראש ה-Hero המציגה את יעד המסע הבא מתוך Convex
 * (או ברירת מחדל כאשר הספירה לאחור מוסתרת).
 */
function LiveHeroStatusBadge() {
  const settings = useQuery(api.settings.getNextTripSettings, {});
  const text =
    settings && !settings.hideCountdown && settings.location
      ? `המסע הבא • ${settings.location}`
      : "פורטל מסע ניצן נירים • תוכנית המסעות";

  return (
    <span
      role="status"
      className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-secondary-container text-on-secondary-container"
    >
      <Footprints className="w-3.5 h-3.5 text-secondary shrink-0" />
      <span className="font-label text-label-sm">{text}</span>
    </span>
  );
}

export function HeroStatusBadge({
  isConvexReady,
}: {
  isConvexReady: boolean;
}) {
  if (!isConvexReady) {
    return (
      <span
        role="status"
        className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-secondary-container text-on-secondary-container"
      >
        <Footprints className="w-3.5 h-3.5 text-secondary shrink-0" />
        <span className="font-label text-label-sm">
          תוכנית המסעות
        </span>
      </span>
    );
  }

  return <LiveHeroStatusBadge />;
}

/**
 * תמונת ה-Hero מוצגת למבקרים שטרם התחברו (במובייל בראש הדף לפי design/new/html.htm,
 * ובדסקטופ מעל כרטיס ההתחברות לפי design/stitch_/_2/code.html).
 */
export function HeroSignedOutPhoto({
  isClerkReady,
  className = "",
}: {
  isClerkReady: boolean;
  className?: string;
}) {
  const figure = (
    <div
      className={`rounded-2xl overflow-hidden border border-outline-variant bg-surface-container ${className}`}
    >
      <img
        src="/images/hero-trek.jpg"
        alt="תלמידי מסע ניצן נירים צועדים יחד בשביל בשטח"
        fetchPriority="high"
        className="w-full aspect-video object-cover object-[50%_75%] block"
      />
    </div>
  );

  if (!isClerkReady) {
    return figure;
  }

  return <Show when="signed-out">{figure}</Show>;
}

function LiveNextTripCountdown({ isClerkReady }: { isClerkReady: boolean }) {
  const settings = useQuery(api.settings.getNextTripSettings, {});
  const updateSettings = useMutation(api.settings.updateNextTripSettings);

  return (
    <CountdownWithOptionalAdmin
      isClerkReady={isClerkReady}
      settings={settings}
      onSaveSettings={updateSettings}
    />
  );
}

function AdminCheckWrapper({
  children,
}: {
  children: (adminProps: {
    isAdmin: boolean;
    clerkId: string | null;
  }) => React.ReactNode;
}) {
  const { user, isLoaded } = useUser();
  const currentUser = useQuery(
    api.users.getUserByClerkId,
    isLoaded && user?.id ? { clerkId: user.id } : "skip"
  );

  const isAdmin = Boolean(isLoaded && user && currentUser?.role === "admin");
  return <>{children({ isAdmin, clerkId: user?.id ?? null })}</>;
}

function CountdownWithOptionalAdmin({
  isClerkReady,
  settings,
  onSaveSettings,
}: {
  isClerkReady: boolean;
  settings:
    | {
        date: string;
        time: string;
        location: string;
        hideCountdown: boolean;
      }
    | undefined;
  onSaveSettings: (args: {
    requesterClerkId: string;
    date: string;
    time: string;
    location: string;
    hideCountdown: boolean;
  }) => Promise<unknown>;
}) {
  if (!isClerkReady) {
    return (
      <CountdownPresentation
        settings={settings}
        isAdmin={false}
        clerkId={null}
        onSaveSettings={onSaveSettings}
      />
    );
  }

  return (
    <AdminCheckWrapper>
      {({ isAdmin, clerkId }) => (
        <CountdownPresentation
          settings={settings}
          isAdmin={isAdmin}
          clerkId={clerkId}
          onSaveSettings={onSaveSettings}
        />
      )}
    </AdminCheckWrapper>
  );
}

function CountdownPresentation({
  settings,
  isAdmin,
  clerkId,
  onSaveSettings,
}: {
  settings:
    | {
        date: string;
        time: string;
        location: string;
        hideCountdown: boolean;
      }
    | undefined;
  isAdmin: boolean;
  clerkId: string | null;
  onSaveSettings: (args: {
    requesterClerkId: string;
    date: string;
    time: string;
    location: string;
    hideCountdown: boolean;
  }) => Promise<unknown>;
}) {
  const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(null);
  const [isEditing, setIsEditing] = useState(false);

  const [editDate, setEditDate] = useState("");
  const [editTime, setEditTime] = useState("");
  const [editLocation, setEditLocation] = useState("");
  const [editHide, setEditHide] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    if (!settings || settings.hideCountdown || !settings.date) {
      setTimeLeft(null);
      return;
    }

    const update = () => {
      setTimeLeft(calculateTimeLeft(settings.date, settings.time));
    };

    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [settings]);

  if (!settings) {
    return null;
  }

  const openEditor = () => {
    setEditDate(settings.date);
    setEditTime(settings.time || "07:00");
    setEditLocation(settings.location);
    setEditHide(settings.hideCountdown);
    setSaveError(null);
    setIsEditing(true);
  };

  const handleQuickToggleHide = async (checked: boolean) => {
    if (!isAdmin || !clerkId) return;
    setIsSaving(true);
    try {
      await onSaveSettings({
        requesterClerkId: clerkId,
        date: settings.date,
        time: settings.time,
        location: settings.location,
        hideCountdown: checked,
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveForm = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!isAdmin || !clerkId) return;
    setSaveError(null);

    if (!editHide && (!editDate.trim() || !editLocation.trim())) {
      setSaveError(
        "נא להזין תאריך ומקום למסע הבא (או לסמן הסתרת ספירה לאחור)."
      );
      return;
    }

    setIsSaving(true);
    try {
      await onSaveSettings({
        requesterClerkId: clerkId,
        date: editDate.trim() || settings.date,
        time: editTime.trim() || "07:00",
        location: editLocation.trim() || settings.location,
        hideCountdown: editHide,
      });
      setIsEditing(false);
    } catch (err: unknown) {
      setSaveError(
        err instanceof Error ? err.message : "שגיאה בשמירת הגדרות המסע הבא."
      );
    } finally {
      setIsSaving(false);
    }
  };

  if (settings.hideCountdown && !isEditing) {
    if (!isAdmin) {
      return null;
    }

    return (
      <div className="rounded-2xl bg-secondary-container/70 border border-secondary/20 p-4 flex flex-wrap items-center justify-between gap-3 text-xs text-on-secondary-container">
        <div className="flex items-center gap-2.5">
          <EyeOff className="w-4 h-4 text-secondary shrink-0" />
          <span className="font-bold">
            הספירה לאחור למסע הבא מוסתרת כעת מהמשתמשים (מוצג לאדמין בלבד)
          </span>
        </div>

        <div className="flex items-center gap-3">
          <label
            htmlFor="hero-unhide-countdown"
            className="inline-flex items-center gap-2 font-semibold cursor-pointer select-none"
          >
            <input
              id="hero-unhide-countdown"
              type="checkbox"
              checked={settings.hideCountdown}
              disabled={isSaving}
              onChange={(e) => handleQuickToggleHide(e.target.checked)}
              className="w-4 h-4 rounded accent-secondary cursor-pointer"
            />
            <span>הסתר ספירה לאחור</span>
          </label>

          <button
            type="button"
            onClick={openEditor}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-secondary text-on-secondary hover:opacity-90 font-bold transition-opacity cursor-pointer"
          >
            <Pencil className="w-3.5 h-3.5" />
            <span>הגדרת המסע הבא</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-gutter-md sm:p-gutter-lg rounded-2xl bg-surface-container-low border border-outline-variant flex flex-col gap-gutter-md">
      {/* כותרת הספירה לאחור — קומפקטי במובייל (design/new/html.htm) ומורחב בדסקטופ */}
      <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-gutter-xs sm:gap-gutter-sm border-b border-outline-variant pb-gutter-sm sm:pb-gutter-md">
        <div className="flex items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm">
            <Timer className="w-4 h-4 sm:w-5 sm:h-5 text-secondary shrink-0 hidden sm:block" />
            <span className="font-title text-title-md text-on-surface">
              הספירה לאחור למסע הקרוב
            </span>
          </div>

          {isAdmin && !isEditing && (
            <button
              type="button"
              onClick={openEditor}
              className="sm:hidden inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-secondary-container text-on-secondary-container font-label text-label-sm cursor-pointer"
            >
              <Pencil className="w-3 h-3" />
              <span>עדכון</span>
            </button>
          )}
        </div>

        {/* Mobile single-line meta (exact design/new/html.htm) */}
        <span className="sm:hidden font-label text-label-sm text-on-surface-variant tabular-nums">
          {settings.location} • {formatHebrewDate(settings.date)} •{" "}
          {settings.time}
        </span>

        {/* Desktop meta with icons */}
        <div className="hidden sm:flex flex-wrap items-center gap-gutter-md font-label text-label-lg text-on-surface-variant tabular-nums">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-secondary shrink-0" />
            <span className="text-on-surface">{settings.location}</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="w-4 h-4 text-primary shrink-0" />
            <span>
              {formatHebrewDate(settings.date)} • {settings.time}
            </span>
          </span>

          {isAdmin && !isEditing && (
            <button
              type="button"
              onClick={openEditor}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container hover:opacity-90 text-label-sm font-label transition-opacity cursor-pointer"
            >
              <Pencil className="w-3.5 h-3.5" />
              <span>עדכון (אדמין)</span>
            </button>
          )}
        </div>
      </div>

      {/* קוביות הספירה לאחור — תמיד 4 טורים (design/new/html.htm) */}
      {timeLeft && !timeLeft.isPast ? (
        <div
          dir="rtl"
          className="grid grid-cols-4 gap-gutter-sm sm:gap-gutter-md"
          aria-label="זמן שנותר עד המסע הבא"
        >
          <div className="p-gutter-sm sm:p-gutter-md rounded-xl bg-primary text-on-primary flex flex-col items-center gap-0.5 sm:gap-gutter-xs">
            <span className="font-mono text-title-lg sm:text-mono-md tabular-nums">
              {timeLeft.days}
            </span>
            <span className="font-label text-label-sm text-on-primary-container">
              ימים
            </span>
          </div>

          <div className="p-gutter-sm sm:p-gutter-md rounded-xl bg-surface-container-lowest border border-outline-variant flex flex-col items-center gap-0.5 sm:gap-gutter-xs">
            <span className="font-mono text-title-lg sm:text-mono-md text-on-surface tabular-nums">
              {String(timeLeft.hours).padStart(2, "0")}
            </span>
            <span className="font-label text-label-sm text-on-surface-variant">
              שעות
            </span>
          </div>

          <div className="p-gutter-sm sm:p-gutter-md rounded-xl bg-surface-container-lowest border border-outline-variant flex flex-col items-center gap-0.5 sm:gap-gutter-xs">
            <span className="font-mono text-title-lg sm:text-mono-md text-on-surface tabular-nums">
              {String(timeLeft.minutes).padStart(2, "0")}
            </span>
            <span className="font-label text-label-sm text-on-surface-variant">
              דקות
            </span>
          </div>

          <div className="p-gutter-sm sm:p-gutter-md rounded-xl bg-secondary-container text-on-secondary-container flex flex-col items-center gap-0.5 sm:gap-gutter-xs">
            <span className="font-mono text-title-lg sm:text-mono-md tabular-nums">
              {String(timeLeft.seconds).padStart(2, "0")}
            </span>
            <span className="font-label text-label-sm">שניות</span>
          </div>
        </div>
      ) : (
        <div className="rounded-xl bg-surface-container-lowest border border-outline-variant p-gutter-md text-center font-title text-title-md text-primary">
          המסע יצא לדרך! מאחלים מסע מוצלח ובטוח לכל המשתתפים.
        </div>
      )}

      {/* צ'קבוקס מהיר לאדמין להסתרת הספירה לאחור */}
      {isAdmin && !isEditing && (
        <div className="pt-gutter-sm border-t border-outline-variant flex flex-wrap items-center justify-between gap-2 text-label-sm text-on-surface-variant">
          <span className="inline-flex items-center gap-1.5 font-label text-secondary">
            <Shield className="w-3.5 h-3.5" />
            <span>שליטת אדמין:</span>
          </span>

          <label
            htmlFor="hero-quick-hide-countdown"
            className="inline-flex items-center gap-2 font-label text-on-surface hover:text-primary cursor-pointer select-none"
          >
            <input
              id="hero-quick-hide-countdown"
              type="checkbox"
              checked={settings.hideCountdown}
              disabled={isSaving}
              onChange={(e) => handleQuickToggleHide(e.target.checked)}
              className="w-4 h-4 rounded accent-primary cursor-pointer"
            />
            <span>הסתר את הספירה לאחור (אם עדיין לא נקבע המסע הבא)</span>
          </label>
        </div>
      )}

      {/* טופס עריכת מועד, שעה, מקום וצ'קבוקס הסתרה (לאדמין בלבד) */}
      {isAdmin && isEditing && (
        <form
          action="/settings/next-trip"
          method="POST"
          onSubmit={handleSaveForm}
          className="pt-gutter-md border-t border-outline-variant flex flex-col gap-gutter-md bg-surface-container-lowest p-gutter-md rounded-xl border"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-label-lg font-label text-secondary flex items-center gap-1.5">
              <Shield className="w-4 h-4" />
              <span>עריכת פרטי המסע הבא (אדמין)</span>
            </span>
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="inline-flex items-center gap-1 text-label-sm font-label text-on-surface-variant hover:text-on-surface cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>סגור</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="flex flex-col gap-1">
              <label
                htmlFor="next-trip-date"
                className="text-label-sm font-label text-on-surface"
              >
                תאריך המסע הבא
              </label>
              <input
                id="next-trip-date"
                name="date"
                type="date"
                value={editDate}
                onChange={(e) => setEditDate(e.target.value)}
                className="min-h-[44px] rounded-xl border border-outline-variant bg-surface px-3 py-2 text-body-md text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label
                htmlFor="next-trip-time"
                className="text-label-sm font-label text-on-surface"
              >
                שעת יציאה
              </label>
              <div className="relative flex items-center">
                <Clock className="w-4 h-4 text-on-surface-variant absolute start-3 pointer-events-none" />
                <input
                  id="next-trip-time"
                  name="time"
                  type="time"
                  value={editTime}
                  onChange={(e) => setEditTime(e.target.value)}
                  className="w-full min-h-[44px] rounded-xl border border-outline-variant bg-surface ps-9 pe-3 py-2 text-body-md text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <label
                htmlFor="next-trip-location"
                className="text-label-sm font-label text-on-surface"
              >
                מקום המסע
              </label>
              <input
                id="next-trip-location"
                name="location"
                type="text"
                value={editLocation}
                onChange={(e) => setEditLocation(e.target.value)}
                placeholder="למשל: הרי אילת"
                className="min-h-[44px] rounded-xl border border-outline-variant bg-surface px-3 py-2 text-body-md text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>

          <label
            htmlFor="next-trip-hide-checkbox"
            className="inline-flex items-center gap-2.5 p-3 rounded-xl bg-surface-container-low border border-outline-variant text-label-sm font-label text-on-surface cursor-pointer select-none"
          >
            <input
              id="next-trip-hide-checkbox"
              name="hideCountdown"
              type="checkbox"
              checked={editHide}
              onChange={(e) => setEditHide(e.target.checked)}
              className="w-4 h-4 rounded accent-primary cursor-pointer"
            />
            <span>
              הסתר את הספירה לאחור מהאתר (סמנו אם עדיין לא נקבע המסע הבא)
            </span>
          </label>

          {saveError && (
            <p
              role="alert"
              className="text-label-sm font-label text-on-error-container bg-error-container rounded-xl p-3"
            >
              {saveError}
            </p>
          )}

          <div className="flex justify-end gap-2">
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-primary text-on-primary hover:bg-primary-container text-label-lg font-label transition-colors duration-state-change disabled:opacity-50 cursor-pointer"
            >
              {isSaving ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Check className="w-3.5 h-3.5" />
              )}
              <span>שמירת הגדרות המסע הבא</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

export function NextTripCountdown({
  isClerkReady,
  isConvexReady,
}: {
  isClerkReady: boolean;
  isConvexReady: boolean;
}) {
  if (!isConvexReady) {
    return null;
  }

  return <LiveNextTripCountdown isClerkReady={isClerkReady} />;
}
