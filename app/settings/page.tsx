import Link from "next/link";
import { PageShell } from "../components/page-shell";
import { SoftCard } from "../components/soft-card";
import { hasSupabaseEnv } from "../lib/supabase";

export default function SettingsPage() {
  const isSupabaseConfigured = hasSupabaseEnv();

  return (
    <PageShell>
      <header className="pt-6">
        <p className="text-sm font-medium text-[#6C7D70]">
          local-first prototype
        </p>
        <h1 className="mt-3 text-5xl font-semibold tracking-normal">設定</h1>
      </header>

      <SoftCard
        aria-labelledby="supabase-status-heading"
        className="p-6 shadow-[0_18px_55px_rgba(47,62,53,0.1)]"
      >
        <p
          id="supabase-status-heading"
          className="text-sm font-semibold text-[#8FB996]"
        >
          Supabase 連線狀態
        </p>
        {isSupabaseConfigured ? (
          <div className="mt-4 rounded-3xl bg-[#F8F5EF] px-5 py-4 text-base leading-7 text-[#53645A]">
            <p>Supabase 環境變數已設定。</p>
            <p>下一步可以開始連接登入與資料庫。</p>
          </div>
        ) : (
          <div className="mt-4 rounded-3xl bg-[#F8F5EF] px-5 py-4 text-base leading-7 text-[#53645A]">
            <p>尚未設定 Supabase。</p>
            <p>目前 App 使用 localStorage prototype。</p>
          </div>
        )}
      </SoftCard>

      <Link
        className="flex min-h-12 items-center justify-center rounded-full bg-[#EEF4EC] px-5 text-base font-semibold text-[#2F3E35] transition hover:bg-[#E4EFE2]"
        href="/"
      >
        回到首頁
      </Link>
    </PageShell>
  );
}
