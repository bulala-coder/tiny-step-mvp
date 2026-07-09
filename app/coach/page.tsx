"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { BottomNavigation } from "../components/bottom-navigation";
import { PageShell } from "../components/page-shell";
import { SecondaryButton } from "../components/secondary-button";
import { SoftCard } from "../components/soft-card";
import {
  getLocalDateString,
  getLocalHabitLogs,
  getLocalHabits,
} from "../lib/local-habits";
import type {
  LocalHabit,
  LocalHabitLog,
  LocalHabitLogStatus,
} from "../lib/local-habits";

type CoachScenario = {
  id: string;
  label: string;
  response: string[];
};

type TodaySummary = {
  total: number;
  recorded: number;
  completed: number;
  rest: number;
  unrecorded: number;
};

const scenarios: CoachScenario[] = [
  {
    id: "tired",
    label: "我今天很累",
    response: [
      "今天不用做完整版本。",
      "只要做最低版本，就算成功。",
      "今天的重點是保留火種。",
    ],
  },
  {
    id: "quit",
    label: "我想放棄",
    response: [
      "先不要急著責怪自己。",
      "也許不是你不行，而是這個習慣需要調小。",
      "今天先做最小版本就好。",
    ],
  },
  {
    id: "interrupted",
    label: "我中斷了",
    response: [
      "你只是離開軌道幾天。",
      "今天不用補做，也不用加倍。",
      "完成最低版本，就算回來。",
    ],
  },
  {
    id: "too-hard",
    label: "這個習慣太難了",
    response: [
      "那不是你的問題。",
      "可能是習慣設計得太重。",
      "我們先把它縮到今天做得到的大小。",
    ],
  },
  {
    id: "upgrade",
    label: "我想升級習慣",
    response: [
      "如果這個習慣開始變穩了，可以只升級一點點。",
      "先不要一次加太多。",
      "比最低版本多一小步就好。",
    ],
  },
  {
    id: "unclear",
    label: "我不知道該先做什麼",
    response: [
      "今天先不要安排太多。",
      "只選一件最小的事。",
      "先從最容易開始的那個最低版本下手。",
    ],
  },
];

function isCompletedStatus(status: LocalHabitLogStatus) {
  return status === "completed_minimum" || status === "completed_ideal";
}

function getTodayLogForHabit(habitId: string, logs: LocalHabitLog[]) {
  const today = getLocalDateString();

  return logs.find((log) => log.habitId === habitId && log.logDate === today);
}

function getTodaySummary(
  habits: LocalHabit[],
  logs: LocalHabitLog[],
): TodaySummary {
  const todayLogs = habits
    .map((habit) => getTodayLogForHabit(habit.id, logs))
    .filter((log): log is LocalHabitLog => Boolean(log));
  const completed = todayLogs.filter((log) =>
    isCompletedStatus(log.status),
  ).length;
  const rest = todayLogs.filter((log) => log.status === "rest").length;

  return {
    total: habits.length,
    recorded: todayLogs.length,
    completed,
    rest,
    unrecorded: Math.max(habits.length - todayLogs.length, 0),
  };
}

function getFirstUnrecordedHabit(habits: LocalHabit[], logs: LocalHabitLog[]) {
  return habits.find((habit) => !getTodayLogForHabit(habit.id, logs)) ?? null;
}

function getMainCoachAdvice(summary: TodaySummary, hasLocalHabits: boolean) {
  if (!hasLocalHabits) {
    return "先建立一個微習慣。重點不是做很多，而是小到今天做得到。";
  }

  if (summary.unrecorded === summary.total) {
    return "今天還沒開始。先選一個最低版本，完成一點點就好。";
  }

  if (summary.completed > 0 && summary.unrecorded > 0) {
    return "你已經開始了。接下來只要再選一個最容易的最低版本。";
  }

  if (summary.recorded === summary.total && summary.completed > 0) {
    return "今天的習慣都已記錄，做得很好。現在可以安心收尾。";
  }

  if (summary.rest === summary.total) {
    return "今天你選擇休息。這不是失敗，而是保留明天回來的空間。";
  }

  return "今天已經有一些紀錄了。接下來只要照顧好現在的狀態。";
}

function getScenarioLocalResponse(
  scenario: CoachScenario,
  firstUnrecordedHabit: LocalHabit | null,
  hasLocalHabits: boolean,
) {
  if (!hasLocalHabits) {
    return [
      ...scenario.response,
      "如果你願意，我們先建立一個小到不會失敗的一點點。",
    ];
  }

  if (firstUnrecordedHabit) {
    return [
      ...scenario.response,
      `現在最小的一步可以是：${firstUnrecordedHabit.minimumAction}`,
      `來自：${firstUnrecordedHabit.title}`,
    ];
  }

  return [
    ...scenario.response,
    "今天的習慣都已經有紀錄了。",
    "現在可以安心收尾，也可以去看看本週累積。",
  ];
}

