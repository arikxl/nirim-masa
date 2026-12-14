"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Show, useUser } from "@clerk/nextjs";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import type { Id } from "../../convex/_generated/dataModel";
import {
  Backpack,
  Camera,
  Check,
  Clock,
  GraduationCap,
  ImagePlus,
  Loader2,
  MapPin,
  ShieldCheck,
  Trash2,
  User,
  X,
} from "lucide-react";

const MAX_PHOTOS_PER_TRIP = 5;

function StudentUploadPanel({ clerkId }: { clerkId: string }) {
  const currentUser = useQuery(api.users.getUserByClerkId, {
    clerkId,
  });

  const assignedTrips = useQuery(
    api.users.getStudentTrips,
    currentUser?._id ? { studentId: currentUser._id } : "skip"
  );

  const myPhotos = useQuery(api.photos.listMyStudentPhotos, {
    requesterClerkId: clerkId,
  });

  const generateUploadUrl = useMutation(api.photos.generateUploadUrl);
  const submitPhoto = useMutation(api.photos.submitPhoto);
  const deletePhoto = useMutation(api.photos.deletePhoto);

  const [selectedTripId, setSelectedTripId] = useState<string>("");
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!currentUser || currentUser.role !== "student") {
    return null;
  }

  const activeTripId =
    selectedTripId ||
    (assignedTrips && assignedTrips.length > 0 ? assignedTrips[0]._id : "");

  const photosForActiveTrip = (myPhotos ?? []).filter(
    (p) => p.tripId === activeTripId
  );
  const usedCount = photosForActiveTrip.length;
  const remainingQuota = Math.max(0, MAX_PHOTOS_PER_TRIP - usedCount);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0 || !activeTripId) return;

    setUploadError(null);
    setUploadSuccess(null);

    if (files.length > remainingQuota) {
      setUploadError(
        `נותרו לך ${remainingQuota} תמונות להעלאה בטיול זה (מקסימום ${MAX_PHOTOS_PER_TRIP} תמונות לטיול).`
      );
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    setIsUploading(true);
    try {
      for (const file of files) {
        if (!file.type.startsWith("image/")) {
          throw new Error("ניתן להעלות קובצי תמונה בלבד.");
        }

        const postUrl = await generateUploadUrl({
          requesterClerkId: clerkId,
        });

        const uploadResponse = await fetch(postUrl, {
          method: "POST",
          headers: { "Content-Type": file.type },
          body: file,
        });

        if (!uploadResponse.ok) {
          throw new Error("העלאת הקובץ לשרת נכשלה.");
        }

        const { storageId } = (await uploadResponse.json()) as {
          storageId: Id<"_storage">;
        };

        await submitPhoto({
          requesterClerkId: clerkId,
          tripId: activeTripId as Id<"trips">,
          storageId,
        });
      }

      setUploadSuccess(
        "התמונות הועלו בהצלחה ונשלחו לאישור המורה שלך! לאחר האישור הן יופיעו בגלריה."
      );
    } catch (err: unknown) {
      setUploadError(
        err instanceof Error ? err.message : "אירעה שגיאה בהעלאת התמונות."
      );
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  return (
    <section className="rounded-2xl bg-surface-container-lowest border border-outline-variant p-gutter-md sm:p-gutter-lg flex flex-col gap-gutter-md">
      <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
        <div className="flex items-center gap-gutter-sm">
          <span className="w-10 h-10 rounded-full bg-gradient-to-tr from-secondary via-tertiary to-primary text-on-primary flex items-center justify-center shrink-0">
            <ImagePlus className="w-5 h-5" />
          </span>
          <div>
            <h2 className="font-title text-title-lg text-on-surface">
              העלאת תמונות מהטיולים שלי ({currentUser.name})
            </h2>
            <p className="font-label text-label-sm text-on-surface-variant">
              עד {MAX_PHOTOS_PER_TRIP} תמונות מכל טיול • נשלח לאישור המורה לפני
              פרסום בגלריה
            </p>
          </div>
        </div>

        {activeTripId && (
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-surface-container-low border border-outline-variant font-label text-label-sm text-primary tabular-nums">
            <Camera className="w-3.5 h-3.5" />
            <span>
              {usedCount} / {MAX_PHOTOS_PER_TRIP} תמונות בטיול הנבחר
            </span>
          </span>
        )}
      </div>

      {!assignedTrips ? (
        <p className="text-label-sm text-on-surface-variant">
          טוען את הטיולים שלך...
        </p>
      ) : assignedTrips.length === 0 ? (
        <div className="rounded-xl bg-surface-container-low border border-dashed border-outline-variant p-gutter-md text-body-md text-on-surface-variant">
          עדיין לא שויכו אליך טיולים. לאחר שהמורה ישייך אליך טיול, תוכל להעלות
          ממנו עד 5 תמונות לגלריה.
        </div>
      ) : (
        <div className="flex flex-col gap-gutter-md">
          <div className="flex flex-col sm:flex-row sm:items-end gap-gutter-md">
            <div className="flex flex-col gap-1.5 flex-1">
              <label
                htmlFor="student-trip-select"
                className="font-label text-label-sm text-on-surface"
              >
                בחירת טיול להעלאת תמונות:
              </label>
              <select
                id="student-trip-select"
                value={activeTripId}
                onChange={(e) => {
                  setSelectedTripId(e.target.value);
                  setUploadError(null);
                  setUploadSuccess(null);
                }}
                className="min-h-[48px] rounded-xl border border-outline-variant bg-surface px-3.5 py-2 font-label text-label-lg text-on-surface focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer"
              >
                {assignedTrips.map((trip) => (
                  <option key={trip._id} value={trip._id}>
                    {trip.name} ({trip.distanceKm} ק״מ)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <input
                ref={fileInputRef}
                id="photo-upload-input"
                type="file"
                accept="image/*"
                multiple
                disabled={isUploading || remainingQuota === 0}
                onChange={handleFileChange}
                className="sr-only"
              />
              <label
                htmlFor="photo-upload-input"
                className={`inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-2.5 rounded-full font-label text-label-lg transition-colors duration-state-change ${
                  isUploading || remainingQuota === 0
                    ? "bg-surface-container-high text-on-surface-variant cursor-not-allowed"
                    : "bg-primary text-on-primary hover:bg-primary-container cursor-pointer"
                }`}
              >
                {isUploading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <ImagePlus className="w-4 h-4" />
                )}
                <span>
                  {isUploading
                    ? "מעלה תמונות..."
                    : remainingQuota === 0
                      ? "מכסת 5 התמונות מלאה"
                      : `בחירת תמונות (נותרו ${remainingQuota})`}
                </span>
              </label>
            </div>
          </div>

          {uploadError && (
            <p
              role="alert"
              className="font-label text-label-sm text-on-error-container bg-error-container rounded-xl p-3"
            >
              {uploadError}
            </p>
          )}

          {uploadSuccess && (
            <p
              role="status"
              className="font-label text-label-sm text-primary bg-on-primary-container/70 rounded-xl p-3"
            >
              {uploadSuccess}
            </p>
          )}

          {photosForActiveTrip.length > 0 && (
            <div className="pt-gutter-sm border-t border-outline-variant flex flex-col gap-gutter-sm">
              <span className="font-label text-label-sm text-on-surface-variant">
                התמונות שהעלית מטיול זה ({usedCount} מתוך {MAX_PHOTOS_PER_TRIP}
                ):
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
                {photosForActiveTrip.map((photo) => (
                  <div
                    key={photo._id}
                    className="rounded-xl bg-surface-container-low border border-outline-variant overflow-clip flex flex-col"
                  >
                    <div className="aspect-[4/3] w-full bg-surface-container-high">
                      <img
                        src={photo.imageUrl}
                        alt={photo.tripName}
                        className="w-full h-full object-cover block"
                      />
                    </div>
                    <div className="p-2 flex items-center justify-between gap-1.5 bg-surface-container-lowest">
                      {photo.status === "approved" ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-label text-primary bg-on-primary-container/70 px-2 py-0.5 rounded-full">
                          <Check className="w-3 h-3" />
                          <span>אושר בגלריה</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] font-label text-on-secondary-container bg-secondary-container px-2 py-0.5 rounded-full">
                          <Clock className="w-3 h-3" />
                          <span>ממתין למורה</span>
                        </span>
                      )}

                      <button
                        type="button"
                        onClick={() =>
                          deletePhoto({
                            requesterClerkId: clerkId,
                            photoId: photo._id as Id<"photos">,
                          })
                        }
                        title="מחיקת תמונה"
                        aria-label="מחיקת תמונה"
                        className="p-1 rounded-full text-outline hover:text-error hover:bg-error-container/60 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

function TeacherApprovalPanel({ clerkId }: { clerkId: string }) {
  const currentUser = useQuery(api.users.getUserByClerkId, {
    clerkId,
  });

  const isTeacherOrAdmin =
    currentUser?.role === "teacher" || currentUser?.role === "admin";

  const pendingPhotos = useQuery(
    api.photos.listPendingPhotosForTeacher,
    isTeacherOrAdmin ? { requesterClerkId: clerkId } : "skip"
  );

  const reviewPhoto = useMutation(api.photos.reviewPhoto);
  const [processingId, setProcessingId] = useState<string | null>(null);

  if (!currentUser || !isTeacherOrAdmin) {
    return null;
  }

  const handleReview = async (
    photoId: string,
    decision: "approved" | "rejected"
  ) => {
    setProcessingId(photoId);
    try {
      await reviewPhoto({
        requesterClerkId: clerkId,
        photoId: photoId as Id<"photos">,
        decision,
      });
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <section className="rounded-2xl bg-surface-container-lowest border border-outline-variant p-gutter-md sm:p-gutter-lg flex flex-col gap-gutter-md">
      <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
        <div className="flex items-center gap-gutter-sm">
          <span className="w-10 h-10 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5 text-secondary" />
          </span>
          <div>
            <h2 className="font-title text-title-lg text-on-surface">
              תמונות תלמידים הממתינות לאישור ({currentUser.name})
            </h2>
            <p className="font-label text-label-sm text-on-surface-variant">
              אשרו את התמונות שהעלו התלמידים שלכם כדי שיופיעו בגלריית התמונות
              הראשית
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-secondary-container text-on-secondary-container font-label text-label-sm tabular-nums">
          <Clock className="w-3.5 h-3.5" />
          <span>
            {pendingPhotos ? pendingPhotos.length : 0} תמונות ממתינות
          </span>
        </span>
      </div>

      {!pendingPhotos ? (
        <p className="text-label-sm text-on-surface-variant">
          טוען תמונות ממתינות...
        </p>
      ) : pendingPhotos.length === 0 ? (
        <div className="rounded-xl bg-surface-container-low border border-dashed border-outline-variant p-gutter-md text-center font-body text-body-md text-on-surface-variant">
          אין כרגע תמונות הממתינות לאישור מהתלמידים שלך.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-md">
          {pendingPhotos.map((photo) => {
            const busy = processingId === photo._id;
            return (
              <article
                key={photo._id}
                className="rounded-2xl bg-surface-container-lowest border border-outline-variant overflow-clip flex flex-col justify-between"
              >
                <div>
                  <div className="aspect-[4/3] w-full bg-surface-container-low">
                    <img
                      src={photo.imageUrl}
                      alt={`תמונה מטיול ${photo.tripName} של ${photo.studentName}`}
                      className="w-full h-full object-cover block"
                    />
                  </div>

                  <div className="p-gutter-md flex flex-col gap-2 text-label-sm">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-title text-title-md text-on-surface flex items-center gap-1.5">
                        <User className="w-4 h-4 text-primary" />
                        <span>{photo.studentName}</span>
                      </span>
                      <span className="font-label px-2.5 py-0.5 rounded-full bg-surface-container-low text-on-surface-variant">
                        כיתה {photo.studentClassName}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 text-on-surface-variant font-label">
                      <MapPin className="w-3.5 h-3.5 text-secondary shrink-0" />
                      <span>טיול: {photo.tripName}</span>
                    </div>
                  </div>
                </div>

                <div className="p-3 bg-surface-container-low border-t border-outline-variant grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleReview(photo._id, "approved")}
                    className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-full bg-primary text-on-primary hover:bg-primary-container font-label text-label-sm transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>אשר לגלריה</span>
                  </button>

                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleReview(photo._id, "rejected")}
                    className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-full bg-surface-container-lowest text-error hover:bg-error-container border border-outline-variant font-label text-label-sm transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>דחה</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

function AuthenticatedGalleryActions() {
  const { user, isLoaded } = useUser();
  if (!isLoaded || !user) return null;

  return (
    <>
      <StudentUploadPanel clerkId={user.id} />
      <TeacherApprovalPanel clerkId={user.id} />
    </>
  );
}

function ApprovedGalleryFeed() {
  const approvedPhotos = useQuery(api.photos.listApprovedGalleryPhotos, {});
  const [selectedClassFilter, setSelectedClassFilter] = useState<string>("all");

  const classFilters = useMemo(() => {
    const set = new Set<string>(["ט׳", "י׳", "י״א", "י״ב"]);
    for (const p of approvedPhotos ?? []) {
      if (p.studentClassName) set.add(p.studentClassName);
    }
    return Array.from(set);
  }, [approvedPhotos]);

  const filteredPhotos = useMemo(() => {
    if (!approvedPhotos) return [];
    if (selectedClassFilter === "all") return approvedPhotos;
    return approvedPhotos.filter(
      (p) => p.studentClassName === selectedClassFilter
    );
  }, [approvedPhotos, selectedClassFilter]);

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Stitch _8 Stories / Class Filter Ring Bar */}
      <section
        aria-label="סינון גלריה לפי כיתה"
        className="p-gutter-md rounded-2xl bg-surface-container-lowest border border-outline-variant"
      >
        <div className="flex items-center gap-gutter-lg overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setSelectedClassFilter("all")}
            className="flex flex-col items-center gap-gutter-xs shrink-0 cursor-pointer"
          >
            <span
              className={
                selectedClassFilter === "all"
                  ? "story-ring"
                  : "p-0.5 rounded-full bg-outline-variant"
              }
            >
              <span className="block p-0.5 bg-surface-container-lowest rounded-full">
                <span className="w-12 h-12 rounded-full bg-primary text-on-primary flex items-center justify-center">
                  <Camera className="w-5 h-5" />
                </span>
              </span>
            </span>
            <span
              className={`font-label text-label-sm ${
                selectedClassFilter === "all"
                  ? "text-on-surface font-bold"
                  : "text-on-surface-variant"
              }`}
            >
              כל התמונות
            </span>
          </button>

          {classFilters.map((cls) => {
            const active = selectedClassFilter === cls;
            return (
              <button
                key={cls}
                type="button"
                onClick={() => setSelectedClassFilter(cls)}
                className="flex flex-col items-center gap-gutter-xs shrink-0 cursor-pointer"
              >
                <span
                  className={
                    active
                      ? "story-ring"
                      : "p-0.5 rounded-full bg-outline-variant hover:bg-secondary/50 transition-colors"
                  }
                >
                  <span className="block p-0.5 bg-surface-container-lowest rounded-full">
                    <span
                      className={`w-12 h-12 rounded-full flex items-center justify-center font-display text-title-md ${
                        active
                          ? "bg-secondary-container text-on-secondary-container"
                          : "bg-surface-container-low text-on-surface"
                      }`}
                    >
                      {cls}
                    </span>
                  </span>
                </span>
                <span
                  className={`font-label text-label-sm ${
                    active
                      ? "text-on-surface font-bold"
                      : "text-on-surface-variant"
                  }`}
                >
                  כיתה {cls}
                </span>
              </button>
            );
          })}

          <Link
            href="/equipment"
            className="flex flex-col items-center gap-gutter-xs shrink-0 no-underline"
          >
            <span className="p-0.5 rounded-full bg-outline-variant">
              <span className="block p-0.5 bg-surface-container-lowest rounded-full">
                <span className="w-12 h-12 rounded-full bg-surface-container-low text-tertiary flex items-center justify-center">
                  <Backpack className="w-5 h-5" />
                </span>
              </span>
            </span>
            <span className="font-label text-label-sm text-on-surface-variant">
              רשימת ציוד
            </span>
          </Link>
        </div>
      </section>

      {/* Gallery Feed Grid */}
      {!approvedPhotos ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-lg">
          {[1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="rounded-2xl bg-surface-container-lowest border border-outline-variant overflow-clip"
            >
              <div className="aspect-[16/10] w-full bg-surface-container-low animate-pulse" />
              <div className="p-gutter-md flex flex-col gap-3">
                <div className="h-4 w-32 bg-surface-container-high rounded-full" />
                <div className="h-3 w-24 bg-surface-container-low rounded-full" />
              </div>
            </div>
          ))}
        </div>
      ) : filteredPhotos.length === 0 ? (
        <div className="rounded-2xl bg-surface-container-lowest border border-dashed border-outline-variant p-8 sm:p-12 text-center flex flex-col items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-surface-container-low text-primary border border-outline-variant flex items-center justify-center">
            <Camera className="w-7 h-7" />
          </div>
          <div className="flex flex-col gap-1.5 max-w-md">
            <h3 className="font-title text-title-lg text-on-surface">
              {selectedClassFilter === "all"
                ? "הגלריה מוכנה לתמונות הראשונות מהשטח!"
                : `עדיין אין תמונות מאושרות מכיתה ${selectedClassFilter}`}
            </h3>
            <p className="font-body text-body-md text-on-surface-variant">
              כל תלמיד יכול להעלות עד 5 תמונות מכל טיול שבו השתתף. לאחר אישור
              המורה, התמונות יופיעו כאן עם שם התלמיד, הכיתה ושם הטיול.
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
          {filteredPhotos.map((photo) => (
            <article
              key={photo._id}
              className="rounded-2xl bg-surface-container-lowest border border-outline-variant overflow-clip flex flex-col"
            >
              {/* Social Feed Post Header (Stitch _8) */}
              <header className="px-gutter-md py-3 flex items-center justify-between gap-gutter-sm">
                <div className="flex items-center gap-gutter-sm min-w-0">
                  <span className="w-9 h-9 rounded-full bg-secondary text-on-secondary flex items-center justify-center font-title text-title-md shrink-0">
                    {photo.studentName.slice(0, 1)}
                  </span>
                  <div className="flex flex-col min-w-0">
                    <span className="font-title text-title-md text-on-surface truncate">
                      {photo.studentName}
                    </span>
                    <span className="font-label text-label-sm text-on-surface-variant truncate">
                      {photo.tripName} • כיתה {photo.studentClassName}
                    </span>
                  </div>
                </div>

                <span className="px-2.5 py-1 rounded-full bg-secondary-container text-on-secondary-container font-label text-label-sm shrink-0">
                  אושר ע״י הצוות
                </span>
              </header>

              {/* Full-bleed Photo */}
              <div className="aspect-[16/10] w-full bg-surface-container-low overflow-clip">
                <img
                  src={photo.imageUrl}
                  alt={`תמונה מטיול ${photo.tripName} שצולמה על ידי ${photo.studentName}`}
                  className="w-full h-full object-cover block"
                />
              </div>

              {/* Post Metadata Footer */}
              <div className="p-gutter-md flex flex-wrap items-center justify-between gap-gutter-sm">
                <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-primary bg-on-primary-container/60 px-3 py-1 rounded-full">
                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                  <span>טיול: {photo.tripName}</span>
                </span>

                <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-on-surface-variant bg-surface-container-low px-3 py-1 rounded-full">
                  <GraduationCap className="w-3.5 h-3.5 text-primary shrink-0" />
                  <span>כיתה {photo.studentClassName}</span>
                </span>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export function GalleryClient({
  isClerkReady,
  isConvexReady,
}: {
  isClerkReady: boolean;
  isConvexReady: boolean;
}) {
  return (
    <section className="py-gutter-lg sm:py-section px-4 sm:px-page-margin flex-1">
      <div className="max-w-5xl mx-auto flex flex-col gap-gutter-lg">
        {/* כותרת הגלריה */}
        <div className="flex flex-col gap-gutter-xs">
          <div className="inline-flex items-center gap-1.5 font-label text-label-sm text-secondary">
            <Camera className="w-4 h-4" />
            <span>רגעים מהשטח</span>
          </div>
          <h1 className="font-display text-display-lg-mobile sm:text-display-lg text-on-surface">
            גלריית תמונות מהמסעות
          </h1>
          <p className="font-body text-body-md text-on-surface-variant max-w-2xl">
            תמונות שהועלו על ידי התלמידים מהטיולים השונים ואושרו על ידי המחנכים
            והמורים המלווים.
          </p>
        </div>

        {/* אזור העלאה לתלמיד / אזור אישור תמונות למורה */}
        {isClerkReady && isConvexReady && (
          <Show when="signed-in">
            <AuthenticatedGalleryActions />
          </Show>
        )}

        {/* רשת התמונות המאושרות בגלריה */}
        {isConvexReady ? (
          <ApprovedGalleryFeed />
        ) : (
          <div className="rounded-2xl bg-surface-container-lowest border border-dashed border-outline-variant p-8 text-center text-body-md text-on-surface-variant">
            הפעילו את Convex כדי לצפות ולהעלות תמונות לגלריה.
          </div>
        )}
      </div>
    </section>
  );
}
