"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { PageShell } from "../components/page-shell";
import { PrimaryButton } from "../components/primary-button";
import { SecondaryButton } from "../components/secondary-button";
import { SoftCard } from "../components/soft-card";
import { getLocalHabits, saveLocalHabit } from "../lib/local-habits";
import type { LocalHabit } from "../lib/local-habits";

type OnboardingStep = 1 | 2 | 3 | 4;

const focusAreas = [
  "健康",
  "運動",
  "學習",
  "睡眠",
  "情緒",
  "工作",
  "財務",
  "人際",
  "自律",
  "專業能力",
];

const suggestion = {
  title: "每天看 1 個日文單字",
  minimumAction: "看 1 個日文單字",
  idealAction: "背 3 個單字，並造 1 句",
  identityStatement: "我正在成為每天接觸日文的人",
  reminderTime: "晚上 9:30",
};

function createLocalHabitId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }

  return `onboarding-${Date.now()}`;
}

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState<OnboardingStep>(1);
  const [selectedArea, setSelectedArea] = useState("學習");
  const [goal, setGoal] = useState("我想學好日文");

  function handleStartTinyStep() {
    const currentHabits = getLocalHabits();
    const hasSameHabit = currentHabits.some(
      (habit) => habit.title === suggestion.title,
    );

    if (!hasSameHabit) {
      const localHabit: LocalHabit = {
        id: createLocalHabitId(),
        title: suggestion.title,
        category: "learning",
        categoryLabel: "學習",
        identityStatement: suggestion.identityStatement,
        minimumAction: suggestion.minimumAction,
        idealAction: suggestion.idealAction,
        reminderTime: "21:30",
        createdAt: new Date().toISOString(),
      };

      saveLocalHabit(localHabit);
    }

    router.push("/");
  }

  return (
    <PageShell contentClassName="gap-6">
      {step === 1 ? (
        <SoftCard className="mt-8 p-6">
          <p className="text-sm font-medium text-[#6C7D70]">歡迎來到</p>
          <h1 className="mt-3 text-5xl font-semibold tracking-normal">一點點</h1>
          <p className="mt-4 text-lg leading-8 text-[#53645A]">
            每天一點點，慢慢變成你想成為的人。
          </p>
          <p className="mt-6 rounded-3xl bg-[#F8F5EF] px-5 py-4 text-base leading-7 text-[#53645A]">
            不用一次改變人生。
            <br />
            今天只要從一件小事開始。
          </p>
          <PrimaryButton className="mt-6 w-full" onClick={() => setStep(2)}>
            開始建立我的第一個微習慣
          </PrimaryButton>
        </SoftCard>
      ) : null}

      {step === 2 ? (
        <>
          <header className="pt-6">
            <p className="text-sm font-medium text-[#6C7D70]">第 1 步</p>
            <h1 className="mt-3 text-4xl font-semibold leading-tight tracking-normal">
              你最近最想改善哪一部分？
            </h1>
          </header>

          <section aria-label="想改善的面向" className="grid grid-cols-2 gap-3">
            {focusAreas.map((area) => {
              const isSelected = selectedArea === area;

              return (
                <button
                  aria-pressed={isSelected}
                  className={[
                    "min-h-14 rounded-[1.5rem] px-4 text-base font-semibold transition",
                    isSelected
                      ? "bg-[#8FB996] text-white shadow-[0_12px_28px_rgba(143,185,150,0.35)]"
                      : "bg-white text-[#2F3E35] shadow-[0_12px_36px_rgba(47,62,53,0.08)] hover:bg-[#EEF4EC]",
                  ].join(" ")}
                  key={area}
                  onClick={() => setSelectedArea(area)}
                  type="button"
                >
                  {area}
                </button>
              );
            })}
          </section>

          <PrimaryButton onClick={() => setStep(3)}>下一步</PrimaryButton>
        </>
      ) : null}

      {step === 3 ? (
        <>
          <header className="pt-6">
            <p className="text-sm font-medium text-[#6C7D70]">第 2 步</p>
            <h1 className="mt-3 text-4xl font-semibold leading-tight tracking-normal">
              你想慢慢養成什麼改變？
            </h1>
          </header>

          <SoftCard className="p-5">
            <label className="flex flex-col gap-3">
              <span className="text-sm font-semibold text-[#6C7D70]">
                大目標
              </span>
              <textarea
                className="min-h-28 resize-none rounded-3xl border border-[#E9E2D7] bg-[#F8F5EF] px-4 py-3 text-base leading-7 outline-none transition focus:border-[#8FB996] focus:bg-white"
                onChange={(event) => setGoal(event.target.value)}
                placeholder="例如：我想學好日文、我想開始運動、我想早睡"
                value={goal}
              />
            </label>
            <p className="mt-4 text-sm leading-6 text-[#7A8B80]">
              不用寫得完美，只要寫出你想變好的方向就好。
            </p>
          </SoftCard>

          <PrimaryButton onClick={() => setStep(4)}>
            幫我拆成微習慣
          </PrimaryButton>
        </>
      ) : null}

      {step === 4 ? (
        <>
          <header className="pt-6">
            <p className="text-sm font-medium text-[#6C7D70]">
              根據「{selectedArea}」與「{goal}」
            </p>
            <h1 className="mt-3 text-4xl font-semibold leading-tight tracking-normal">
              你的第一個一點點
            </h1>
          </header>

          <SoftCard className="p-6">
            <p className="text-sm font-semibold text-[#8FB996]">習慣名稱</p>
            <h2 className="mt-3 text-3xl font-semibold leading-tight">
              {suggestion.title}
            </h2>

            <div className="mt-6 space-y-3">
              <div className="rounded-3xl bg-[#F8F5EF] px-5 py-4">
                <p className="text-xs font-semibold text-[#7A8B80]">最低版本</p>
                <p className="mt-1 text-base font-semibold">
                  {suggestion.minimumAction}
                </p>
              </div>
              <div className="rounded-3xl border border-[#E9E2D7] px-5 py-4">
                <p className="text-xs font-semibold text-[#7A8B80]">理想版本</p>
                <p className="mt-1 text-base font-semibold">
                  {suggestion.idealAction}
                </p>
              </div>
              <div className="rounded-3xl bg-[#F8F5EF] px-5 py-4">
                <p className="text-xs font-semibold text-[#7A8B80]">身份句</p>
                <p className="mt-1 text-base leading-7 text-[#53645A]">
                  {suggestion.identityStatement}
                </p>
              </div>
              <div className="rounded-3xl border border-[#E9E2D7] px-5 py-4">
                <p className="text-xs font-semibold text-[#7A8B80]">建議時間</p>
                <p className="mt-1 text-base font-semibold">
                  {suggestion.reminderTime}
                </p>
              </div>
            </div>
          </SoftCard>

          <section className="rounded-[1.75rem] bg-[#EAF3E9] p-5">
            <p className="text-sm font-semibold text-[#6C7D70]">提醒</p>
            <p className="mt-2 text-base leading-7">
              第一週先不要一次背太多。
              <br />
              先讓自己每天出現。
            </p>
          </section>

          <div className="flex flex-col gap-3">
            <PrimaryButton
              className="shadow-[0_10px_24px_rgba(143,185,150,0.38)]"
              onClick={handleStartTinyStep}
            >
              開始我的一點點
            </PrimaryButton>
            <SecondaryButton onClick={() => setStep(2)}>
              重新選擇
            </SecondaryButton>
          </div>
        </>
      ) : null}
    </PageShell>
  );
}
