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

type Ability = {
  name: string;
  exp: number;
  progress: number;
};

type NextTitle = {
  name: string;
  condition: string;
};

const abilityNames = [
  "智力",
  "體力",
  "專注",
  "心性",
  "秩序",
  "技能",
  "恢復力",
  "穩定力",
];

const categoryAbilityMap: Record<string, string> = {
  learning: "智力",
  學習: "智力",
  exercise: "體力",
  運動: "體力",
  health: "體力",
  健康: "體力",
  sleep: "恢復力",
  睡眠: "恢復力",
  emotion: "心性",
  情緒: "心性",
  work: "專注",
  工作: "專注",
  finance: "穩定力",
  財務: "穩定力",
  order: "秩序",
  "life-order": "秩序",
  生活秩序: "秩序",
  skill: "技能",
  professional: "技能",
  專業能力: "技能",
};

function isCompletedLog(log: LocalHabitLog) {
  return (
    log.status === "completed_minimum" || log.status === "completed_ideal"
  );
}

function getLogExp(log: LocalHabitLog) {
  if (log.status === "completed_ideal") {
    return 2;
  }

  if (log.status === "completed_minimum") {
    return 1;
  }

  return 0;
}

function getHabitAbility(habit?: LocalHabit) {
  if (!habit) {
    return "心性";
  }

  return (
    categoryAbilityMap[habit.category] ??
    categoryAbilityMap[habit.categoryLabel] ??
    "心性"
  );
}

function getPreviousDateString(dateString: string) {
  const date = new Date(`${dateString}T00:00:00`);
  date.setDate(date.getDate() - 1);

  return getLocalDateString(date);
}

