"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { BottomNavigation } from "../../components/bottom-navigation";
import { PageShell } from "../../components/page-shell";
import { SoftCard } from "../../components/soft-card";
import { getHabitById } from "../../lib/habits";
import { deleteLocalHabit, getLocalHabits } from "../../lib/local-habits";
import type { WeekLogStatus } from "../../lib/habits";
import type { LocalHabit } from "../../lib/local-habits";

type HabitDetailClientProps = {
  habitId: string;
};

type DetailHabit = {
  id?: string;
  title: string;
  categoryLabel: string;
  identityStatement: string;
  minimumAction: string;
  idealAction: string;
  reminderTime?: string;
  streakCount: number;
  totalCompleted: number;
  weeklyCompletion: string;
  weekLog: Array<{
    day: string;
    status: WeekLogStatus;
  }>;
  recentNotes: string[];
  isLocal: boolean;
};

const deleteConfirmMessage =
  "確定要刪除這個本地習慣嗎？這只會刪除目前瀏覽器中的暫存資料。";

const emptyWeekLog: DetailHabit["weekLog"] = [
  { day: "一", status: "" },
  { day: "二", status: "" },
  { day: "三", status: "" },
  { day: "四", status: "" },
  { day: "五", status: "" },
  { day: "六", status: "" },
  { day: "日", status: "" },
];

function getLocalDetailHabit(habit: LocalHabit): DetailHabit {
  return {
    id: habit.id,
    title: habit.title,
    categoryLabel: habit.categoryLabel,
    identityStatement: habit.identityStatement,
    minimumAction: habit.minimumAction,
    idealAction: habit.idealAction,
    reminderTime: habit.reminderTime,
    streakCount: 0,
    totalCompleted: 0,
    weeklyCompletion: "0 / 7",
    weekLog: emptyWeekLog,
    recentNotes: [
      "還沒有筆記。完成第一個一點點後，這裡會開始留下紀錄。",
    ],
    isLocal: true,
  };
}

