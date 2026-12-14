"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Show, SignInButton, UserButton } from "@clerk/nextjs";
import {
  Backpack,
  Camera,
  Compass,
  GraduationCap,
  Home,
  LogIn,
  Menu,
  X,
} from "lucide-react";

export function Navbar({ isConfigured }: { isConfigured: boolean }) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isHomePage = pathname === "/";
  const isClassesPage = pathname === "/classes";
  const isGalleryPage = pathname === "/gallery";
  const isEquipmentPage = pathname === "/equipment";

  return (
    <>
      {/* Top Navigation Shell (Matches design/new/html.htm on mobile & Stitch desktop) */}
      <header className="w-full sticky top-0 z-30 bg-surface/95 backdrop-blur-md border-b border-outline-variant print:hidden">
        <div className="max-w-6xl w-full mx-auto px-gutter-md sm:px-page-margin py-gutter-sm sm:py-3 flex items-center justify-between gap-gutter-sm sm:gap-gutter-lg">
          {/* Brand Mark */}
          <Link
            href="/"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-gutter-sm sm:gap-3 text-on-surface no-underline group shrink-0 rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
          >
            <span className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-primary text-on-primary flex items-center justify-center shrink-0 transition-transform duration-state-change group-hover:scale-105">
              <Compass className="w-5 h-5" />
            </span>
            <span className="flex flex-col">
              <span className="font-title text-title-md leading-tight text-on-surface">
                מסע ניצן נירים
              </span>
              <span className="font-label text-label-sm text-on-surface-variant leading-tight">
                חינוך, שטח וקהילה
              </span>
            </span>
          </Link>

          {/* Desktop Primary Navigation */}
          <nav
            aria-label="ניווט ראשי"
            className="hidden md:flex items-center gap-gutter-xl"
          >
            <Link
              href="/"
              aria-current={isHomePage ? "page" : undefined}
              className={`inline-flex items-center gap-1.5 font-label text-label-lg transition-colors duration-state-change no-underline ${
                isHomePage
                  ? "text-primary font-bold"
                  : "text-on-surface-variant hover:text-primary"
              }`}
            >
              <Home className="w-4 h-4 shrink-0" />
              <span>דף הבית</span>
            </Link>

            <Link
              href="/classes"
              aria-current={isClassesPage ? "page" : undefined}
              className={`inline-flex items-center gap-1.5 font-label text-label-lg transition-colors duration-state-change no-underline ${
                isClassesPage
                  ? "text-primary font-bold"
                  : "text-on-surface-variant hover:text-primary"
              }`}
            >
              <GraduationCap className="w-4 h-4 shrink-0" />
              <span>הכיתות שלנו</span>
            </Link>

            <Link
              href="/gallery"
              aria-current={isGalleryPage ? "page" : undefined}
              className={`inline-flex items-center gap-1.5 font-label text-label-lg transition-colors duration-state-change no-underline ${
                isGalleryPage
                  ? "text-primary font-bold"
                  : "text-on-surface-variant hover:text-primary"
              }`}
            >
              <Camera className="w-4 h-4 shrink-0" />
              <span>גלריית תמונות</span>
            </Link>

            <Link
              href="/equipment"
              aria-current={isEquipmentPage ? "page" : undefined}
              className={`inline-flex items-center gap-1.5 font-label text-label-lg transition-colors duration-state-change no-underline ${
                isEquipmentPage
                  ? "text-primary font-bold"
                  : "text-on-surface-variant hover:text-primary"
              }`}
            >
              <Backpack className="w-4 h-4 shrink-0" />
              <span>רשימת ציוד</span>
            </Link>
          </nav>

          {/* Portal Actions & Mobile Hamburger Button */}
          <div className="flex items-center gap-gutter-sm shrink-0">
            {isConfigured ? (
              <>
                <Show when="signed-out">
                  <SignInButton mode="modal">
                    <button
                      type="button"
                      className="inline-flex items-center justify-center gap-1.5 px-gutter-md sm:px-gutter-lg h-9 sm:h-10 rounded-xl bg-primary text-on-primary hover:bg-primary-container transition-colors duration-state-change cursor-pointer"
                    >
                      <LogIn className="w-4 h-4 hidden sm:block" />
                      <span className="font-label text-label-sm sm:text-label-lg">
                        <span className="sm:hidden">התחברות</span>
                        <span className="hidden sm:inline">כניסה לפורטל</span>
                      </span>
                    </button>
                  </SignInButton>
                </Show>

                <Show when="signed-in">
                  <Link
                    href="/gallery"
                    className="hidden sm:inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-primary text-on-primary hover:bg-primary-container text-label-lg font-label transition-colors duration-state-change no-underline"
                  >
                    <Camera className="w-4 h-4" />
                    <span>העלאת תמונה</span>
                  </Link>
                  <UserButton
                    appearance={{
                      elements: {
                        avatarBox: "w-9 h-9 ring-2 ring-secondary/20",
                      },
                    }}
                  />
                </Show>
              </>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface-container-low text-on-surface-variant border border-outline-variant text-label-sm font-label">
                <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                <span>Clerk מוכן</span>
              </span>
            )}

            {/* Mobile Hamburger Menu Button (from design/new/html.htm) */}
            <button
              type="button"
              aria-label={mobileMenuOpen ? "סגירת תפריט ניווט" : "תפריט ניווט"}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav-drawer"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-xl bg-surface-container-low text-on-surface border border-outline-variant hover:bg-surface-container-high transition-colors duration-state-change cursor-pointer"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu Drawer */}
        {mobileMenuOpen && (
          <nav
            id="mobile-nav-drawer"
            aria-label="תפריט ניווט נייד"
            className="md:hidden border-t border-outline-variant bg-surface-container-lowest px-gutter-md py-3 flex flex-col gap-1"
          >
            <Link
              href="/"
              onClick={() => setMobileMenuOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl font-label text-label-lg no-underline transition-colors ${
                isHomePage
                  ? "bg-on-primary-container/60 text-primary"
                  : "text-on-surface hover:bg-surface-container-low"
              }`}
            >
              <Home className="w-4 h-4 shrink-0" />
              <span>דף הבית</span>
            </Link>

            <Link
              href="/classes"
              onClick={() => setMobileMenuOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl font-label text-label-lg no-underline transition-colors ${
                isClassesPage
                  ? "bg-on-primary-container/60 text-primary"
                  : "text-on-surface hover:bg-surface-container-low"
              }`}
            >
              <GraduationCap className="w-4 h-4 shrink-0" />
              <span>הכיתות שלנו</span>
            </Link>

            <Link
              href="/gallery"
              onClick={() => setMobileMenuOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl font-label text-label-lg no-underline transition-colors ${
                isGalleryPage
                  ? "bg-on-primary-container/60 text-primary"
                  : "text-on-surface hover:bg-surface-container-low"
              }`}
            >
              <Camera className="w-4 h-4 shrink-0" />
              <span>גלריית תמונות</span>
            </Link>

            <Link
              href="/equipment"
              onClick={() => setMobileMenuOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl font-label text-label-lg no-underline transition-colors ${
                isEquipmentPage
                  ? "bg-on-primary-container/60 text-primary"
                  : "text-on-surface hover:bg-surface-container-low"
              }`}
            >
              <Backpack className="w-4 h-4 shrink-0" />
              <span>רשימת ציוד למסע</span>
            </Link>
          </nav>
        )}
      </header>

      {/* Mobile Bottom Tab Bar — Shown when signed in (Social App style) */}
      {isConfigured && (
        <Show when="signed-in">
          <nav
            aria-label="ניווט תחתון"
            className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-surface-container-lowest/95 backdrop-blur-md border-t border-outline-variant px-2 py-2 flex items-center justify-around print:hidden"
          >
            <Link
              href="/"
              aria-current={isHomePage ? "page" : undefined}
              className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl no-underline transition-colors ${
                isHomePage
                  ? "text-primary font-bold"
                  : "text-on-surface-variant"
              }`}
            >
              <Home className="w-5 h-5" />
              <span className="text-[11px] font-label">ראשי</span>
            </Link>

            <Link
              href="/classes"
              aria-current={isClassesPage ? "page" : undefined}
              className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl no-underline transition-colors ${
                isClassesPage
                  ? "text-primary font-bold"
                  : "text-on-surface-variant"
              }`}
            >
              <GraduationCap className="w-5 h-5" />
              <span className="text-[11px] font-label">כיתות</span>
            </Link>

            <Link
              href="/gallery"
              aria-current={isGalleryPage ? "page" : undefined}
              className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl no-underline transition-colors ${
                isGalleryPage
                  ? "text-primary font-bold"
                  : "text-on-surface-variant"
              }`}
            >
              <Camera className="w-5 h-5" />
              <span className="text-[11px] font-label">גלריה</span>
            </Link>

            <Link
              href="/equipment"
              aria-current={isEquipmentPage ? "page" : undefined}
              className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl no-underline transition-colors ${
                isEquipmentPage
                  ? "text-primary font-bold"
                  : "text-on-surface-variant"
              }`}
            >
              <Backpack className="w-5 h-5" />
              <span className="text-[11px] font-label">ציוד</span>
            </Link>
          </nav>
        </Show>
      )}
    </>
  );
}
