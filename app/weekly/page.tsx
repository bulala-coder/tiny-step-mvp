"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { BottomNavigation } from "../components/bottom-navigation";
import { PageShell } from "../components/page-shell";
import { SoftCard } from "../components/soft-card";
import {
  getLocalDateString,
  getLocalHabitLogs,
  getLocalHabits,
} from "../lib/local-habits";
import type { LocalHabit, LocalHabitLog } from "../lib/local-habits";

type WeeklyDay = {
  dateString: string;
  dateLabel: string;
  weekLabel: string;
};

type DaySummary = WeeklyDay & {
  completed: number;
  rest: number;
  unrecorded: number;
};

type HabitSummary = {
  habit: LocalHabit;
  completed: number;
  rest: number;
  unrecorded: number;
  feedback: string;
};

const weekDayLabels = ["日", "一", "二", "三", "四", "五", "六"];

function isCompletedLog(log: LocalHabitLog) {
  return (
    log.status === "completed_minimum" || log.status === "completed_ideal"
  );
}

function getRecentSevenDays(): WeeklyDay[] {
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() + index - 6);
    const dateString = getLocalDateString(date);

    return {
      dateString,
      dateLabel: `${date.getMonth() + 1}/${date.getDate()}`,
      weekLabel: weekDayLabels[date.getDay()],
    };
  });
}

function getHabitFeedback(completed: number, rest: number) {
  if (completed >= 5) {
    return "這個習慣這週很穩定。";
  }

  if (completed >= 2) {
    return "已經有開始累積，不需要急著完美。";
  }

  if (completed === 1) {
    return "有一次就不是零，這是起點。";
  }

  if (rest > 0) {
    return "這週你有選擇休息，先照顧狀態也可以。";
  }

  return "這週還沒開始，下一步只要做最低版本。";
}

function getOverallFeedback({
  completed,
  completedRate,
  hasLocalHabits,
  rest,
}: {
  completed: number;
  completedRate: number;
  hasLocalHabits: boolean;
  rest: number;
}) {
  if (!hasLocalHabits) {
    return "你還沒有建立本地習慣。先建立一個小到不會失敗的一點點。";
  }

  if (completed === 0 && rest === 0) {
    return "這週還沒有紀錄。今天先做一個最低版本就好。";
  }

  if (completed > 0 && completedRate < 0.4) {
    return "你已經開始累積，現在先追求回來，而不是追求完美。";
  }

  if (completedRate >= 0.4 && completedRate < 0.8) {
    return "這週有穩定的行動，請繼續維持這個節奏。";
  }

  return "這週非常穩定，但也記得保留休息空間。";
}

function getWeeklyLogs(logs: LocalHabitLog[], weekDays: WeeklyDay[]) {
  const weekDateSet = new Set(weekDays.map((day) => day.dateString));

  return logs.filter((log) => weekDateSet.has(log.logDate));
}

function getDaySummaries(
  habits: LocalHabit[],
  logs: LocalHabitLog[],
  weekDays: WeeklyDay[],
): DaySummary[] {
  return weekDays.map((day) => {
    const dayLogs = logs.filter((log) => log.logDate === day.dateString);
    const recordedHabitIds = new Set(dayLogs.map((log) => log.habitId));
    const completed = dayLogs.filter(isCompletedLog).length;
    const rest = dayLogs.filter((log) => log.status === "rest").length;

    return {
      ...day,
      completed,
      rest,
      unrecorded: Math.max(habits.length - recordedHabitIds.size, 0),
    };
  });
}

function getHabitSummaries(
  habits: LocalHabit[],
  logs: LocalHabitLog[],
): HabitSummary[] {
  return habits.map((habit) => {
    const habitLogs = logs.filter((log) => log.habitId === habit.id);
    const recordedDates = new Set(habitLogs.map((log) => log.logDate));
    const completed = habitLogs.filter(isCompletedLog).length;
    const rest = habitLogs.filter((log) => log.status === "rest").length;
    const unrecorded = Math.max(7 - recordedDates.size, 0);

    return {
      habit,
      completed,
      rest,
      unrecorded,
      feedback: getHabitFeedback(completed, rest),
    };
  });
}

function getMostStableHabit(habitSummaries: HabitSummary[]) {
  const stableHabit = habitSummaries.reduce<HabitSummary | null>(
    (currentStableHabit, summary) => {
      if (!currentStableHabit || summary.completed > currentStableHabit.completed) {
        return summary;
      }

      return currentStableHabit;
    },
    null,
  );

  if (!stableHabit || stableHabit.completed === 0) {
    return "尚未累積足夠紀錄";
  }

  return `${stableHabit.habit.title}，完成 ${stableHabit.completed} 天`;
}

