"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Backpack,
  CheckCircle2,
  Download,
  Footprints,
  HeartPulse,
  Loader2,
  Moon,
  Printer,
  RotateCcw,
  School,
  Shirt,
  Sparkles,
} from "lucide-react";

export type EquipmentItem = {
  id: string;
  label: string;
  note?: string;
  badge?: "חובה" | "מקבלים מבית הספר" | "חשוב";
};

export type EquipmentCategory = {
  id: string;
  title: string;
  subtitle: string;
  iconName: "footprints" | "shirt" | "moon" | "heart" | "school";
  items: EquipmentItem[];
};

export const EQUIPMENT_CATEGORIES: EquipmentCategory[] = [
  {
    id: "walking-essentials",
    title: "1. מים, הנעלה וציוד שטח",
    subtitle: "פריטי יסוד להליכה בטוחה במסלול ובמחנה",
    iconName: "footprints",
    items: [
      {
        id: "water-bottles",
        label: "בקבוקי ליטר וחצי (סה״כ 4.5 ליטר ליום)",
        badge: "חובה",
      },
      {
        id: "hiking-shoes",
        label: "נעלי טיולים",
        badge: "חובה",
      },
      {
        id: "night-sandals",
        label: "סנדלים ללילה (אסור ללכת עם כפכפים)",
        note: "דגש בטיחות: חל איסור להסתובב עם כפכפים בשטח",
        badge: "חשוב",
      },
      {
        id: "hat",
        label: "כובע",
        badge: "חובה",
      },
      {
        id: "headlamp",
        label: "פנס ראש וסוללות",
        badge: "חובה",
      },
      {
        id: "breakfast-sandwich",
        label: "סנדוויץ׳ לארוחת בוקר של היום הראשון",
        badge: "חובה",
      },
    ],
  },
  {
    id: "clothing-day",
    title: "2. ביגוד לימי המסע",
    subtitle: "בגדי הליכה והחלפה ל-3 ימי מסע",
    iconName: "shirt",
    items: [
      {
        id: "walking-clothes",
        label: "בגדי הליכה + בגדים להחלפה לשאר הימים",
        badge: "חובה",
      },
      {
        id: "underwear-socks",
        label: "תחתונים וגרביים לפי מספר ימי המסע (3)",
        badge: "חובה",
      },
    ],
  },
  {
    id: "warm-night-clothing",
    title: "3. ביגוד חם לערב וללילה",
    subtitle: "שכבות חמות ללינת שטח",
    iconName: "moon",
    items: [
      {
        id: "thermal-shirt",
        label: "חולצה טרמית",
      },
      {
        id: "thermal-pants",
        label: "מכנס טרמי",
      },
      {
        id: "thick-fleece",
        label: "פליז עבה",
        badge: "חובה",
      },
      {
        id: "coat",
        label: "מעיל",
        badge: "חובה",
      },
      {
        id: "warm-accessories",
        label: "אביזרים חמים (כובע צמר, כפפות, חם צוואר, צעיף)",
      },
    ],
  },
  {
    id: "hygiene-medical",
    title: "4. היגיינה, הגנה ותרופות",
    subtitle: "ציוד אישי, בריאות והגנה בשטח",
    iconName: "heart",
    items: [
      {
        id: "personal-meds",
        label: "תרופות אישיות",
        badge: "חובה",
      },
      {
        id: "altush",
        label: "אלתוש",
      },
      {
        id: "toothbrush-paste",
        label: "מברשת ומשחת שיניים",
      },
      {
        id: "personal-hygiene",
        label: "היגיינה אישית",
      },
      {
        id: "toilet-paper",
        label: "נייר טואלט",
      },
      {
        id: "sunscreen",
        label: "קרם הגנה",
      },
      {
        id: "lip-balm",
        label: "שפתון ליובש",
      },
    ],
  },
  {
    id: "school-supplied-gear",
    title: "5. ציוד שמקבלים מבית הספר",
    subtitle: "ציוד שיחולק לתלמידים על ידי בית הספר (סמנו לאחר קבלתו)",
    iconName: "school",
    items: [
      {
        id: "school-backpack",
        label: "תיק טיולים (מקבלים מבית הספר)",
        badge: "מקבלים מבית הספר",
      },
      {
        id: "school-sleeping-bag",
        label: "שק שינה (מקבלים מבית הספר)",
        badge: "מקבלים מבית הספר",
      },
      {
        id: "school-mat",
        label: "מזרון שטח (מקבלים מבית הספר)",
        badge: "מקבלים מבית הספר",
      },
    ],
  },
];

