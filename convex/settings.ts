import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

const DEFAULT_SETTINGS = {
  date: "2026-12-15",
  time: "07:00",
  location: "הרי יהודה – אזור נס הרים ובית שמש",
  hideCountdown: false,
};

/**
 * שליפת הגדרות הספירה לאחור למסע הבא.
 */
export const getNextTripSettings = query({
  args: {},
  handler: async (ctx) => {
    const existing = await ctx.db
      .query("nextTripSettings")
      .withIndex("by_key", (q) => q.eq("key", "global"))
      .unique();

    if (!existing) {
      return DEFAULT_SETTINGS;
    }

    return {
      date: existing.date,
      time: existing.time,
      location: existing.location,
      hideCountdown: existing.hideCountdown,
    };
  },
});

/**
 * עדכון מועד ומיקום המסע הבא + צ'קבוקס הסתרת הספירה לאחור - מורשה לאדמין בלבד!
 */
export const updateNextTripSettings = mutation({
  args: {
    requesterClerkId: v.string(),
    date: v.string(),
    time: v.string(),
    location: v.string(),
    hideCountdown: v.boolean(),
  },
  handler: async (ctx, args) => {
    const requester = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", args.requesterClerkId))
      .unique();

    if (!requester || requester.role !== "admin") {
      throw new Error(
        "הרשאה נדחתה: רק אדמין יכול לעדכן את מועד המסע הבא והספירה לאחור."
      );
    }

    const existing = await ctx.db
      .query("nextTripSettings")
      .withIndex("by_key", (q) => q.eq("key", "global"))
      .unique();

    const payload = {
      key: "global" as const,
      date: args.date.trim(),
      time: args.time.trim() || "07:00",
      location: args.location.trim(),
      hideCountdown: args.hideCountdown,
      updatedAt: Date.now(),
    };

    if (existing) {
      await ctx.db.patch(existing._id, payload);
      return existing._id;
    }

    return await ctx.db.insert("nextTripSettings", payload);
  },
});
