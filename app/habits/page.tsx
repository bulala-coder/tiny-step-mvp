import Link from "next/link";
import { BottomNavigation } from "../components/bottom-navigation";

type Habit = {
  id: string;
  name: string;
  category: string;
  streakDays: number;
  identity: string;
  minimumVersion: string;
};

const habits: Habit[] = [
  {
    id: "japanese-word",
    name: "每天看 1 個日文單字",
    category: "學習",
    streakDays: 8,
    identity: "我正在成為每天接觸日文的人",
    minimumVersion: "看 1 個日文單字",
  },
  {
    id: "squat",
    name: "每天做 1 下深蹲",
    category: "運動",
    streakDays: 3,
    identity: "我正在成為會照顧身體的人",
    minimumVersion: "做 1 下深蹲",
  },
  {
    id: "desk-clean",
    name: "每天整理桌面 30 秒",
    category: "生活秩序",
    streakDays: 2,
    identity: "我正在成為能維持秩序的人",
    minimumVersion: "整理桌面 30 秒",
  },
];

export default function HabitsPage() {
  return (
    <main className="min-h-dvh bg-[#F8F5EF] px-5 pb-28 pt-10 text-[#2F3E35]">
      <div className="mx-auto flex w-full max-w-md flex-col gap-5">
        <header className="pt-6">
          <p className="text-sm font-medium text-[#6C7D70]">正在培養的一點點</p>
          <h1 className="mt-3 text-5xl font-semibold tracking-normal">習慣</h1>
        </header>

        <Link
          className="flex min-h-12 items-center justify-center rounded-full bg-[#8FB996] px-5 text-base font-semibold text-white shadow-[0_10px_24px_rgba(143,185,150,0.34)] transition hover:bg-[#82AD8A]"
          href="/habits/new"
        >
          ＋ 新增微習慣
        </Link>

        <section aria-label="習慣列表" className="mt-3 flex flex-col gap-4">
          {habits.map((habit) => (
            <article
              className="rounded-[2rem] bg-white p-5 shadow-[0_18px_55px_rgba(47,62,53,0.1)]"
              key={habit.name}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="inline-flex rounded-full bg-[#EAF3E9] px-3 py-1 text-xs font-semibold text-[#5F7F66]">
                    {habit.category}
                  </span>
                  <h2 className="mt-3 text-2xl font-semibold leading-tight">
                    {habit.name}
                  </h2>
                </div>

                <div className="shrink-0 rounded-3xl bg-[#F8F5EF] px-3 py-2 text-center">
                  <p className="text-xs font-medium text-[#7A8B80]">連續</p>
                  <p className="mt-1 text-lg font-semibold">{habit.streakDays} 天</p>
                </div>
              </div>

              <div className="mt-5 space-y-3 text-base leading-7 text-[#53645A]">
                <p className="rounded-3xl bg-[#F8F5EF] px-4 py-3">
                  {habit.identity}
                </p>
                <div className="rounded-3xl border border-[#E9E2D7] px-4 py-3">
                  <p className="text-xs font-semibold text-[#7A8B80]">最低版本</p>
                  <p className="mt-1 text-[#2F3E35]">{habit.minimumVersion}</p>
                </div>
              </div>

              <Link
                className="mt-5 flex min-h-11 items-center justify-center rounded-full bg-[#EEF4EC] px-5 text-base font-semibold text-[#2F3E35] transition hover:bg-[#E4EFE2]"
                href={`/habits/${habit.id}`}
              >
                查看詳情
              </Link>
            </article>
          ))}
        </section>
      </div>

      <BottomNavigation activeItem="habits" />
    </main>
  );
}
