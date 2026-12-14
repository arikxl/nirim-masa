import React from "react";
import Link from "next/link";
import { isClerkConfigured } from "@/lib/clerk-config";
import { Navbar } from "@/components/Navbar";
import { EquipmentClient } from "@/components/EquipmentClient";

export default function EquipmentPage() {
  const clerkConfigured = isClerkConfigured();

  return (
    <div className="min-h-dvh flex flex-col bg-surface pb-16 md:pb-0">
      <Navbar isConfigured={clerkConfigured} />
      <main className="flex-1 flex flex-col">
        <EquipmentClient />
      </main>
      <footer className="border-t border-outline-variant bg-surface-container-lowest py-gutter-lg px-4 sm:px-page-margin print:hidden">
        <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-gutter-md">
          <p className="font-label text-label-sm text-on-surface-variant">
            © {new Date().getFullYear()}רשימת ציוד למסע
          </p>
          <div className="flex items-center gap-gutter-lg font-label text-label-sm text-on-surface-variant">
            <Link href="/" className="hover:text-primary no-underline">
              דף הבית
            </Link>
            <Link href="/classes" className="hover:text-primary no-underline">
              הכיתות שלנו
            </Link>
            <Link href="/gallery" className="hover:text-primary no-underline">
              גלריית תמונות
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
