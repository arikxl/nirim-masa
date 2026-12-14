import React from "react";
import Link from "next/link";
import { isClerkConfigured } from "@/lib/clerk-config";
import { isConvexConfigured } from "@/lib/convex-config";
import { Navbar } from "@/components/Navbar";
import { ClerkAuthSection } from "@/components/ClerkAuthSection";
import {
  HeroSignedOutPhoto,
  HeroStatusBadge,
  NextTripCountdown,
} from "@/components/NextTripCountdown";
import { AdminUsersTable } from "@/components/AdminUsersTable";
import { TripsAndRostersSection } from "@/components/TripsAndRostersSection";
import { ArrowLeft, Backpack, Camera, GraduationCap } from "lucide-react";

const portalCards = [
  {
    href: "/equipment",
    icon: Backpack,
    iconBoxClass: "bg-secondary-container text-on-secondary-container",
    meta: "23 פריטים • מוכן להדפסה",
    mobileSubtitle: "23 פריטים חיוניים • דגשי בטיחות",
    metaClass: "text-secondary",
    title: "רשימת ציוד למסע",
    description:
      "מעקב אריזה ל-3 ימי הליכה ולינת שטח, דגשי בטיחות וציוד שמקבלים מבית הספר — כולל הורדת PDF.",
    cta: "לפתיחת הרשימה",
  },
  {
    href: "/classes",
    icon: GraduationCap,
    iconBoxClass: "bg-surface-container text-primary",
    meta: "שכבות ט׳–י״ב",
    mobileSubtitle: "שכבות ט׳–י״ב ומחנכים מלווים",
    metaClass: "text-on-surface-variant",
    title: "הכיתות שלנו",
    description:
      "היכרות עם המחנכים המלווים, רשימת התלמידים, ממוצעי ק״מ וגובה טיפוס מצטבר של כל כיתה.",
    cta: "לצפייה בכיתות",
  },
  {
    href: "/gallery",
    icon: Camera,
    iconBoxClass: "bg-surface-container text-primary",
    meta: "רגעים מהשטח",
    mobileSubtitle: "רגעים מהשטח שצולמו ע״י התלמידים",
    metaClass: "text-on-surface-variant",
    title: "גלריית תמונות מהמסעות",
    description:
      "תמונות מטיולי השטח שצולמו על ידי התלמידים (עד 5 תמונות לטיול) ואושרו על ידי המורים המלווים.",
    cta: "לגלריית המסעות",
  },
];

