"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { ArrowLeft, GraduationCap, Users } from "lucide-react";

type ClassOverviewItem = {
  className: string;
  hasData: boolean;
  teachers: Array<{
    _id: string;
    name: string;
    email: string;
    imageUrl?: string;
  }>;
  students: Array<{
    _id: string;
    name: string;
    email: string;
    imageUrl?: string;
    tripsCount: number;
    totalKm: number;
    totalElevationGainM: number;
    tripNames: string[];
  }>;
  stats: {
    studentCount: number;
    avgTripsPerStudent: number;
    avgKmPerStudent: number;
    avgElevationGainPerStudent: number;
    totalClassKm: number;
  };
};

const SKELETON_CLASSES: ClassOverviewItem[] = ["ט׳", "י׳", "י״א", "י״ב"].map(
  (cls) => ({
    className: cls,
    hasData: false,
    teachers: [],
    students: [],
    stats: {
      studentCount: 0,
      avgTripsPerStudent: 0,
      avgKmPerStudent: 0,
      avgElevationGainPerStudent: 0,
      totalClassKm: 0,
    },
  })
);

const AVATAR_TONES = [
  "bg-secondary text-on-secondary",
  "bg-primary text-on-primary",
  "bg-tertiary text-on-tertiary",
];

function ClassCard({ item }: { item: ClassOverviewItem }) {
  const hasTeacher = item.teachers.length > 0;
  const hasStudents = item.students.length > 0;
  const teacherNames = item.teachers.map((t) => t.name).join(", ");

  return (
    <article className="h-full flex flex-col justify-between gap-gutter-md p-gutter-lg rounded-2xl bg-surface-container-lowest border border-outline-variant">
      <div className="flex flex-col gap-gutter-md">
        {/* Card Header — Stitch _10 Club Card */}
        <header className="flex items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-md min-w-0">
            {item.hasData ? (
              <span className="story-ring shrink-0">
                <span className="w-12 h-12 rounded-full bg-surface-container-lowest flex items-center justify-center font-display text-headline-md text-on-surface">
                  {item.className}
                </span>
              </span>
            ) : (
              <span className="w-12 h-12 rounded-full bg-surface-container-low border border-outline-variant flex items-center justify-center font-display text-headline-md text-on-surface shrink-0">
                {item.className}
              </span>
            )}

            <div className="flex flex-col min-w-0">
              <h2 className="font-title text-title-lg text-on-surface truncate">
                כיתה {item.className}
              </h2>
              <span className="font-label text-label-sm text-on-surface-variant truncate">
                {hasTeacher
                  ? `מחנך מלווה: ${teacherNames}`
                  : "טרם הוקצה מחנך מלווה"}
              </span>
            </div>
          </div>

          <span
            className={`px-3 py-1 rounded-full font-label text-label-sm tabular-nums shrink-0 ${
              hasStudents
                ? "bg-secondary-container text-on-secondary-container"
                : "bg-surface-container-low text-on-surface-variant"
            }`}
          >
            {item.stats.studentCount} תלמידים
          </span>
        </header>

        {/* Class Stats Strip — 4 Recessed Boxes */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-sm">
          <div className="p-gutter-sm rounded-xl bg-surface-container-low flex flex-col">
            <span className="font-label text-label-sm text-on-surface-variant">
              ממוצע מסעות
            </span>
            <span
              className={`font-title text-title-md tabular-nums ${
                hasStudents ? "text-on-surface" : "text-on-surface-variant"
              }`}
            >
              {hasStudents ? item.stats.avgTripsPerStudent : "—"}
            </span>
          </div>

          <div className="p-gutter-sm rounded-xl bg-surface-container-low flex flex-col">
            <span className="font-label text-label-sm text-on-surface-variant">
              ממוצע ק״מ
            </span>
            <span
              className={`font-title text-title-md tabular-nums ${
                hasStudents ? "text-primary" : "text-on-surface-variant"
              }`}
            >
              {hasStudents ? item.stats.avgKmPerStudent : "—"}
            </span>
          </div>

          <div className="p-gutter-sm rounded-xl bg-surface-container-low flex flex-col">
            <span className="font-label text-label-sm text-on-surface-variant">
              ממוצע טיפוס
            </span>
            <span
              className={`font-title text-title-md tabular-nums ${
                hasStudents ? "text-on-surface" : "text-on-surface-variant"
              }`}
            >
              {hasStudents ? `${item.stats.avgElevationGainPerStudent} מ׳` : "—"}
            </span>
          </div>

          <div className="p-gutter-sm rounded-xl bg-surface-container-low flex flex-col">
            <span className="font-label text-label-sm text-on-surface-variant">
              סה״כ כיתתי
            </span>
            <span
              className={`font-title text-title-md tabular-nums ${
                hasStudents ? "text-secondary" : "text-on-surface-variant"
              }`}
            >
              {hasStudents ? `${item.stats.totalClassKm} ק״מ` : "—"}
            </span>
          </div>
        </div>

        {/* Students List / Friendly Skeleton */}
        {hasStudents ? (
          <div className="flex flex-col gap-gutter-sm pt-gutter-xs">
            <span className="font-label text-label-sm text-on-surface-variant flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-primary" />
              <span>חברי הקבוצה</span>
            </span>

            <ul className="flex flex-col gap-2 m-0 p-0 list-none">
              {item.students.map((student, idx) => (
                <li
                  key={student._id}
                  className="px-3 py-2.5 rounded-xl bg-surface-container-low flex items-center justify-between gap-gutter-sm"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {student.imageUrl ? (
                      <img
                        src={student.imageUrl}
                        alt=""
                        width={28}
                        height={28}
                        className="w-7 h-7 rounded-full object-cover border border-outline-variant shrink-0 block"
                      />
                    ) : (
                      <span
                        className={`w-7 h-7 rounded-full flex items-center justify-center font-label text-[11px] shrink-0 ${
                          AVATAR_TONES[idx % AVATAR_TONES.length]
                        }`}
                      >
                        {student.name.slice(0, 1)}
                      </span>
                    )}
                    <div className="flex flex-col min-w-0">
                      <span className="font-label text-label-lg text-on-surface truncate">
                        {student.name}
                      </span>
                      <span className="text-[11px] text-on-surface-variant truncate">
                        {student.tripNames.length > 0
                          ? student.tripNames.join(" • ")
                          : "טרם שויכו מסעות"}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0 tabular-nums">
                    <span className="px-2 py-0.5 rounded-full bg-surface-container-lowest border border-outline-variant font-label text-[11px] text-on-surface-variant">
                      {student.tripsCount} מסעות
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-on-primary-container/70 font-label text-[11px] text-primary">
                      {student.totalKm} ק״מ
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <div className="p-gutter-md rounded-xl bg-surface-container-low border border-dashed border-outline-variant flex flex-col gap-3">
            <p className="font-body text-body-md text-on-surface-variant text-center">
              הכיתה מוכנה לקליטת תלמידים ומסלולים
            </p>
            <div className="flex flex-col gap-2">
              {[1, 2].map((idx) => (
                <div
                  key={idx}
                  className="p-2.5 rounded-xl bg-surface-container-lowest border border-outline-variant/60 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-6 h-6 rounded-full bg-surface-container-high shrink-0" />
                    <div className="h-2.5 w-24 rounded-full bg-surface-container-high" />
                  </div>
                  <div className="h-4 w-14 rounded-full bg-surface-container-low" />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Card Footer */}
      <footer className="pt-gutter-sm border-t border-outline-variant flex items-center justify-between gap-2">
        <span
          className={`font-label text-label-sm ${
            item.hasData ? "text-primary" : "text-on-surface-variant"
          }`}
        >
          {item.hasData ? "כיתה פעילה במסע ניצן נירים" : "בהכנה למסע הראשון"}
        </span>
        <Link
          href="/gallery"
          className="inline-flex items-center gap-1 font-label text-label-lg text-secondary hover:underline no-underline"
        >
          <span>לתמונות הגלריה</span>
          <ArrowLeft className="w-3.5 h-3.5" />
        </Link>
      </footer>
    </article>
  );
}

function ClassesGridWithFilter({ items }: { items: ClassOverviewItem[] }) {
  const [selectedFilter, setSelectedFilter] = useState<string>("all");

  const filterNames = useMemo(
    () => items.map((i) => i.className),
    [items]
  );

  const visibleItems = useMemo(() => {
    if (selectedFilter === "all") return items;
    return items.filter((item) => item.className === selectedFilter);
  }, [items, selectedFilter]);

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Page Header + Grade Filter Pills (Stitch _10) */}
      <section className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <div className="inline-flex items-center gap-1.5 font-label text-label-sm text-primary">
            <GraduationCap className="w-4 h-4" />
            <span>מבט כיתתי</span>
          </div>
          <h1 className="font-display text-display-lg-mobile sm:text-display-lg text-on-surface">
            הכיתות שלנו
          </h1>
          <p className="font-body text-body-md text-on-surface-variant">
            המחנכים המלווים, ממוצעי המסעות והתלמידים בכל שכבה
          </p>
        </div>

        {/* Grade Filter Pills */}
        <div
          className="flex flex-wrap items-center gap-1 p-1 rounded-full bg-surface-container-lowest border border-outline-variant"
          role="tablist"
          aria-label="סינון לפי שכבה"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedFilter === "all"}
            onClick={() => setSelectedFilter("all")}
            className={`px-4 py-1.5 rounded-full font-label text-label-lg transition-colors duration-state-change cursor-pointer ${
              selectedFilter === "all"
                ? "bg-primary text-on-primary"
                : "text-on-surface-variant hover:text-on-surface"
            }`}
          >
            הכל
          </button>
          {filterNames.map((name) => (
            <button
              key={name}
              type="button"
              role="tab"
              aria-selected={selectedFilter === name}
              onClick={() => setSelectedFilter(name)}
              className={`px-4 py-1.5 rounded-full font-label text-label-lg transition-colors duration-state-change cursor-pointer ${
                selectedFilter === name
                  ? "bg-primary text-on-primary"
                  : "text-on-surface-variant hover:text-on-surface"
              }`}
            >
              {name}
            </button>
          ))}
        </div>
      </section>

      {/* 2-Column Classes Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg items-stretch">
        {visibleItems.map((item) => (
          <ClassCard key={item.className} item={item} />
        ))}
      </section>
    </div>
  );
}

function LiveClassesOverview() {
  const classesData = useQuery(api.users.getClassesOverview, {});
  const items = classesData ?? SKELETON_CLASSES;
  return <ClassesGridWithFilter items={items} />;
}

export function ClassesOverviewClient({
  isConvexReady,
}: {
  isConvexReady: boolean;
}) {
  return (
    <section className="py-gutter-lg sm:py-section px-4 sm:px-page-margin flex-1">
      <div className="max-w-5xl mx-auto">
        {isConvexReady ? (
          <LiveClassesOverview />
        ) : (
          <ClassesGridWithFilter items={SKELETON_CLASSES} />
        )}
      </div>
    </section>
  );
}
