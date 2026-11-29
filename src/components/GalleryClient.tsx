"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { Show, useUser } from "@clerk/nextjs";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import type { Id } from "../../convex/_generated/dataModel";
import {
  ArrowRight,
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
    <div className="rounded-3xl bg-brand-50/60 border border-brand-200 p-6 flex flex-col gap-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-brand-700 text-white flex items-center justify-center shrink-0">
            <ImagePlus className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">
              העלאת תמונות מהטיולים שלי ({currentUser.name})
            </h2>
            <p className="text-xs text-slate-600">
              ניתן להעלות עד {MAX_PHOTOS_PER_TRIP} תמונות מכל טיול. התמונות
              נשלחות לאישור המורה לפני פרסומן בגלריה.
            </p>
          </div>
        </div>

        {activeTripId && (
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-brand-200 text-xs font-bold text-brand-800 self-start sm:self-center">
            <Camera className="w-3.5 h-3.5" />
            <span>
              {usedCount} / {MAX_PHOTOS_PER_TRIP} תמונות בטיול הנבחר
            </span>
          </span>
        )}
      </div>

      {!assignedTrips ? (
        <p className="text-xs text-slate-500">טוען את הטיולים שלך...</p>
      ) : assignedTrips.length === 0 ? (
        <div className="rounded-2xl bg-white/80 border border-dashed border-brand-300 p-4 text-xs text-slate-600">
          עדיין לא שויכו אליך טיולים. לאחר שהמורה ישייך אליך טיול, תוכל להעלות
          ממנו עד 5 תמונות לגלריה.
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row sm:items-end gap-4">
            <div className="flex flex-col gap-1.5 flex-1">
              <label
                htmlFor="student-trip-select"
                className="text-xs font-bold text-slate-800"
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
                className="min-h-[48px] rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-600 cursor-pointer"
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
                className={`inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-2.5 rounded-xl text-sm font-bold transition-colors ${
                  isUploading || remainingQuota === 0
                    ? "bg-slate-200 text-slate-500 cursor-not-allowed"
                    : "bg-brand-700 text-white hover:bg-brand-800 cursor-pointer shadow-xs"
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
                      : `בחירת תמונות להעלאה (נותרו ${remainingQuota})`}
                </span>
              </label>
            </div>
          </div>

          {uploadError && (
            <p
              role="alert"
              className="text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-xl p-3"
            >
              {uploadError}
            </p>
          )}

          {uploadSuccess && (
            <p
              role="status"
              className="text-xs font-semibold text-brand-800 bg-brand-100/80 border border-brand-300 rounded-xl p-3"
            >
              {uploadSuccess}
            </p>
          )}

          {/* תצוגת התמונות שהתלמיד העלה לטיול זה והסטטוס שלהן */}
          {photosForActiveTrip.length > 0 && (
            <div className="pt-3 border-t border-brand-200/70 flex flex-col gap-2.5">
              <span className="text-xs font-bold text-slate-700">
                התמונות שהעלית מטיול זה ({usedCount} מתוך {MAX_PHOTOS_PER_TRIP}
                ):
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
                {photosForActiveTrip.map((photo) => (
                  <div
                    key={photo._id}
                    className="rounded-2xl bg-white border border-slate-200 overflow-clip shadow-xs flex flex-col"
                  >
                    <div className="aspect-[4/3] w-full bg-slate-100 relative">
                      <img
                        src={photo.imageUrl}
                        alt={photo.tripName}
                        className="w-full h-full object-cover block"
                      />
                    </div>
                    <div className="p-2.5 flex items-center justify-between gap-1.5">
                      {photo.status === "approved" ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-brand-700 bg-brand-50 px-2 py-0.5 rounded-full border border-brand-200">
                          <Check className="w-3 h-3" />
                          <span>אושר בגלריה</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-800 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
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
                        className="p-1 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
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
    </div>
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
    <div className="rounded-3xl bg-blue-50/60 border border-blue-200 p-6 flex flex-col gap-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-blue-700 text-white flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">
              תמונות תלמידים הממתינות לאישור ({currentUser.name})
            </h2>
            <p className="text-xs text-slate-600">
              אשרו את התמונות שהעלו התלמידים שלכם כדי שיופיעו בגלריית התמונות
              הראשית
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-blue-200 text-xs font-bold text-blue-800 self-start sm:self-center">
          <Clock className="w-3.5 h-3.5" />
          <span>
            {pendingPhotos ? pendingPhotos.length : 0} תמונות ממתינות לאישור
          </span>
        </span>
      </div>

      {!pendingPhotos ? (
        <p className="text-xs text-slate-500">טוען תמונות ממתינות...</p>
      ) : pendingPhotos.length === 0 ? (
        <div className="rounded-2xl bg-white/80 border border-dashed border-blue-200 p-5 text-center text-sm text-slate-600">
          אין כרגע תמונות הממתינות לאישור מהתלמידים שלך.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {pendingPhotos.map((photo) => {
            const busy = processingId === photo._id;
            return (
              <article
                key={photo._id}
                className="rounded-2xl bg-white border border-blue-200 overflow-clip shadow-xs flex flex-col justify-between"
              >
                <div>
                  <div className="aspect-[4/3] w-full bg-slate-100">
                    <img
                      src={photo.imageUrl}
                      alt={`תמונה מטיול ${photo.tripName} של ${photo.studentName}`}
                      className="w-full h-full object-cover block"
                    />
                  </div>

                  <div className="p-4 flex flex-col gap-2 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-extrabold text-sm text-slate-900 flex items-center gap-1.5">
                        <User className="w-4 h-4 text-blue-700" />
                        <span>{photo.studentName}</span>
                      </span>
                      <span className="font-bold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-800 border border-blue-200">
                        כיתה: {photo.studentClassName}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 text-slate-600 font-medium">
                      <MapPin className="w-3.5 h-3.5 text-brand-700 shrink-0" />
                      <span>טיול: {photo.tripName}</span>
                    </div>
                  </div>
                </div>

                <div className="p-3 bg-slate-50 border-t border-slate-100 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleReview(photo._id, "approved")}
                    className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-brand-700 text-white hover:bg-brand-800 text-xs font-bold transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>אשר לגלריה</span>
                  </button>

                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleReview(photo._id, "rejected")}
                    className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-white text-red-600 hover:bg-red-50 border border-red-200 text-xs font-bold transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>דחה תמונה</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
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

function ApprovedGalleryGrid() {
  const approvedPhotos = useQuery(api.photos.listApprovedGalleryPhotos, {});

  if (!approvedPhotos) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {[1, 2, 3].map((idx) => (
          <div
            key={idx}
            className="rounded-3xl bg-white border border-slate-200 overflow-clip shadow-xs"
          >
            <div className="aspect-[4/3] w-full bg-slate-100 animate-pulse" />
            <div className="p-5 flex flex-col gap-3">
              <div className="h-4 w-32 bg-slate-200 rounded-full" />
              <div className="h-3 w-24 bg-slate-100 rounded-full" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (approvedPhotos.length === 0) {
    return (
      <div className="rounded-3xl bg-white border border-dashed border-slate-300 p-8 sm:p-12 text-center flex flex-col items-center gap-4">
        <div className="w-14 h-14 rounded-2xl bg-brand-50 text-brand-700 border border-brand-200 flex items-center justify-center">
          <Camera className="w-7 h-7" />
        </div>
        <div className="flex flex-col gap-1.5 max-w-md">
          <h3 className="text-lg font-extrabold text-slate-900">
            הגלריה מוכנה לתמונות הראשונות מהשטח!
          </h3>
          <p className="text-sm text-slate-600 leading-relaxed">
            כל תלמיד יכול להעלות עד 5 תמונות מכל טיול שבו השתתף. לאחר אישור
            המורה, התמונות יופיעו כאן עם שם התלמיד, הכיתה ושם הטיול.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {approvedPhotos.map((photo) => (
        <article
          key={photo._id}
          className="rounded-3xl bg-white border border-slate-200/90 overflow-clip shadow-sm hover:shadow-md transition-shadow flex flex-col"
        >
          <div className="aspect-[4/3] w-full bg-slate-100 overflow-clip">
            <img
              src={photo.imageUrl}
              alt={`תמונה מטיול ${photo.tripName} שצולמה על ידי ${photo.studentName}`}
              className="w-full h-full object-cover block"
            />
          </div>

          {/* פרטי התמונה בגלריה: שם התלמיד, שם הכיתה ושם הטיול */}
          <div className="p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-8 h-8 rounded-full bg-brand-100 text-brand-800 font-bold text-xs flex items-center justify-center shrink-0">
                  {photo.studentName.slice(0, 2)}
                </span>
                <div className="flex flex-col min-w-0">
                  <span className="text-[11px] text-slate-500 leading-none">
                    הועלה על ידי
                  </span>
                  <span className="text-sm font-extrabold text-slate-900 truncate mt-0.5">
                    {photo.studentName}
                  </span>
                </div>
              </div>

              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-800 border border-blue-200 shrink-0">
                <GraduationCap className="w-3.5 h-3.5" />
                <span>כיתה {photo.studentClassName}</span>
              </span>
            </div>

            <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 font-bold text-brand-800 bg-brand-50 px-3 py-1 rounded-xl border border-brand-200">
                <MapPin className="w-3.5 h-3.5 text-brand-700 shrink-0" />
                <span>טיול: {photo.tripName}</span>
              </span>
            </div>
          </div>
        </article>
      ))}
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
    <section className="py-10 sm:py-14 px-4 sm:px-6 lg:px-8 flex-1">
      <div className="max-w-7xl mx-auto flex flex-col gap-8">
        {/* כותרת הגלריה */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-col gap-2">
            <div className="inline-flex items-center gap-2 text-xs font-bold text-brand-800 bg-brand-100/80 border border-brand-200 px-3.5 py-1 rounded-full w-fit">
              <Camera className="w-4 h-4 text-brand-700" />
              <span>רגעים מהשטח – מסע נירים</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900">
              גלריית תמונות מהמסעות
            </h1>
            <p className="text-sm sm:text-base text-slate-600 max-w-2xl">
              תמונות שהועלו על ידי התלמידים מהטיולים השונים ואושרו על ידי
              המחנכים והמורים המלווים.
            </p>
          </div>

          <Link
            href="/"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-slate-700 hover:text-brand-800 hover:border-brand-300 border border-slate-200 text-sm font-semibold shadow-xs transition-colors no-underline self-start sm:self-center"
          >
            <ArrowRight className="w-4 h-4" />
            <span>חזרה למסך הראשי</span>
          </Link>
        </div>

        {/* אזור העלאה לתלמיד / אזור אישור תמונות למורה */}
        {isClerkReady && isConvexReady && (
          <Show when="signed-in">
            <AuthenticatedGalleryActions />
          </Show>
        )}

        {/* רשת התמונות המאושרות בגלריה */}
        {isConvexReady ? (
          <ApprovedGalleryGrid />
        ) : (
          <div className="rounded-3xl bg-white border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">
            הפעילו את Convex כדי לצפות ולהעלות תמונות לגלריה.
          </div>
        )}
      </div>
    </section>
  );
}
