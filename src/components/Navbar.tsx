import Link from "next/link";
import { signOut } from "@/app/login/actions";
import { RankBadge } from "@/components/RankBadge";
import type { OfficerWithRank } from "@/types/database";

export function Navbar({ officer }: { officer: OfficerWithRank }) {
  return (
    <header className="border-b border-white/10 bg-white/[0.02] backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full border border-amber-400/60 bg-gradient-to-b from-blue-900 to-slate-950 text-xs font-bold text-amber-300">
            LSPD
          </div>
          <nav className="flex items-center gap-1 text-sm">
            <Link
              href="/dashboard"
              className="rounded-lg px-3 py-1.5 text-slate-300 transition hover:bg-white/5 hover:text-white"
            >
              لوحتي
            </Link>
            {officer.is_admin && (
              <Link
                href="/admin"
                className="rounded-lg px-3 py-1.5 text-slate-300 transition hover:bg-white/5 hover:text-white"
              >
                لوحة الإدارة
              </Link>
            )}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden text-right sm:block">
            <p className="text-sm font-medium text-white">
              {officer.display_name || officer.discord_username}
            </p>
          </div>
          <RankBadge rank={officer.rank} />
          <form action={signOut}>
            <button
              type="submit"
              className="rounded-lg border border-white/10 px-3 py-1.5 text-xs text-slate-300 transition hover:bg-white/5"
            >
              تسجيل خروج
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}
