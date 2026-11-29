import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { userRoleValidator } from "./schema";
import type { Doc, Id } from "./_generated/dataModel";

export const UNASSIGNED_CLASS = "טרם נקבע";
export const DEFAULT_CLASSES = ["ט׳", "י׳", "י״א", "י״ב"] as const;

/**
 * שומר או מעדכן משתמש שהתחבר דרך Clerk בטבלת users של Convex.
 * למשתמש חדש מוגדרת כברירת מחדל הדרגה "student" (תלמיד) והכיתה "טרם נקבע".
 */
export const syncUser = mutation({
  args: {
    clerkId: v.string(),
    email: v.string(),
    name: v.string(),
    imageUrl: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    const tokenIdentifier = identity?.tokenIdentifier ?? `clerk|${args.clerkId}`;
    const now = Date.now();

    const existingUser = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", args.clerkId))
      .unique();

    if (existingUser) {
      const shouldHaveClass =
        existingUser.role === "student" || existingUser.role === "teacher";

      await ctx.db.patch(existingUser._id, {
        email: args.email,
        name: args.name,
        imageUrl: args.imageUrl,
        tokenIdentifier,
        className: shouldHaveClass
          ? existingUser.className || UNASSIGNED_CLASS
          : undefined,
        updatedAt: now,
      });
      return existingUser._id;
    }

    const newUserId = await ctx.db.insert("users", {
      clerkId: args.clerkId,
      tokenIdentifier,
      email: args.email,
      name: args.name,
      imageUrl: args.imageUrl,
      role: "student", // ברירת מחדל למשתמש חדש: תלמיד
      className: UNASSIGNED_CLASS, // ברירת מחדל למשתמש חדש: "טרם נקבע"
      studentIds: [],
      tripIds: [],
      createdAt: now,
      updatedAt: now,
    });

    return newUserId;
  },
});

/**
 * שליפת פרטי המשתמש הנוכחי לפי ה-clerkId שלו.
 */
export const getUserByClerkId = query({
  args: {
    clerkId: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    if (!args.clerkId) return null;

    return await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", args.clerkId!))
      .unique();
  },
});

/**
 * שליפת כל המשתמשים במערכת - מונגש אך ורק למשתמשים בעלי דרגת אדמין (admin).
 */
export const listUsersForAdmin = query({
  args: {
    requesterClerkId: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    if (!args.requesterClerkId) return null;

    const requester = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", args.requesterClerkId!))
      .unique();

    if (!requester || requester.role !== "admin") {
      return null;
    }

    return await ctx.db.query("users").order("desc").take(100);
  },
});

/**
 * שליפת כל המשתמשים שדרגתם "student" (תלמיד), עבור שיוך למורים או לטיולים.
 */
export const listAllStudents = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db
      .query("users")
      .withIndex("by_role", (q) => q.eq("role", "student"))
      .take(100);
  },
});

/**
 * שליפת כל המשתמשים שדרגתם "teacher" (מורה).
 */
export const listAllTeachers = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db
      .query("users")
      .withIndex("by_role", (q) => q.eq("role", "teacher"))
      .take(100);
  },
});

/**
 * שליפת רשימת התלמידים המלאה של מורה מסוים (כולל תלמידים מאותה כיתה של המורה + תלמידים ששויכו ידנית, ורשימת הטיולים של כל תלמיד).
 */
export const getTeacherStudents = query({
  args: {
    teacherId: v.optional(v.id("users")),
  },
  handler: async (ctx, args) => {
    if (!args.teacherId) return [];

    const teacher = await ctx.db.get(args.teacherId);
    if (!teacher) {
      return [];
    }

    const studentMap = new Map<Id<"users">, Doc<"users">>();

    // 1. תלמידים המשויכים לאותה כיתה של המורה (אם למורה הוקצתה כיתה שאינה "טרם נקבע")
    if (teacher.className && teacher.className !== UNASSIGNED_CLASS) {
      const classStudents = await ctx.db
        .query("users")
        .withIndex("by_class_name", (q) =>
          q.eq("className", teacher.className)
        )
        .take(100);

      for (const s of classStudents) {
        if (s.role === "student") {
          studentMap.set(s._id, s);
        }
      }
    }

    // 2. תלמידים ששויכו ידנית לרשימת התלמידים של המורה
    for (const studentId of teacher.studentIds ?? []) {
      if (!studentMap.has(studentId)) {
        const student = await ctx.db.get(studentId);
        if (student && student.role === "student") {
          studentMap.set(student._id, student);
        }
      }
    }

    const result: Array<{
      student: Doc<"users">;
      trips: Doc<"trips">[];
      totalKm: number;
    }> = [];

    for (const student of studentMap.values()) {
      const trips: Doc<"trips">[] = [];
      let totalKm = 0;
      for (const tripId of student.tripIds ?? []) {
        const trip = await ctx.db.get(tripId);
        if (trip) {
          trips.push(trip);
          totalKm += trip.distanceKm;
        }
      }
      result.push({ student, trips, totalKm });
    }

    return result;
  },
});

