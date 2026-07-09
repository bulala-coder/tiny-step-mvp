"use client";

import Link from "next/link";
import type { FormEvent } from "react";
import { useState } from "react";
import { BottomNavigation } from "../../components/bottom-navigation";
import { PageShell } from "../../components/page-shell";
import { PrimaryButton } from "../../components/primary-button";
import { SoftCard } from "../../components/soft-card";
import { saveLocalHabit } from "../../lib/local-habits";
import type { LocalHabit } from "../../lib/local-habits";

type HabitForm = {
  name: string;
  category: string;
  categoryLabel: string;
  minimumVersion: string;
  idealVersion: string;
  identity: string;
  reminderTime: string;
};

const categories = [
  { value: "learning", label: "學習" },
  { value: "exercise", label: "運動" },
  { value: "health", label: "健康" },
  { value: "sleep", label: "睡眠" },
  { value: "emotion", label: "情緒" },
  { value: "work", label: "工作" },
  { value: "finance", label: "財務" },
  { value: "order", label: "生活秩序" },
  { value: "skill", label: "專業能力" },
] as const;

const initialForm: HabitForm = {
  name: "",
  category: "learning",
  categoryLabel: "學習",
  minimumVersion: "",
  idealVersion: "",
  identity: "",
  reminderTime: "21:30",
};

