"use client";

import { useState } from "react";
import { BottomNavigation } from "../components/bottom-navigation";

type CoachScenario = {
  id: string;
  label: string;
  response: string[];
};

const scenarios: CoachScenario[] = [
  {
    id: "tired",
    label: "我今天很累",
    response: [
      "今天不用做完整版本。",
      "只要看 1 個日文單字，就算成功。",
      "今天的重點是保留火種。",
    ],
  },
  {
    id: "quit",
    label: "我想放棄",
    response: [
      "先不要急著責怪自己。",
      "也許不是你不行，而是這個習慣需要調小。",
      "今天先做 30 秒版本就好。",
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
      "我們把它縮小到：看 1 個日文單字。",
    ],
  },
  {
    id: "upgrade",
    label: "我想升級習慣",
    response: [
      "這個習慣開始變穩了。",
      "我們可以只升級一點點。",
      "從看 1 個單字，改成看 2 個單字。",
    ],
  },
  {
    id: "unclear",
    label: "我不知道該先做什麼",
    response: [
      "今天先不要安排太多。",
      "只選一件最小的事。",
      "先看 1 個日文單字。",
    ],
  },
];

export default function CoachPage() {
  const [selectedScenario, setSelectedScenario] = useState<CoachScenario | null>(
    null,
  );

  return (
    <main className="min-h-dvh bg-[#F8F5EF] px-5 pb-28 pt-10 text-[#2F3E35]">
      <div className="mx-auto flex w-full max-w-md flex-col gap-6">
        <header className="pt-6">
          <p className="text-sm font-medium text-[#6C7D70]">
            今天你需要哪種幫助？
          </p>
          <h1 className="mt-3 text-5xl font-semibold tracking-normal">
            AI 教練
          </h1>
        </header>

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
          <section
            aria-live="polite"
            className="rounded-[2rem] bg-white p-6 shadow-[0_18px_55px_rgba(47,62,53,0.12)]"
          >
            <p className="text-sm font-semibold text-[#8FB996]">教練回覆</p>
            <div className="mt-4 space-y-2 text-lg leading-8 text-[#53645A]">
              {selectedScenario.response.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </div>
            <button
              className="mt-6 min-h-12 w-full rounded-full bg-[#EEF4EC] px-5 text-base font-semibold text-[#2F3E35] transition hover:bg-[#E4EFE2]"
              onClick={() => setSelectedScenario(null)}
              type="button"
            >
              我知道了
            </button>
          </section>
        ) : (
          <section className="rounded-[1.75rem] bg-[#EAF3E9] p-5">
            <p className="text-sm font-semibold text-[#6C7D70]">小提醒</p>
            <p className="mt-2 text-base leading-7">
              先選一個最接近現在感覺的情境，我們只處理今天這一小步。
            </p>
          </section>
        )}
      </div>

      <BottomNavigation activeItem="coach" />
    </main>
  );
}
