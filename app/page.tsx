"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { BottomNavigation } from "./components/bottom-navigation";
import { PageShell } from "./components/page-shell";
import { SoftCard } from "./components/soft-card";
import {
  deleteTodayLocalHabitLog,
  getLocalDateString,
  getLocalHabitLogs,
  getLocalHabits,
  saveLocalHabitLog,
} from "./lib/local-habits";
import type {
  LocalHabit,
  LocalHabitLog,
  LocalHabitLogStatus,
} from "./lib/local-habits";

type CheckInStatus = LocalHabitLogStatus;

type Stat = {
  label: string;
  value: string;
};

type Action = {
  label: string;
  status: CheckInStatus;
};

const defaultStats: Stat[] = [
  { label: "連續", value: "7 天" },
  { label: "累積", value: "19 次" },
  { label: "智力", value: "Lv.3" },
];

const statusContent: Record<
  CheckInStatus,
  {
    message: string[];
    stats: Stat[];
  }
> = {
  completed_minimum: {
    message: ["很好。", "你今天守住了和自己的約定。"],
    stats: [
      { label: "連續", value: "8 天" },
      { label: "累積", value: "20 次" },
      { label: "智力", value: "Lv.3 +1" },
    ],
  },
  completed_ideal: {
    message: ["很棒。", "你今天不只守住習慣，還多走了一點。"],
    stats: [
      { label: "連續", value: "8 天" },
      { label: "累積", value: "20 次" },
      { label: "智力", value: "Lv.3 +2" },
    ],
  },
  rest: {
    message: ["收到。", "今天先休息沒關係。", "明天我們從最低版本回來。"],
    stats: defaultStats,
  },
};

const actions: Action[] = [
  { label: "我完成了", status: "completed_minimum" },
  { label: "我想做更多", status: "completed_ideal" },
  { label: "今天先休息", status: "rest" },
];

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

function getRecentSevenDates() {
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() + index - 6);

    return getLocalDateString(date);
  });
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

function getLocalStats(logs: LocalHabitLog[]): Stat[] {
  const completedLogs = logs.filter(isCompletedLog);
  const completedDates = new Set(completedLogs.map((log) => log.logDate));
  const recentCompletedCount = getRecentSevenDates().filter((dateString) =>
    completedDates.has(dateString),
  ).length;

  return [
    { label: "目前連續", value: `${getLocalHabitStreak(logs)} 天` },
    { label: "累積完成", value: `${completedLogs.length} 次` },
    { label: "本週完成率", value: `${recentCompletedCount} / 7` },
  ];
}

