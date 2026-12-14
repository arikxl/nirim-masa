"use client";

import React, { useMemo, useState } from "react";
import { Show, useUser } from "@clerk/nextjs";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import type { UserRole } from "../../convex/schema";
import {
  PRESET_CLASSES,
  ROLE_LABELS,
  UNASSIGNED_CLASS,
} from "@/lib/convex-config";
import { Check, Pencil, Shield, Users, X } from "lucide-react";

const ALL_ROLES: UserRole[] = ["student", "teacher", "admin", "observer"];
const CUSTOM_CLASS_OPTION = "__custom__";

function AdminUsersTableContent() {
  const { user, isLoaded } = useUser();
  const updateUserRole = useMutation(api.users.updateUserRole);
  const updateUserClass = useMutation(api.users.updateUserClass);

  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [customClassTargetId, setCustomClassTargetId] = useState<string | null>(
    null
  );
  const [customClassInput, setCustomClassInput] = useState<string>("");

  const currentUser = useQuery(
    api.users.getUserByClerkId,
    isLoaded && user?.id ? { clerkId: user.id } : "skip"
  );

  const isAdmin = currentUser?.role === "admin";

  const users = useQuery(
    api.users.listUsersForAdmin,
    isLoaded && user?.id && isAdmin ? { requesterClerkId: user.id } : "skip"
  );

  const availableClasses = useMemo(() => {
    const set = new Set<string>(PRESET_CLASSES);
    for (const u of users ?? []) {
      if (u.className && u.className.trim()) {
        set.add(u.className.trim());
      }
    }
    return Array.from(set);
  }, [users]);

  if (!isLoaded || !user || !isAdmin) {
    return null;
  }

  const handleRoleChange = async (targetClerkId: string, newRole: UserRole) => {
    setUpdatingId(targetClerkId);
    try {
      await updateUserRole({
        requesterClerkId: user.id,
        clerkId: targetClerkId,
        role: newRole,
      });
      if (
        customClassTargetId === targetClerkId &&
        (newRole === "admin" || newRole === "observer")
      ) {
        setCustomClassTargetId(null);
        setCustomClassInput("");
      }
    } finally {
      setUpdatingId(null);
    }
  };

  const handleClassChange = async (
    targetClerkId: string,
    newClassName: string
  ) => {
    setUpdatingId(targetClerkId);
    try {
      await updateUserClass({
        requesterClerkId: user.id,
        clerkId: targetClerkId,
        className: newClassName,
      });
      setCustomClassTargetId(null);
      setCustomClassInput("");
    } finally {
      setUpdatingId(null);
    }
  };

  const openCustomClassEditor = (
    targetClerkId: string,
    currentClass?: string
  ) => {
    setCustomClassTargetId(targetClerkId);
    setCustomClassInput(
      currentClass && currentClass !== UNASSIGNED_CLASS ? currentClass : ""
    );
  };

  return (
    <section
      id="admin-users"
      aria-labelledby="admin-users-heading"
      className="py-section px-4 sm:px-page-margin bg-surface border-t border-outline-variant"
    >
      <div className="max-w-6xl mx-auto flex flex-col gap-gutter-lg">
        <div className="flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs text-start">
            <div className="inline-flex items-center gap-1.5 text-label-sm font-label text-on-secondary-container bg-secondary-container px-3 py-1 rounded-full w-fit">
              <Shield className="w-3.5 h-3.5 text-secondary" />
              <span>אזור ניהול — גלוי לאדמינים בלבד</span>
            </div>
            <h2
              id="admin-users-heading"
              className="font-headline text-headline-lg-mobile sm:text-headline-lg text-on-surface"
            >
              ניהול משתמשים, דרגות וכיתות
            </h2>
            <p className="font-body text-body-md text-on-surface-variant">
              מינוי מורים והקצאת כיתה (ט׳ עד י״ב או שם כיתה מותאם אישית) לכל
              מורה ותלמיד.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-surface-container-lowest border border-outline-variant font-label text-label-lg text-on-surface tabular-nums">
            <Users className="w-4 h-4 text-primary" />
            <span>סה״כ רשומים: {users ? users.length : "..."}</span>
          </div>
        </div>

        <div
          tabIndex={0}
          role="region"
          aria-labelledby="admin-users-table-caption"
          className="admin-table-wrapper"
        >
          <table className="admin-users-table">
            <caption id="admin-users-table-caption" className="sr-only">
              טבלת כל המשתמשים שהתחברו למערכת מסע ניצן נירים, תפקידים ההרשאה והכיתות
              שלהם
            </caption>
            <thead>
              <tr>
                <th scope="col">משתמש</th>
                <th scope="col">אימייל</th>
                <th scope="col">תפקיד נוכחי</th>
                <th scope="col">שינוי תפקיד</th>
                <th scope="col">כיתה (מורה / תלמיד)</th>
                <th scope="col">כניסה אחרונה</th>
              </tr>
            </thead>
            <tbody>
              {!users ? (
                <tr>
                  <th scope="row" className="text-on-surface-variant">
                    טוען משתמשים...
                  </th>
                  <td />
                  <td />
                  <td />
                  <td />
                  <td />
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <th scope="row" className="text-on-surface-variant">
                    טרם נרשמו משתמשים
                  </th>
                  <td />
                  <td />
                  <td />
                  <td />
                  <td />
                </tr>
              ) : (
                users.map((u) => {
                  const roleMeta = ROLE_LABELS[u.role];
                  const isCurrentUser = u.clerkId === user.id;
                  const canHaveClass =
                    u.role === "student" || u.role === "teacher";
                  const currentClass = u.className || UNASSIGNED_CLASS;
                  const isEditingCustom = customClassTargetId === u.clerkId;

                  const formattedDate = new Intl.DateTimeFormat("he-IL", {
                    dateStyle: "short",
                    timeStyle: "short",
                  }).format(new Date(u.updatedAt));

                  return (
                    <tr key={u._id}>
                      <th scope="row">
                        <div className="flex items-center gap-3">
                          {u.imageUrl ? (
                            <img
                              src={u.imageUrl}
                              alt=""
                              width={36}
                              height={36}
                              className="w-9 h-9 rounded-full object-cover border border-outline-variant shrink-0 block"
                            />
                          ) : (
                            <div className="w-9 h-9 rounded-full bg-secondary text-on-secondary font-title text-label-sm flex items-center justify-center shrink-0">
                              {u.name.slice(0, 2)}
                            </div>
                          )}
                          <div className="flex items-center gap-2">
                            <span className="font-title text-label-lg text-on-surface">
                              {u.name}
                            </span>
                            {isCurrentUser && (
                              <span className="text-[11px] font-label px-2 py-0.5 rounded-full bg-on-primary-container text-primary">
                                את/ה
                              </span>
                            )}
                          </div>
                        </div>
                      </th>

                      <td className="font-mono text-xs text-on-surface-variant">
                        {u.email || "—"}
                      </td>

                      <td>
                        <span
                          className={`inline-flex items-center px-2.5 py-1 rounded-full text-label-sm font-label border ${roleMeta.badgeClass}`}
                        >
                          {roleMeta.label}
                        </span>
                      </td>

                      <td>
                        <select
                          aria-label={`שינוי דרגה עבור ${u.name}`}
                          value={u.role}
                          disabled={updatingId === u.clerkId}
                          onChange={(e) =>
                            handleRoleChange(
                              u.clerkId,
                              e.target.value as UserRole
                            )
                          }
                          className="rounded-xl border border-outline-variant bg-surface-container-low px-3 py-1.5 text-label-sm font-label text-on-surface hover:border-primary focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-50 cursor-pointer"
                        >
                          {ALL_ROLES.map((r) => (
                            <option key={r} value={r}>
                              {ROLE_LABELS[r].label}
                            </option>
                          ))}
                        </select>
                      </td>

                      <td>
                        {!canHaveClass ? (
                          <span className="text-label-sm text-outline italic">
                            לא משויך לכיתה
                          </span>
                        ) : isEditingCustom ? (
                          <div className="flex items-center gap-1.5">
                            <input
                              type="text"
                              value={customClassInput}
                              onChange={(e) =>
                                setCustomClassInput(e.target.value)
                              }
                              onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                  e.preventDefault();
                                  handleClassChange(
                                    u.clerkId,
                                    customClassInput.trim() || UNASSIGNED_CLASS
                                  );
                                } else if (e.key === "Escape") {
                                  setCustomClassTargetId(null);
                                }
                              }}
                              placeholder="הקלד שם כיתה..."
                              aria-label={`הקלדת שם כיתה מותאם אישית עבור ${u.name}`}
                              className="w-28 rounded-xl border border-primary bg-surface-container-lowest px-2.5 py-1 text-label-sm font-label text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                              autoFocus
                            />
                            <button
                              type="button"
                              disabled={updatingId === u.clerkId}
                              onClick={() =>
                                handleClassChange(
                                  u.clerkId,
                                  customClassInput.trim() || UNASSIGNED_CLASS
                                )
                              }
                              title="שמירת כיתה"
                              className="p-1.5 rounded-lg bg-primary text-on-primary hover:bg-primary-container disabled:opacity-50 cursor-pointer"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setCustomClassTargetId(null)}
                              title="ביטול"
                              className="p-1.5 rounded-lg bg-surface-container-low text-on-surface-variant hover:bg-surface-container-high cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-1.5">
                            <select
                              aria-label={`בחירת כיתה עבור ${u.name}`}
                              value={currentClass}
                              disabled={updatingId === u.clerkId}
                              onChange={(e) => {
                                const val = e.target.value;
                                if (val === CUSTOM_CLASS_OPTION) {
                                  openCustomClassEditor(
                                    u.clerkId,
                                    currentClass
                                  );
                                } else {
                                  handleClassChange(u.clerkId, val);
                                }
                              }}
                              className={`rounded-xl border px-3 py-1.5 text-label-sm font-label focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-50 cursor-pointer ${
                                currentClass === UNASSIGNED_CLASS
                                  ? "border-secondary/30 bg-secondary-container/50 text-on-secondary-container"
                                  : "border-primary/20 bg-on-primary-container/50 text-primary"
                              }`}
                            >
                              {availableClasses.map((cls) => (
                                <option key={cls} value={cls}>
                                  {cls === UNASSIGNED_CLASS
                                    ? "טרם נקבע"
                                    : `כיתה ${cls}`}
                                </option>
                              ))}
                              <option value={CUSTOM_CLASS_OPTION}>
                                + הקלדת כיתה מותאמת אישית...
                              </option>
                            </select>
                            <button
                              type="button"
                              onClick={() =>
                                openCustomClassEditor(u.clerkId, currentClass)
                              }
                              title="הקלדת שם כיתה מותאם אישית"
                              aria-label={`הקלדת שם כיתה מותאם אישית עבור ${u.name}`}
                              className="p-1.5 rounded-lg text-outline hover:text-primary hover:bg-surface-container-low transition-colors cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </td>

                      <td className="font-mono text-xs text-on-surface-variant whitespace-nowrap tabular-nums">
                        {formattedDate}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

export function AdminUsersTable({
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
      <AdminUsersTableContent />
    </Show>
  );
}
