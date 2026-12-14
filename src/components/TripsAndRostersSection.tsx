"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Show, useUser } from "@clerk/nextjs";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import type { Doc, Id } from "../../convex/_generated/dataModel";
import { UNASSIGNED_CLASS } from "@/lib/convex-config";
import {
  ArrowDownRight,
  ArrowUpRight,
  Camera,
  Check,
  Compass,
  ExternalLink,
  GraduationCap,
  Loader2,
  MapPin,
  Mountain,
  Navigation,
  Pencil,
  Plus,
  Route,
  Trash2,
  UserCheck,
  Users,
  X,
} from "lucide-react";

function parseCoordinates(
  value: string
): { lat: number; lng: number } | undefined {
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  const parts = trimmed.split(",").map((s) => Number(s.trim()));
  if (parts.length !== 2 || Number.isNaN(parts[0]) || Number.isNaN(parts[1])) {
    return undefined;
  }
  return { lat: parts[0], lng: parts[1] };
}

function TripDetailCard({
  trip,
  isAdmin,
  onEdit,
  onDelete,
}: {
  trip: Doc<"trips">;
  isAdmin: boolean;
  onEdit?: (trip: Doc<"trips">) => void;
  onDelete?: (tripId: Id<"trips">) => void;
}) {
  return (
    <article className="flex flex-col gap-gutter-lg p-gutter-md sm:p-gutter-lg rounded-2xl bg-surface-container-lowest border border-outline-variant">
      <header className="flex flex-wrap items-start justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <h3 className="font-title text-headline-md text-on-surface">
              {trip.name}
            </h3>
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container font-label text-label-sm tabular-nums">
              {trip.distanceKm} ק״מ
            </span>
          </div>
          {trip.subtitle && (
            <p className="font-body text-body-md text-on-surface-variant">
              {trip.subtitle}
            </p>
          )}
        </div>

        {isAdmin && (
          <div className="flex items-center gap-gutter-sm">
            {onEdit && (
              <button
                type="button"
                onClick={() => onEdit(trip)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-label-sm font-label bg-surface-container-low text-on-surface hover:bg-surface-container-high border border-outline-variant transition-colors duration-state-change cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>עריכה</span>
              </button>
            )}
            {onDelete && (
              <button
                type="button"
                onClick={() => onDelete(trip._id)}
                aria-label={`מחיקת הטיול ${trip.name}`}
                className="p-2 rounded-full text-outline hover:text-error hover:bg-error-container/60 transition-colors duration-state-change cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        )}
      </header>

      {/* מדדי גובה וטיפוס — Stitch _4 Metric Grid */}
      {(trip.elevationGainM !== undefined ||
        trip.elevationLossM !== undefined ||
        trip.maxElevationM !== undefined ||
        trip.minElevationM !== undefined) && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-sm sm:gap-gutter-md">
          {trip.elevationGainM !== undefined && (
            <div className="p-gutter-md rounded-xl bg-surface-container-low border border-outline-variant flex flex-col gap-gutter-xs">
              <div className="flex items-center gap-1 text-primary">
                <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                <span className="font-label text-label-sm">טיפוס מצטבר</span>
              </div>
              <span className="font-title text-title-lg text-on-surface tabular-nums">
                {trip.elevationGainM} מטר
              </span>
            </div>
          )}

          {trip.elevationLossM !== undefined && (
            <div className="p-gutter-md rounded-xl bg-surface-container-low border border-outline-variant flex flex-col gap-gutter-xs">
              <div className="flex items-center gap-1 text-secondary">
                <ArrowDownRight className="w-3.5 h-3.5 shrink-0" />
                <span className="font-label text-label-sm">ירידה מצטברת</span>
              </div>
              <span className="font-title text-title-lg text-on-surface tabular-nums">
                {trip.elevationLossM} מטר
              </span>
            </div>
          )}

          {trip.maxElevationM !== undefined && (
            <div className="p-gutter-md rounded-xl bg-surface-container-low border border-outline-variant flex flex-col gap-gutter-xs">
              <div className="flex items-center gap-1 text-primary">
                <Mountain className="w-3.5 h-3.5 shrink-0" />
                <span className="font-label text-label-sm">גובה מקסימלי</span>
              </div>
              <span className="font-title text-title-lg text-on-surface tabular-nums">
                {trip.maxElevationM} מטר
              </span>
            </div>
          )}

          {trip.minElevationM !== undefined && (
            <div className="p-gutter-md rounded-xl bg-surface-container-low border border-outline-variant flex flex-col gap-gutter-xs">
              <div className="flex items-center gap-1 text-on-surface-variant">
                <Mountain className="w-3.5 h-3.5 shrink-0" />
                <span className="font-label text-label-sm">גובה מינימלי</span>
              </div>
              <span className="font-title text-title-lg text-on-surface tabular-nums">
                {trip.minElevationM} מטר
              </span>
            </div>
          )}
        </div>
      )}

      {/* נקודת התחלה, נקודת סיום וקישור למסלול */}
      {(trip.startPoint || trip.endPoint || trip.routeUrl) && (
        <footer className="flex flex-wrap items-center justify-between gap-gutter-md pt-gutter-md border-t border-outline-variant">
          <div className="flex flex-wrap items-center gap-gutter-lg">
            {trip.startPoint && (
              <div className="flex items-center gap-gutter-sm">
                <Navigation className="w-4 h-4 text-primary shrink-0" />
                <span className="font-label text-label-sm text-on-surface-variant">
                  נקודת התחלה:
                </span>
                <code
                  dir="ltr"
                  className="px-2 py-1 rounded-lg bg-surface-container font-mono text-label-sm text-on-surface tabular-nums"
                >
                  {trip.startPoint.lat}, {trip.startPoint.lng}
                </code>
              </div>
            )}

            {trip.endPoint && (
              <div className="flex items-center gap-gutter-sm">
                <MapPin className="w-4 h-4 text-secondary shrink-0" />
                <span className="font-label text-label-sm text-on-surface-variant">
                  נקודת סיום:
                </span>
                <code
                  dir="ltr"
                  className="px-2 py-1 rounded-lg bg-surface-container font-mono text-label-sm text-on-surface tabular-nums"
                >
                  {trip.endPoint.lat}, {trip.endPoint.lng}
                </code>
              </div>
            )}
          </div>

          {trip.routeUrl && (
            <a
              href={trip.routeUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded-xl bg-surface-container-low text-on-surface border border-outline-variant hover:bg-surface-container-high font-label text-label-lg no-underline transition-colors duration-state-change"
            >
              <ExternalLink className="w-4 h-4 text-primary" />
              <span>פתיחת מסלול במפה (Israel Hiking)</span>
            </a>
          )}
        </footer>
      )}
    </article>
  );
}

function TripsAndRostersContent() {
  const { user, isLoaded } = useUser();

  const currentUser = useQuery(
    api.users.getUserByClerkId,
    isLoaded && user?.id ? { clerkId: user.id } : "skip"
  );

  const isStudent = currentUser?.role === "student";
  const isTeacher = currentUser?.role === "teacher";
  const isAdmin = currentUser?.role === "admin";

  const myStudentTrips = useQuery(
    api.users.getStudentTrips,
    currentUser?._id && isStudent ? { studentId: currentUser._id } : "skip"
  );

  const allTrips = useQuery(
    api.trips.listTrips,
    currentUser && !isStudent ? {} : "skip"
  );

  const allStudents = useQuery(
    api.users.listAllStudents,
    currentUser && (isTeacher || isAdmin) ? {} : "skip"
  );

  const myTeacherStudents = useQuery(
    api.users.getTeacherStudents,
    currentUser?._id && (isTeacher || isAdmin)
      ? { teacherId: currentUser._id }
      : "skip"
  );

  const createTrip = useMutation(api.trips.createTrip);
  const updateTrip = useMutation(api.trips.updateTrip);
  const deleteTrip = useMutation(api.trips.deleteTrip);
  const toggleTeacherStudent = useMutation(api.users.toggleTeacherStudent);
  const toggleStudentTrip = useMutation(api.users.toggleStudentTrip);

  const [editingTripId, setEditingTripId] = useState<Id<"trips"> | null>(null);
  const [tripName, setTripName] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [distanceKm, setDistanceKm] = useState("");
  const [elevationGainM, setElevationGainM] = useState("");
  const [elevationLossM, setElevationLossM] = useState("");
  const [maxElevationM, setMaxElevationM] = useState("");
  const [minElevationM, setMinElevationM] = useState("");
  const [startCoords, setStartCoords] = useState("");
  const [endCoords, setEndCoords] = useState("");
  const [routeUrl, setRouteUrl] = useState("");

  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmittingTrip, setIsSubmittingTrip] = useState(false);

  if (!isLoaded || !user || !currentUser) {
    return null;
  }

  const resetForm = () => {
    setEditingTripId(null);
    setTripName("");
    setSubtitle("");
    setDistanceKm("");
    setElevationGainM("");
    setElevationLossM("");
    setMaxElevationM("");
    setMinElevationM("");
    setStartCoords("");
    setEndCoords("");
    setRouteUrl("");
    setFormError(null);
  };

  const handleStartEdit = (trip: Doc<"trips">) => {
    setEditingTripId(trip._id);
    setTripName(trip.name);
    setSubtitle(trip.subtitle ?? "");
    setDistanceKm(String(trip.distanceKm));
    setElevationGainM(
      trip.elevationGainM !== undefined ? String(trip.elevationGainM) : ""
    );
    setElevationLossM(
      trip.elevationLossM !== undefined ? String(trip.elevationLossM) : ""
    );
    setMaxElevationM(
      trip.maxElevationM !== undefined ? String(trip.maxElevationM) : ""
    );
    setMinElevationM(
      trip.minElevationM !== undefined ? String(trip.minElevationM) : ""
    );
    setStartCoords(
      trip.startPoint ? `${trip.startPoint.lat}, ${trip.startPoint.lng}` : ""
    );
    setEndCoords(
      trip.endPoint ? `${trip.endPoint.lat}, ${trip.endPoint.lng}` : ""
    );
    setRouteUrl(trip.routeUrl ?? "");
    setFormError(null);
  };

  const handleSaveTrip = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError(null);

    const trimmed = tripName.trim();
    const kmNumber = Number(distanceKm);

    if (!trimmed) {
      setFormError("נא להזין שם טיול.");
      return;
    }
    if (!distanceKm || Number.isNaN(kmNumber) || kmNumber <= 0) {
      setFormError("נא להזין מרחק כולל חיובי בק״מ.");
      return;
    }

    const startPoint = parseCoordinates(startCoords);
    if (startCoords.trim() && !startPoint) {
      setFormError(
        "נקודת התחלה צריכה להיות בפורמט: קו רוחב, קו אורך (למשל 31.711611, 35.045574)"
      );
      return;
    }

    const endPoint = parseCoordinates(endCoords);
    if (endCoords.trim() && !endPoint) {
      setFormError(
        "נקודת סיום צריכה להיות בפורמט: קו רוחב, קו אורך (למשל 31.680314, 34.974511)"
      );
      return;
    }

    setIsSubmittingTrip(true);
    try {
      const payload = {
        requesterClerkId: user.id,
        name: trimmed,
        subtitle: subtitle.trim() || undefined,
        distanceKm: kmNumber,
        elevationGainM: elevationGainM ? Number(elevationGainM) : undefined,
        elevationLossM: elevationLossM ? Number(elevationLossM) : undefined,
        maxElevationM: maxElevationM ? Number(maxElevationM) : undefined,
        minElevationM: minElevationM ? Number(minElevationM) : undefined,
        startPoint,
        endPoint,
        routeUrl: routeUrl.trim() || undefined,
      };

      if (editingTripId) {
        await updateTrip({
          ...payload,
          tripId: editingTripId,
        });
      } else {
        await createTrip(payload);
      }

      resetForm();
    } catch (err: unknown) {
      setFormError(
        err instanceof Error ? err.message : "אירעה שגיאה בשמירת הטיול."
      );
    } finally {
      setIsSubmittingTrip(false);
    }
  };

  const handleDeleteTrip = async (tripId: Id<"trips">) => {
    await deleteTrip({
      requesterClerkId: user.id,
      tripId,
    });
    if (editingTripId === tripId) {
      resetForm();
    }
  };

  const handleToggleStudentForTeacher = async (studentId: Id<"users">) => {
    await toggleTeacherStudent({
      requesterClerkId: user.id,
      teacherId: currentUser._id,
      studentId,
    });
  };

  const handleToggleTripForStudent = async (
    studentId: Id<"users">,
    tripId: Id<"trips">
  ) => {
    await toggleStudentTrip({
      requesterClerkId: user.id,
      studentId,
      tripId,
    });
  };

  // ============================================================================
  // תצוגת תלמיד — Stitch _4 Assigned Treks Section
  // ============================================================================
  if (isStudent) {
    const totalMyKm = Number(
      (myStudentTrips ?? [])
        .reduce((sum, t) => sum + t.distanceKm, 0)
        .toFixed(2)
    );

    return (
      <section
        id="trips-and-rosters"
        className="bg-surface-container-low border-y border-outline-variant py-section px-4 sm:px-page-margin"
      >
        <div className="max-w-6xl mx-auto flex flex-col gap-gutter-lg">
          <div className="flex flex-wrap items-center justify-between gap-gutter-md">
            <div className="flex items-center gap-gutter-md">
              <span className="w-11 h-11 rounded-xl bg-primary text-on-primary flex items-center justify-center shrink-0">
                <Compass className="w-5 h-5" />
              </span>
              <div className="flex flex-col gap-gutter-xs">
                <div className="flex flex-wrap items-center gap-gutter-sm">
                  <h2 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-on-surface">
                    הטיולים ששויכו אליי
                  </h2>
                  <span className="inline-flex items-center px-3 py-1 rounded-full bg-surface-container-lowest border border-outline-variant font-label text-label-sm text-on-surface-variant">
                    כיתה: {currentUser.className || UNASSIGNED_CLASS}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-gutter-sm sm:gap-gutter-md">
              <div className="px-gutter-md py-gutter-sm rounded-xl bg-surface-container-lowest border border-outline-variant flex items-center gap-gutter-md tabular-nums">
                <span className="font-label text-label-lg text-on-surface">
                  סה״כ טיולים: {myStudentTrips ? myStudentTrips.length : 0}
                </span>
                <span className="text-outline-variant" aria-hidden="true">
                  |
                </span>
                <span className="font-label text-label-lg text-primary">
                  סה״כ מרחק: {totalMyKm} ק״מ
                </span>
              </div>

              <Link
                href="/gallery"
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded-full bg-primary text-on-primary hover:bg-primary-container font-label text-label-lg no-underline transition-colors duration-state-change"
              >
                <Camera className="w-4 h-4" />
                <span>העלאת תמונות לגלריה (עד 5 לטיול)</span>
              </Link>
            </div>
          </div>

          {!myStudentTrips ? (
            <div className="rounded-2xl bg-surface-container-lowest border border-outline-variant p-gutter-lg text-center font-body text-body-md text-on-surface-variant">
              טוען את הטיולים שלך...
            </div>
          ) : myStudentTrips.length === 0 ? (
            <div className="rounded-2xl bg-surface-container-lowest border border-dashed border-outline-variant p-gutter-lg text-center font-body text-body-md text-on-surface-variant">
              עדיין לא שויכו אליך טיולים. כאשר המורה שלך ישייך אליך טיול, הוא
              יופיע כאן עם כל פרטי המסלול והמפה.
            </div>
          ) : (
            <div className="flex flex-col gap-gutter-md">
              {myStudentTrips.map((trip) => (
                <TripDetailCard key={trip._id} trip={trip} isAdmin={false} />
              ))}
            </div>
          )}
        </div>
      </section>
    );
  }

  // ============================================================================
  // תצוגת מורה / אדמין / משקיף
  // ============================================================================
  return (
    <section
      id="trips-and-rosters"
      className="bg-surface-container-low border-y border-outline-variant py-section px-4 sm:px-page-margin"
    >
      <div className="max-w-6xl mx-auto flex flex-col gap-gutter-xl">
        {/* חלק 1: ניהול התלמידים ושיוך טיולים לתלמידים (עבור מורים ואדמינים) */}
        {(isTeacher || isAdmin) && (
          <div className="rounded-2xl bg-surface-container-lowest border border-outline-variant p-gutter-md sm:p-gutter-lg flex flex-col gap-gutter-lg">
            <div className="flex flex-wrap items-center justify-between gap-gutter-md">
              <div className="flex items-center gap-gutter-md">
                <span className="w-11 h-11 rounded-xl bg-primary text-on-primary flex items-center justify-center shrink-0">
                  <GraduationCap className="w-5 h-5" />
                </span>
                <div className="flex flex-col gap-gutter-xs">
                  <div className="flex flex-wrap items-center gap-gutter-sm">
                    <h2 className="font-headline text-headline-lg-mobile sm:text-headline-md text-on-surface">
                      רשימת התלמידים שלי ושיוך טיולים ({currentUser.name})
                    </h2>
                    {isTeacher && (
                      <span className="text-label-sm font-label px-3 py-0.5 rounded-full bg-surface-container-low text-on-surface border border-outline-variant">
                        כיתה: {currentUser.className || UNASSIGNED_CLASS}
                      </span>
                    )}
                  </div>
                  <p className="font-body text-body-md text-on-surface-variant">
                    תלמידים המשויכים לכיתה שלך מופיעים כאן אוטומטית, וניתן גם
                    לבחור תלמידים נוספים ולשייך להם טיולים.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-gutter-sm">
                <Link
                  href="/gallery"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-secondary text-on-secondary hover:opacity-90 font-label text-label-sm no-underline transition-opacity"
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>אישור תמונות תלמידים</span>
                </Link>
                <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-surface-container-low border border-outline-variant font-label text-label-sm text-on-surface tabular-nums">
                  <Users className="w-3.5 h-3.5 text-primary" />
                  <span>
                    {myTeacherStudents ? myTeacherStudents.length : 0} תלמידים
                  </span>
                </span>
              </div>
            </div>

            {/* בחירת תלמידים לשיוך לרשימת המורה */}
            <div className="rounded-xl bg-surface-container-low border border-outline-variant p-gutter-md flex flex-col gap-gutter-sm">
              <div className="flex items-center gap-2 font-label text-label-sm text-on-surface">
                <UserCheck className="w-4 h-4 text-primary" />
                <span>
                  בחירת תלמידים לרשימת התלמידים שלך (מתוך כל המשתמשים שדרגתם
                  ״תלמיד״):
                </span>
              </div>

              {!allStudents || allStudents.length === 0 ? (
                <p className="text-label-sm text-on-surface-variant">
                  אין כרגע משתמשים שדרגתם מוגדרת כ״תלמיד״.
                </p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {allStudents.map((student) => {
                    const isSameClass =
                      Boolean(currentUser.className) &&
                      currentUser.className !== UNASSIGNED_CLASS &&
                      currentUser.className === student.className;
                    const isManualStudent = (
                      currentUser.studentIds ?? []
                    ).includes(student._id);
                    const isMyStudent = isSameClass || isManualStudent;
                    const studentClass = student.className || UNASSIGNED_CLASS;

                    return (
                      <button
                        key={student._id}
                        type="button"
                        onClick={() =>
                          handleToggleStudentForTeacher(student._id)
                        }
                        className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-label-sm font-label border transition-colors duration-state-change cursor-pointer ${
                          isMyStudent
                            ? "bg-primary text-on-primary border-primary"
                            : "bg-surface-container-lowest text-on-surface border-outline-variant hover:border-primary"
                        }`}
                      >
                        {isMyStudent && <Check className="w-3.5 h-3.5" />}
                        <span>{student.name}</span>
                        <span
                          className={`text-[11px] px-1.5 py-0.5 rounded-full ${
                            isMyStudent
                              ? "bg-primary-container text-on-primary-container"
                              : "bg-surface-container-low text-on-surface-variant"
                          }`}
                        >
                          {studentClass}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* כרטיסיות התלמידים המשויכים למורה */}
            {!myTeacherStudents || myTeacherStudents.length === 0 ? (
              <div className="rounded-xl bg-surface-container-low border border-dashed border-outline-variant p-gutter-md text-center font-body text-body-md text-on-surface-variant">
                בחרו תלמיד אחד או יותר מהרשימה למעלה כדי לשייך לו טיולים.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                {myTeacherStudents.map(({ student, trips, totalKm }) => (
                  <div
                    key={student._id}
                    className="rounded-xl bg-surface-container-low border border-outline-variant p-gutter-md flex flex-col gap-gutter-md"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-full bg-secondary text-on-secondary font-title text-label-sm flex items-center justify-center shrink-0">
                          {student.name.slice(0, 2)}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="font-title text-title-md text-on-surface truncate">
                              {student.name}
                            </h3>
                            <span className="text-[11px] font-label px-2 py-0.5 rounded-full bg-surface-container-lowest text-on-surface-variant border border-outline-variant">
                              כיתה: {student.className || UNASSIGNED_CLASS}
                            </span>
                          </div>
                          <p className="font-mono text-[11px] text-on-surface-variant truncate">
                            {student.email}
                          </p>
                        </div>
                      </div>
                      <span className="text-label-sm font-label px-2.5 py-1 rounded-full bg-secondary-container text-on-secondary-container tabular-nums shrink-0">
                        {trips.length} טיולים • {Number(totalKm.toFixed(2))} ק״מ
                      </span>
                    </div>

                    <div className="flex flex-col gap-2 pt-gutter-sm border-t border-outline-variant">
                      <span className="text-label-sm font-label text-on-surface-variant">
                        שיוך טיולים קיימים עבור {student.name}:
                      </span>
                      {!allTrips || allTrips.length === 0 ? (
                        <span className="text-label-sm text-outline">
                          טרם נוצרו טיולים במערכת.
                        </span>
                      ) : (
                        <div className="flex flex-wrap gap-1.5">
                          {allTrips.map((trip) => {
                            const hasTrip = (student.tripIds ?? []).includes(
                              trip._id
                            );
                            return (
                              <button
                                key={trip._id}
                                type="button"
                                onClick={() =>
                                  handleToggleTripForStudent(
                                    student._id,
                                    trip._id
                                  )
                                }
                                className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-label-sm font-label border transition-colors duration-state-change cursor-pointer ${
                                  hasTrip
                                    ? "bg-primary text-on-primary border-primary"
                                    : "bg-surface-container-lowest text-on-surface border-outline-variant hover:border-primary"
                                }`}
                              >
                                {hasTrip && <Check className="w-3.5 h-3.5" />}
                                <span>
                                  {trip.name} ({trip.distanceKm} ק״מ)
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* חלק 2: מאגר הטיולים (לאדמין: טופס הוספה/עריכה + מחיקה; למורה/משקיף: צפייה בלבד) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
          {isAdmin && (
            <div className="lg:col-span-5 rounded-2xl bg-surface-container-lowest border border-outline-variant p-gutter-lg">
              <form
                action="/trips"
                method="POST"
                onSubmit={handleSaveTrip}
                noValidate
              >
                <fieldset className="border-0 p-0 m-0 flex flex-col gap-gutter-md">
                  <div className="flex items-center justify-between gap-2">
                    <legend className="font-title text-title-lg text-on-surface flex items-center gap-2">
                      <Route className="w-5 h-5 text-primary" />
                      <span>
                        {editingTripId
                          ? "עריכת טיול קיים (אדמין)"
                          : "הוספת טיול חדש (אדמין)"}
                      </span>
                    </legend>

                    {editingTripId && (
                      <button
                        type="button"
                        onClick={resetForm}
                        className="inline-flex items-center gap-1 text-label-sm font-label text-on-surface-variant hover:text-on-surface bg-surface-container-low px-2.5 py-1 rounded-full border border-outline-variant cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>ביטול</span>
                      </button>
                    )}
                  </div>

                  <p className="text-label-sm text-on-surface-variant -mt-2">
                    רק אדמין מורשה להוסיף, לערוך או למחוק טיולים במאגר.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="flex flex-col gap-1">
                      <label
                        htmlFor="trip-name-input"
                        className="text-label-sm font-label text-on-surface"
                      >
                        שם טיול <span className="text-error">*</span>
                      </label>
                      <input
                        id="trip-name-input"
                        name="tripName"
                        type="text"
                        required
                        value={tripName}
                        onChange={(e) => {
                          setTripName(e.target.value);
                          if (formError) setFormError(null);
                        }}
                        placeholder="מסלול הרי יהודה"
                        className="w-full min-h-[48px] px-3 py-2 text-body-md rounded-xl border border-outline-variant bg-surface text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <label
                        htmlFor="trip-subtitle-input"
                        className="text-label-sm font-label text-on-surface"
                      >
                        שם משני (אזור)
                      </label>
                      <input
                        id="trip-subtitle-input"
                        name="subtitle"
                        type="text"
                        value={subtitle}
                        onChange={(e) => setSubtitle(e.target.value)}
                        placeholder="אזור נס הרים - בית שמש"
                        className="w-full min-h-[48px] px-3 py-2 text-body-md rounded-xl border border-outline-variant bg-surface text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    <div className="flex flex-col gap-1">
                      <label
                        htmlFor="trip-km-input"
                        className="text-label-sm font-label text-on-surface"
                      >
                        מרחק כולל (ק״מ) <span className="text-error">*</span>
                      </label>
                      <input
                        id="trip-km-input"
                        name="distanceKm"
                        type="text"
                        inputMode="decimal"
                        required
                        value={distanceKm}
                        onChange={(e) => {
                          setDistanceKm(e.target.value);
                          if (formError) setFormError(null);
                        }}
                        placeholder="10.04"
                        className="w-full min-h-[48px] px-3 py-2 text-body-md rounded-xl border border-outline-variant bg-surface text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <label
                        htmlFor="trip-gain-input"
                        className="text-label-sm font-label text-on-surface"
                      >
                        טיפוס מצטבר (מ׳)
                      </label>
                      <input
                        id="trip-gain-input"
                        name="elevationGainM"
                        type="text"
                        inputMode="numeric"
                        value={elevationGainM}
                        onChange={(e) => setElevationGainM(e.target.value)}
                        placeholder="194"
                        className="w-full min-h-[48px] px-3 py-2 text-body-md rounded-xl border border-outline-variant bg-surface text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                      />
                    </div>

                    <div className="flex flex-col gap-1 col-span-2 sm:col-span-1">
                      <label
                        htmlFor="trip-loss-input"
                        className="text-label-sm font-label text-on-surface"
                      >
                        ירידה מצטברת (מ׳)
                      </label>
                      <input
                        id="trip-loss-input"
                        name="elevationLossM"
                        type="text"
                        inputMode="numeric"
                        value={elevationLossM}
                        onChange={(e) => setElevationLossM(e.target.value)}
                        placeholder="492"
                        className="w-full min-h-[48px] px-3 py-2 text-body-md rounded-xl border border-outline-variant bg-surface text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="flex flex-col gap-1">
                      <label
                        htmlFor="trip-max-elev-input"
                        className="text-label-sm font-label text-on-surface"
                      >
                        גובה מקסימלי (מ׳)
                      </label>
                      <input
                        id="trip-max-elev-input"
                        name="maxElevationM"
                        type="text"
                        inputMode="numeric"
                        value={maxElevationM}
                        onChange={(e) => setMaxElevationM(e.target.value)}
                        placeholder="608"
                        className="w-full min-h-[48px] px-3 py-2 text-body-md rounded-xl border border-outline-variant bg-surface text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <label
                        htmlFor="trip-min-elev-input"
                        className="text-label-sm font-label text-on-surface"
                      >
                        גובה מינימלי (מ׳)
                      </label>
                      <input
                        id="trip-min-elev-input"
                        name="minElevationM"
                        type="text"
                        inputMode="numeric"
                        value={minElevationM}
                        onChange={(e) => setMinElevationM(e.target.value)}
                        placeholder="277"
                        className="w-full min-h-[48px] px-3 py-2 text-body-md rounded-xl border border-outline-variant bg-surface text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="flex flex-col gap-1">
                      <label
                        htmlFor="trip-start-input"
                        className="text-label-sm font-label text-on-surface"
                      >
                        נקודת התחלה (Lat, Lng)
                      </label>
                      <input
                        id="trip-start-input"
                        name="startCoords"
                        type="text"
                        dir="ltr"
                        value={startCoords}
                        onChange={(e) => setStartCoords(e.target.value)}
                        placeholder="31.711611, 35.045574"
                        className="w-full min-h-[48px] px-3 py-2 font-mono text-label-lg rounded-xl border border-outline-variant bg-surface text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <label
                        htmlFor="trip-end-input"
                        className="text-label-sm font-label text-on-surface"
                      >
                        נקודת סיום (Lat, Lng)
                      </label>
                      <input
                        id="trip-end-input"
                        name="endCoords"
                        type="text"
                        dir="ltr"
                        value={endCoords}
                        onChange={(e) => setEndCoords(e.target.value)}
                        placeholder="31.680314, 34.974511"
                        className="w-full min-h-[48px] px-3 py-2 font-mono text-label-lg rounded-xl border border-outline-variant bg-surface text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-1">
                    <label
                      htmlFor="trip-url-input"
                      className="text-label-sm font-label text-on-surface"
                    >
                      קישור למסלול (Israel Hiking / מפה)
                    </label>
                    <input
                      id="trip-url-input"
                      name="routeUrl"
                      type="url"
                      dir="ltr"
                      value={routeUrl}
                      onChange={(e) => setRouteUrl(e.target.value)}
                      placeholder="https://israelhiking.osm.org.il/share/..."
                      className="w-full min-h-[48px] px-3 py-2 text-body-md rounded-xl border border-outline-variant bg-surface text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>

                  <div aria-live="polite">
                    {formError && (
                      <p
                        role="alert"
                        className="text-label-sm font-label text-on-error-container bg-error-container rounded-xl p-3"
                      >
                        {formError}
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmittingTrip}
                    className="primary-auth-btn min-h-[48px]"
                  >
                    {isSubmittingTrip ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : editingTripId ? (
                      <Pencil className="w-4 h-4" />
                    ) : (
                      <Plus className="w-4 h-4" />
                    )}
                    <span>
                      {isSubmittingTrip
                        ? "שומר..."
                        : editingTripId
                          ? "שמירת שינויים בטיול"
                          : "הוספת טיול חדש"}
                    </span>
                  </button>
                </fieldset>
              </form>
            </div>
          )}

          {/* רשימת הטיולים הקיימים במערכת */}
          <div
            className={`${
              isAdmin ? "lg:col-span-7" : "lg:col-span-12"
            } flex flex-col gap-gutter-md`}
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="font-headline text-headline-lg-mobile sm:text-headline-md text-on-surface flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-primary" />
                  <span>מאגר הטיולים במערכת</span>
                </h2>
                <p className="text-label-sm text-on-surface-variant mt-0.5">
                  {isAdmin
                    ? "לחצו על ״עריכה״ כדי לעדכן פרטי טיול או על סמל הפח למחיקה."
                    : "צפייה בכל הטיולים הקיימים במערכת (הוספה, עריכה ומחיקה פתוחות לאדמין בלבד)."}
                </p>
              </div>
              <span className="text-label-sm font-label px-3 py-1 rounded-full bg-surface-container-lowest text-primary border border-outline-variant tabular-nums">
                {allTrips ? `${allTrips.length} טיולים` : "טוען..."}
              </span>
            </div>

            {!allTrips ? (
              <div className="rounded-2xl border border-outline-variant bg-surface-container-lowest p-gutter-lg text-body-md text-on-surface-variant">
                טוען טיולים...
              </div>
            ) : allTrips.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-outline-variant bg-surface-container-lowest p-gutter-lg text-body-md text-on-surface-variant">
                עדיין לא נוספו טיולים למערכת.
              </div>
            ) : (
              <div className="flex flex-col gap-gutter-md">
                {allTrips.map((trip) => (
                  <TripDetailCard
                    key={trip._id}
                    trip={trip}
                    isAdmin={isAdmin}
                    onEdit={handleStartEdit}
                    onDelete={handleDeleteTrip}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export function TripsAndRostersSection({
  isConfigured,
  isConvexReady,
}: {
  isConfigured: boolean;
  isConvexReady: boolean;
}) {
  if (!isConfigured || !isConvexReady) {
    return null;
  }

  return (
    <Show when="signed-in">
      <TripsAndRostersContent />
    </Show>
  );
}