export default function NewHabitPage() {
  const [form, setForm] = useState<HabitForm>(initialForm);
  const [isCreated, setIsCreated] = useState(false);
  const [createdHabit, setCreatedHabit] = useState<LocalHabit | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  function updateField(field: keyof HabitForm, value: string) {
    setForm((currentForm) => ({ ...currentForm, [field]: value }));
    setIsCreated(false);
    setCreatedHabit(null);
    setFormError(null);
  }

  function updateCategory(category: string) {
    const selectedCategory = categories.find((item) => item.value === category);

    setForm((currentForm) => ({
      ...currentForm,
      category,
      categoryLabel: selectedCategory?.label ?? "學習",
    }));
    setIsCreated(false);
    setCreatedHabit(null);
    setFormError(null);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = form.name.trim();
    const minimumVersion = form.minimumVersion.trim();
    const idealVersion = form.idealVersion.trim();
    const identity = form.identity.trim();

    if (!name || !minimumVersion) {
      setFormError("請至少填寫習慣名稱與最低版本。");
      setIsCreated(false);
      setCreatedHabit(null);
      return;
    }

    const localHabit: LocalHabit = {
      id:
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `local-${name.replace(/\s+/g, "-")}-${minimumVersion.replace(/\s+/g, "-")}`,
      title: name,
      category: form.category,
      categoryLabel: form.categoryLabel,
      identityStatement: identity,
      minimumAction: minimumVersion,
      idealAction: idealVersion,
      reminderTime: form.reminderTime,
      createdAt: new Date().toISOString(),
    };

    saveLocalHabit(localHabit);
    setCreatedHabit(localHabit);
    setIsCreated(true);
  }

  return (
    <>
      <PageShell>
        <header className="pt-6">
          <p className="text-sm font-medium text-[#6C7D70]">
            先從小到不會失敗的一點點開始
          </p>
          <h1 className="mt-3 text-4xl font-semibold tracking-normal">
            建立微習慣
          </h1>
        </header>

        <section className="rounded-[1.75rem] bg-[#EAF3E9] p-5">
          <p className="text-base leading-7">
            最低版本要小到你很累也做得到。
          </p>
          <p className="mt-1 text-base leading-7">
            不是偷懶，而是在建立能持續的入口。
          </p>
        </section>

        <form
          className="rounded-[2rem] bg-white p-5 shadow-[0_18px_55px_rgba(47,62,53,0.12)]"
          onSubmit={handleSubmit}
        >
          <div className="flex flex-col gap-5">
            <label className="flex flex-col gap-2">
              <span className="text-sm font-semibold text-[#6C7D70]">
                習慣名稱
              </span>
              <input
                className="min-h-12 rounded-3xl border border-[#E9E2D7] bg-[#F8F5EF] px-4 text-base outline-none transition focus:border-[#8FB996] focus:bg-white"
                onChange={(event) => updateField("name", event.target.value)}
                placeholder="例如：每天看 1 個日文單字"
                type="text"
                value={form.name}
              />
            </label>

            <fieldset>
              <legend className="text-sm font-semibold text-[#6C7D70]">
                分類
              </legend>
              <div className="mt-3 flex flex-wrap gap-2">
                {categories.map((category) => {
                  const isSelected = form.category === category.value;

                  return (
                    <button
                      aria-pressed={isSelected}
                      className={[
                        "rounded-full px-4 py-2 text-sm font-semibold transition",
                        isSelected
                          ? "bg-[#8FB996] text-white shadow-[0_8px_18px_rgba(143,185,150,0.3)]"
                          : "bg-[#EEF4EC] text-[#2F3E35] hover:bg-[#E4EFE2]",
                      ].join(" ")}
                      key={category.value}
                      onClick={() => updateCategory(category.value)}
                      type="button"
                    >
                      {category.label}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <label className="flex flex-col gap-2">
              <span className="text-sm font-semibold text-[#6C7D70]">
                最低版本
              </span>
              <input
                className="min-h-12 rounded-3xl border border-[#E9E2D7] bg-[#F8F5EF] px-4 text-base outline-none transition focus:border-[#8FB996] focus:bg-white"
                onChange={(event) =>
                  updateField("minimumVersion", event.target.value)
                }
                placeholder="例如：看 1 個單字"
                type="text"
                value={form.minimumVersion}
              />
            </label>

            <label className="flex flex-col gap-2">
              <span className="text-sm font-semibold text-[#6C7D70]">
                理想版本
              </span>
              <input
                className="min-h-12 rounded-3xl border border-[#E9E2D7] bg-[#F8F5EF] px-4 text-base outline-none transition focus:border-[#8FB996] focus:bg-white"
                onChange={(event) =>
                  updateField("idealVersion", event.target.value)
                }
                placeholder="例如：背 3 個單字，並造 1 句"
                type="text"
                value={form.idealVersion}
              />
            </label>

            <label className="flex flex-col gap-2">
              <span className="text-sm font-semibold text-[#6C7D70]">
                身份句
              </span>
              <textarea
                className="min-h-24 resize-none rounded-3xl border border-[#E9E2D7] bg-[#F8F5EF] px-4 py-3 text-base leading-7 outline-none transition focus:border-[#8FB996] focus:bg-white"
                onChange={(event) => updateField("identity", event.target.value)}
                placeholder="例如：我正在成為每天接觸日文的人"
                value={form.identity}
              />
            </label>

            <label className="flex flex-col gap-2">
              <span className="text-sm font-semibold text-[#6C7D70]">
                提醒時間
              </span>
              <input
                className="min-h-12 rounded-3xl border border-[#E9E2D7] bg-[#F8F5EF] px-4 text-base outline-none transition focus:border-[#8FB996] focus:bg-white"
                onChange={(event) =>
                  updateField("reminderTime", event.target.value)
                }
                type="time"
                value={form.reminderTime}
              />
            </label>

            <PrimaryButton type="submit">
              建立我的一點點
            </PrimaryButton>

            {formError ? (
              <p
                aria-live="polite"
                className="rounded-3xl bg-[#FFF8F0] px-4 py-3 text-base leading-7 text-[#7A5C58]"
              >
                {formError}
              </p>
            ) : null}
          </div>
        </form>

        {isCreated ? (
          <SoftCard
            aria-live="polite"
            className="p-6"
          >
            <p className="text-sm font-semibold text-[#8FB996]">
              已建立微習慣
            </p>
            <p className="mt-4 text-lg font-semibold leading-8">
              今天的一點點：{createdHabit?.minimumAction ?? form.minimumVersion}
            </p>
            <p className="mt-3 rounded-3xl bg-[#F8F5EF] px-5 py-4 text-base leading-7 text-[#53645A]">
              身份句：{createdHabit?.identityStatement || "尚未填寫"}
            </p>
            <div className="mt-5 flex flex-col gap-3">
              <Link
                className="flex min-h-12 items-center justify-center rounded-full bg-[#8FB996] px-5 text-base font-semibold text-white shadow-[0_10px_24px_rgba(143,185,150,0.28)] transition hover:bg-[#82AD8A]"
                href="/"
              >
                回首頁
              </Link>
              <Link
                className="flex min-h-12 items-center justify-center rounded-full bg-[#EEF4EC] px-5 text-base font-semibold text-[#2F3E35] transition hover:bg-[#E4EFE2]"
                href="/habits"
              >
                查看所有習慣
              </Link>
            </div>
          </SoftCard>
        ) : null}

        <Link
          className="flex min-h-12 items-center justify-center rounded-full bg-[#EEF4EC] px-5 text-base font-semibold text-[#2F3E35] transition hover:bg-[#E4EFE2]"
          href="/habits"
        >
          回到習慣列表
        </Link>
      </PageShell>

      <BottomNavigation activeItem="habits" />
    </>
  );
}
