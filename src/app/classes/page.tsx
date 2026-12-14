import React from "react";
import Link from "next/link";
import { isClerkConfigured } from "@/lib/clerk-config";
import { isConvexConfigured } from "@/lib/convex-config";
import { Navbar } from "@/components/Navbar";
import { ClassesOverviewClient } from "@/components/ClassesOverviewClient";

export default function ClassesPage() {
  const clerkConfigured = isClerkConfigured();
  const convexReady = isConvexConfigured();

  return (
    <div className="min-h-dvh flex flex-col bg-surface pb-16 md:pb-0">
      <Navbar isConfigured={clerkConfigured} />
      <main className="flex-1 flex flex-col">
        <ClassesOverviewClient isConvexReady={convexReady} />
      </main>
      <footer className="border-t border-outline-variant bg-surface-container-lowest py-gutter-lg px-4 sm:px-page-margin">
        <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-gutter-md">
          <p className="font-label text-label-sm text-on-surface-variant">
            © {new Date().getFullYear()} מסע ניצן נירים — תצוגת כיתות, מחנכים וממוצעי
            מסעות
          </p>
          <div className="flex items-center gap-gutter-lg font-label text-label-sm text-on-surface-variant">
            <Link href="/" className="hover:text-primary no-underline">
              דף הבית
            </Link>
            <Link href="/gallery" className="hover:text-primary no-underline">
              גלריית תמונות
            </Link>
            <Link href="/equipment" className="hover:text-primary no-underline">
              רשימת ציוד
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