export function HabitDetailClient({ habitId }: HabitDetailClientProps) {
  const router = useRouter();
  const demoHabit = getHabitById(habitId);
  const [localHabit, setLocalHabit] = useState<DetailHabit | null>(null);
  const [hasCheckedLocalHabits, setHasCheckedLocalHabits] = useState(
    Boolean(demoHabit),
  );

  useEffect(() => {
    if (demoHabit) {
      return;
    }

    const timerId = window.setTimeout(() => {
      const matchedHabit = getLocalHabits().find((habit) => habit.id === habitId);
      setLocalHabit(matchedHabit ? getLocalDetailHabit(matchedHabit) : null);
      setHasCheckedLocalHabits(true);
    }, 0);

    return () => window.clearTimeout(timerId);
  }, [demoHabit, habitId]);

  const habit = useMemo<DetailHabit | null>(() => {
    if (demoHabit) {
      return {
        title: demoHabit.title,
        categoryLabel: demoHabit.categoryLabel,
        identityStatement: demoHabit.identityStatement,
        minimumAction: demoHabit.minimumAction,
        idealAction: demoHabit.idealAction,
        streakCount: demoHabit.streakCount,
        totalCompleted: demoHabit.totalCompleted,
        weeklyCompletion: demoHabit.weeklyCompletion,
        weekLog: demoHabit.weekLog,
        recentNotes: demoHabit.recentNotes,
        isLocal: false,
      };
    }

    return localHabit;
  }, [demoHabit, localHabit]);

  if (!habit && !hasCheckedLocalHabits) {
    return (
      <>
        <PageShell>
          <SoftCard className="mt-16 p-6">
            <p className="text-2xl font-semibold">正在讀取這個習慣。</p>
            <p className="mt-4 text-base leading-7 text-[#53645A]">
              我們正在確認本地暫存資料。
            </p>
          </SoftCard>
        </PageShell>

        <BottomNavigation activeItem="habits" />
      </>
    );
  }

  if (!habit) {
    return (
      <>
        <PageShell>
          <SoftCard className="mt-16 p-6">
            <p className="text-2xl font-semibold">找不到這個習慣。</p>
            <p className="mt-4 text-base leading-7 text-[#53645A]">
              也許它已經被暫停或移除。
            </p>
            <Link
              className="mt-6 flex min-h-12 items-center justify-center rounded-full bg-[#8FB996] px-5 text-base font-semibold text-white shadow-[0_10px_24px_rgba(143,185,150,0.34)] transition hover:bg-[#82AD8A]"
              href="/habits"
            >
              回到習慣列表
            </Link>
          </SoftCard>
        </PageShell>

        <BottomNavigation activeItem="habits" />
      </>
    );
  }

  const stats = [
    { label: "目前連續", value: `${habit.streakCount} 天` },
    { label: "累積完成", value: `${habit.totalCompleted} 次` },
    { label: "本週完成率", value: habit.weeklyCompletion },
  ];

  function handleDeleteLocalHabit() {
    if (!habit?.id || !window.confirm(deleteConfirmMessage)) {
      return;
    }

    if (deleteLocalHabit(habit.id)) {
      router.push("/habits");
    }
  }

  return (
    <>
      <PageShell>
        <header className="pt-6">
          <div className="flex flex-wrap gap-2">
            <span className="inline-flex rounded-full bg-[#EAF3E9] px-3 py-1 text-xs font-semibold text-[#5F7F66]">
              {habit.categoryLabel}
            </span>
            {habit.isLocal ? (
              <span className="inline-flex rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#7A8B80] shadow-[0_8px_22px_rgba(47,62,53,0.06)]">
                本地建立
              </span>
            ) : null}
          </div>
          <h1 className="mt-3 text-4xl font-semibold leading-tight tracking-normal">
            {habit.title}
          </h1>
        </header>

        <SoftCard className="p-5 shadow-[0_18px_55px_rgba(47,62,53,0.1)]">
          <p className="text-sm font-semibold text-[#8FB996]">身份句</p>
          <p className="mt-3 text-lg leading-8 text-[#53645A]">
            {habit.identityStatement}
          </p>
        </SoftCard>

        <section className="grid gap-4">
          <SoftCard className="rounded-[1.75rem] p-5 shadow-[0_12px_36px_rgba(47,62,53,0.08)]">
            <p className="text-sm font-semibold text-[#7A8B80]">最低版本</p>
            <p className="mt-2 text-xl font-semibold">{habit.minimumAction}</p>
          </SoftCard>
          <SoftCard className="rounded-[1.75rem] p-5 shadow-[0_12px_36px_rgba(47,62,53,0.08)]">
            <p className="text-sm font-semibold text-[#7A8B80]">理想版本</p>
            <p className="mt-2 text-xl font-semibold">{habit.idealAction}</p>
          </SoftCard>
          {habit.reminderTime ? (
            <SoftCard className="rounded-[1.75rem] p-5 shadow-[0_12px_36px_rgba(47,62,53,0.08)]">
              <p className="text-sm font-semibold text-[#7A8B80]">提醒時間</p>
              <p className="mt-2 text-xl font-semibold">{habit.reminderTime}</p>
            </SoftCard>
          ) : null}
        </section>

        <section aria-label="習慣統計" className="grid grid-cols-3 gap-3">
          {stats.map((stat) => (
            <div
              className="rounded-3xl bg-white px-3 py-4 text-center shadow-[0_12px_36px_rgba(47,62,53,0.08)]"
              key={stat.label}
            >
              <p className="text-xs font-medium text-[#7A8B80]">{stat.label}</p>
              <p className="mt-1 text-lg font-semibold">{stat.value}</p>
            </div>
          ))}
        </section>

        <SoftCard className="p-5 shadow-[0_18px_55px_rgba(47,62,53,0.1)]">
          <h2 className="text-xl font-semibold">本週紀錄</h2>
          <div className="mt-5 grid grid-cols-7 gap-2">
            {habit.weekLog.map((record) => (
              <div className="text-center" key={record.day}>
                <p className="text-xs font-semibold text-[#7A8B80]">
                  {record.day}
                </p>
                <div
                  className={[
                    "mt-2 flex aspect-square items-center justify-center rounded-full text-sm font-semibold",
                    record.status === "✓"
                      ? "bg-[#8FB996] text-white"
                      : record.status === "休"
                        ? "bg-[#F8F5EF] text-[#7A8B80]"
                        : "bg-[#EEF4EC] text-[#A4B0A8]",
                  ].join(" ")}
                >
                  {record.status}
                </div>
              </div>
            ))}
          </div>
        </SoftCard>

        <SoftCard className="p-5 shadow-[0_18px_55px_rgba(47,62,53,0.1)]">
          <h2 className="text-xl font-semibold">最近筆記</h2>
          <div className="mt-4 space-y-3 text-base leading-7 text-[#53645A]">
            {habit.recentNotes.map((note) => (
              <p className="rounded-3xl bg-[#F8F5EF] px-4 py-3" key={note}>
                {note}
              </p>
            ))}
          </div>
        </SoftCard>

        <div className="flex flex-col gap-3">
          <Link
            className="flex min-h-12 items-center justify-center rounded-full bg-[#8FB996] px-5 text-base font-semibold text-white shadow-[0_10px_24px_rgba(143,185,150,0.34)] transition hover:bg-[#82AD8A]"
            href="/coach"
          >
            讓 AI 幫我調整
          </Link>
          <Link
            className="flex min-h-12 items-center justify-center rounded-full bg-[#EEF4EC] px-5 text-base font-semibold text-[#2F3E35] transition hover:bg-[#E4EFE2]"
            href="/habits"
          >
            回到習慣列表
          </Link>
          {habit.isLocal ? (
            <button
              className="mx-auto rounded-full px-4 py-2 text-sm font-semibold text-[#7A8B80] underline-offset-4 transition hover:text-[#2F3E35] hover:underline"
              onClick={handleDeleteLocalHabit}
              type="button"
            >
              刪除這個本地習慣
            </button>
          ) : null}
        </div>
      </PageShell>

      <BottomNavigation activeItem="habits" />
    </>
  );
}
