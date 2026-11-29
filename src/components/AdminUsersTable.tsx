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

  // איסוף כל שמות הכיתות הקיימים (ט׳-י״ב + כיתות מותאמות אישית שכבר הוזנו)
  const availableClasses = useMemo(() => {
    const set = new Set<string>(PRESET_CLASSES);
    for (const u of users ?? []) {
      if (u.className && u.className.trim()) {
        set.add(u.className.trim());
      }
    }
    return Array.from(set);
  }, [users]);

  // רק אדמינים רואים את הטבלה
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
      className="py-10 sm:py-14 px-4 sm:px-6 lg:px-8 bg-brand-950/[0.02] border-t border-brand-900/10"
    >
      <div className="max-w-7xl mx-auto flex flex-col gap-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-col gap-1.5 text-start">
            <div className="inline-flex items-center gap-2 text-xs font-bold text-purple-800 bg-purple-100 border border-purple-200 px-3 py-1 rounded-full w-fit">
              <Shield className="w-3.5 h-3.5" />
              <span>אזור ניהול – גלוי לאדמינים בלבד</span>
            </div>
            <h2
              id="admin-users-heading"
              className="text-xl sm:text-2xl font-extrabold text-slate-900"
            >
              טבלת משתמשים שהתחברו למערכת
            </h2>
            <p className="text-sm text-slate-600">
              ניהול הרשאות, מינוי מורים והקצאת כיתה (ט׳ עד י״ב או שם כיתה מותאם
              אישית) לכל מורה ותלמיד.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-white border border-slate-200 shadow-xs text-sm font-semibold text-slate-700 self-start sm:self-center">
            <Users className="w-4 h-4 text-brand-700" />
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
              טבלת כל המשתמשים שהתחברו למערכת מסע נירים, דרגות ההרשאה והכיתות
              שלהם
            </caption>
            <thead>
              <tr>
                <th scope="col">משתמש</th>
                <th scope="col">אימייל</th>
                <th scope="col">דרגה נוכחית</th>
                <th scope="col">שינוי דרגה</th>
                <th scope="col">כיתה (מורה / תלמיד)</th>
                <th scope="col">כניסה אחרונה</th>
              </tr>
            </thead>
            <tbody>
              {!users ? (
                <tr>
                  <th scope="row" className="text-slate-500">
                    טוען משתמשים מ-Convex...
                  </th>
                  <td />
                  <td />
                  <td />
                  <td />
                  <td />
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <th scope="row" className="text-slate-500">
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
                              className="w-9 h-9 rounded-full object-cover border border-slate-200 shrink-0 block"
                            />
                          ) : (
                            <div className="w-9 h-9 rounded-full bg-brand-100 text-brand-800 font-bold text-xs flex items-center justify-center shrink-0">
                              {u.name.slice(0, 2)}
                            </div>
                          )}
                          <div className="flex flex-col">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-slate-900 text-sm">
                                {u.name}
                              </span>
                              {isCurrentUser && (
                                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-brand-50 text-brand-700 border border-brand-200">
                                  את/ה
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </th>

                      <td className="font-mono text-xs text-slate-600">
                        {u.email || "—"}
                      </td>

                      <td>
                        <span
                          className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold border ${roleMeta.badgeClass}`}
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
                          className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 hover:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-600 disabled:opacity-50 cursor-pointer"
                        >
                          {ALL_ROLES.map((r) => (
                            <option key={r} value={r}>
                              {ROLE_LABELS[r].label}
                            </option>
                          ))}
                        </select>
                      </td>

                      {/* טור כיתה: מוצג רק למורה ולתלמיד; אדמינים ומשקיפים לא משויכים לכיתה */}
                      <td>
                        {!canHaveClass ? (
                          <span className="text-xs text-slate-400 italic">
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
                              className="w-28 rounded-xl border border-brand-400 bg-white px-2.5 py-1 text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-600"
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
                              className="p-1.5 rounded-lg bg-brand-700 text-white hover:bg-brand-800 disabled:opacity-50 cursor-pointer"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setCustomClassTargetId(null)}
                              title="ביטול"
                              className="p-1.5 rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200 cursor-pointer"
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
                              className={`rounded-xl border px-3 py-1.5 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-brand-600 disabled:opacity-50 cursor-pointer ${
                                currentClass === UNASSIGNED_CLASS
                                  ? "border-amber-200 bg-amber-50/70 text-amber-800"
                                  : "border-brand-200 bg-brand-50/70 text-brand-900"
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
                              className="p-1.5 rounded-lg text-slate-400 hover:text-brand-700 hover:bg-brand-50 transition-colors cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </td>

                      <td className="text-xs text-slate-500 whitespace-nowrap">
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
