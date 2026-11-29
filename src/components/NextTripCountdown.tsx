"use client";

import React, { useEffect, useState } from "react";
import { useUser } from "@clerk/nextjs";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import {
  Calendar,
  Check,
  Clock,
  EyeOff,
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
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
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
  children: (adminProps: { isAdmin: boolean; clerkId: string | null }) => React.ReactNode;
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
      setSaveError("נא להזין תאריך ומקום למסע הבא (או לסמן הסתרת ספירה לאחור).");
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

  // אם האדמין סימן להסתיר את הספירה לאחור:
  // משתמש רגיל לא רואה כלום, ואדמין רואה תיבת ניהול קטנה כדי שיוכל להחזיר או לערוך.
  if (settings.hideCountdown && !isEditing) {
    if (!isAdmin) {
      return null;
    }

    return (
      <div className="rounded-2xl bg-purple-50/90 border border-purple-200 p-4 flex flex-wrap items-center justify-between gap-3 text-xs text-purple-950 shadow-xs">
        <div className="flex items-center gap-2.5">
          <EyeOff className="w-4 h-4 text-purple-700 shrink-0" />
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
              className="w-4 h-4 rounded accent-purple-700 cursor-pointer"
            />
            <span>הסתר ספירה לאחור</span>
          </label>

          <button
            type="button"
            onClick={openEditor}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-700 text-white hover:bg-purple-800 font-bold transition-colors cursor-pointer"
          >
            <Pencil className="w-3.5 h-3.5" />
            <span>הגדרת המסע הבא</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-3xl bg-white/95 backdrop-blur-md border-2 border-brand-600/20 p-5 sm:p-6 shadow-lg shadow-brand-950/5 flex flex-col gap-4">
      {/* כותרת הספירה לאחור + מיקום ותאריך */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-col gap-1.5">
          <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-brand-800 bg-brand-100/90 px-3 py-1 rounded-full border border-brand-200 w-fit">
            <Timer className="w-3.5 h-3.5 text-brand-700" />
            <span>הספירה לאחור למסע הבא</span>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-1 text-xs sm:text-sm text-slate-700">
            <span className="inline-flex items-center gap-1.5 font-extrabold text-slate-900">
              <MapPin className="w-4 h-4 text-brand-700 shrink-0" />
              <span>מקום: {settings.location}</span>
            </span>

            <span className="inline-flex items-center gap-1.5 font-semibold text-slate-600">
              <Calendar className="w-4 h-4 text-amber-600 shrink-0" />
              <span>תאריך: {formatHebrewDate(settings.date)}</span>
            </span>

            <span className="inline-flex items-center gap-1.5 font-semibold text-slate-600">
              <Clock className="w-4 h-4 text-brand-700 shrink-0" />
              <span>שעה: {settings.time}</span>
            </span>
          </div>
        </div>

        {isAdmin && !isEditing && (
          <button
            type="button"
            onClick={openEditor}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-50 text-purple-800 hover:bg-purple-100 border border-purple-200 text-xs font-bold transition-colors cursor-pointer"
          >
            <Pencil className="w-3.5 h-3.5" />
            <span>עדכון המסע הבא (אדמין)</span>
          </button>
        )}
      </div>

      {/* קוביות הספירה לאחור */}
      {timeLeft && !timeLeft.isPast ? (
        <div
          dir="rtl"
          className="grid grid-cols-4 gap-2.5 sm:gap-3 pt-1"
          aria-label="זמן שנותר עד המסע הבא"
        >
          <div className="rounded-2xl bg-brand-700 text-white p-3 text-center flex flex-col items-center justify-center shadow-xs">
            <span className="text-2xl sm:text-3xl font-extrabold leading-none tabular-nums">
              {timeLeft.days}
            </span>
            <span className="text-[11px] sm:text-xs font-medium text-brand-100 mt-1">
              ימים
            </span>
          </div>

          <div className="rounded-2xl bg-brand-50 border border-brand-200 text-slate-900 p-3 text-center flex flex-col items-center justify-center">
            <span className="text-2xl sm:text-3xl font-extrabold leading-none text-brand-800 tabular-nums">
              {String(timeLeft.hours).padStart(2, "0")}
            </span>
            <span className="text-[11px] sm:text-xs font-semibold text-slate-600 mt-1">
              שעות
            </span>
          </div>

          <div className="rounded-2xl bg-brand-50 border border-brand-200 text-slate-900 p-3 text-center flex flex-col items-center justify-center">
            <span className="text-2xl sm:text-3xl font-extrabold leading-none text-brand-800 tabular-nums">
              {String(timeLeft.minutes).padStart(2, "0")}
            </span>
            <span className="text-[11px] sm:text-xs font-semibold text-slate-600 mt-1">
              דקות
            </span>
          </div>

          <div className="rounded-2xl bg-sand-100 border border-sand-300 text-slate-900 p-3 text-center flex flex-col items-center justify-center">
            <span className="text-2xl sm:text-3xl font-extrabold leading-none text-amber-800 tabular-nums">
              {String(timeLeft.seconds).padStart(2, "0")}
            </span>
            <span className="text-[11px] sm:text-xs font-semibold text-slate-600 mt-1">
              שניות
            </span>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl bg-brand-50 border border-brand-200 p-3.5 text-center text-sm font-bold text-brand-900">
          המסע יצא לדרך! מאחלים מסע מוצלח ובטוח לכל המשתתפים.
        </div>
      )}

      {/* צ'קבוקס מהיר לאדמין להסתרת הספירה לאחור */}
      {isAdmin && !isEditing && (
        <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1.5 font-semibold text-purple-800">
            <Shield className="w-3.5 h-3.5" />
            <span>שליטת אדמין:</span>
          </span>

          <label
            htmlFor="hero-quick-hide-countdown"
            className="inline-flex items-center gap-2 font-semibold text-slate-700 hover:text-slate-900 cursor-pointer select-none"
          >
            <input
              id="hero-quick-hide-countdown"
              type="checkbox"
              checked={settings.hideCountdown}
              disabled={isSaving}
              onChange={(e) => handleQuickToggleHide(e.target.checked)}
              className="w-4 h-4 rounded accent-brand-700 cursor-pointer"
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
          className="pt-4 border-t border-slate-200 flex flex-col gap-3.5 bg-slate-50/80 p-4 rounded-2xl"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-extrabold text-purple-900 flex items-center gap-1.5">
              <Shield className="w-4 h-4 text-purple-700" />
              <span>עריכת פרטי המסע הבא (אדמין)</span>
            </span>
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-800 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>סגור</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="flex flex-col gap-1">
              <label
                htmlFor="next-trip-date"
                className="text-xs font-bold text-slate-800"
              >
                תאריך המסע הבא
              </label>
              <input
                id="next-trip-date"
                name="date"
                type="date"
                value={editDate}
                onChange={(e) => setEditDate(e.target.value)}
                className="min-h-[44px] rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-600"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label
                htmlFor="next-trip-time"
                className="text-xs font-bold text-slate-800"
              >
                שעת יציאה
              </label>
              <input
                id="next-trip-time"
                name="time"
                type="time"
                value={editTime}
                onChange={(e) => setEditTime(e.target.value)}
                className="min-h-[44px] rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-600"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label
                htmlFor="next-trip-location"
                className="text-xs font-bold text-slate-800"
              >
                מקום המסע
              </label>
              <input
                id="next-trip-location"
                name="location"
                type="text"
                value={editLocation}
                onChange={(e) => setEditLocation(e.target.value)}
                placeholder="למשל: הרי יהודה – נס הרים"
                className="min-h-[44px] rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-600"
              />
            </div>
          </div>

          <label
            htmlFor="next-trip-hide-checkbox"
            className="inline-flex items-center gap-2.5 p-3 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-800 cursor-pointer select-none"
          >
            <input
              id="next-trip-hide-checkbox"
              name="hideCountdown"
              type="checkbox"
              checked={editHide}
              onChange={(e) => setEditHide(e.target.checked)}
              className="w-4 h-4 rounded accent-brand-700 cursor-pointer"
            />
            <span>
              הסתר את הספירה לאחור מהאתר (סמנו אם עדיין לא נקבע המסע הבא)
            </span>
          </label>

          {saveError && (
            <p
              role="alert"
              className="text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-xl p-2.5"
            >
              {saveError}
            </p>
          )}

          <div className="flex justify-end gap-2">
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-700 text-white hover:bg-brand-800 text-xs font-bold transition-colors disabled:opacity-50 cursor-pointer"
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
