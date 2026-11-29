"use client";

import React from "react";
import Link from "next/link";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import {
  ArrowRight,
  ArrowUpRight,
  Compass,
  GraduationCap,
  MapPin,
  Route,
  UserCheck,
  Users,
} from "lucide-react";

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

function ClassCard({ item }: { item: ClassOverviewItem }) {
  const hasTeacher = item.teachers.length > 0;
  const hasStudents = item.students.length > 0;

  return (
    <article className="rounded-3xl bg-white border border-slate-200/90 shadow-sm p-6 flex flex-col gap-6">
      {/* כותרת הכיתה */}
      <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-brand-700 text-white flex items-center justify-center font-extrabold text-lg shadow-xs shrink-0">
            {item.className}
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-slate-900">
              כיתה {item.className}
            </h2>
            <p className="text-xs text-slate-500">
              {item.hasData
                ? `${item.stats.studentCount} תלמידים רשומים בכיתה`
                : "מבנה כיתה מוכן – טרם שויכו משתמשים"}
            </p>
          </div>
        </div>

        <span
          className={`text-xs font-bold px-3 py-1 rounded-full border ${
            item.hasData
              ? "bg-brand-50 text-brand-800 border-brand-200"
              : "bg-slate-100 text-slate-500 border-slate-200"
          }`}
        >
          {item.hasData ? "כיתה פעילה" : "שלד כיתה ריק"}
        </span>
      </div>

      {/* 1. מחנך הכיתה */}
      <div className="flex flex-col gap-2">
        <span className="text-xs font-bold text-slate-600 flex items-center gap-1.5">
          <UserCheck className="w-4 h-4 text-blue-700" />
          <span>מחנך / מורה מלווה</span>
        </span>

        {hasTeacher ? (
          <div className="flex flex-col gap-2">
            {item.teachers.map((teacher) => (
              <div
                key={teacher._id}
                className="flex items-center gap-3 p-3.5 rounded-2xl bg-blue-50/70 border border-blue-200/80"
              >
                {teacher.imageUrl ? (
                  <img
                    src={teacher.imageUrl}
                    alt=""
                    width={40}
                    height={40}
                    className="w-10 h-10 rounded-full object-cover border border-blue-200 shrink-0 block"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-blue-700 text-white font-bold text-xs flex items-center justify-center shrink-0">
                    {teacher.name.slice(0, 2)}
                  </div>
                )}
                <div className="flex flex-col min-w-0">
                  <span className="font-bold text-sm text-slate-900 truncate">
                    {teacher.name}
                  </span>
                  <span className="text-xs text-slate-500 truncate">
                    {teacher.email}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          /* שלד ריק למחנך כשאין עדיין מחנך משויך */
          <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-slate-50/80 border border-dashed border-slate-300">
            <div className="w-10 h-10 rounded-full bg-slate-200/80 border border-slate-300 flex items-center justify-center text-slate-400 shrink-0">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div className="flex flex-col gap-1 flex-1">
              <span className="text-xs font-bold text-slate-500">
                טרם הוקצה מחנך לכיתה {item.className}
              </span>
              <div className="h-2.5 w-36 rounded-full bg-slate-200/80" />
            </div>
          </div>
        )}
      </div>

      {/* 2. נתונים ממוצעים של המסעות בכיתה */}
      <div className="flex flex-col gap-2.5">
        <span className="text-xs font-bold text-slate-600 flex items-center gap-1.5">
          <Route className="w-4 h-4 text-brand-700" />
          <span>נתונים ממוצעים של המסעות בכיתה</span>
        </span>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <div
            className={`p-3 rounded-2xl border flex flex-col gap-1 ${
              hasStudents
                ? "bg-brand-50/50 border-brand-200/80"
                : "bg-slate-50/70 border-dashed border-slate-200"
            }`}
          >
            <span className="text-[11px] text-slate-500 flex items-center gap-1">
              <Compass className="w-3.5 h-3.5 text-brand-700" />
              <span>ממוצע מסעות לתלמיד</span>
            </span>
            {hasStudents ? (
              <span className="text-base font-extrabold text-slate-900">
                {item.stats.avgTripsPerStudent}
              </span>
            ) : (
              <div className="flex items-center gap-1.5 pt-0.5">
                <span className="text-sm font-bold text-slate-400">—</span>
                <div className="h-2.5 w-10 rounded-full bg-slate-200" />
              </div>
            )}
          </div>

          <div
            className={`p-3 rounded-2xl border flex flex-col gap-1 ${
              hasStudents
                ? "bg-brand-50/50 border-brand-200/80"
                : "bg-slate-50/70 border-dashed border-slate-200"
            }`}
          >
            <span className="text-[11px] text-slate-500 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-brand-700" />
              <span>ממוצע ק״מ לתלמיד</span>
            </span>
            {hasStudents ? (
              <span className="text-base font-extrabold text-brand-800">
                {item.stats.avgKmPerStudent} ק״מ
              </span>
            ) : (
              <div className="flex items-center gap-1.5 pt-0.5">
                <span className="text-sm font-bold text-slate-400">— ק״מ</span>
                <div className="h-2.5 w-8 rounded-full bg-slate-200" />
              </div>
            )}
          </div>

          <div
            className={`p-3 rounded-2xl border flex flex-col gap-1 ${
              hasStudents
                ? "bg-brand-50/50 border-brand-200/80"
                : "bg-slate-50/70 border-dashed border-slate-200"
            }`}
          >
            <span className="text-[11px] text-slate-500 flex items-center gap-1">
              <ArrowUpRight className="w-3.5 h-3.5 text-brand-700" />
              <span>ממוצע טיפוס לתלמיד</span>
            </span>
            {hasStudents ? (
              <span className="text-base font-extrabold text-slate-900">
                {item.stats.avgElevationGainPerStudent} מ׳
              </span>
            ) : (
              <div className="flex items-center gap-1.5 pt-0.5">
                <span className="text-sm font-bold text-slate-400">— מ׳</span>
                <div className="h-2.5 w-8 rounded-full bg-slate-200" />
              </div>
            )}
          </div>

          <div
            className={`p-3 rounded-2xl border flex flex-col gap-1 ${
              hasStudents
                ? "bg-brand-50/50 border-brand-200/80"
                : "bg-slate-50/70 border-dashed border-slate-200"
            }`}
          >
            <span className="text-[11px] text-slate-500 flex items-center gap-1">
              <Route className="w-3.5 h-3.5 text-amber-700" />
              <span>סה״כ ק״מ כיתתי</span>
            </span>
            {hasStudents ? (
              <span className="text-base font-extrabold text-slate-900">
                {item.stats.totalClassKm} ק״מ
              </span>
            ) : (
              <div className="flex items-center gap-1.5 pt-0.5">
                <span className="text-sm font-bold text-slate-400">— ק״מ</span>
                <div className="h-2.5 w-8 rounded-full bg-slate-200" />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 3. התלמידים שבכיתה */}
      <div className="flex flex-col gap-2.5 pt-1">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-600 flex items-center gap-1.5">
            <Users className="w-4 h-4 text-brand-700" />
            <span>התלמידים שבכיתה ({item.students.length})</span>
          </span>
        </div>

        {hasStudents ? (
          <ul className="divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-slate-50/50 overflow-clip m-0 p-0 list-none">
            {item.students.map((student) => (
              <li
                key={student._id}
                className="p-3.5 flex items-center justify-between gap-3 bg-white hover:bg-slate-50/80 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  {student.imageUrl ? (
                    <img
                      src={student.imageUrl}
                      alt=""
                      width={34}
                      height={34}
                      className="w-8 h-8 rounded-full object-cover border border-slate-200 shrink-0 block"
                    />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-brand-100 text-brand-800 font-bold text-xs flex items-center justify-center shrink-0">
                      {student.name.slice(0, 2)}
                    </div>
                  )}
                  <div className="flex flex-col min-w-0">
                    <span className="font-bold text-sm text-slate-900 truncate">
                      {student.name}
                    </span>
                    <span className="text-[11px] text-slate-500 truncate">
                      {student.tripNames.length > 0
                        ? student.tripNames.join(" • ")
                        : "טרם שויכו מסעות"}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                    {student.tripsCount} מסעות
                  </span>
                  <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-brand-50 text-brand-800 border border-brand-200">
                    {student.totalKm} ק״מ
                  </span>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          /* שלד ריק לרשימת התלמידים כשאין עדיין תלמידים בכיתה */
          <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/60 p-4 flex flex-col gap-3">
            <p className="text-xs text-slate-500 font-medium text-center">
              טרם שויכו תלמידים לכיתה {item.className} — שלד תצוגה מקדימה:
            </p>
            <div className="flex flex-col gap-2">
              {[1, 2, 3].map((placeholderIdx) => (
                <div
                  key={placeholderIdx}
                  className="p-2.5 rounded-xl bg-white/80 border border-slate-200/70 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-full bg-slate-200/80 shrink-0" />
                    <div className="flex flex-col gap-1.5">
                      <div className="h-2.5 w-24 rounded-full bg-slate-200" />
                      <div className="h-2 w-16 rounded-full bg-slate-100" />
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="h-5 w-14 rounded-full bg-slate-100 border border-slate-200/60" />
                    <div className="h-5 w-14 rounded-full bg-brand-50/60 border border-brand-100" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </article>
  );
}

function LiveClassesOverview() {
  const classesData = useQuery(api.users.getClassesOverview, {});
  const items = classesData ?? SKELETON_CLASSES;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {items.map((item) => (
        <ClassCard key={item.className} item={item} />
      ))}
    </div>
  );
}

export function ClassesOverviewClient({
  isConvexReady,
}: {
  isConvexReady: boolean;
}) {
  return (
    <section className="py-10 sm:py-14 px-4 sm:px-6 lg:px-8 flex-1">
      <div className="max-w-7xl mx-auto flex flex-col gap-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-col gap-2">
            <div className="inline-flex items-center gap-2 text-xs font-bold text-brand-800 bg-brand-100/80 border border-brand-200 px-3.5 py-1 rounded-full w-fit">
              <GraduationCap className="w-4 h-4 text-brand-700" />
              <span>מבט כיתתי – מסע נירים</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900">
              הכיתות שלנו
            </h1>
            <p className="text-sm sm:text-base text-slate-600 max-w-2xl">
              ריכוז כל הכיתות במערכת, מחנך הכיתה, רשימת התלמידים המשויכים
              והנתונים הממוצעים של המסעות לכל כיתה.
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

        {isConvexReady ? (
          <LiveClassesOverview />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {SKELETON_CLASSES.map((item) => (
              <ClassCard key={item.className} item={item} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