export default function CoachPage() {
  const [selectedScenario, setSelectedScenario] = useState<CoachScenario | null>(
    null,
  );
  const [localHabits, setLocalHabits] = useState<LocalHabit[]>([]);
  const [localHabitLogs, setLocalHabitLogs] = useState<LocalHabitLog[]>([]);
  const [hasLoadedLocalData, setHasLoadedLocalData] = useState(false);
  const todaySummary = useMemo(
    () => getTodaySummary(localHabits, localHabitLogs),
    [localHabits, localHabitLogs],
  );
  const firstUnrecordedHabit = useMemo(
    () => getFirstUnrecordedHabit(localHabits, localHabitLogs),
    [localHabits, localHabitLogs],
  );
  const hasLocalHabits = localHabits.length > 0;
  const mainAdvice = getMainCoachAdvice(todaySummary, hasLocalHabits);
  const selectedScenarioResponse = selectedScenario
    ? getScenarioLocalResponse(
        selectedScenario,
        firstUnrecordedHabit,
        hasLocalHabits,
      )
    : [];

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
      <PageShell contentClassName="gap-6">
        <header className="pt-6">
          <p className="text-sm font-medium text-[#6C7D70]">
            今天你需要哪種幫助？
          </p>
          <h1 className="mt-3 text-5xl font-semibold tracking-normal">
            AI 教練
          </h1>
          <p className="mt-4 rounded-3xl bg-white/60 px-4 py-3 text-sm leading-6 text-[#6C7D70]">
            目前是本地規則教練 prototype，尚未接 AI API。
          </p>
        </header>

        <SoftCard className="p-5 shadow-[0_18px_55px_rgba(47,62,53,0.1)]">
          <p className="text-sm font-semibold text-[#8FB996]">今天狀態</p>
          {!hasLoadedLocalData ? (
            <p className="mt-4 rounded-3xl bg-[#F8F5EF] px-5 py-4 text-base leading-7 text-[#53645A]">
              正在讀取本地暫存資料。
            </p>
          ) : hasLocalHabits ? (
            <div className="mt-5 grid grid-cols-2 gap-3">
              {[
                { label: "習慣總數", value: todaySummary.total },
                { label: "已記錄", value: todaySummary.recorded },
                { label: "已完成", value: todaySummary.completed },
                { label: "休息", value: todaySummary.rest },
                { label: "未記錄", value: todaySummary.unrecorded },
              ].map((stat) => (
                <div
                  className="rounded-3xl bg-[#F8F5EF] px-4 py-4 text-center"
                  key={stat.label}
                >
                  <p className="text-xs font-medium text-[#7A8B80]">
                    {stat.label}
                  </p>
                  <p className="mt-1 text-2xl font-semibold">{stat.value}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-4 rounded-3xl bg-[#F8F5EF] px-5 py-4 text-base leading-7 text-[#53645A]">
              <p>
                你還沒有建立本地習慣。先建立一個小到不會失敗的一點點。
              </p>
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
          )}
        </SoftCard>

        <SoftCard className="p-6">
          <p className="text-sm font-semibold text-[#8FB996]">教練建議</p>
          <p className="mt-4 rounded-3xl bg-[#F8F5EF] px-5 py-4 text-lg leading-8 text-[#53645A]">
            {mainAdvice}
          </p>
        </SoftCard>

        <SoftCard className="p-5 shadow-[0_18px_55px_rgba(47,62,53,0.1)]">
          <p className="text-sm font-semibold text-[#8FB996]">下一個最小行動</p>
          {firstUnrecordedHabit ? (
            <>
              <h2 className="mt-3 text-2xl font-semibold leading-tight">
                建議現在做：{firstUnrecordedHabit.minimumAction}
              </h2>
              <p className="mt-3 text-base leading-7 text-[#53645A]">
                來自：{firstUnrecordedHabit.title}
              </p>
              <Link
                className="mt-5 flex min-h-12 items-center justify-center rounded-full bg-[#8FB996] px-5 text-base font-semibold text-white shadow-[0_10px_24px_rgba(143,185,150,0.28)] transition hover:bg-[#82AD8A]"
                href="/"
              >
                去首頁打卡
              </Link>
            </>
          ) : (
            <>
              <p className="mt-4 rounded-3xl bg-[#F8F5EF] px-5 py-4 text-base leading-7 text-[#53645A]">
                今天已經有紀錄了。你可以去本週回顧看看累積。
              </p>
              <Link
                className="mt-5 flex min-h-12 items-center justify-center rounded-full bg-[#EEF4EC] px-5 text-base font-semibold text-[#2F3E35] transition hover:bg-[#E4EFE2]"
                href="/weekly"
              >
                查看本週回顧
              </Link>
            </>
          )}
        </SoftCard>

        <section aria-label="教練情境" className="grid grid-cols-2 gap-3">
          {scenarios.map((scenario) => {
            const isSelected = selectedScenario?.id === scenario.id;

            return (
              <button
                aria-pressed={isSelected}
                className={[
                  "min-h-20 rounded-[1.5rem] px-4 py-4 text-left text-base font-semibold leading-6 transition",
                  isSelected
                    ? "bg-[#8FB996] text-white shadow-[0_12px_28px_rgba(143,185,150,0.35)]"
                    : "bg-white text-[#2F3E35] shadow-[0_12px_36px_rgba(47,62,53,0.08)] hover:bg-[#EEF4EC]",
                ].join(" ")}
                key={scenario.id}
                onClick={() => setSelectedScenario(scenario)}
                type="button"
              >
                {scenario.label}
              </button>
            );
          })}
        </section>

        {selectedScenario ? (
          <SoftCard aria-live="polite" className="p-6">
            <p className="text-sm font-semibold text-[#8FB996]">教練回覆</p>
            <div className="mt-4 space-y-2 text-lg leading-8 text-[#53645A]">
              {selectedScenarioResponse.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </div>
            <SecondaryButton
              className="mt-6 w-full"
              onClick={() => setSelectedScenario(null)}
            >
              我知道了
            </SecondaryButton>
          </SoftCard>
        ) : (
          <section className="rounded-[1.75rem] bg-[#EAF3E9] p-5">
            <p className="text-sm font-semibold text-[#6C7D70]">小提醒</p>
            <p className="mt-2 text-base leading-7">
              先選一個最接近現在感覺的情境，我們只處理今天這一小步。
            </p>
          </section>
        )}
      </PageShell>

      <BottomNavigation activeItem="coach" />
    </>
  );
}
