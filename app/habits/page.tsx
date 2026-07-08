"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { BottomNavigation } from "../components/bottom-navigation";
import { PageShell } from "../components/page-shell";
import { SoftCard } from "../components/soft-card";
import { demoHabits } from "../lib/habits";
import {
  deleteLocalHabit,
  getLocalDateString,
  getLocalHabitLogs,
  getLocalHabits,
} from "../lib/local-habits";
import type { LocalHabit, LocalHabitLog } from "../lib/local-habits";

const deleteConfirmMessage =
  "確定要刪除這個本地習慣嗎？這只會刪除目前瀏覽器中的暫存資料。";

function isCompletedLog(log: LocalHabitLog) {
  return (
    log.status === "completed_minimum" || log.status === "completed_ideal"
  );
}

function getPreviousDateString(dateString: string) {
  const date = new Date(`${dateString}T00:00:00`);
  date.setDate(date.getDate() - 1);

  return getLocalDateString(date);
}

function getLocalHabitStreak(logs: LocalHabitLog[]) {
  let streak = 0;
  let cursorDate = getLocalDateString();

  while (true) {
    const log = logs.find((currentLog) => currentLog.logDate === cursorDate);

    if (!log || !isCompletedLog(log)) {
      return streak;
    }

    streak += 1;
    cursorDate = getPreviousDateString(cursorDate);
  }
}

export default function HabitsPage() {
  const [localHabits, setLocalHabits] = useState<LocalHabit[]>([]);
  const [localHabitLogs, setLocalHabitLogs] = useState<LocalHabitLog[]>([]);

  useEffect(() => {
    const timerId = window.setTimeout(() => {
      setLocalHabits(getLocalHabits());
      setLocalHabitLogs(getLocalHabitLogs());
    }, 0);

    return () => window.clearTimeout(timerId);
  }, []);

  function handleDeleteLocalHabit(id: string) {
    if (!window.confirm(deleteConfirmMessage)) {
      return;
    }

    if (deleteLocalHabit(id)) {
      setLocalHabits((currentHabits) =>
        currentHabits.filter((habit) => habit.id !== id),
      );
      setLocalHabitLogs((currentLogs) =>
        currentLogs.filter((log) => log.habitId !== id),
      );
    }
  }

  return (
    <>
      <PageShell>
        <header className="pt-6">
          <p className="text-sm font-medium text-[#6C7D70]">正在培養的一點點</p>
          <h1 className="mt-3 text-5xl font-semibold tracking-normal">習慣</h1>
        </header>

        <Link
          className="flex min-h-12 items-center justify-center rounded-full bg-[#8FB996] px-5 text-base font-semibold text-white shadow-[0_10px_24px_rgba(143,185,150,0.34)] transition hover:bg-[#82AD8A]"
          href="/habits/new"
        >
          ＋ 新增微習慣
        </Link>

        {localHabits.length > 0 ? (
          <section aria-label="本地建立的習慣" className="mt-3 flex flex-col gap-4">
            {localHabits.map((habit) => {
              const habitLogs = localHabitLogs.filter(
                (log) => log.habitId === habit.id,
              );
              const hasTodayLog = habitLogs.some(
                (log) => log.logDate === getLocalDateString(),
              );

              return (
                <SoftCard
                  className="p-5 shadow-[0_18px_55px_rgba(47,62,53,0.1)]"
                  key={habit.id}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap gap-2">
                        <span className="inline-flex rounded-full bg-[#EAF3E9] px-3 py-1 text-xs font-semibold text-[#5F7F66]">
                          {habit.categoryLabel}
                        </span>
                        <span className="inline-flex rounded-full bg-[#F8F5EF] px-3 py-1 text-xs font-semibold text-[#7A8B80]">
                          本地建立
                        </span>
                        {hasTodayLog ? (
                          <span className="inline-flex rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#7A8B80] shadow-[0_8px_22px_rgba(47,62,53,0.06)]">
                            今日已記錄
                          </span>
                        ) : null}
                      </div>
                      <h2 className="mt-3 text-2xl font-semibold leading-tight">
                        {habit.title}
                      </h2>
                    </div>

                    <div className="shrink-0 rounded-3xl bg-[#F8F5EF] px-3 py-2 text-center">
                      <p className="text-xs font-medium text-[#7A8B80]">連續</p>
                      <p className="mt-1 text-lg font-semibold">
                        {getLocalHabitStreak(habitLogs)} 天
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 space-y-3 text-base leading-7 text-[#53645A]">
                    <p className="rounded-3xl bg-[#F8F5EF] px-4 py-3">
                      {habit.identityStatement}
                    </p>
                    <div className="rounded-3xl border border-[#E9E2D7] px-4 py-3">
                      <p className="text-xs font-semibold text-[#7A8B80]">
                        最低版本
                      </p>
                      <p className="mt-1 text-[#2F3E35]">
                        {habit.minimumAction}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 flex flex-col gap-3">
                    <Link
                      className="flex min-h-11 items-center justify-center rounded-full bg-[#EEF4EC] px-5 text-base font-semibold text-[#2F3E35] transition hover:bg-[#E4EFE2]"
                      href={`/habits/${habit.id}`}
                    >
                      查看詳情
                    </Link>
                    <button
                      className="mx-auto rounded-full px-4 py-2 text-sm font-semibold text-[#7A8B80] underline-offset-4 transition hover:text-[#2F3E35] hover:underline"
                      onClick={() => handleDeleteLocalHabit(habit.id)}
                      type="button"
                    >
                      刪除
                    </button>
                  </div>
                </SoftCard>
              );
            })}
          </section>
        ) : null}

        <section aria-label="習慣列表" className="mt-3 flex flex-col gap-4">
          {demoHabits.map((habit) => (
            <SoftCard
              className="p-5 shadow-[0_18px_55px_rgba(47,62,53,0.1)]"
              key={habit.id}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="inline-flex rounded-full bg-[#EAF3E9] px-3 py-1 text-xs font-semibold text-[#5F7F66]">
                    {habit.categoryLabel}
                  </span>
                  <h2 className="mt-3 text-2xl font-semibold leading-tight">
                    {habit.title}
                  </h2>
                </div>

                <div className="shrink-0 rounded-3xl bg-[#F8F5EF] px-3 py-2 text-center">
                  <p className="text-xs font-medium text-[#7A8B80]">連續</p>
                  <p className="mt-1 text-lg font-semibold">
                    {habit.streakCount} 天
                  </p>
                </div>
              </div>

              <div className="mt-5 space-y-3 text-base leading-7 text-[#53645A]">
                <p className="rounded-3xl bg-[#F8F5EF] px-4 py-3">
                  {habit.identityStatement}
                </p>
                <div className="rounded-3xl border border-[#E9E2D7] px-4 py-3">
                  <p className="text-xs font-semibold text-[#7A8B80]">最低版本</p>
                  <p className="mt-1 text-[#2F3E35]">{habit.minimumAction}</p>
                </div>
              </div>

              <Link
                className="mt-5 flex min-h-11 items-center justify-center rounded-full bg-[#EEF4EC] px-5 text-base font-semibold text-[#2F3E35] transition hover:bg-[#E4EFE2]"
                href={`/habits/${habit.id}`}
              >
                查看詳情
              </Link>
            </SoftCard>
          ))}
        </section>
      </PageShell>

      <BottomNavigation activeItem="habits" />
    </>
  );
}