function CategoryIcon({ name }: { name: EquipmentCategory["iconName"] }) {
  switch (name) {
    case "footprints":
      return <Footprints className="w-5 h-5" />;
    case "shirt":
      return <Shirt className="w-5 h-5" />;
    case "moon":
      return <Moon className="w-5 h-5" />;
    case "heart":
      return <HeartPulse className="w-5 h-5" />;
    case "school":
      return <School className="w-5 h-5" />;
  }
}

/**
 * מייצר קובץ PDF תקני (A4) בעברית מלאה (RTL) מתוך רשימת הציוד והסימונים הנוכחיים
 * ומוריד אותו ישירות למחשב/לנייד של המשתמש.
 */
function generateAndDownloadEquipmentPdf(checkedIds: Set<string>) {
  const widthPx = 1240; // A4 @ 150 DPI
  const heightPx = 1754;
  const canvas = document.createElement("canvas");
  canvas.width = widthPx;
  canvas.height = heightPx;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    window.print();
    return;
  }

  // רקע הדף
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, widthPx, heightPx);

  // כותרת עליונה ירוקה
  ctx.fillStyle = "#15803d";
  ctx.fillRect(0, 0, widthPx, 150);

  ctx.direction = "rtl";
  ctx.textAlign = "right";

  // כותרת ראשית
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 40px Heebo, Arial, sans-serif";
  ctx.fillText("מסע נירים – רשימת ציוד למסע", widthPx - 60, 70);

  ctx.fillStyle = "#dcfce7";
  ctx.font = "22px Heebo, Arial, sans-serif";
  ctx.fillText(
    "מומלץ לעבור על הרשימה ולסמן כל פריט בעת האריזה לתרמיל",
    widthPx - 60,
    114
  );

  // שורת פרטים אישיים למילוי
  ctx.fillStyle = "#f8fafc";
  ctx.fillRect(50, 168, widthPx - 100, 58);
  ctx.strokeStyle = "#cbd5e1";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(50, 168, widthPx - 100, 58);

  ctx.fillStyle = "#1e293b";
  ctx.font = "bold 20px Heebo, Arial, sans-serif";
  ctx.fillText(
    "שם התלמיד/ה: ______________________     כיתה: ____________     תאריך יציאה: ____________",
    widthPx - 75,
    205
  );

  // תיבת הדגשה חשובה: אין להביא חטיפים / ממתקים
  ctx.fillStyle = "#fef2f2";
  ctx.fillRect(50, 240, widthPx - 100, 48);
  ctx.strokeStyle = "#fecaca";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(50, 240, widthPx - 100, 48);

  ctx.fillStyle = "#991b1b";
  ctx.font = "bold 20px Heebo, Arial, sans-serif";
  ctx.fillText(
    "שימו לב: אין להביא חטיפים / ממתקים למסע! כמו כן, אסור ללכת עם כפכפים (סנדלים בלבד ללילה).",
    widthPx - 75,
    271
  );

  // חלוקה לשני טורים ב-A4 (ימין ושמאל)
  const rightColCategories = [
    EQUIPMENT_CATEGORIES[0],
    EQUIPMENT_CATEGORIES[1],
    EQUIPMENT_CATEGORIES[4],
  ];
  const leftColCategories = [
    EQUIPMENT_CATEGORIES[2],
    EQUIPMENT_CATEGORIES[3],
  ];

  const drawColumn = (
    categories: EquipmentCategory[],
    rightEdgeX: number,
    colWidth: number
  ) => {
    let y = 312;

    for (const cat of categories) {
      // רקע כותרת קטגוריה
      ctx.fillStyle = "#f0fdf4";
      ctx.fillRect(rightEdgeX - colWidth, y, colWidth, 44);
      ctx.strokeStyle = "#bbf7d0";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(rightEdgeX - colWidth, y, colWidth, 44);

      ctx.fillStyle = "#14532d";
      ctx.font = "bold 22px Heebo, Arial, sans-serif";
      ctx.fillText(cat.title, rightEdgeX - 16, y + 30);

      y += 72;

      for (const item of cat.items) {
        const isChecked = checkedIds.has(item.id);
        const boxSize = 22;
        const boxX = rightEdgeX - 16 - boxSize;
        const boxY = y - 18;

        // תיבת סימון
        ctx.fillStyle = isChecked ? "#15803d" : "#ffffff";
        ctx.fillRect(boxX, boxY, boxSize, boxSize);
        ctx.strokeStyle = isChecked ? "#15803d" : "#64748b";
        ctx.lineWidth = 2;
        ctx.strokeRect(boxX, boxY, boxSize, boxSize);

        if (isChecked) {
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(boxX + 5, boxY + 11);
          ctx.lineTo(boxX + 10, boxY + 16);
          ctx.lineTo(boxX + 18, boxY + 6);
          ctx.stroke();
        }

        // שם הפריט
        ctx.fillStyle = "#0f172a";
        ctx.font = "bold 20px Heebo, Arial, sans-serif";
        ctx.fillText(item.label, boxX - 14, y);

        if (item.note) {
          y += 24;
          ctx.fillStyle = "#64748b";
          ctx.font = "16px Heebo, Arial, sans-serif";
          ctx.fillText(`• ${item.note}`, boxX - 14, y);
        }

        y += 42;
      }

      y += 26;
    }
  };

  drawColumn(rightColCategories, widthPx - 50, 555);
  drawColumn(leftColCategories, 605, 555);

  // הערת שוליים תחתונה
  ctx.fillStyle = "#f1f5f9";
  ctx.fillRect(50, heightPx - 95, widthPx - 100, 50);
  ctx.fillStyle = "#475569";
  ctx.font = "bold 18px Heebo, Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(
    "מסע נירים • בקבוקי 1.5 ליטר (סה״כ 4.5 ליטר מים ליום) • תיק טיולים, שק שינה ומזרון שטח מקבלים מבית הספר.",
    widthPx / 2,
    heightPx - 63
  );

  // המרת ה-Canvas לתמונת JPEG ובניית קובץ PDF 1.4 בינארי
  const jpegDataUrl = canvas.toDataURL("image/jpeg", 0.92);
  const base64Data = jpegDataUrl.split(",")[1];
  const binaryImg = atob(base64Data);
  const imgBytes = new Uint8Array(binaryImg.length);
  for (let i = 0; i < binaryImg.length; i++) {
    imgBytes[i] = binaryImg.charCodeAt(i);
  }

  const encoder = new TextEncoder();
  const chunks: Uint8Array[] = [];
  const offsets: number[] = [];
  let currentLength = 0;

  const pushStr = (s: string) => {
    const bytes = encoder.encode(s);
    chunks.push(bytes);
    currentLength += bytes.length;
  };

  const pushBytes = (b: Uint8Array) => {
    chunks.push(b);
    currentLength += b.length;
  };

  const markObj = (objNum: number) => {
    offsets[objNum] = currentLength;
  };

  const pdfW = 595.28;
  const pdfH = 841.89;

  pushStr("%PDF-1.4\n%\xFF\xFF\xFF\xFF\n");

  markObj(1);
  pushStr("1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n");

  markObj(2);
  pushStr("2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n");

  markObj(3);
  pushStr(
    `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pdfW} ${pdfH}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>\nendobj\n`
  );

  markObj(4);
  pushStr(
    `4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${widthPx} /Height ${heightPx} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${imgBytes.length} >>\nstream\n`
  );
  pushBytes(imgBytes);
  pushStr("\nendstream\nendobj\n");

  const contentStream = `q\n${pdfW} 0 0 ${pdfH} 0 0 cm\n/Im0 Do\nQ\n`;
  markObj(5);
  pushStr(
    `5 0 obj\n<< /Length ${contentStream.length} >>\nstream\n${contentStream}endstream\nendobj\n`
  );

  const xrefOffset = currentLength;
  pushStr("xref\n0 6\n0000000000 65535 f \n");
  for (let i = 1; i <= 5; i++) {
    const padded = String(offsets[i]).padStart(10, "0");
    pushStr(`${padded} 00000 n \n`);
  }
  pushStr(
    `trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`
  );

  const totalBytes = new Uint8Array(currentLength);
  let pos = 0;
  for (const chunk of chunks) {
    totalBytes.set(chunk, pos);
    pos += chunk.length;
  }

  const blob = new Blob([totalBytes], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "רשימת-ציוד-מסע-נירים.pdf";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

export function EquipmentClient() {
  const allItemsCount = EQUIPMENT_CATEGORIES.reduce(
    (sum, cat) => sum + cat.items.length,
    0
  );

  const [checkedIds, setCheckedIds] = useState<Set<string>>(new Set());
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);

  const toggleItem = (id: string) => {
    setCheckedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const checkAll = () => {
    const all = new Set<string>();
    for (const cat of EQUIPMENT_CATEGORIES) {
      for (const item of cat.items) {
        all.add(item.id);
      }
    }
    setCheckedIds(all);
  };

  const clearAll = () => {
    setCheckedIds(new Set());
  };

  const handleDownloadPdf = async () => {
    setIsGeneratingPdf(true);
    try {
      await new Promise((r) => setTimeout(r, 80));
      generateAndDownloadEquipmentPdf(checkedIds);
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const packedCount = checkedIds.size;
  const progressPercent = Math.round((packedCount / allItemsCount) * 100);

  return (
    <section className="py-10 sm:py-14 px-4 sm:px-6 lg:px-8 flex-1">
      <div className="max-w-7xl mx-auto flex flex-col gap-8">
        {/* כותרת העמוד וכפתור הורדת ה-PDF */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex flex-col gap-2">
            <div className="inline-flex items-center gap-2 text-xs font-bold text-brand-800 bg-brand-100/80 border border-brand-200 px-3.5 py-1 rounded-full w-fit">
              <Backpack className="w-4 h-4 text-brand-700" />
              <span>הכנה ליציאה לשטח – מסע נירים</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900">
              רשימת ציוד למסע
            </h1>
            <p className="text-sm sm:text-base text-slate-600 max-w-2xl">
              עברו על הפריטים לפי הקטגוריות, סמנו מה כבר נארז, והורידו את
              הרשימה המלאה כקובץ PDF מותאם להדפסה.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 print:hidden">
            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={isGeneratingPdf}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-brand-700 text-white hover:bg-brand-800 text-sm font-bold shadow-md shadow-brand-950/10 transition-all cursor-pointer disabled:opacity-60"
            >
              {isGeneratingPdf ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Download className="w-4 h-4" />
              )}
              <span>
                {isGeneratingPdf ? "מכין קובץ PDF..." : "הורדת רשימת ציוד (PDF)"}
              </span>
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-white text-slate-700 hover:text-brand-800 hover:border-brand-300 border border-slate-200 text-sm font-semibold shadow-xs transition-colors cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>הדפסה</span>
            </button>

            <Link
              href="/"
              className="inline-flex items-center gap-2 px-4 py-3 rounded-2xl bg-white text-slate-700 hover:text-brand-800 hover:border-brand-300 border border-slate-200 text-sm font-semibold shadow-xs transition-colors no-underline"
            >
              <ArrowRight className="w-4 h-4" />
              <span>חזרה</span>
            </Link>
          </div>
        </div>

        {/* הנחיה חשובה: איסור חטיפים/ממתקים וכפכפים */}
        <div className="rounded-2xl bg-red-50/90 border border-red-200 p-4 flex items-center gap-3 text-red-900 shadow-xs">
          <AlertTriangle className="w-5 h-5 text-red-600 shrink-0" />
          <div className="text-xs sm:text-sm font-bold">
            דגשים חשובים למסע:{" "}
            <span className="underline">אין להביא חטיפים / ממתקים</span>. כמו
            כן, בלילה מותר ללכת עם סנדלים בלבד (אסור ללכת עם כפכפים).
          </div>
        </div>

        {/* סרגל התקדמות אריזה אינטראקטיבי */}
        <div className="rounded-3xl bg-white border border-brand-200/80 p-5 sm:p-6 shadow-xs flex flex-col gap-4 print:hidden">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-brand-50 text-brand-700 border border-brand-200 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-extrabold text-slate-900">
                  מעקב אריזה לתרמיל: {packedCount} מתוך {allItemsCount} פריטים
                  סומנו ({progressPercent}%)
                </h2>
                <p className="text-xs text-slate-500">
                  הסימונים שלכם יופיעו גם בקובץ ה-PDF שתורידו!
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={checkAll}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-brand-50 text-brand-800 hover:bg-brand-100 border border-brand-200 transition-colors cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>סמן הכל</span>
              </button>
              <button
                type="button"
                onClick={clearAll}
                disabled={packedCount === 0}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200 transition-colors disabled:opacity-40 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>אפס סימונים</span>
              </button>
            </div>
          </div>

          <div
            role="progressbar"
            aria-valuenow={progressPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="אחוז פריטי הציוד שנארזו"
            className="w-full h-3 rounded-full bg-slate-100 overflow-clip border border-slate-200/80"
          >
            <div
              className="h-full bg-brand-600 transition-all duration-300 rounded-full"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* רשת קטגוריות הציוד */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {EQUIPMENT_CATEGORIES.map((category) => {
            const categoryCheckedCount = category.items.filter((i) =>
              checkedIds.has(i.id)
            ).length;

            return (
              <article
                key={category.id}
                className="rounded-3xl bg-white border border-slate-200/90 shadow-xs p-6 flex flex-col gap-5"
              >
                <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-2xl bg-brand-700 text-white flex items-center justify-center shrink-0 shadow-xs">
                      <CategoryIcon name={category.iconName} />
                    </div>
                    <div>
                      <h2 className="text-lg font-extrabold text-slate-900">
                        {category.title}
                      </h2>
                      <p className="text-xs text-slate-500">
                        {category.subtitle}
                      </p>
                    </div>
                  </div>

                  <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-brand-50 text-brand-800 border border-brand-200 shrink-0">
                    {categoryCheckedCount} / {category.items.length}
                  </span>
                </div>

                <ul className="flex flex-col gap-2.5 m-0 p-0 list-none">
                  {category.items.map((item) => {
                    const isChecked = checkedIds.has(item.id);
                    const inputId = `equip-${item.id}`;

                    return (
                      <li key={item.id}>
                        <label
                          htmlFor={inputId}
                          className={`flex items-start gap-3 p-3.5 rounded-2xl border transition-all cursor-pointer select-none ${
                            isChecked
                              ? "bg-brand-50/70 border-brand-300 text-slate-700"
                              : "bg-slate-50/60 border-slate-200/80 hover:border-brand-300 hover:bg-white text-slate-900"
                          }`}
                        >
                          <input
                            id={inputId}
                            name={item.id}
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => toggleItem(item.id)}
                            className="mt-0.5 w-5 h-5 rounded accent-brand-700 shrink-0 cursor-pointer"
                          />

                          <div className="flex flex-col gap-0.5 flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span
                                className={`text-sm font-bold ${
                                  isChecked
                                    ? "line-through text-slate-500"
                                    : "text-slate-900"
                                }`}
                              >
                                {item.label}
                              </span>
                              {item.badge === "חובה" && (
                                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-200">
                                  חובה
                                </span>
                              )}
                              {item.badge === "מקבלים מבית הספר" && (
                                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 border border-blue-200">
                                  מקבלים מבית הספר
                                </span>
                              )}
                              {item.badge === "חשוב" && (
                                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-red-100 text-red-800 border border-red-200">
                                  דגש בטיחות
                                </span>
                              )}
                            </div>

                            {item.note && (
                              <span className="text-xs text-slate-500">
                                {item.note}
                              </span>
                            )}
                          </div>
                        </label>
                      </li>
                    );
                  })}
                </ul>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
