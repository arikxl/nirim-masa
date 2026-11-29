import React from "react";
import { isClerkConfigured } from "@/lib/clerk-config";
import { Navbar } from "@/components/Navbar";
import { EquipmentClient } from "@/components/EquipmentClient";

export default function EquipmentPage() {
  const clerkConfigured = isClerkConfigured();

  return (
    <div className="min-h-dvh flex flex-col bg-gradient-to-b from-sand-50 via-white to-brand-50/40">
      <Navbar isConfigured={clerkConfigured} />
      <main className="flex-1 flex flex-col">
        <EquipmentClient />
      </main>
      <footer className="border-t border-slate-200/80 bg-sand-50 py-6 px-4 sm:px-6 lg:px-8 text-xs text-slate-500 print:hidden">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="font-medium text-slate-700">
            © {new Date().getFullYear()} מסע נירים – כל הזכויות שמורות.
          </p>
          <p>רשימת ציוד מומלצת למסע</p>
        </div>
      </footer>
    </div>
  );
}
