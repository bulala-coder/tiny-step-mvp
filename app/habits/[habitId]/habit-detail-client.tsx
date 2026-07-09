"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { BottomNavigation } from "../../components/bottom-navigation";
import { PageShell } from "../../components/page-shell";
import { SoftCard } from "../../components/soft-card";
import { getHabitById } from "../../lib/habits";
import {
  deleteLocalHabit,
  getLocalDateString,
  getLocalHabitLogs,
  getLocalHabits,
  saveLocalHabitLog,
  updateLocalHabit,
} from "../../lib/local-habits";
import type { WeekLogStatus } from "../../lib/habits";
import type {
  LocalHabit,
  LocalHabitLog,
  LocalHabitLogStatus,
} from "../../lib/local-habits";

type HabitDetailClientProps = {
  habitId: string;
};

type DetailHabit = {
  id?: string;
  title: string;
  category?: string;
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

type EditHabitForm = {
  title: string;
  category: string;
  categoryLabel: string;
  minimumAction: string;
  idealAction: string;
  identityStatement: string;
};

const deleteConfirmMessage =
  "確定要刪除這個本地習慣嗎？這只會刪除目前瀏覽器中的暫存資料。";

const habitCategoryOptions = [
  { category: "learning", categoryLabel: "學習" },
  { category: "exercise", categoryLabel: "運動" },
  { category: "health", categoryLabel: "健康" },
  { category: "sleep", categoryLabel: "睡眠" },
  { category: "emotion", categoryLabel: "情緒" },
  { category: "work", categoryLabel: "工作" },
  { category: "finance", categoryLabel: "財務" },
  { category: "order", categoryLabel: "生活秩序" },
  { category: "skill", categoryLabel: "專業能力" },
  { category: "other", categoryLabel: "其他" },
] as const;

const emptyEditForm: EditHabitForm = {
  title: "",
  category: "learning",
  categoryLabel: "學習",
  minimumAction: "",
  idealAction: "",
  identityStatement: "",
};

const weekDayLabels = ["日", "一", "二", "三", "四", "五", "六"];

const feedbackMessages: Record<LocalHabitLogStatus, string[]> = {
  completed_minimum: ["很好。", "你今天守住了和自己的約定。"],
  completed_ideal: ["很棒。", "你今天不只守住習慣，還多走了一點。"],
  rest: ["收到。", "今天先休息沒關係。", "明天我們從最低版本回來。"],
};

const logNoteLabels: Record<LocalHabitLogStatus, string> = {
  completed_minimum: "完成最低版本",
  completed_ideal: "完成理想版本",
  rest: "今天休息",
};

function isCompletedLog(log: LocalHabitLog) {
  return (
    log.status === "completed_minimum" || log.status === "completed_ideal"
  );
}

function getDateFromString(dateString: string) {
  return new Date(`${dateString}T00:00:00`);
}

function getDateOffsetString(daysOffset: number) {
  const date = new Date();
  date.setDate(date.getDate() + daysOffset);

  return getLocalDateString(date);
}

function getPreviousDateString(dateString: string) {
  const date = getDateFromString(dateString);
  date.setDate(date.getDate() - 1);

  return getLocalDateString(date);
}

function getRecentSevenDays() {
  return Array.from({ length: 7 }, (_, index) => {
    const dateString = getDateOffsetString(index - 6);
    const date = getDateFromString(dateString);

    return {
      dateString,
      label: weekDayLabels[date.getDay()],
    };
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

function getLocalDetailHabit(habit: LocalHabit, logs: LocalHabitLog[]): DetailHabit {
  const recentDays = getRecentSevenDays();
  const completedLogs = logs.filter(isCompletedLog);
  const completedDates = new Set(completedLogs.map((log) => log.logDate));
  const recentCompletedCount = recentDays.filter((day) =>
    completedDates.has(day.dateString),
  ).length;
  const weekLog = recentDays.map((day) => {
    const log = logs.find((currentLog) => currentLog.logDate === day.dateString);
    const status: WeekLogStatus =
      log && isCompletedLog(log) ? "✓" : log?.status === "rest" ? "休" : "";

    return {
      day: day.label,
      status,
    };
  });
  const recentNotes = [...logs]
    .sort((firstLog, secondLog) => {
      return (
        secondLog.logDate.localeCompare(firstLog.logDate) ||
        secondLog.createdAt.localeCompare(firstLog.createdAt)
      );
    })
    .slice(0, 3)
    .map((log) => `${log.logDate}：${logNoteLabels[log.status]}`);

  return {
    id: habit.id,
    title: habit.title,
    category: habit.category,
    categoryLabel: habit.categoryLabel,
    identityStatement: habit.identityStatement,
    minimumAction: habit.minimumAction,
    idealAction: habit.idealAction,
    reminderTime: habit.reminderTime,
    streakCount: getLocalHabitStreak(logs),
    totalCompleted: completedLogs.length,
    weeklyCompletion: `${recentCompletedCount} / 7`,
    weekLog,
    recentNotes:
      recentNotes.length > 0
        ? recentNotes
        : ["還沒有筆記。完成第一個一點點後，這裡會開始留下紀錄。"],
    isLocal: true,
  };
}

function getEditFormFromLocalHabit(habit: LocalHabit): EditHabitForm {
  return {
    title: habit.title,
    category: habit.category,
    categoryLabel: habit.categoryLabel,
    minimumAction: habit.minimumAction,
    idealAction: habit.idealAction,
    identityStatement: habit.identityStatement,
  };
}

export function HabitDetailClient({ habitId }: HabitDetailClientProps) {
  const router = useRouter();
  const demoHabit = getHabitById(habitId);
  const [localHabit, setLocalHabit] = useState<DetailHabit | null>(null);
  const [checkInFeedback, setCheckInFeedback] = useState<string[] | null>(null);
  const [reminderTimeInput, setReminderTimeInput] = useState("");
  const [reminderMessage, setReminderMessage] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<EditHabitForm>(emptyEditForm);
  const [editMessage, setEditMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [hasCheckedLocalHabits, setHasCheckedLocalHabits] = useState(
    Boolean(demoHabit),
  );

  useEffect(() => {
    if (demoHabit) {
      return;
    }

    const timerId = window.setTimeout(() => {
      const matchedHabit = getLocalHabits().find((habit) => habit.id === habitId);
      const matchedLogs = getLocalHabitLogs(habitId);

      setLocalHabit(
        matchedHabit ? getLocalDetailHabit(matchedHabit, matchedLogs) : null,
      );
      setReminderTimeInput(matchedHabit?.reminderTime ?? "");
      setEditForm(
        matchedHabit ? getEditFormFromLocalHabit(matchedHabit) : emptyEditForm,
      );
      setHasCheckedLocalHabits(true);
    }, 0);

    return () => window.clearTimeout(timerId);
  }, [demoHabit, habitId]);

  const habit = useMemo<DetailHabit | null>(() => {
    if (demoHabit) {
      return {
        title: demoHabit.title,
        category: demoHabit.category,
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

  function handleLocalCheckIn(status: LocalHabitLogStatus) {
    if (!habit?.id) {
      return;
    }

    const today = getLocalDateString();
    const log: LocalHabitLog = {
      id:
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `${habit.id}-${today}-${Date.now()}`,
      habitId: habit.id,
      logDate: today,
      status,
      createdAt: new Date().toISOString(),
    };

    if (saveLocalHabitLog(log)) {
      const nextLogs = getLocalHabitLogs(habit.id);
      const matchedHabit = getLocalHabits().find(
        (currentHabit) => currentHabit.id === habit.id,
      );

      setLocalHabit(
        matchedHabit ? getLocalDetailHabit(matchedHabit, nextLogs) : null,
      );
      setCheckInFeedback(feedbackMessages[status]);
    }
  }

  function handleSaveReminderTime() {
    if (!habit?.id || !habit.isLocal) {
      return;
    }

    const updatedHabit = updateLocalHabit(habit.id, {
      reminderTime: reminderTimeInput,
    });

    if (!updatedHabit) {
      setReminderMessage("提醒時間更新失敗，請稍後再試。");
      return;
    }

    setLocalHabit(getLocalDetailHabit(updatedHabit, getLocalHabitLogs(habit.id)));
    setReminderMessage("提醒時間已更新。");
  }

  function handleEditFieldChange(
    field: keyof EditHabitForm,
    value: string,
  ) {
    setEditForm((currentForm) => ({
      ...currentForm,
      [field]: value,
    }));
    setEditMessage(null);
  }

  function handleCategoryChange(category: string) {
    const matchedCategory = habitCategoryOptions.find(
      (option) => option.category === category,
    );

    setEditForm((currentForm) => ({
      ...currentForm,
      category,
      categoryLabel: matchedCategory?.categoryLabel ?? "其他",
    }));
    setEditMessage(null);
  }

  function handleSaveHabitSettings() {
    if (!habit?.id || !habit.isLocal) {
      return;
    }

    const title = editForm.title.trim();
    const minimumAction = editForm.minimumAction.trim();

    if (!title || !minimumAction) {
      setEditMessage({
        type: "error",
        text: "請至少填寫習慣名稱與最低版本。",
      });
      return;
    }

    const updatedHabit = updateLocalHabit(habit.id, {
      title,
      category: editForm.category,
      categoryLabel: editForm.categoryLabel,
      minimumAction,
      idealAction: editForm.idealAction.trim(),
      identityStatement: editForm.identityStatement.trim(),
    });

    if (!updatedHabit) {
      setEditMessage({
        type: "error",
        text: "請至少填寫習慣名稱與最低版本。",
      });
      return;
    }

    setLocalHabit(getLocalDetailHabit(updatedHabit, getLocalHabitLogs(habit.id)));
    setEditForm(getEditFormFromLocalHabit(updatedHabit));
    setEditMessage({
      type: "success",
      text: "習慣設定已更新。",
    });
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
          {!habit.isLocal && habit.reminderTime ? (
            <SoftCard className="rounded-[1.75rem] p-5 shadow-[0_12px_36px_rgba(47,62,53,0.08)]">
              <p className="text-sm font-semibold text-[#7A8B80]">提醒時間</p>
              <p className="mt-2 text-xl font-semibold">{habit.reminderTime}</p>
            </SoftCard>
          ) : null}
        </section>

        {habit.isLocal ? (
          <SoftCard className="p-5 shadow-[0_18px_55px_rgba(47,62,53,0.1)]">
            <h2 className="text-xl font-semibold">提醒時間</h2>
            <p className="mt-2 text-base leading-7 text-[#53645A]">
              目前提醒時間：{habit.reminderTime || "尚未設定"}
            </p>
            <label className="mt-4 flex flex-col gap-2">
              <span className="text-sm font-semibold text-[#7A8B80]">
                修改提醒時間
              </span>
              <input
                className="min-h-12 rounded-3xl border border-[#E9E2D7] bg-[#F8F5EF] px-4 text-base outline-none transition focus:border-[#8FB996] focus:bg-white"
                onChange={(event) => {
                  setReminderTimeInput(event.target.value);
                  setReminderMessage(null);
                }}
                type="time"
                value={reminderTimeInput}
              />
            </label>
            <button
              className="mt-4 min-h-12 w-full rounded-full bg-[#EEF4EC] px-5 text-base font-semibold text-[#2F3E35] transition hover:bg-[#E4EFE2]"
              onClick={handleSaveReminderTime}
              type="button"
            >
              儲存提醒時間
            </button>
            {reminderMessage ? (
              <p
                aria-live="polite"
                className="mt-4 rounded-3xl bg-[#F8F5EF] px-4 py-3 text-base leading-7 text-[#53645A]"
              >
                {reminderMessage}
              </p>
            ) : null}
          </SoftCard>
        ) : null}

        {habit.isLocal ? (
          <SoftCard className="p-5 shadow-[0_18px_55px_rgba(47,62,53,0.1)]">
            <h2 className="text-xl font-semibold">編輯習慣</h2>
            <div className="mt-5 grid gap-4">
              <label className="flex flex-col gap-2">
                <span className="text-sm font-semibold text-[#7A8B80]">
                  習慣名稱
                </span>
                <input
                  className="min-h-12 rounded-3xl border border-[#E9E2D7] bg-[#F8F5EF] px-4 text-base outline-none transition focus:border-[#8FB996] focus:bg-white"
                  onChange={(event) =>
                    handleEditFieldChange("title", event.target.value)
                  }
                  type="text"
                  value={editForm.title}
                />
              </label>

              <label className="flex flex-col gap-2">
                <span className="text-sm font-semibold text-[#7A8B80]">
                  分類
                </span>
                <select
                  className="min-h-12 rounded-3xl border border-[#E9E2D7] bg-[#F8F5EF] px-4 text-base outline-none transition focus:border-[#8FB996] focus:bg-white"
                  onChange={(event) => handleCategoryChange(event.target.value)}
                  value={editForm.category}
                >
                  {habitCategoryOptions.map((option) => (
                    <option key={option.category} value={option.category}>
                      {option.categoryLabel}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-2">
                <span className="text-sm font-semibold text-[#7A8B80]">
                  最低版本
                </span>
                <input
                  className="min-h-12 rounded-3xl border border-[#E9E2D7] bg-[#F8F5EF] px-4 text-base outline-none transition focus:border-[#8FB996] focus:bg-white"
                  onChange={(event) =>
                    handleEditFieldChange("minimumAction", event.target.value)
                  }
                  type="text"
                  value={editForm.minimumAction}
                />
              </label>

              <label className="flex flex-col gap-2">
                <span className="text-sm font-semibold text-[#7A8B80]">
                  理想版本
                </span>
                <input
                  className="min-h-12 rounded-3xl border border-[#E9E2D7] bg-[#F8F5EF] px-4 text-base outline-none transition focus:border-[#8FB996] focus:bg-white"
                  onChange={(event) =>
                    handleEditFieldChange("idealAction", event.target.value)
                  }
                  type="text"
                  value={editForm.idealAction}
                />
              </label>

              <label className="flex flex-col gap-2">
                <span className="text-sm font-semibold text-[#7A8B80]">
                  身份句
                </span>
                <input
                  className="min-h-12 rounded-3xl border border-[#E9E2D7] bg-[#F8F5EF] px-4 text-base outline-none transition focus:border-[#8FB996] focus:bg-white"
                  onChange={(event) =>
                    handleEditFieldChange(
                      "identityStatement",
                      event.target.value,
                    )
                  }
                  type="text"
                  value={editForm.identityStatement}
                />
              </label>
            </div>

            <button
              className="mt-5 min-h-12 w-full rounded-full bg-[#8FB996] px-5 text-base font-semibold text-white shadow-[0_10px_24px_rgba(143,185,150,0.28)] transition hover:bg-[#82AD8A]"
              onClick={handleSaveHabitSettings}
              type="button"
            >
              儲存習慣設定
            </button>

            {editMessage ? (
              <p
                aria-live="polite"
                className={[
                  "mt-4 rounded-3xl px-4 py-3 text-base leading-7",
                  editMessage.type === "success"
                    ? "bg-[#EEF4EC] text-[#53645A]"
                    : "bg-[#FFF8F0] text-[#8A5D3B]",
                ].join(" ")}
              >
                {editMessage.text}
              </p>
            ) : null}
          </SoftCard>
        ) : null}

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

        {habit.isLocal ? (
          <SoftCard className="p-5 shadow-[0_18px_55px_rgba(47,62,53,0.1)]">
            <h2 className="text-xl font-semibold">今日打卡</h2>
            <div className="mt-4 grid gap-3">
              <button
                className="min-h-12 rounded-full bg-[#8FB996] px-5 text-base font-semibold text-white shadow-[0_10px_24px_rgba(143,185,150,0.28)] transition hover:bg-[#82AD8A]"
                onClick={() => handleLocalCheckIn("completed_minimum")}
                type="button"
              >
                完成最低版本
              </button>
              <button
                className="min-h-12 rounded-full bg-[#EEF4EC] px-5 text-base font-semibold text-[#2F3E35] transition hover:bg-[#E4EFE2]"
                onClick={() => handleLocalCheckIn("completed_ideal")}
                type="button"
              >
                完成理想版本
              </button>
              <button
                className="min-h-12 rounded-full border border-[#E9E2D7] bg-white px-5 text-base font-semibold text-[#53645A] transition hover:bg-[#F8F5EF]"
                onClick={() => handleLocalCheckIn("rest")}
                type="button"
              >
                今天休息
              </button>
            </div>
            {checkInFeedback ? (
              <div
                aria-live="polite"
                className="mt-5 rounded-3xl bg-[#F8F5EF] px-4 py-3 text-base leading-7 text-[#53645A]"
              >
                {checkInFeedback.map((line) => (
                  <p key={line}>{line}</p>
                ))}
              </div>
            ) : null}
          </SoftCard>
        ) : null}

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