/**
 * שליפת רשימת הטיולים המלאה של תלמיד מסוים.
 */
export const getStudentTrips = query({
  args: {
    studentId: v.optional(v.id("users")),
  },
  handler: async (ctx, args) => {
    if (!args.studentId) return [];

    const student = await ctx.db.get(args.studentId);
    if (!student || !student.tripIds || student.tripIds.length === 0) {
      return [];
    }

    const trips: Doc<"trips">[] = [];
    for (const tripId of student.tripIds) {
      const trip = await ctx.db.get(tripId);
      if (trip) {
        trips.push(trip);
      }
    }

    return trips;
  },
});

/**
 * הוספה או הסרה של תלמיד מרשימת התלמידים של מורה (studentIds).
 * מורשה למורים (עבור הרשימה שלהם) ולאדמינים.
 */
export const toggleTeacherStudent = mutation({
  args: {
    requesterClerkId: v.string(),
    teacherId: v.id("users"),
    studentId: v.id("users"),
  },
  handler: async (ctx, args) => {
    const requester = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", args.requesterClerkId))
      .unique();

    if (
      !requester ||
      (requester.role !== "admin" &&
        (requester.role !== "teacher" || requester._id !== args.teacherId))
    ) {
      throw new Error("הרשאה נדחתה: רק מורה או אדמין יכולים לנהל רשימת תלמידים.");
    }

    const teacher = await ctx.db.get(args.teacherId);
    if (!teacher) {
      throw new Error("מורה לא נמצא");
    }

    const currentStudents = teacher.studentIds ?? [];
    const exists = currentStudents.includes(args.studentId);
    const updatedStudents = exists
      ? currentStudents.filter((id) => id !== args.studentId)
      : [...currentStudents, args.studentId];

    await ctx.db.patch(teacher._id, {
      studentIds: updatedStudents,
      updatedAt: Date.now(),
    });

    return updatedStudents;
  },
});

/**
 * הוספה או הסרה של טיול מרשימת הטיולים של תלמיד (tripIds).
 * מורשה למורה של אותו תלמיד (לפי כיתה או לפי רשימת תלמידים) או לאדמין בלבד.
 */
export const toggleStudentTrip = mutation({
  args: {
    requesterClerkId: v.string(),
    studentId: v.id("users"),
    tripId: v.id("trips"),
  },
  handler: async (ctx, args) => {
    const requester = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", args.requesterClerkId))
      .unique();

    const student = await ctx.db.get(args.studentId);
    if (!student) {
      throw new Error("תלמיד לא נמצא");
    }

    const isAdmin = requester?.role === "admin";
    const isSameClassTeacher =
      requester?.role === "teacher" &&
      Boolean(requester.className) &&
      requester.className !== UNASSIGNED_CLASS &&
      requester.className === student.className;
    const isManualTeacherOfStudent =
      requester?.role === "teacher" &&
      (requester.studentIds ?? []).includes(args.studentId);

    if (
      !requester ||
      (!isAdmin && !isSameClassTeacher && !isManualTeacherOfStudent)
    ) {
      throw new Error(
        "הרשאה נדחתה: רק המורה של התלמיד או אדמין יכולים לשייך טיולים לתלמיד."
      );
    }

    const currentTrips = student.tripIds ?? [];
    const exists = currentTrips.includes(args.tripId);
    const updatedTrips = exists
      ? currentTrips.filter((id) => id !== args.tripId)
      : [...currentTrips, args.tripId];

    await ctx.db.patch(student._id, {
      tripIds: updatedTrips,
      updatedAt: Date.now(),
    });

    return updatedTrips;
  },
});

/**
 * עדכון דרגת משתמש (תלמיד / מורה / אדמין / משקיף) - מורשה לאדמין בלבד!
 * כאשר משתמש הופך לאדמין או משקיף, שיוך הכיתה שלו מוסר.
 * כאשר משתמש הופך למורה או תלמיד ואין לו כיתה, מוגדרת לו "טרם נקבע".
 */
export const updateUserRole = mutation({
  args: {
    requesterClerkId: v.string(),
    clerkId: v.string(),
    role: userRoleValidator,
  },
  handler: async (ctx, args) => {
    const requester = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", args.requesterClerkId))
      .unique();

    if (!requester || requester.role !== "admin") {
      throw new Error("הרשאה נדחתה: רק אדמין יכול לשנות תפקיד של משתמש.");
    }

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", args.clerkId))
      .unique();

    if (!user) {
      throw new Error("משתמש לא נמצא במערכת");
    }

    const shouldHaveClass = args.role === "student" || args.role === "teacher";

    await ctx.db.patch(user._id, {
      role: args.role,
      className: shouldHaveClass
        ? user.className || UNASSIGNED_CLASS
        : undefined,
      updatedAt: Date.now(),
    });

    return user._id;
  },
});

