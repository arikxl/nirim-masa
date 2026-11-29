import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export const userRoleValidator = v.union(
  v.literal("student"),  // תלמיד
  v.literal("teacher"),  // מורה
  v.literal("admin"),    // אדמין
  v.literal("observer")  // משקיף
);

export type UserRole = "student" | "teacher" | "admin" | "observer";

export const photoStatusValidator = v.union(
  v.literal("pending"),  // ממתין לאישור המורה
  v.literal("approved")  // אושר על ידי המורה ומוצג בגלריה
);

export type PhotoStatus = "pending" | "approved";

export const coordinatesValidator = v.object({
  lat: v.number(),
  lng: v.number(),
});

export default defineSchema({
  users: defineTable({
    clerkId: v.string(),
    tokenIdentifier: v.string(),
    email: v.string(),
    name: v.string(),
    imageUrl: v.optional(v.string()),
    role: userRoleValidator,
    // כיתה (עבור מורה ותלמיד בלבד; ברירת מחדל למשתמש חדש: "טרם נקבע"; לאדמין ומשקיף: ללא)
    className: v.optional(v.string()),
    // רשימת התלמידים המשויכים למורה
    studentIds: v.optional(v.array(v.id("users"))),
    // רשימת הטיולים המשויכים לתלמיד
    tripIds: v.optional(v.array(v.id("trips"))),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_clerk_id", ["clerkId"])
    .index("by_token", ["tokenIdentifier"])
    .index("by_email", ["email"])
    .index("by_role", ["role"])
    .index("by_class_name", ["className"]),

  // טבלת טיולים עם כלל נתוני המסלול
  trips: defineTable({
    name: v.string(),                                // שם טיול
    subtitle: v.optional(v.string()),                // שם משני
    distanceKm: v.number(),                          // מרחק כולל (ק"מ)
    elevationGainM: v.optional(v.number()),          // טיפוס מצטבר (מטר)
    maxElevationM: v.optional(v.number()),           // גובה מקסימלי (מטר)
    elevationLossM: v.optional(v.number()),          // ירידה מצטברת (מטר)
    minElevationM: v.optional(v.number()),           // גובה מינימלי (מטר)
    startPoint: v.optional(coordinatesValidator),    // נקודת התחלה (lat, lng)
    endPoint: v.optional(coordinatesValidator),      // נקודת סיום (lat, lng)
    routeUrl: v.optional(v.string()),                // קישור למסלול
  }),

  // טבלת תמונות לגלריה (עד 5 תמונות לתלמיד לכל טיול, עם אישור מורה)
  photos: defineTable({
    storageId: v.id("_storage"),
    studentId: v.id("users"),
    tripId: v.id("trips"),
    status: photoStatusValidator,
    createdAt: v.number(),
    reviewedAt: v.optional(v.number()),
    reviewedByTeacherId: v.optional(v.id("users")),
  })
    .index("by_student_and_trip", ["studentId", "tripId"])
    .index("by_status", ["status"])
    .index("by_student", ["studentId"])
    .index("by_trip", ["tripId"]),

  // הגדרות המסע הבא עבור הספירה לאחור ב-Hero (מנוהל על ידי האדמין)
  nextTripSettings: defineTable({
    key: v.literal("global"),
    date: v.string(),           // תאריך המסע הבא (YYYY-MM-DD)
    time: v.string(),           // שעת המסע הבא (HH:mm)
    location: v.string(),       // מקום המסע הבא
    hideCountdown: v.boolean(), // צ'קבוקס להסתרת הספירה לאחור
    updatedAt: v.number(),
  }).index("by_key", ["key"]),
});
