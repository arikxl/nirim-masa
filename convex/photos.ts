import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { UNASSIGNED_CLASS } from "./users";

export const MAX_PHOTOS_PER_TRIP = 5;

/**
 * יצירת כתובת העלאה חד-פעמית ל-Convex File Storage.
 */
export const generateUploadUrl = mutation({
  args: {
    requesterClerkId: v.string(),
  },
  handler: async (ctx, args) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", args.requesterClerkId))
      .unique();

    if (!user) {
      throw new Error("משתמש לא מזוהה");
    }

    return await ctx.storage.generateUploadUrl();
  },
});

/**
 * שמירת תמונה שהועלתה על ידי תלמיד עבור טיול מסוים.
 * התמונה נשמרת בסטטוס "pending" (ממתינה לאישור המורה) ולא מופיעה בגלריה עד לאישורה.
 * מוגבל ל-5 תמונות לכל תלמיד מכל טיול.
 */
export const submitPhoto = mutation({
  args: {
    requesterClerkId: v.string(),
    tripId: v.id("trips"),
    storageId: v.id("_storage"),
  },
  handler: async (ctx, args) => {
    const student = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", args.requesterClerkId))
      .unique();

    if (!student) {
      await ctx.storage.delete(args.storageId);
      throw new Error("משתמש לא נמצא");
    }

    const trip = await ctx.db.get(args.tripId);
    if (!trip) {
      await ctx.storage.delete(args.storageId);
      throw new Error("הטיול המבוקש לא נמצא");
    }

    const existingForTrip = await ctx.db
      .query("photos")
      .withIndex("by_student_and_trip", (q) =>
        q.eq("studentId", student._id).eq("tripId", args.tripId)
      )
      .take(20);

    if (existingForTrip.length >= MAX_PHOTOS_PER_TRIP) {
      await ctx.storage.delete(args.storageId);
      throw new Error(
        `ניתן להעלות עד ${MAX_PHOTOS_PER_TRIP} תמונות בלבד מכל טיול.`
      );
    }

    return await ctx.db.insert("photos", {
      storageId: args.storageId,
      studentId: student._id,
      tripId: args.tripId,
      status: "pending",
      createdAt: Date.now(),
    });
  },
});

/**
 * שליפת כל התמונות המאושרות להצגה בגלריה הציבורית.
 * כל תמונה כוללת: כתובת התמונה, שם התלמיד שהעלה אותה, שם הכיתה שלו ושם הטיול.
 */
export const listApprovedGalleryPhotos = query({
  args: {},
  handler: async (ctx) => {
    const approvedPhotos = await ctx.db
      .query("photos")
      .withIndex("by_status", (q) => q.eq("status", "approved"))
      .order("desc")
      .take(100);

    const results: Array<{
      _id: string;
      imageUrl: string;
      studentId: string;
      studentName: string;
      studentClassName: string;
      tripId: string;
      tripName: string;
      createdAt: number;
    }> = [];

    for (const photo of approvedPhotos) {
      const [imageUrl, student, trip] = await Promise.all([
        ctx.storage.getUrl(photo.storageId),
        ctx.db.get(photo.studentId),
        ctx.db.get(photo.tripId),
      ]);

      if (imageUrl && student && trip) {
        results.push({
          _id: photo._id,
          imageUrl,
          studentId: student._id,
          studentName: student.name,
          studentClassName: student.className || UNASSIGNED_CLASS,
          tripId: trip._id,
          tripName: trip.name,
          createdAt: photo.createdAt,
        });
      }
    }

    return results;
  },
});

/**
 * שליפת התמונות של התלמיד המחובר (ממתינות ומאושרות) למעקב אחרי מכסת 5 התמונות לכל טיול.
 */
export const listMyStudentPhotos = query({
  args: {
    requesterClerkId: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    if (!args.requesterClerkId) return [];

    const student = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", args.requesterClerkId!))
      .unique();

    if (!student) return [];

    const myPhotos = await ctx.db
      .query("photos")
      .withIndex("by_student", (q) => q.eq("studentId", student._id))
      .order("desc")
      .take(100);

    const results: Array<{
      _id: string;
      tripId: string;
      tripName: string;
      imageUrl: string;
      status: "pending" | "approved";
      createdAt: number;
    }> = [];

    for (const photo of myPhotos) {
      const [imageUrl, trip] = await Promise.all([
        ctx.storage.getUrl(photo.storageId),
        ctx.db.get(photo.tripId),
      ]);

      if (imageUrl && trip) {
        results.push({
          _id: photo._id,
          tripId: trip._id,
          tripName: trip.name,
          imageUrl,
          status: photo.status,
          createdAt: photo.createdAt,
        });
      }
    }

    return results;
  },
});

/**
 * שליפת תמונות הממתינות לאישור עבור המורה של התלמיד (לפי כיתה או לפי שיוך תלמידים) או עבור אדמין.
 */