/**
 * הקצאת או עדכון כיתה למורה או לתלמיד - מורשה לאדמין בלבד!
 * אדמינים ומשקיפים אינם משויכים לכיתה.
 */
export const updateUserClass = mutation({
  args: {
    requesterClerkId: v.string(),
    clerkId: v.string(),
    className: v.string(),
  },
  handler: async (ctx, args) => {
    const requester = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", args.requesterClerkId))
      .unique();

    if (!requester || requester.role !== "admin") {
      throw new Error("הרשאה נדחתה: רק אדמין יכול להקצות כיתה למשתמש.");
    }

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", args.clerkId))
      .unique();

    if (!user) {
      throw new Error("משתמש לא נמצא במערכת");
    }

    if (user.role === "admin" || user.role === "observer") {
      throw new Error("אדמינים ומשקיפים אינם משויכים לכיתה.");
    }

    const cleanedClass = args.className.trim() || UNASSIGNED_CLASS;

    await ctx.db.patch(user._id, {
      className: cleanedClass,
      updatedAt: Date.now(),
    });

    return user._id;
  },
});

/**
 * שליפת תמונת מצב מלאה של כל הכיתות (ט׳-י״ב + כיתות מותאמות אישית):
 * שם הכיתה, מחנך/ים, תלמידים בכיתה, ונתונים ממוצעים של המסעות לכל כיתה.
 */
export const getClassesOverview = query({
  args: {},
  handler: async (ctx) => {
    const allUsers = await ctx.db.query("users").take(200);
    const allTrips = await ctx.db.query("trips").take(100);

    const tripsById = new Map<Id<"trips">, Doc<"trips">>();
    for (const trip of allTrips) {
      tripsById.set(trip._id, trip);
    }

    // איסוף כל שמות הכיתות: תמיד כולל ט׳, י׳, י״א, י״ב + כיתות מותאמות אישית שהוקצו
    const classNamesSet = new Set<string>(DEFAULT_CLASSES);
    for (const u of allUsers) {
      if (
        (u.role === "teacher" || u.role === "student") &&
        u.className &&
        u.className.trim() &&
        u.className.trim() !== UNASSIGNED_CLASS
      ) {
        classNamesSet.add(u.className.trim());
      }
    }

    const classNames = Array.from(classNamesSet);

    return classNames.map((className) => {
      const teachers = allUsers
        .filter(
          (u) => u.role === "teacher" && u.className?.trim() === className
        )
        .map((t) => ({
          _id: t._id,
          name: t.name,
          email: t.email,
          imageUrl: t.imageUrl,
        }));

      const classStudentsRaw = allUsers.filter(
        (u) => u.role === "student" && u.className?.trim() === className
      );

      let totalClassTrips = 0;
      let totalClassKm = 0;
      let totalClassElevationGainM = 0;

      const students = classStudentsRaw.map((s) => {
        let studentKm = 0;
        let studentElevationGainM = 0;
        const tripNames: string[] = [];

        for (const tripId of s.tripIds ?? []) {
          const trip = tripsById.get(tripId);
          if (trip) {
            studentKm += trip.distanceKm;
            studentElevationGainM += trip.elevationGainM ?? 0;
            tripNames.push(trip.name);
          }
        }

        const tripsCount = tripNames.length;
        totalClassTrips += tripsCount;
        totalClassKm += studentKm;
        totalClassElevationGainM += studentElevationGainM;

        return {
          _id: s._id,
          name: s.name,
          email: s.email,
          imageUrl: s.imageUrl,
          tripsCount,
          totalKm: Number(studentKm.toFixed(2)),
          totalElevationGainM: studentElevationGainM,
          tripNames,
        };
      });

      const studentCount = students.length;
      const avgTripsPerStudent =
        studentCount > 0
          ? Number((totalClassTrips / studentCount).toFixed(1))
          : 0;
      const avgKmPerStudent =
        studentCount > 0
          ? Number((totalClassKm / studentCount).toFixed(2))
          : 0;
      const avgElevationGainPerStudent =
        studentCount > 0
          ? Math.round(totalClassElevationGainM / studentCount)
          : 0;

      return {
        className,
        hasData: teachers.length > 0 || students.length > 0,
        teachers,
        students,
        stats: {
          studentCount,
          avgTripsPerStudent,
          avgKmPerStudent,
          avgElevationGainPerStudent,
          totalClassKm: Number(totalClassKm.toFixed(2)),
        },
      };
    });
  },
});