export default function Home() {
  const [checkInStatus, setCheckInStatus] = useState<CheckInStatus | null>(null);
  const [localHabit, setLocalHabit] = useState<LocalHabit | null>(null);
  const [localHabitLogs, setLocalHabitLogs] = useState<LocalHabitLog[]>([]);
  const [hasLoadedLocalHabit, setHasLoadedLocalHabit] = useState(false);
  const todayLocalLog = useMemo(() => {
    if (!localHabit) {
      return undefined;
    }

    const today = getLocalDateString();

    return localHabitLogs.find((log) => log.logDate === today);
  }, [localHabit, localHabitLogs]);
  const effectiveStatus = localHabit ? todayLocalLog?.status ?? null : checkInStatus;
  const currentContent = effectiveStatus ? statusContent[effectiveStatus] : null;
  const currentStats = localHabit
    ? getLocalStats(localHabitLogs)
    : currentContent?.stats ?? defaultStats;
  const todayReminderText = localHabit
    ? localHabit.reminderTime || "尚未設定"
    : "21:30";

  useEffect(() => {
    const timerId = window.setTimeout(() => {
      const firstLocalHabit = getLocalHabits()[0] ?? null;

      setLocalHabit(firstLocalHabit);
      setLocalHabitLogs(
        firstLocalHabit ? getLocalHabitLogs(firstLocalHabit.id) : [],
      );
      setHasLoadedLocalHabit(true);
    }, 0);

    return () => window.clearTimeout(timerId);
  }, []);

  function handleCheckIn(status: CheckInStatus) {
    if (!localHabit) {
      setCheckInStatus(status);
      return;
    }

    const today = getLocalDateString();
    const log: LocalHabitLog = {
      id:
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `${localHabit.id}-${today}`,
      habitId: localHabit.id,
      logDate: today,
      status,
      createdAt: new Date().toISOString(),
    };

    if (saveLocalHabitLog(log)) {
      setLocalHabitLogs(getLocalHabitLogs(localHabit.id));
    }
  }

  function handleResetCheckIn() {
    if (!localHabit) {
      setCheckInStatus(null);
      return;
    }

    if (deleteTodayLocalHabitLog(localHabit.id)) {
      setLocalHabitLogs(getLocalHabitLogs(localHabit.id));
    }
  }

  return (
    <>
      <PageShell contentClassName="gap-7">
        <header className="pt-6">
          <p className="text-sm font-medium text-[#6C7D70]">AI 微習慣養成 App</p>
          <h1 className="mt-3 text-5xl font-semibold tracking-normal">一點點</h1>
          <p className="mt-4 max-w-xs text-lg leading-8 text-[#53645A]">
            每天一點點，慢慢變成你想成為的人。
          </p>
          {localHabit ? (
            <div className="mt-5 flex flex-wrap gap-2">
              <Link
                className="inline-flex rounded-full bg-white/70 px-4 py-2 text-sm font-semibold text-[#6C7D70] shadow-[0_8px_22px_rgba(47,62,53,0.06)] transition hover:bg-white hover:text-[#2F3E35]"
                href="/habits"
              >
                管理所有習慣
              </Link>
              <Link
                className="inline-flex rounded-full bg-white/50 px-4 py-2 text-sm font-semibold text-[#7A8B80] transition hover:bg-white hover:text-[#2F3E35]"
                href="/settings"
              >
                設定
              </Link>
            </div>
          ) : hasLoadedLocalHabit ? (
            <div className="mt-5 flex flex-wrap gap-2">
              <Link
                className="inline-flex rounded-full bg-white/70 px-4 py-2 text-sm font-semibold text-[#6C7D70] shadow-[0_8px_22px_rgba(47,62,53,0.06)] transition hover:bg-white hover:text-[#2F3E35]"
                href="/onboarding"
              >
                第一次使用？建立你的第一個微習慣
              </Link>
              <Link
                className="inline-flex rounded-full bg-white/50 px-4 py-2 text-sm font-semibold text-[#7A8B80] transition hover:bg-white hover:text-[#2F3E35]"
                href="/settings"
              >
                設定
              </Link>
            </div>
          ) : null}
        </header>

        <SoftCard aria-labelledby="today-habit" className="p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p id="today-habit" className="text-sm font-semibold text-[#8FB996]">
                今日一點點
              </p>
              <h2 className="mt-3 text-3xl font-semibold leading-tight">
                {localHabit?.minimumAction ?? "看 1 個日文單字"}
              </h2>
            </div>
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#EAF3E9] text-2xl">
              あ
            </div>
          </div>

          <div className="mt-5 rounded-3xl bg-[#F8F5EF] px-5 py-4 text-base leading-7 text-[#53645A]">
            {localHabit && todayLocalLog ? (
              <p className="mb-2 text-sm font-semibold text-[#6C7D70]">
                今日已記錄
              </p>
            ) : null}
            {currentContent ? (
              <div aria-live="polite" className="space-y-1">
                {currentContent.message.map((line) => (
                  <p key={line}>{line}</p>
                ))}
              </div>
            ) : (
              <p>
                {localHabit?.identityStatement ?? "我正在成為每天接觸日文的人"}
              </p>
            )}
          </div>

          <p className="mt-4 rounded-3xl border border-[#E9E2D7] px-5 py-3 text-sm font-semibold text-[#6C7D70]">
            今日提醒：{todayReminderText}
          </p>

          <div className="mt-6 flex flex-col gap-3">
            {actions.map((action, index) => {
              const isSelected = effectiveStatus === action.status;

              return (
                <button
                  aria-pressed={isSelected}
                  className={[
                    "min-h-12 rounded-full px-5 text-base font-semibold transition",
                    isSelected
                      ? "ring-2 ring-[#2F3E35]/15 ring-offset-2 ring-offset-white"
                      : "",
                    index === 0
                      ? "bg-[#8FB996] text-white shadow-[0_10px_24px_rgba(143,185,150,0.38)]"
                      : "bg-[#EEF4EC] text-[#2F3E35]",
                  ].join(" ")}
                  key={action.status}
                  onClick={() => handleCheckIn(action.status)}
                  type="button"
                >
                  {action.label}
                </button>
              );
            })}
          </div>

          {effectiveStatus ? (
            <button
              className="mx-auto mt-5 block rounded-full px-4 py-2 text-sm font-semibold text-[#6C7D70] underline-offset-4 transition hover:text-[#2F3E35] hover:underline"
              onClick={handleResetCheckIn}
              type="button"
            >
              重新選擇
            </button>
          ) : null}
        </SoftCard>

        <section aria-label="成長統計" className="grid grid-cols-3 gap-3">
          {currentStats.map((stat) => (
            <div
              className="rounded-3xl bg-white px-3 py-4 text-center shadow-[0_12px_36px_rgba(47,62,53,0.08)]"
              key={stat.label}
            >
              <p className="text-xs font-medium text-[#7A8B80]">{stat.label}</p>
              <p className="mt-1 text-xl font-semibold">{stat.value}</p>
            </div>
          ))}
        </section>

        <section className="rounded-[1.75rem] bg-[#EAF3E9] p-5">
          <p className="text-sm font-semibold text-[#6C7D70]">今天的提醒</p>
          <p className="mt-2 text-base leading-7">
            不需要一次變很多，只要替未來的自己留下一個小小的證據。
          </p>
        </section>
      </PageShell>

      <BottomNavigation activeItem="home" />
    </>
  );
}