export default function WeeklyPage() {
  const [localHabits, setLocalHabits] = useState<LocalHabit[]>([]);
  const [localHabitLogs, setLocalHabitLogs] = useState<LocalHabitLog[]>([]);
  const [hasLoadedLocalData, setHasLoadedLocalData] = useState(false);
  const weekDays = useMemo(() => getRecentSevenDays(), []);
  const weeklyLogs = useMemo(
    () => getWeeklyLogs(localHabitLogs, weekDays),
    [localHabitLogs, weekDays],
  );
  const daySummaries = useMemo(
    () => getDaySummaries(localHabits, weeklyLogs, weekDays),
    [localHabits, weeklyLogs, weekDays],
  );
  const habitSummaries = useMemo(
    () => getHabitSummaries(localHabits, weeklyLogs),
    [localHabits, weeklyLogs],
  );
  const totalRecords = weeklyLogs.length;
  const completed = weeklyLogs.filter(isCompletedLog).length;
  const rest = weeklyLogs.filter((log) => log.status === "rest").length;
  const possible = localHabits.length * 7;
  const completedRate = possible > 0 ? completed / possible : 0;
  const hasLocalHabits = localHabits.length > 0;
  const overallFeedback = getOverallFeedback({
    completed,
    completedRate,
    hasLocalHabits,
    rest,
  });
  const mostStableHabit = getMostStableHabit(habitSummaries);

  useEffect(() => {
    const timerId = window.setTimeout(() => {
      setLocalHabits(getLocalHabits());
      setLocalHabitLogs(getLocalHabitLogs());
      setHasLoadedLocalData(true);
    }, 0);

    return () => window.clearTimeout(timerId);
  }, []);

  return (
    <>
      <PageShell>
        <header className="pt-6">
          <p className="text-sm font-medium text-[#6C7D70]">
            不是為了檢討自己，而是看見你已經做過的一點點。
          </p>
          <h1 className="mt-3 text-5xl font-semibold tracking-normal">
            本週回顧
          </h1>
        </header>

        <SoftCard className="p-6">
          <p className="text-sm font-semibold text-[#8FB996]">最近 7 天</p>
          {!hasLoadedLocalData ? (
            <>
              <h2 className="mt-3 text-3xl font-semibold leading-tight">
                正在整理本週紀錄
              </h2>
              <p className="mt-5 rounded-3xl bg-[#F8F5EF] px-5 py-4 text-base leading-7 text-[#53645A]">
                我們正在讀取本地暫存資料。
              </p>
            </>
          ) : hasLocalHabits ? (
            <>
              <h2 className="mt-3 text-3xl font-semibold leading-tight">
                本週完成 {completed} 次一點點。
              </h2>
              <p className="mt-5 rounded-3xl bg-[#F8F5EF] px-5 py-4 text-base leading-7 text-[#53645A]">
                {overallFeedback}
              </p>
            </>
          ) : (
            <>
              <h2 className="mt-3 text-3xl font-semibold leading-tight">
                還沒有本地習慣。
              </h2>
              <div className="mt-5 rounded-3xl bg-[#F8F5EF] px-5 py-4 text-base leading-7 text-[#53645A]">
                <p>{overallFeedback}</p>
                <div className="mt-4 flex flex-col gap-3">
                  <Link
                    className="flex min-h-11 items-center justify-center rounded-full bg-[#8FB996] px-5 text-base font-semibold text-white transition hover:bg-[#82AD8A]"
                    href="/onboarding"
                  >
                    開始新手引導
                  </Link>
                  <Link
                    className="flex min-h-11 items-center justify-center rounded-full bg-white px-5 text-base font-semibold text-[#2F3E35] transition hover:bg-[#EEF4EC]"
                    href="/habits/new"
                  >
                    直接建立微習慣
                  </Link>
                </div>
              </div>
            </>
          )}
        </SoftCard>

        <section aria-label="本週統計" className="grid grid-cols-2 gap-3">
          <div className="rounded-3xl bg-white px-4 py-4 shadow-[0_12px_36px_rgba(47,62,53,0.08)]">
            <p className="text-xs font-medium text-[#7A8B80]">總記錄數</p>
            <p className="mt-1 text-2xl font-semibold">{totalRecords}</p>
          </div>
          <div className="rounded-3xl bg-white px-4 py-4 shadow-[0_12px_36px_rgba(47,62,53,0.08)]">
            <p className="text-xs font-medium text-[#7A8B80]">完成數</p>
            <p className="mt-1 text-2xl font-semibold">{completed}</p>
          </div>
          <div className="rounded-3xl bg-white px-4 py-4 shadow-[0_12px_36px_rgba(47,62,53,0.08)]">
            <p className="text-xs font-medium text-[#7A8B80]">休息數</p>
            <p className="mt-1 text-2xl font-semibold">{rest}</p>
          </div>
          <div className="rounded-3xl bg-white px-4 py-4 shadow-[0_12px_36px_rgba(47,62,53,0.08)]">
            <p className="text-xs font-medium text-[#7A8B80]">完成率</p>
            <p className="mt-1 text-2xl font-semibold">
              {possible > 0 ? `${Math.round(completedRate * 100)}%` : "尚未開始"}
            </p>
          </div>
        </section>

        <SoftCard className="p-5 shadow-[0_18px_55px_rgba(47,62,53,0.1)]">
          <p className="text-sm font-semibold text-[#8FB996]">最穩定習慣</p>
          <p className="mt-3 text-xl font-semibold leading-8">
            {mostStableHabit}
          </p>
        </SoftCard>

        <SoftCard
          aria-labelledby="weekly-calendar-heading"
          className="p-5 shadow-[0_18px_55px_rgba(47,62,53,0.1)]"
        >
          <h2 id="weekly-calendar-heading" className="text-xl font-semibold">
            最近 7 天
          </h2>
          <div className="mt-5 grid gap-3">
            {daySummaries.map((day) => (
              <div
                className="grid grid-cols-[4.5rem_1fr] gap-3 rounded-3xl border border-[#E9E2D7] px-4 py-4"
                key={day.dateString}
              >
                <div>
                  <p className="text-lg font-semibold">{day.dateLabel}</p>
                  <p className="mt-1 text-sm text-[#7A8B80]">星期{day.weekLabel}</p>
                </div>
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-2xl bg-[#EAF3E9] px-2 py-2">
                    <p className="text-xs font-medium text-[#5F7F66]">完成</p>
                    <p className="mt-1 font-semibold">{day.completed}</p>
                  </div>
                  <div className="rounded-2xl bg-[#F8F5EF] px-2 py-2">
                    <p className="text-xs font-medium text-[#7A8B80]">休息</p>
                    <p className="mt-1 font-semibold">{day.rest}</p>
                  </div>
                  <div className="rounded-2xl bg-white px-2 py-2">
                    <p className="text-xs font-medium text-[#7A8B80]">未記錄</p>
                    <p className="mt-1 font-semibold">{day.unrecorded}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </SoftCard>

        <SoftCard
          aria-labelledby="habit-review-heading"
          className="p-5 shadow-[0_18px_55px_rgba(47,62,53,0.1)]"
        >
          <h2 id="habit-review-heading" className="text-xl font-semibold">
            習慣別回顧
          </h2>
          {hasLocalHabits ? (
            <div className="mt-5 grid gap-4">
              {habitSummaries.map((summary) => (
                <div
                  className="rounded-3xl border border-[#E9E2D7] px-4 py-4"
                  key={summary.habit.id}
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-[#EAF3E9] px-3 py-1 text-xs font-semibold text-[#5F7F66]">
                      {summary.habit.categoryLabel}
                    </span>
                  </div>
                  <h3 className="mt-3 text-lg font-semibold leading-7">
                    {summary.habit.title}
                  </h3>
                  <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                    <div className="rounded-2xl bg-[#EAF3E9] px-2 py-3">
                      <p className="text-xs font-medium text-[#5F7F66]">完成</p>
                      <p className="mt-1 font-semibold">{summary.completed} 天</p>
                    </div>
                    <div className="rounded-2xl bg-[#F8F5EF] px-2 py-3">
                      <p className="text-xs font-medium text-[#7A8B80]">休息</p>
                      <p className="mt-1 font-semibold">{summary.rest} 天</p>
                    </div>
                    <div className="rounded-2xl bg-white px-2 py-3">
                      <p className="text-xs font-medium text-[#7A8B80]">
                        未記錄
                      </p>
                      <p className="mt-1 font-semibold">
                        {summary.unrecorded} 天
                      </p>
                    </div>
                  </div>
                  <p className="mt-4 rounded-3xl bg-[#F8F5EF] px-4 py-3 text-base leading-7 text-[#53645A]">
                    {summary.feedback}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-5 rounded-3xl bg-[#F8F5EF] px-5 py-4 text-base leading-7 text-[#53645A]">
              建立第一個本地習慣後，這裡會開始整理每個習慣的本週狀態。
            </p>
          )}
        </SoftCard>

        <Link
          className="flex min-h-12 items-center justify-center rounded-full bg-[#EEF4EC] px-5 text-base font-semibold text-[#2F3E35] transition hover:bg-[#E4EFE2]"
          href="/growth"
        >
          回到成長頁
        </Link>
      </PageShell>

      <BottomNavigation activeItem="growth" />
    </>
  );
}
