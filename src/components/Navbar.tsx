"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Show, SignInButton, UserButton } from "@clerk/nextjs";
import { Backpack, Camera, Compass, GraduationCap, LogIn } from "lucide-react";

export function Navbar({ isConfigured }: { isConfigured: boolean }) {
  const pathname = usePathname();
  const isClassesPage = pathname === "/classes";
  const isGalleryPage = pathname === "/gallery";
  const isEquipmentPage = pathname === "/equipment";

  return (
    <header className="w-full sticky top-0 z-30 bg-sand-50/85 backdrop-blur-md border-b border-brand-900/10 print:hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 sm:gap-3">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-slate-900 no-underline group shrink-0"
        >
          <span className="w-10 h-10 rounded-xl bg-brand-700 text-white flex items-center justify-center shadow-sm group-hover:bg-brand-800 transition-colors">
            <Compass className="w-5 h-5" />
          </span>
          <div className="flex flex-col">
            <span className="font-extrabold text-lg leading-tight tracking-tight text-slate-900">
              מסע נירים
            </span>
            <span className="text-[11px] text-brand-700 font-medium leading-none">
              חינוך, שטח וקהילה
            </span>
          </div>
        </Link>

        <nav
          aria-label="ניווט ראשי"
          className="flex items-center gap-1.5 sm:gap-3 text-xs sm:text-sm font-medium text-slate-600 overflow-x-auto py-1"
        >
          <Link
            href="/classes"
            className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl font-bold transition-colors no-underline shrink-0 ${
              isClassesPage
                ? "bg-brand-700 text-white shadow-xs"
                : "bg-brand-50/80 text-brand-800 hover:bg-brand-100 border border-brand-200/80"
            }`}
          >
            <GraduationCap className="w-4 h-4 shrink-0" />
            <span>הכיתות שלנו</span>
          </Link>

          <Link
            href="/gallery"
            className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl font-bold transition-colors no-underline shrink-0 ${
              isGalleryPage
                ? "bg-brand-700 text-white shadow-xs"
                : "bg-brand-50/80 text-brand-800 hover:bg-brand-100 border border-brand-200/80"
            }`}
          >
            <Camera className="w-4 h-4 shrink-0" />
            <span>גלריית תמונות</span>
          </Link>

          <Link
            href="/equipment"
            className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl font-bold transition-colors no-underline shrink-0 ${
              isEquipmentPage
                ? "bg-brand-700 text-white shadow-xs"
                : "bg-brand-50/80 text-brand-800 hover:bg-brand-100 border border-brand-200/80"
            }`}
          >
            <Backpack className="w-4 h-4 shrink-0" />
            <span>רשימת ציוד</span>
          </Link>

          <Link
            href="/#contact"
            className="hidden lg:inline-block hover:text-brand-700 transition-colors no-underline px-2 shrink-0"
          >
            תמיכה וקשר
          </Link>
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          {isConfigured ? (
            <>
              <Show when="signed-out">
                <SignInButton mode="modal">
                  <button
                    type="button"
                    className="inline-flex items-center gap-2 px-3 sm:px-3.5 py-2 rounded-xl bg-brand-50 text-brand-800 hover:bg-brand-100 border border-brand-200 text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                  >
                    <LogIn className="w-4 h-4" />
                    <span>התחברות</span>
                  </button>
                </SignInButton>
              </Show>
              <Show when="signed-in">
                <UserButton />
              </Show>
            </>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-brand-50 text-brand-800 border border-brand-200 text-xs font-medium">
              <span className="w-2 h-2 rounded-full bg-brand-500 animate-pulse" />
              <span>Clerk מוכן לחיבור</span>
            </span>
          )}
        </div>
      </div>
    </header>
  );
}
