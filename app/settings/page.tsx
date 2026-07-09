"use client";

import Link from "next/link";
import type { ChangeEvent } from "react";
import { useState } from "react";
import { PageShell } from "../components/page-shell";
import { SoftCard } from "../components/soft-card";
import {
  clearAllLocalData,
  exportLocalBackup,
  getLocalDateString,
  importLocalBackup,
} from "../lib/local-habits";
import { hasSupabaseEnv } from "../lib/supabase";

type BackupMessage = {
  tone: "success" | "error";
  text: string;
};

const clearConfirmMessage =
  "確定要清除所有本地習慣與打卡紀錄嗎？這不會影響 demo habits，但無法復原。";

export default function SettingsPage() {
  const isSupabaseConfigured = hasSupabaseEnv();
  const [backupMessage, setBackupMessage] = useState<BackupMessage | null>(null);

  function handleExportLocalBackup() {
    const backup = exportLocalBackup();
    const backupJson = JSON.stringify(backup, null, 2);
    const backupBlob = new Blob([backupJson], { type: "application/json" });
    const backupUrl = URL.createObjectURL(backupBlob);
    const downloadLink = document.createElement("a");

    downloadLink.href = backupUrl;
    downloadLink.download = `tiny-step-backup-${getLocalDateString()}.json`;
    downloadLink.click();
    URL.revokeObjectURL(backupUrl);
    setBackupMessage({
      tone: "success",
      text: "已匯出本地資料備份。",
    });
  }

  async function handleImportLocalBackup(
    event: ChangeEvent<HTMLInputElement>,
  ) {
    const backupFile = event.target.files?.[0];

    if (!backupFile) {
      return;
    }

    try {
      const backupText = await backupFile.text();
      const backup = JSON.parse(backupText);

      importLocalBackup(backup);
      setBackupMessage({
        tone: "success",
        text: "已匯入本地資料。請回到首頁或習慣頁查看。",
      });
      event.target.value = "";
    } catch {
      setBackupMessage({
        tone: "error",
        text: "匯入失敗，請確認檔案格式是否正確。",
      });
      event.target.value = "";
    }
  }

  function handleClearLocalData() {
    if (!window.confirm(clearConfirmMessage)) {
      return;
    }

    if (clearAllLocalData()) {
      setBackupMessage({
        tone: "success",
        text: "本地資料已清除。",
      });
      return;
    }

    setBackupMessage({
      tone: "error",
      text: "清除失敗，請確認瀏覽器允許 localStorage。",
    });
  }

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

      <SoftCard
        aria-labelledby="local-backup-heading"
        className="p-6 shadow-[0_18px_55px_rgba(47,62,53,0.1)]"
      >
        <p
          id="local-backup-heading"
          className="text-sm font-semibold text-[#8FB996]"
        >
          本地資料備份
        </p>
        <p className="mt-4 rounded-3xl bg-[#F8F5EF] px-5 py-4 text-base leading-7 text-[#53645A]">
          目前資料儲存在這台瀏覽器。你可以匯出備份，之後再匯入還原。
        </p>

        <div className="mt-5 flex flex-col gap-3">
          <button
            className="min-h-12 rounded-full bg-[#8FB996] px-5 text-base font-semibold text-white shadow-[0_10px_24px_rgba(143,185,150,0.32)] transition hover:bg-[#82AD8A]"
            onClick={handleExportLocalBackup}
            type="button"
          >
            匯出本地資料
          </button>

          <label className="flex min-h-12 cursor-pointer items-center justify-center rounded-full bg-[#EEF4EC] px-5 text-base font-semibold text-[#2F3E35] transition hover:bg-[#E4EFE2]">
            匯入本地資料
            <input
              accept="application/json,.json"
              className="sr-only"
              onChange={handleImportLocalBackup}
              type="file"
            />
          </label>

          <button
            className="min-h-12 rounded-full border border-[#E9E2D7] bg-white px-5 text-base font-semibold text-[#7A5C58] transition hover:bg-[#F8F5EF]"
            onClick={handleClearLocalData}
            type="button"
          >
            清除本地資料
          </button>
        </div>

        {backupMessage ? (
          <p
            aria-live="polite"
            className={[
              "mt-5 rounded-3xl px-5 py-4 text-base leading-7",
              backupMessage.tone === "success"
                ? "bg-[#EAF3E9] text-[#53645A]"
                : "bg-[#F8F5EF] text-[#7A5C58]",
            ].join(" ")}
          >
            {backupMessage.text}
          </p>
        ) : null}
      </SoftCard>

      <SoftCard
        aria-labelledby="mobile-install-heading"
        className="p-6 shadow-[0_18px_55px_rgba(47,62,53,0.1)]"
      >
        <p
          id="mobile-install-heading"
          className="text-sm font-semibold text-[#8FB996]"
        >
          手機安裝
        </p>
        <div className="mt-4 rounded-3xl bg-[#F8F5EF] px-5 py-4 text-base leading-7 text-[#53645A]">
          <p>
            你可以用手機瀏覽器打開這個網站，將「一點點」加入主畫面，像 App 一樣使用。
          </p>
          <p className="mt-2">
            目前是 PWA 基礎設定，離線能力尚未完成。
          </p>
        </div>
      </SoftCard>

      <SoftCard
        aria-labelledby="reminder-feature-heading"
        className="p-6 shadow-[0_18px_55px_rgba(47,62,53,0.1)]"
      >
        <p
          id="reminder-feature-heading"
          className="text-sm font-semibold text-[#8FB996]"
        >
          提醒功能
        </p>
        <div className="mt-4 rounded-3xl bg-[#F8F5EF] px-5 py-4 text-base leading-7 text-[#53645A]">
          <p>目前可以為每個本地習慣設定提醒時間。</p>
          <p className="mt-2">
            這個版本只顯示提醒時間，尚未啟用系統推播通知。
          </p>
        </div>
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
