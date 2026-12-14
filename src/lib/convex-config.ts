export function isConvexConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_CONVEX_URL;
  if (!url) return false;
  if (url === "https://YOUR_CONVEX_DEPLOYMENT.convex.cloud") return false;
  return url.startsWith("https://") || url.startsWith("http://");
}

export const UNASSIGNED_CLASS = "טרם נקבע";

export const PRESET_CLASSES = [
  UNASSIGNED_CLASS,
  "ט׳",
  "י׳",
  "י״א",
  "י״ב",
] as const;

export const ROLE_LABELS: Record<
  "student" | "teacher" | "admin" | "observer",
  { label: string; description: string; badgeClass: string }
> = {
  student: {
    label: "תלמיד",
    description: "משתתף במסע ניצן נירים",
    badgeClass: "bg-on-primary-container/70 text-primary border-primary/20",
  },
  teacher: {
    label: "מורה",
    description: "מלווה ואיש צוות חינוכי",
    badgeClass: "bg-surface-container-low text-on-surface border-outline-variant",
  },
  admin: {
    label: "אדמין",
    description: "מנהל מערכת מסע ניצן נירים",
    badgeClass:
      "bg-secondary-container text-on-secondary-container border-secondary/20",
  },
  observer: {
    label: "משקיף",
    description: "הרשאת צפייה ומעקב",
    badgeClass: "bg-amber-50 text-tertiary border-tertiary/20",
  },
};
