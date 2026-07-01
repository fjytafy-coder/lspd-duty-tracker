import { redirect } from "next/navigation";
import { getCurrentOfficer } from "@/lib/officer";
import { signInWithDiscord } from "@/app/login/actions";

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const officer = await getCurrentOfficer();
  if (officer) {
    redirect(officer.is_admin ? "/admin" : "/dashboard");
  }

  const { error } = await searchParams;

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#05070d] px-6">
      <div className="pointer-events-none absolute inset-0 opacity-40">
        <div className="absolute -top-40 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-blue-600/20 blur-3xl" />
        <div className="absolute bottom-0 right-0 h-72 w-72 rounded-full bg-amber-500/10 blur-3xl" />
      </div>

      <div className="relative z-10 flex w-full max-w-md flex-col items-center rounded-2xl border border-white/10 bg-white/[0.03] p-10 text-center shadow-2xl backdrop-blur">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full border-2 border-amber-400/60 bg-gradient-to-b from-blue-900 to-slate-950 text-2xl font-bold text-amber-300">
          LSPD
        </div>
        <h1 className="text-2xl font-semibold tracking-tight text-white">
          نظام تتبع الدوام
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Los Santos Police Department — Duty Tracker
        </p>

        {error && (
          <p className="mt-4 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2 text-sm text-red-300">
            صار خطأ في تسجيل الدخول، حاول مرة ثانية.
          </p>
        )}

        <form action={signInWithDiscord} className="mt-8 w-full">
          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#5865F2] px-6 py-3 font-medium text-white shadow-lg shadow-[#5865F2]/20 transition hover:bg-[#4752c4] active:scale-[0.98]"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M20.317 4.369a19.79 19.79 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.056 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128c.126-.094.252-.192.372-.291a.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.099.246.198.373.292a.077.077 0 0 1-.006.127 12.3 12.3 0 0 1-1.873.892.076.076 0 0 0-.04.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.029 19.84 19.84 0 0 0 6.002-3.03.077.077 0 0 0 .032-.055c.5-5.177-.838-9.674-3.549-13.66a.06.06 0 0 0-.031-.028ZM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.211 0 2.176 1.096 2.157 2.42 0 1.333-.955 2.418-2.157 2.418Zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418Z" />
            </svg>
            تسجيل الدخول عبر Discord
          </button>
        </form>

        <p className="mt-6 text-xs text-slate-500">
          دخول الضباط فقط — يتم ربط رتبتك تلقائياً بعد أول تسجيل دخول.
        </p>
      </div>
    </main>
  );
}