export const listPendingPhotosForTeacher = query({
  args: {
    requesterClerkId: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    if (!args.requesterClerkId) return [];

    const requester = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", args.requesterClerkId!))
      .unique();

    if (
      !requester ||
      (requester.role !== "teacher" && requester.role !== "admin")
    ) {
      return [];
    }

    const pendingPhotos = await ctx.db
      .query("photos")
      .withIndex("by_status", (q) => q.eq("status", "pending"))
      .order("desc")
      .take(100);

    const results: Array<{
      _id: string;
      imageUrl: string;
      studentId: string;
      studentName: string;
      studentClassName: string;
      tripId: string;
      tripName: string;
      createdAt: number;
    }> = [];

    for (const photo of pendingPhotos) {
      const student = await ctx.db.get(photo.studentId);
      if (!student) continue;

      const isAdmin = requester.role === "admin";
      const isSameClassTeacher =
        requester.role === "teacher" &&
        Boolean(requester.className) &&
        requester.className !== UNASSIGNED_CLASS &&
        requester.className === student.className;
      const isManualTeacherOfStudent =
        requester.role === "teacher" &&
        (requester.studentIds ?? []).includes(student._id);

      if (!isAdmin && !isSameClassTeacher && !isManualTeacherOfStudent) {
        continue;
      }

      const [imageUrl, trip] = await Promise.all([
        ctx.storage.getUrl(photo.storageId),
        ctx.db.get(photo.tripId),
      ]);

      if (imageUrl && trip) {
        results.push({
          _id: photo._id,
          imageUrl,
          studentId: student._id,
          studentName: student.name,
          studentClassName: student.className || UNASSIGNED_CLASS,
          tripId: trip._id,
          tripName: trip.name,
          createdAt: photo.createdAt,
        });
      }
    }

    return results;
  },
});

/**
 * אישור או דחייה של תמונה על ידי המורה של התלמיד (או אדמין).
 * באישור ("approved") התמונה עולה מיד לגלריה.
 * בדחייה ("rejected") התמונה נמחקת והמקום מתפנה במכסת 5 התמונות של התלמיד.
 */
export const reviewPhoto = mutation({
  args: {
    requesterClerkId: v.string(),
    photoId: v.id("photos"),
    decision: v.union(v.literal("approved"), v.literal("rejected")),
  },
  handler: async (ctx, args) => {
    const requester = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", args.requesterClerkId))
      .unique();

    if (!requester) {
      throw new Error("משתמש לא נמצא");
    }

    const photo = await ctx.db.get(args.photoId);
    if (!photo) {
      throw new Error("התמונה לא נמצאה");
    }

    const student = await ctx.db.get(photo.studentId);
    if (!student) {
      throw new Error("התלמיד שהעלה את התמונה לא נמצא");
    }

    const isAdmin = requester.role === "admin";
    const isSameClassTeacher =
      requester.role === "teacher" &&
      Boolean(requester.className) &&
      requester.className !== UNASSIGNED_CLASS &&
      requester.className === student.className;
    const isManualTeacherOfStudent =
      requester.role === "teacher" &&
      (requester.studentIds ?? []).includes(student._id);

    if (!isAdmin && !isSameClassTeacher && !isManualTeacherOfStudent) {
      throw new Error(
        "הרשאה נדחתה: רק המורה של התלמיד או אדמין יכולים לאשר או לדחות תמונות."
      );
    }

    if (args.decision === "approved") {
      await ctx.db.patch(photo._id, {
        status: "approved",
        reviewedAt: Date.now(),
        reviewedByTeacherId: requester._id,
      });
      return "approved";
    }

    await ctx.storage.delete(photo.storageId);
    await ctx.db.delete(photo._id);
    return "rejected";
  },
});

/**
 * מחיקת תמונה על ידי התלמיד שהעלה אותה, המורה שלו או אדמין.
 */
export const deletePhoto = mutation({
  args: {
    requesterClerkId: v.string(),
    photoId: v.id("photos"),
  },
  handler: async (ctx, args) => {
    const requester = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", args.requesterClerkId))
      .unique();

    if (!requester) {
      throw new Error("משתמש לא נמצא");
    }

    const photo = await ctx.db.get(args.photoId);
    if (!photo) return null;

    const student = await ctx.db.get(photo.studentId);

    const isOwner = photo.studentId === requester._id;
    const isAdmin = requester.role === "admin";
    const isTeacherOfStudent =
      requester.role === "teacher" &&
      student &&
      ((Boolean(requester.className) &&
        requester.className !== UNASSIGNED_CLASS &&
        requester.className === student.className) ||
        (requester.studentIds ?? []).includes(student._id));

    if (!isOwner && !isAdmin && !isTeacherOfStudent) {
      throw new Error("הרשאה נדחתה למחיקת תמונה זו.");
    }

    await ctx.storage.delete(photo.storageId);
    await ctx.db.delete(photo._id);
    return null;
  },
});
