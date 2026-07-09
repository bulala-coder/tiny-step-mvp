"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { BottomNavigation } from "./components/bottom-navigation";
import { PageShell } from "./components/page-shell";
import { SoftCard } from "./components/soft-card";
import {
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

const demoActions: Action[] = [
  { label: "我完成了", status: "completed_minimum" },
  { label: "我想做更多", status: "completed_ideal" },
  { label: "今天先休息", status: "rest" },
];

const localActions: Action[] = [
  { label: "完成最低版本", status: "completed_minimum" },
  { label: "完成理想版本", status: "completed_ideal" },
  { label: "今天休息", status: "rest" },
];

const statusLabels: Record<CheckInStatus, string> = {
  completed_minimum: "已完成最低版本",
  completed_ideal: "已完成理想版本",
  rest: "今天休息",
};

function isCompletedStatus(status: CheckInStatus) {
  return status === "completed_minimum" || status === "completed_ideal";
}

function getTodayLogForHabit(habitId: string, logs: LocalHabitLog[]) {
  const today = getLocalDateString();

  return logs.find((log) => log.habitId === habitId && log.logDate === today);
}

function getProgressFeedback({
  completed,
  recorded,
  rest,
  total,
}: {
  completed: number;
  recorded: number;
  rest: number;
  total: number;
}) {
  if (recorded === 0) {
    return "今天還沒開始，先做一個最小版本就好。";
  }

  if (recorded === total) {
    return "今天的習慣都已記錄，辛苦了。";
  }

  if (completed > 0) {
    return "你今天已經完成了一些一點點，很好。";
  }

  if (rest > 0 && rest === recorded) {
    return "今天選擇休息也算是一種照顧自己。";
  }

  return "慢慢來，今天只要留下一點點痕跡就好。";
}

export default function Home() {
  const [checkInStatus, setCheckInStatus] = useState<CheckInStatus | null>(null);
  const [localHabits, setLocalHabits] = useState<LocalHabit[]>([]);
  const [localHabitLogs, setLocalHabitLogs] = useState<LocalHabitLog[]>([]);
  const [hasLoadedLocalHabits, setHasLoadedLocalHabits] = useState(false);
  const todayLogsByHabitId = useMemo(() => {
    return new Map(
      localHabits.map((habit) => [
        habit.id,
        getTodayLogForHabit(habit.id, localHabitLogs),
      ]),
    );
  }, [localHabits, localHabitLogs]);
  const todayProgress = useMemo(() => {
    const todayLogs = localHabits
      .map((habit) => todayLogsByHabitId.get(habit.id))
      .filter((log): log is LocalHabitLog => Boolean(log));
    const completed = todayLogs.filter((log) =>
      isCompletedStatus(log.status),
    ).length;
    const rest = todayLogs.filter((log) => log.status === "rest").length;

    return {
      total: localHabits.length,
      recorded: todayLogs.length,
      completed,
      rest,
    };
  }, [localHabits, todayLogsByHabitId]);
  const currentContent = checkInStatus ? statusContent[checkInStatus] : null;
  const currentStats = currentContent?.stats ?? defaultStats;
  const hasLocalHabits = localHabits.length > 0;

  useEffect(() => {
    const timerId = window.setTimeout(() => {
      setLocalHabits(getLocalHabits());
      setLocalHabitLogs(getLocalHabitLogs());
      setHasLoadedLocalHabits(true);
    }, 0);

    return () => window.clearTimeout(timerId);
  }, []);

  function refreshLocalData() {
    setLocalHabits(getLocalHabits());
    setLocalHabitLogs(getLocalHabitLogs());
  }

  function handleDemoCheckIn(status: CheckInStatus) {
    setCheckInStatus(status);
  }

  function handleLocalCheckIn(habit: LocalHabit, status: CheckInStatus) {
    const today = getLocalDateString();
    const log: LocalHabitLog = {
      id:
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `${habit.id}-${today}-${status}`,
      habitId: habit.id,
      logDate: today,
      status,
      createdAt: new Date().toISOString(),
    };

    if (saveLocalHabitLog(log)) {
      refreshLocalData();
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
          {hasLocalHabits ? (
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
          ) : hasLoadedLocalHabits ? (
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

        {hasLocalHabits ? (
          <>
            <SoftCard aria-labelledby="today-list" className="p-6">
              <p id="today-list" className="text-sm font-semibold text-[#8FB996]">
                今日一點點
              </p>
              <h2 className="mt-3 text-3xl font-semibold leading-tight">
                今天不用全部做到完美
              </h2>
              <p className="mt-4 text-base leading-7 text-[#53645A]">
                只要選一個最小版本開始。
              </p>

              <div className="mt-5 rounded-3xl bg-[#F8F5EF] px-5 py-4">
                <p className="text-sm font-semibold text-[#6C7D70]">
                  今天已記錄 {todayProgress.recorded} / {todayProgress.total}{" "}
                  個習慣
                </p>
                <p className="mt-2 text-base leading-7 text-[#53645A]">
                  {getProgressFeedback(todayProgress)}
                </p>
                <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-2xl bg-white px-3 py-3">
                    <p className="text-xs font-medium text-[#7A8B80]">完成</p>
                    <p className="mt-1 text-lg font-semibold">
                      {todayProgress.completed}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-white px-3 py-3">
                    <p className="text-xs font-medium text-[#7A8B80]">休息</p>
                    <p className="mt-1 text-lg font-semibold">
                      {todayProgress.rest}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-white px-3 py-3">
                    <p className="text-xs font-medium text-[#7A8B80]">未記錄</p>
                    <p className="mt-1 text-lg font-semibold">
                      {todayProgress.total - todayProgress.recorded}
                    </p>
                  </div>
                </div>
              </div>
            </SoftCard>

            <Link
              className="flex min-h-12 items-center justify-center rounded-full bg-[#8FB996] px-5 text-base font-semibold text-white shadow-[0_10px_24px_rgba(143,185,150,0.34)] transition hover:bg-[#82AD8A]"
              href="/habits/new"
            >
              ＋ 新增微習慣
            </Link>

            <section aria-label="今日任務列表" className="grid gap-4">
              {localHabits.map((habit) => {
                const todayLog = todayLogsByHabitId.get(habit.id);
                const todayStatus = todayLog?.status;

                return (
                  <SoftCard
                    className="p-5 shadow-[0_18px_55px_rgba(47,62,53,0.1)]"
                    key={habit.id}
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex rounded-full bg-[#EAF3E9] px-3 py-1 text-xs font-semibold text-[#5F7F66]">
                        {habit.categoryLabel}
                      </span>
                      <span className="inline-flex rounded-full bg-[#F8F5EF] px-3 py-1 text-xs font-semibold text-[#7A8B80]">
                        {todayStatus ? statusLabels[todayStatus] : "未記錄"}
                      </span>
                    </div>

                    <h3 className="mt-3 text-2xl font-semibold leading-tight">
                      {habit.title}
                    </h3>
                    <p className="mt-4 rounded-3xl bg-[#F8F5EF] px-4 py-3 text-base leading-7 text-[#53645A]">
                      最低版本：{habit.minimumAction}
                    </p>
                    <p className="mt-3 rounded-3xl border border-[#E9E2D7] px-4 py-3 text-sm font-semibold text-[#6C7D70]">
                      今日提醒：{habit.reminderTime || "尚未設定"}
                    </p>

                    <div className="mt-5 grid gap-3">
                      {localActions.map((action, index) => {
                        const isSelected = todayStatus === action.status;

                        return (
                          <button
                            aria-pressed={isSelected}
                            className={[
                              "min-h-12 rounded-full px-5 text-base font-semibold transition",
                              isSelected
                                ? "ring-2 ring-[#2F3E35]/15 ring-offset-2 ring-offset-white"
                                : "",
                              index === 0
                                ? "bg-[#8FB996] text-white shadow-[0_10px_24px_rgba(143,185,150,0.32)]"
                                : index === 1
                                  ? "bg-[#EEF4EC] text-[#2F3E35]"
                                  : "border border-[#E9E2D7] bg-white text-[#53645A]",
                            ].join(" ")}
                            key={action.status}
                            onClick={() => handleLocalCheckIn(habit, action.status)}
                            type="button"
                          >
                            {action.label}
                          </button>
                        );
                      })}
                    </div>

                    <Link
                      className="mt-4 inline-flex rounded-full px-2 py-2 text-sm font-semibold text-[#6C7D70] underline-offset-4 transition hover:text-[#2F3E35] hover:underline"
                      href={`/habits/${habit.id}`}
                    >
                      查看詳情
                    </Link>
                  </SoftCard>
                );
              })}
            </section>

            <section className="rounded-[1.75rem] bg-[#EAF3E9] p-5">
              <p className="text-sm font-semibold text-[#6C7D70]">今天的提醒</p>
              <p className="mt-2 text-base leading-7">
                不需要一次變很多，只要替未來的自己留下一個小小的證據。
              </p>
            </section>
          </>
        ) : (
          <>
            <SoftCard aria-labelledby="today-habit" className="p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p
                    id="today-habit"
                    className="text-sm font-semibold text-[#8FB996]"
                  >
                    今日一點點
                  </p>
                  <h2 className="mt-3 text-3xl font-semibold leading-tight">
                    看 1 個日文單字
                  </h2>
                </div>
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#EAF3E9] text-2xl">
                  あ
                </div>
              </div>

              <div className="mt-5 rounded-3xl bg-[#F8F5EF] px-5 py-4 text-base leading-7 text-[#53645A]">
                {currentContent ? (
                  <div aria-live="polite" className="space-y-1">
                    {currentContent.message.map((line) => (
                      <p key={line}>{line}</p>
                    ))}
                  </div>
                ) : (
                  <p>我正在成為每天接觸日文的人</p>
                )}
              </div>

              <p className="mt-4 rounded-3xl border border-[#E9E2D7] px-5 py-3 text-sm font-semibold text-[#6C7D70]">
                今日提醒：21:30
              </p>

              <div className="mt-6 flex flex-col gap-3">
                {demoActions.map((action, index) => {
                  const isSelected = checkInStatus === action.status;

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
                      onClick={() => handleDemoCheckIn(action.status)}
                      type="button"
                    >
                      {action.label}
                    </button>
                  );
                })}
              </div>

              {checkInStatus ? (
                <button
                  className="mx-auto mt-5 block rounded-full px-4 py-2 text-sm font-semibold text-[#6C7D70] underline-offset-4 transition hover:text-[#2F3E35] hover:underline"
                  onClick={() => setCheckInStatus(null)}
                  type="button"
                >
                  重新選擇
                </button>
              ) : null}
            </SoftCard>

            <Link
              className="flex min-h-12 items-center justify-center rounded-full bg-[#8FB996] px-5 text-base font-semibold text-white shadow-[0_10px_24px_rgba(143,185,150,0.34)] transition hover:bg-[#82AD8A]"
              href="/habits/new"
            >
              建立新的微習慣
            </Link>

            <section aria-label="成長統計" className="grid grid-cols-3 gap-3">
              {currentStats.map((stat) => (
                <div
                  className="rounded-3xl bg-white px-3 py-4 text-center shadow-[0_12px_36px_rgba(47,62,53,0.08)]"
                  key={stat.label}
                >
                  <p className="text-xs font-medium text-[#7A8B80]">
                    {stat.label}
                  </p>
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
          </>
        )}
      </PageShell>

      <BottomNavigation activeItem="home" />
    </>
  );
}