export default function HomePage() {
  const configured = isClerkConfigured();
  const convexReady = isConvexConfigured();

  return (
    <div className="min-h-dvh flex flex-col bg-surface">
      <Navbar isConfigured={configured} />

      <main className="flex-1 flex flex-col justify-between">
        {/* Hero & Portal Entry — Mobile flow matches design/new/html.htm (Photo -> Title -> Login -> Countdown), Desktop 2-col matches Stitch _2 / _4 */}
        <section
          id="about"
          className="max-w-6xl w-full mx-auto px-gutter-md sm:px-page-margin pt-gutter-md pb-gutter-xl sm:py-section"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg lg:gap-x-gutter-xl lg:gap-y-gutter-lg items-start">
            {/* 1. Hero Photo (mobile only, signed-out) + Badge + Title + Subtitle */}
            <div className="lg:col-span-7 lg:col-start-1 lg:row-start-1 flex flex-col gap-gutter-md text-start">
              <HeroSignedOutPhoto
                isClerkReady={configured}
                className="lg:hidden"
              />

              <div className="flex flex-col gap-gutter-sm lg:gap-gutter-md">
                <div>
                  <HeroStatusBadge isConvexReady={convexReady} />
                </div>

                <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-on-surface text-balance">
                  יוצאים למסע בניצן נירים
                </h1>
              </div>
            </div>

            {/* 2. Login / Profile Card (Comes directly after Title on mobile, and fills Left Column on desktop with Photo above it!) */}
            <div className="lg:col-span-5 lg:col-start-8 lg:row-start-1 lg:row-span-2 w-full flex flex-col gap-gutter-lg">
              <HeroSignedOutPhoto
                isClerkReady={configured}
                className="hidden lg:block"
              />
              
              <ClerkAuthSection
                isConfigured={configured}
                isConvexReady={convexReady}
              />
            </div>

            {/* 3. Next Trek Countdown (Comes right below Login Card on mobile, and below Title on desktop!) */}
            <div className="lg:col-span-7 lg:col-start-1 lg:row-start-2">
              <NextTripCountdown
                isClerkReady={configured}
                isConvexReady={convexReady}
              />
            </div>
          </div>
        </section>

        {/* Admin-only Users Table (visible only when signed-in user has role === "admin") */}
        <AdminUsersTable
          isConfigured={configured}
          isConvexReady={convexReady}
        />

        {/* Trips Table, Student Trips List & Teacher Students List */}
        <TripsAndRostersSection
          isConfigured={configured}
          isConvexReady={convexReady}
        />

        {/* Public Portal Quick Links — Compact rows on mobile (design/new/html.htm) & 3-col cards on desktop */}
        <section
          id="features"
          className="md:bg-surface-container-low md:border-t md:border-outline-variant pb-gutter-xl md:py-section px-gutter-md sm:px-page-margin"
        >
          <div className="max-w-6xl mx-auto flex flex-col gap-gutter-md md:gap-gutter-lg">
            <div className="flex flex-col gap-gutter-xs text-start max-w-xl">
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
                היערכות למסע הקרוב
              </h2>
              <p className="hidden md:block font-body text-body-md text-on-surface-variant text-pretty">
                מידע פתוח לתלמידים, מורים והורים — מרשימת הציוד ועד כיתות
                וגלריית השטח.
              </p>
            </div>

            {/* Mobile Compact Quick Link Rows (matches design/new/html.htm lines 223-265) */}
            <div className="flex flex-col gap-gutter-md md:hidden">
              {portalCards.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="flex items-center justify-between gap-gutter-md p-gutter-md rounded-2xl bg-surface-container-lowest border border-outline-variant hover:bg-surface-container-low transition-colors duration-state-change no-underline"
                  >
                    <div className="flex items-center gap-gutter-md min-w-0">
                      <span
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${item.iconBoxClass}`}
                      >
                        <Icon className="w-5 h-5" />
                      </span>
                      <div className="flex flex-col min-w-0">
                        <span className="font-title text-title-md text-on-surface">
                          {item.title}
                        </span>
                        <span className="font-label text-label-sm text-on-surface-variant">
                          {item.mobileSubtitle}
                        </span>
                      </div>
                    </div>
                    <ArrowLeft className="w-5 h-5 text-primary shrink-0" />
                  </Link>
                );
              })}
            </div>

            {/* Desktop 3-Column Interactive Cards */}
            <div className="hidden md:grid md:grid-cols-3 gap-gutter-lg items-stretch">
              {portalCards.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="h-full flex flex-col justify-between gap-gutter-md p-gutter-lg rounded-2xl bg-surface-container-lowest border border-outline-variant hover:bg-surface-container transition-colors duration-state-change no-underline group focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                  >
                    <div className="flex flex-col gap-gutter-md">
                      <header className="flex items-center justify-between gap-gutter-sm">
                        <span
                          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${item.iconBoxClass}`}
                        >
                          <Icon className="w-5 h-5" />
                        </span>
                        <span
                          className={`font-label text-label-sm ${item.metaClass}`}
                        >
                          {item.meta}
                        </span>
                      </header>

                      <div className="flex flex-col gap-gutter-xs">
                        <h3 className="font-title text-title-lg text-on-surface">
                          {item.title}
                        </h3>
                        <p className="font-body text-body-md text-on-surface-variant text-pretty">
                          {item.description}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 font-label text-label-lg text-primary pt-gutter-sm border-t border-outline-variant">
                      <span>{item.cta}</span>
                      <ArrowLeft className="w-4 h-4 transition-transform duration-state-change group-hover:-translate-x-1" />
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      {/* Footer — Centered mobile stack (design/new/html.htm) & horizontal desktop bar */}
      <footer
        id="contact"
        className="border-t border-outline-variant bg-surface-container-low px-gutter-md sm:px-page-margin py-gutter-lg"
      >
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center md:justify-between gap-gutter-xs md:gap-gutter-md text-center md:text-start">
          <p className="font-label text-label-sm text-on-surface-variant">
            © {new Date().getFullYear()} תיכון ניצן נירים 
          </p>

          <a
            href="#about"
            className="md:hidden font-label text-label-sm text-secondary underline underline-offset-4"
          >
            תמיכה וקשר לצוות
          </a>

          <div className="hidden md:flex items-center gap-gutter-lg font-label text-label-sm text-on-surface-variant">
            <Link
              href="/equipment"
              className="hover:text-primary transition-colors duration-state-change no-underline"
            >
              רשימת ציוד
            </Link>
            <Link
              href="/classes"
              className="hover:text-primary transition-colors duration-state-change no-underline"
            >
              הכיתות שלנו
            </Link>
            <Link
              href="/gallery"
              className="hover:text-primary transition-colors duration-state-change no-underline"
            >
              גלריית תמונות
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
