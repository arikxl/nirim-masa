"use client";

import React, { useEffect, useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { useUser } from "@clerk/nextjs";
import { api } from "../../convex/_generated/api";
import type { UserRole } from "../../convex/schema";
import { ROLE_LABELS, UNASSIGNED_CLASS } from "@/lib/convex-config";
import { Check, Loader2 } from "lucide-react";

export function ConvexUserSyncPanel() {
  const { user, isLoaded } = useUser();
  const syncUser = useMutation(api.users.syncUser);

  const convexUser = useQuery(
    api.users.getUserByClerkId,
    user?.id ? { clerkId: user.id } : "skip"
  );

  const [isSyncing, setIsSyncing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoaded || !user) return;

    let cancelled = false;
    const email = user.primaryEmailAddress?.emailAddress ?? "";
    const name =
      user.fullName ||
      user.firstName ||
      email.split("@")[0] ||
      "משתמש מסע ניצן נירים";

    setIsSyncing(true);
    setSyncError(null);

    syncUser({
      clerkId: user.id,
      email,
      name,
      imageUrl: user.imageUrl,
    })
      .catch((err: unknown) => {
        if (!cancelled) {
          setSyncError(
            err instanceof Error
              ? err.message
              : "שגיאה בסנכרון המשתמש מול Convex"
          );
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsSyncing(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [
    isLoaded,
    user,
    user?.id,
    user?.fullName,
    user?.firstName,
    user?.primaryEmailAddress?.emailAddress,
    user?.imageUrl,
    syncUser,
  ]);

  if (!isLoaded || !user) return null;

  const currentRole: UserRole = convexUser?.role ?? "student";
  const roleInfo = ROLE_LABELS[currentRole];
  const hasClass = currentRole === "student" || currentRole === "teacher";
  const currentClass = convexUser?.className || UNASSIGNED_CLASS;

  return (
    <div className="w-full flex flex-col gap-gutter-md text-start">
      {syncError && (
        <p className="text-label-sm text-on-error-container bg-error-container rounded-xl p-3">
          {syncError}
        </p>
      )}

      {/* Stitch _4 2-column recessed tiles for Role & Class */}
      <div className={`grid gap-gutter-md ${hasClass ? "grid-cols-2" : "grid-cols-1"}`}>
        <div className="p-gutter-md rounded-xl bg-surface-container-low flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm text-on-surface-variant">
            תפקיד
          </span>
          <span className="font-title text-title-md text-on-surface">
            {roleInfo.label}
          </span>
        </div>

        {hasClass && (
          <div className="p-gutter-md rounded-xl bg-surface-container-low flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-on-surface-variant">
              כיתה משויכת
            </span>
            <span className="font-title text-title-md text-on-surface">
              {currentClass === UNASSIGNED_CLASS
                ? UNASSIGNED_CLASS
                : `כיתה ${currentClass}`}
            </span>
          </div>
        )}
      </div>

      {/* Subtle sync status indicator */}
      <div className="flex items-center justify-between text-label-sm text-on-surface-variant">
        <span>סנכרון חשבון</span>
        {isSyncing || convexUser === undefined ? (
          <span className="inline-flex items-center gap-1 text-on-surface-variant">
            <Loader2 className="w-3.5 h-3.5 animate-spin text-primary" />
            <span>מסנכרן...</span>
          </span>
        ) : convexUser ? (
          <span className="inline-flex items-center gap-1 text-primary font-label">
            <Check className="w-3.5 h-3.5" />
            <span>מחובר ומסונכרן</span>
          </span>
        ) : null}
      </div>
    </div>
  );
}
