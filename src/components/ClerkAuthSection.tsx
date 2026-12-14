"use client";

import React, { useRef, useState } from "react";
import {
  Show,
  SignInButton,
  SignUpButton,
  UserButton,
  useSignIn,
  useUser,
} from "@clerk/nextjs";
import {
  ArrowLeft,
  Database,
  KeyRound,
  Loader2,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { ConvexUserSyncPanel } from "@/components/ConvexUserSyncPanel";

function GoogleLogo() {
  return (
    <svg
      className="w-4 h-4 shrink-0 block"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path
        fill="#FFFFFF"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#D1FAE5"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FFFFFF"
        fillOpacity="0.85"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#FFFFFF"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

function LiveClerkAuthCard({ isConvexReady }: { isConvexReady: boolean }) {
  const { signIn, fetchStatus } = useSignIn();
  const { user } = useUser();
  const [isRedirecting, setIsRedirecting] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const isBusy = isRedirecting || fetchStatus === "fetching";

  const handleGoogleSignIn = async () => {
    if (!signIn) return;
    setAuthError(null);
    setIsRedirecting(true);
    try {
      const { error } = await signIn.sso({
        strategy: "oauth_google",
        redirectUrl: "/",
        redirectCallbackUrl: "/sso-callback",
      });
      if (error) {
        setIsRedirecting(false);
        setAuthError(
          error.longMessage ||
            error.message ||
            "אירעה שגיאה בהתחברות עם Google. ניתן להשתמש בחלונית ההתחברות המלאה."
        );
      }
    } catch (err: unknown) {
      setIsRedirecting(false);
      const message =
        err instanceof Error
          ? err.message
          : "אירעה שגיאה בהתחברות עם Google. ניתן להשתמש בחלונית ההתחברות המלאה.";
      setAuthError(message);
    }
  };

  return (
    <div className="auth-card-container">
      <article
        id="profile"
        className="auth-card-inner rounded-2xl bg-surface-container-lowest border border-outline-variant"
      >
        {/* Signed Out State — Matches design/new/html.htm & Stitch _2 */}
        <Show when="signed-out">
          <div className="flex flex-col gap-gutter-md sm:gap-gutter-lg">
            <header className="flex flex-col gap-gutter-xs text-start">
              <div className="flex items-center justify-between gap-gutter-sm">
                <h2 className="font-title text-title-md sm:text-title-lg text-on-surface">
                  אזור אישי לתלמידים והורים
                </h2>
                <ShieldCheck className="w-5 h-5 text-primary shrink-0" />
              </div>
              <p className="font-body text-body-md text-on-surface-variant text-pretty">
                צפייה בשיבוץ הכיתתי, אישורי הורים ועדכונים חיים מהשטח.
              </p>
            </header>

            <footer className="flex flex-col gap-gutter-sm">
              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={!signIn || isBusy}
                className="google-auth-btn"
              >
                {isBusy ? (
                  <Loader2 className="w-4 h-4 animate-spin text-on-primary" />
                ) : (
                  <GoogleLogo />
                )}
                <span>
                  {isBusy
                    ? "מעביר להתחברות עם Google..."
                    : "כניסה עם חשבון Google"}
                </span>
              </button>

              {authError && (
                <p
                  role="alert"
                  className="text-label-sm text-on-error-container bg-error-container rounded-xl p-3 text-center"
                >
                  {authError}
                </p>
              )}

              <SignInButton mode="modal">
                <button type="button" className="secondary-auth-btn">
                  <span>כניסה עם פרטי משתמש</span>
                </button>
              </SignInButton>

              <div className="flex items-center justify-between pt-gutter-xs text-label-sm text-on-surface-variant">
                <span>עדיין אין לכם חשבון?</span>
                <SignUpButton mode="modal">
                  <button
                    type="button"
                    className="font-label text-secondary underline underline-offset-4 hover:text-primary cursor-pointer"
                  >
                    הרשמה מהירה
                  </button>
                </SignUpButton>
              </div>
            </footer>
          </div>
        </Show>

        {/* Signed In State — Stitch _4 Profile Card */}
        <Show when="signed-in">
          <div className="flex flex-col gap-gutter-lg">
            <header className="flex items-center justify-between gap-gutter-md pb-gutter-md border-b border-outline-variant">
              <div className="flex items-center gap-gutter-md min-w-0">
                <UserButton
                  appearance={{
                    elements: {
                      avatarBox: "w-12 h-12 ring-2 ring-secondary/20",
                    },
                  }}
                />
                <div className="flex flex-col text-start min-w-0">
                  <span className="font-label text-label-sm text-primary">
                    מחובר כעת
                  </span>
                  <h2 className="font-title text-title-lg text-on-surface truncate">
                    {user?.fullName ||
                      user?.primaryEmailAddress?.emailAddress ||
                      "משתמש מסע ניצן נירים"}
                  </h2>
                </div>
              </div>
            </header>

            {isConvexReady ? (
              <ConvexUserSyncPanel />
            ) : (
              <div className="w-full rounded-xl bg-secondary-container/60 border border-secondary/20 p-3.5 text-label-sm text-on-secondary-container flex items-start gap-2.5 text-start">
                <Database className="w-4 h-4 text-secondary shrink-0 mt-0.5" />
                <div className="flex flex-col gap-1">
                  <span className="font-bold">חיבור Convex מוכן להפעלה</span>
                  <span>
                    הריצו בטרמינל{" "}
                    <code className="font-mono bg-white/80 px-1.5 py-0.5 rounded">
                      npx convex dev
                    </code>{" "}
                    לסנכרון משתמשים ודרגות.
                  </span>
                </div>
              </div>
            )}

            <footer className="flex flex-col gap-gutter-sm">
              <a
                href="#trips-and-rosters"
                className="primary-auth-btn no-underline"
              >
                <span>כניסה לאזור האישי</span>
                <ArrowLeft className="w-4 h-4" />
              </a>
            </footer>
          </div>
        </Show>
      </article>
    </div>
  );
}

function SetupPreviewAuthCard() {
  const dialogRef = useRef<HTMLDialogElement>(null);

  const openSetupModal = () => {
    dialogRef.current?.showModal();
  };

  const closeSetupModal = () => {
    dialogRef.current?.close();
  };

  return (
    <div className="auth-card-container">
      <article className="auth-card-inner rounded-2xl bg-surface-container-lowest border border-outline-variant">
        <div className="flex flex-col gap-gutter-lg">
          <header className="flex flex-col gap-gutter-xs text-start">
            <div className="flex items-center justify-between gap-gutter-sm">
              <h2 className="font-title text-title-lg text-on-surface">
                אזור אישי לתלמידים, מורים והורים
              </h2>
              <ShieldCheck className="w-5 h-5 text-primary shrink-0" />
            </div>
            <p className="font-body text-body-md text-on-surface-variant text-pretty">
              התחברו כדי לצפות במסלולים המשויכים, להעלות תמונות מהשטח ולקבל
              עדכונים ישירים מהצוות.
            </p>
          </header>

          <div className="flex flex-col gap-gutter-sm">
            <button
              type="button"
              onClick={openSetupModal}
              className="google-auth-btn"
            >
              <GoogleLogo />
              <span>כניסה עם חשבון Google</span>
            </button>

            <button
              type="button"
              onClick={openSetupModal}
              className="secondary-auth-btn"
            >
              <span>כניסה עם פרטי משתמש (Clerk)</span>
            </button>
          </div>

          <div className="rounded-xl bg-secondary-container/60 border border-secondary/20 p-3.5 text-label-sm text-on-secondary-container flex items-start gap-2.5 text-start">
            <KeyRound className="w-4 h-4 text-secondary shrink-0 mt-0.5" />
            <div className="flex flex-col gap-1">
              <span className="font-bold">
                מצב תצוגה מקדימה (ממתין למפתח Clerk)
              </span>
              <span>
                הזינו את ה-Publishable Key שלכם בקובץ{" "}
                <code className="font-mono bg-white/80 px-1.5 py-0.5 rounded">
                  .env.local
                </code>{" "}
                להפעלת כניסת Google.
              </span>
            </div>
          </div>
        </div>
      </article>

      <dialog
        ref={dialogRef}
        onClick={(e) => {
          if (e.target === dialogRef.current) closeSetupModal();
        }}
        className="rounded-2xl p-0 max-w-md w-[calc(100%-2rem)] bg-surface-container-lowest text-on-surface border border-outline-variant shadow-xl backdrop:bg-on-surface/50"
      >
        <div className="p-gutter-lg flex flex-col gap-gutter-md text-start" dir="rtl">
          <div className="flex items-center gap-gutter-sm">
            <div className="w-10 h-10 rounded-xl bg-on-primary-container text-primary flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-title text-title-lg text-on-surface">
                חיבור מפתח ה-Clerk שלכם
              </h3>
              <p className="text-label-sm text-on-surface-variant">
                3 שלבים קצרים להפעלת כניסת Google
              </p>
            </div>
          </div>

          <ol className="text-body-md text-on-surface-variant space-y-3 list-decimal list-inside bg-surface-container-low p-gutter-md rounded-xl border border-outline-variant">
            <li>
              היכנסו ללוח הבקרה של{" "}
              <a
                href="https://dashboard.clerk.com"
                target="_blank"
                rel="noreferrer"
                className="font-bold text-primary underline"
              >
                Clerk Dashboard
              </a>{" "}
              והפעילו את <strong>Google</strong> תחת <em>SSO Connections</em>.
            </li>
            <li>
              הדביקו את המפתחות בקובץ{" "}
              <code className="font-mono text-xs bg-white px-1.5 py-0.5 rounded border border-outline-variant">
                .env.local
              </code>
              .
            </li>
            <li>
              הפעילו מחדש את שרת הפיתוח (<code className="font-mono text-xs">npm run dev</code>).
            </li>
          </ol>

          <div className="flex justify-end pt-1">
            <button
              type="button"
              onClick={closeSetupModal}
              className="px-5 py-2 rounded-full bg-primary text-on-primary text-label-lg font-label hover:bg-primary-container cursor-pointer"
            >
              הבנתי, תודה
            </button>
          </div>
        </div>
      </dialog>
    </div>
  );
}

export function ClerkAuthSection({
  isConfigured,
  isConvexReady = false,
}: {
  isConfigured: boolean;
  isConvexReady?: boolean;
}) {
  if (!isConfigured) {
    return <SetupPreviewAuthCard />;
  }
  return <LiveClerkAuthCard isConvexReady={isConvexReady} />;
}
