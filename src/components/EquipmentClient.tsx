"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  Download,
  Loader2,
  Printer,
} from "lucide-react";

export type EquipmentItem = {
  id: string;
  label: string;
  note?: string;
  badge?: "חובה" | "מקבלים מבית הספר" | "בטיחות";
};

export type EquipmentCategory = {
  id: string;
  title: string;
  items: EquipmentItem[];
};

export const EQUIPMENT_CATEGORIES: EquipmentCategory[] = [
  {
    id: "walking-essentials",
    title: "1. מים, הנעלה וציוד שטח",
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
        badge: "בטיחות",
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

/**
 * מייצר קובץ PDF תקני (A4) בעברית מלאה (RTL) מתוך רשימת הציוד והסימונים הנוכחיים
 * בצבעי מערכת העיצוב של Stitch (#065F46, #BE123C, #FFDAD6).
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

  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, widthPx, heightPx);

  // כותרת עליונה בצבע Primary של Stitch (#065F46)
  ctx.fillStyle = "#065F46";
  ctx.fillRect(0, 0, widthPx, 150);

  ctx.direction = "rtl";
  ctx.textAlign = "right";

  ctx.fillStyle = "#FFFFFF";
  ctx.font = "bold 40px Rubik, Heebo, Arial, sans-serif";
  ctx.fillText("רשימת ציוד למסע", widthPx - 60, 70);

  ctx.fillStyle = "#D1FAE5";
  ctx.font = "22px Heebo, Arial, sans-serif";
  ctx.fillText(
    "סמנו כל פריט בעת האריזה לתרמיל לקראת 3 ימי הליכה ולינת שטח",
    widthPx - 60,
    114
  );

  // שורת פרטים אישיים למילוי
  ctx.fillStyle = "#F4F4F5";
  ctx.fillRect(50, 168, widthPx - 100, 58);
  ctx.strokeStyle = "#E4E4E7";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(50, 168, widthPx - 100, 58);

  ctx.fillStyle = "#18181B";
  ctx.font = "bold 20px Heebo, Arial, sans-serif";
  ctx.fillText(
    "שם התלמיד/ה: ______________________     כיתה: ____________     תאריך יציאה: ____________",
    widthPx - 75,
    205
  );

  // תיבת דגשי בטיחות (#FFDAD6 / #93000A)
  ctx.fillStyle = "#FFDAD6";
  ctx.fillRect(50, 240, widthPx - 100, 48);
  ctx.strokeStyle = "#E4E4E7";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(50, 240, widthPx - 100, 48);

  ctx.fillStyle = "#93000A";
  ctx.font = "bold 20px Heebo, Arial, sans-serif";
  ctx.fillText(
    "דגשי בטיחות: אין להביא חטיפים / ממתקים למסע! בלילה מותר ללכת עם סנדלים בלבד (אסור כפכפים).",
    widthPx - 75,
    271
  );

  const rightColCategories = [
    EQUIPMENT_CATEGORIES[0],
    EQUIPMENT_CATEGORIES[1],
    EQUIPMENT_CATEGORIES[4],
  ];
  const leftColCategories = [EQUIPMENT_CATEGORIES[2], EQUIPMENT_CATEGORIES[3]];

  const drawColumn = (
    categories: EquipmentCategory[],
    rightEdgeX: number,
    colWidth: number
  ) => {
    let y = 312;

    for (const cat of categories) {
      ctx.fillStyle = "#F4F4F5";
      ctx.fillRect(rightEdgeX - colWidth, y, colWidth, 44);
      ctx.strokeStyle = "#E4E4E7";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(rightEdgeX - colWidth, y, colWidth, 44);

      ctx.fillStyle = "#065F46";
      ctx.font = "bold 22px Rubik, Heebo, Arial, sans-serif";
      ctx.fillText(cat.title, rightEdgeX - 16, y + 30);

      y += 72;

      for (const item of cat.items) {
        const isChecked = checkedIds.has(item.id);
        const boxSize = 22;
        const boxX = rightEdgeX - 16 - boxSize;
        const boxY = y - 18;

        ctx.fillStyle = isChecked ? "#065F46" : "#FFFFFF";
        ctx.fillRect(boxX, boxY, boxSize, boxSize);
        ctx.strokeStyle = isChecked ? "#065F46" : "#71717A";
        ctx.lineWidth = 2;
        ctx.strokeRect(boxX, boxY, boxSize, boxSize);

        if (isChecked) {
          ctx.strokeStyle = "#FFFFFF";
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(boxX + 5, boxY + 11);
          ctx.lineTo(boxX + 10, boxY + 16);
          ctx.lineTo(boxX + 18, boxY + 6);
          ctx.stroke();
        }

        ctx.fillStyle = "#18181B";
        ctx.font = "bold 20px Heebo, Arial, sans-serif";
        ctx.fillText(item.label, boxX - 14, y);

        y += 44;
      }

      y += 26;
    }
  };

  drawColumn(rightColCategories, widthPx - 50, 555);
  drawColumn(leftColCategories, 605, 555);

  ctx.fillStyle = "#F4F4F5";
  ctx.fillRect(50, heightPx - 95, widthPx - 100, 50);
  ctx.fillStyle = "#52525B";
  ctx.font = "bold 18px Heebo, Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(
    "מסע ניצן נירים • בקבוקי 1.5 ליטר (סה״כ 4.5 ליטר מים ליום) • תיק טיולים, שק שינה ומזרון שטח מקבלים מבית הספר.",
    widthPx / 2,
    heightPx - 63
  );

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

function CategoryCard({
  category,
  checkedIds,
  onToggle,
}: {
  category: EquipmentCategory;
  checkedIds: Set<string>;
  onToggle: (id: string) => void;
}) {
  const categoryCheckedCount = category.items.filter((i) =>
    checkedIds.has(i.id)
  ).length;

  return (
    <article className="p-gutter-lg rounded-2xl bg-surface-container-lowest border border-outline-variant flex flex-col gap-gutter-md">
      <header className="flex items-center justify-between gap-2 pb-gutter-sm border-b border-outline-variant">
        <h2 className="font-title text-title-lg text-on-surface">
          {category.title}
        </h2>
        <span className="px-2.5 py-1 rounded-full bg-surface-container-low font-label text-label-sm text-on-surface-variant tabular-nums shrink-0">
          {categoryCheckedCount} / {category.items.length}
        </span>
      </header>

      <ul className="flex flex-col gap-gutter-xs m-0 p-0 list-none">
        {category.items.map((item) => {
          const isChecked = checkedIds.has(item.id);
          const inputId = `equip-${item.id}`;

          return (
            <li key={item.id}>
              <label
                htmlFor={inputId}
                className="flex items-center justify-between gap-gutter-sm p-gutter-sm rounded-xl hover:bg-surface-container-low transition-colors duration-state-change cursor-pointer select-none"
              >
                <span className="flex items-center gap-gutter-sm min-w-0">
                  <input
                    id={inputId}
                    name={item.id}
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => onToggle(item.id)}
                    className="w-5 h-5 rounded accent-primary border-outline shrink-0 cursor-pointer"
                  />
                  <span
                    className={`font-body text-body-md ${
                      isChecked
                        ? "line-through text-on-surface-variant"
                        : "text-on-surface"
                    }`}
                  >
                    {item.label}
                  </span>
                </span>

                {item.badge === "חובה" && (
                  <span className="px-2.5 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-label text-label-sm shrink-0">
                    חובה
                  </span>
                )}
                {item.badge === "בטיחות" && (
                  <span className="px-2.5 py-0.5 rounded-full bg-error-container text-on-error-container font-label text-label-sm shrink-0">
                    בטיחות
                  </span>
                )}
                {item.badge === "מקבלים מבית הספר" && (
                  <span className="px-2.5 py-0.5 rounded-full bg-surface-container-low text-primary font-label text-label-sm shrink-0">
                    מבית הספר
                  </span>
                )}
              </label>
            </li>
          );
        })}
      </ul>
    </article>
  );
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
    <section className="py-gutter-lg sm:py-section px-4 sm:px-page-margin flex-1">
      <div className="max-w-5xl mx-auto flex flex-col gap-gutter-lg">
        {/* Page Header + Export Actions (Stitch _12) */}
        <div className="flex flex-wrap items-end justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <h1 className="font-display text-display-lg-mobile sm:text-display-lg text-on-surface">
              רשימת ציוד למסע
            </h1>
            <p className="font-body text-body-md text-on-surface-variant">
              סמנו מה כבר נארז בתרמיל והורידו גרסה מסודרת להדפסה
            </p>
          </div>

          <div className="flex items-center gap-gutter-sm print:hidden">
            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={isGeneratingPdf}
              className="inline-flex items-center gap-1.5 px-gutter-md py-gutter-sm rounded-full bg-primary text-on-primary font-label text-label-lg hover:bg-primary-container transition-colors duration-state-change cursor-pointer disabled:opacity-60"
            >
              {isGeneratingPdf ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Download className="w-4 h-4" />
              )}
              <span>{isGeneratingPdf ? "מכין PDF..." : "הורדת PDF"}</span>
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-gutter-md py-gutter-sm rounded-full bg-surface-container-lowest border border-outline-variant text-on-surface font-label text-label-lg hover:bg-surface-container-low transition-colors duration-state-change cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>הדפסה</span>
            </button>
          </div>
        </div>

        {/* Safety Note + Gradient Progress Row (Stitch _12) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md items-stretch">
          <div className="lg:col-span-5 p-gutter-md rounded-2xl bg-error-container border border-outline-variant flex items-start gap-gutter-sm">
            <AlertTriangle className="w-5 h-5 text-on-error-container shrink-0 mt-0.5" />
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-title text-title-md text-on-error-container">
                דגשי בטיחות
              </span>
              <p className="font-body text-body-md text-on-error-container">
                אין להביא חטיפים או ממתקים. בלילה מותר ללכת עם סנדלים בלבד
                (אסור כפכפים).
              </p>
            </div>
          </div>

          <div className="lg:col-span-7 p-gutter-md rounded-2xl bg-surface-container-lowest border border-outline-variant flex flex-col justify-between gap-gutter-md print:hidden">
            <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
              <span className="font-title text-title-md text-on-surface tabular-nums">
                מעקב אריזה: {packedCount} מתוך {allItemsCount} פריטים (
                {progressPercent}%)
              </span>
              <div className="flex items-center gap-gutter-xs">
                <button
                  type="button"
                  onClick={checkAll}
                  className="px-gutter-md py-1 rounded-full bg-surface-container-low font-label text-label-sm text-on-surface hover:bg-surface-container-high transition-colors cursor-pointer"
                >
                  סימון הכל
                </button>
                <button
                  type="button"
                  onClick={clearAll}
                  disabled={packedCount === 0}
                  className="px-gutter-md py-1 rounded-full bg-surface-container-low font-label text-label-sm text-on-surface-variant hover:bg-surface-container-high transition-colors disabled:opacity-40 cursor-pointer"
                >
                  איפוס
                </button>
              </div>
            </div>

            <div
              role="progressbar"
              aria-valuenow={progressPercent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="אחוז פריטי הציוד שנארזו"
              className="w-full h-3 rounded-full bg-surface-container-low overflow-hidden"
            >
              <div
                className="h-full bg-gradient-to-l from-primary to-secondary rounded-full transition-all duration-state-change"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* Categories Grid (Stitch _12 balanced 2-column grid) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg items-start">
          <CategoryCard
            category={EQUIPMENT_CATEGORIES[0]}
            checkedIds={checkedIds}
            onToggle={toggleItem}
          />

          <div className="flex flex-col gap-gutter-lg">
            <CategoryCard
              category={EQUIPMENT_CATEGORIES[1]}
              checkedIds={checkedIds}
              onToggle={toggleItem}
            />
            <CategoryCard
              category={EQUIPMENT_CATEGORIES[2]}
              checkedIds={checkedIds}
              onToggle={toggleItem}
            />
          </div>

          <CategoryCard
            category={EQUIPMENT_CATEGORIES[3]}
            checkedIds={checkedIds}
            onToggle={toggleItem}
          />

          <CategoryCard
            category={EQUIPMENT_CATEGORIES[4]}
            checkedIds={checkedIds}
            onToggle={toggleItem}
          />
        </div>
      </div>
    </section>
  );
}