function getHabitStreak(logs: LocalHabitLog[]) {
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

function getAbilities(habits: LocalHabit[], logs: LocalHabitLog[]): Ability[] {
  const habitMap = new Map(habits.map((habit) => [habit.id, habit]));
  const expByAbility = new Map(abilityNames.map((name) => [name, 0]));

  logs.forEach((log) => {
    if (log.status === "rest") {
      expByAbility.set("恢復力", (expByAbility.get("恢復力") ?? 0) + 1);
      return;
    }

    const abilityName = getHabitAbility(habitMap.get(log.habitId));
    expByAbility.set(
      abilityName,
      (expByAbility.get(abilityName) ?? 0) + getLogExp(log),
    );
  });

  return abilityNames.map((name) => {
    const exp = expByAbility.get(name) ?? 0;

    return {
      name,
      exp,
      progress: (exp % 10) * 10,
    };
  });
}

function getEarnedTitles(totalCompleted: number, longestStreak: number) {
  const titles: string[] = [];

  if (totalCompleted >= 1) {
    titles.push("起步者");
  }

  if (longestStreak >= 7) {
    titles.push("一點點學徒");
  }

  if (totalCompleted >= 10) {
    titles.push("火種守護者");
  }

  if (totalCompleted >= 30) {
    titles.push("穩定行動者");
  }

  return titles;
}

function getNextTitle(totalCompleted: number): NextTitle {
  if (totalCompleted < 1) {
    return { name: "起步者", condition: "完成第一個微行動" };
  }

  if (totalCompleted < 10) {
    return { name: "火種守護者", condition: "累積完成 10 次" };
  }

  if (totalCompleted < 30) {
    return { name: "穩定行動者", condition: "累積完成 30 次" };
  }

  return {
    name: "自我養成者",
    condition: "持續累積你的每日一點點",
  };
}

function getAbilityLevel(exp: number) {
  return `Lv.${Math.floor(exp / 10) + 1}`;
}

export default function GrowthPage() {
  const [localHabits, setLocalHabits] = useState<LocalHabit[]>([]);
  const [localHabitLogs, setLocalHabitLogs] = useState<LocalHabitLog[]>([]);
  const [hasLoadedLocalData, setHasLoadedLocalData] = useState(false);
  const completedLogs = useMemo(
    () => localHabitLogs.filter(isCompletedLog),
    [localHabitLogs],
  );
  const totalCompleted = completedLogs.length;
  const longestStreak = useMemo(() => {
    return localHabits.reduce((currentLongest, habit) => {
      const habitLogs = localHabitLogs.filter((log) => log.habitId === habit.id);

      return Math.max(currentLongest, getHabitStreak(habitLogs));
    }, 0);
  }, [localHabits, localHabitLogs]);
  const abilities = useMemo(
    () => getAbilities(localHabits, localHabitLogs),
    [localHabits, localHabitLogs],
  );
  const earnedTitles = getEarnedTitles(totalCompleted, longestStreak);
  const nextTitle = getNextTitle(totalCompleted);
  const hasLocalHabits = localHabits.length > 0;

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
            你正在累積每一天的一點點
          </p>
          <h1 className="mt-3 text-5xl font-semibold tracking-normal">成長</h1>
        </header>

        <SoftCard className="p-6">
          <p className="text-sm font-semibold text-[#8FB996]">總累積</p>
          {!hasLoadedLocalData ? (
            <>
              <h2 className="mt-3 text-3xl font-semibold leading-tight">
                正在整理你的成長紀錄
              </h2>
              <p className="mt-5 rounded-3xl bg-[#F8F5EF] px-5 py-4 text-base leading-7 text-[#53645A]">
                我們正在讀取本地暫存資料。
              </p>
            </>
          ) : totalCompleted > 0 ? (
            <>
              <h2 className="mt-3 text-3xl font-semibold leading-tight">
                你已經完成 {totalCompleted} 次微行動。
              </h2>
              <p className="mt-5 rounded-3xl bg-[#F8F5EF] px-5 py-4 text-base leading-7 text-[#53645A]">
                你正在慢慢留下痕跡。
              </p>
            </>
          ) : hasLocalHabits ? (
            <>
              <h2 className="mt-3 text-3xl font-semibold leading-tight">
                你已經建立了第一個一點點。
              </h2>
              <p className="mt-5 rounded-3xl bg-[#F8F5EF] px-5 py-4 text-base leading-7 text-[#53645A]">
                完成第一筆打卡後，這裡會開始累積成長。
              </p>
            </>
          ) : (
            <>
              <h2 className="mt-3 text-3xl font-semibold leading-tight">
                還沒有本地習慣。
              </h2>
              <div className="mt-5 rounded-3xl bg-[#F8F5EF] px-5 py-4 text-base leading-7 text-[#53645A]">
                <p>先建立第一個一點點，這裡會開始記錄你的成長。</p>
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

        <SoftCard
          aria-labelledby="abilities-heading"
          className="p-5 shadow-[0_18px_55px_rgba(47,62,53,0.1)]"
        >
          <h2 id="abilities-heading" className="text-xl font-semibold">
            能力值
          </h2>

          <div className="mt-5 flex flex-col gap-4">
            {abilities.map((ability) => (
              <div
                className="rounded-3xl border border-[#E9E2D7] px-4 py-4"
                key={ability.name}
              >
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="font-semibold">{ability.name}</p>
                    <p className="mt-1 text-sm text-[#7A8B80]">
                      {getAbilityLevel(ability.exp)}，{ability.exp} exp
                    </p>
                  </div>
                  <span className="rounded-full bg-[#EAF3E9] px-3 py-1 text-xs font-semibold text-[#5F7F66]">
                    慢慢累積
                  </span>
                </div>
                <div className="mt-4 h-2 rounded-full bg-[#F1ECE3]">
                  <div
                    aria-label={`${ability.name} 進度`}
                    className="h-2 rounded-full bg-[#8FB996]"
                    role="progressbar"
                    style={{ width: `${ability.progress}%` }}
                    aria-valuemax={100}
                    aria-valuemin={0}
                    aria-valuenow={ability.progress}
                  />
                </div>
              </div>
            ))}
          </div>
        </SoftCard>

        <SoftCard
          aria-labelledby="titles-heading"
          className="p-5 shadow-[0_18px_55px_rgba(47,62,53,0.1)]"
        >
          <h2 id="titles-heading" className="text-xl font-semibold">
            稱號
          </h2>

          <div className="mt-5">
            <p className="text-sm font-semibold text-[#7A8B80]">已獲得稱號</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {earnedTitles.map((title) => (
                <span
                  className="rounded-full bg-[#EAF3E9] px-4 py-2 text-sm font-semibold text-[#2F3E35]"
                  key={title}
                >
                  {title}
                </span>
              ))}
              {earnedTitles.length === 0 ? (
                <span className="rounded-full bg-[#F8F5EF] px-4 py-2 text-sm font-semibold text-[#7A8B80]">
                  完成第一個微行動後，就會得到第一個稱號
                </span>
              ) : null}
            </div>
          </div>

          <div className="mt-5 rounded-3xl bg-[#F8F5EF] px-5 py-4">
            <p className="text-sm font-semibold text-[#7A8B80]">下一個稱號</p>
            <p className="mt-2 text-lg font-semibold">{nextTitle.name}</p>
            <p className="mt-1 text-base leading-7 text-[#53645A]">
              條件：{nextTitle.condition}
            </p>
          </div>
        </SoftCard>

        <section className="rounded-[1.75rem] bg-[#EAF3E9] p-5">
          <p className="text-base leading-7">小行動不是沒有用。</p>
          <p className="mt-1 text-base leading-7">
            它們正在慢慢留下痕跡。
          </p>
        </section>

        <Link
          className="flex min-h-12 items-center justify-center rounded-full bg-[#EEF4EC] px-5 text-base font-semibold text-[#2F3E35] transition hover:bg-[#E4EFE2]"
          href="/weekly"
        >
          查看本週回顧
        </Link>
      </PageShell>

      <BottomNavigation activeItem="growth" />
    </>
  );
}
