import Link from "next/link";
import { BottomNavigation } from "../../components/bottom-navigation";

type HabitDetail = {
  name: string;
  category: string;
  identity: string;
  minimumVersion: string;
  idealVersion: string;
  currentStreak: string;
  totalCompleted: string;
  weeklyRate: string;
  weekRecords: Array<{
    day: string;
    status: "✓" | "休" | "";
  }>;
};

type HabitDetailPageProps = {
  params: Promise<{
    habitId: string;
  }>;
};

const habits: Record<string, HabitDetail> = {
  "japanese-word": {
    name: "每天看 1 個日文單字",
    category: "學習",
    identity: "我正在成為每天接觸日文的人",
    minimumVersion: "看 1 個日文單字",
    idealVersion: "背 3 個單字，並造 1 句",
    currentStreak: "8 天",
    totalCompleted: "20 次",
    weeklyRate: "6 / 7",
    weekRecords: [
      { day: "一", status: "✓" },
      { day: "二", status: "✓" },
      { day: "三", status: "✓" },
      { day: "四", status: "休" },
      { day: "五", status: "✓" },
      { day: "六", status: "✓" },
      { day: "日", status: "✓" },
    ],
  },
  squat: {
    name: "每天做 1 下深蹲",
    category: "運動",
    identity: "我正在成為會照顧身體的人",
    minimumVersion: "做 1 下深蹲",
    idealVersion: "做 10 下深蹲",
    currentStreak: "3 天",
    totalCompleted: "5 次",
    weeklyRate: "3 / 7",
    weekRecords: [
      { day: "一", status: "✓" },
      { day: "二", status: "" },
      { day: "三", status: "✓" },
      { day: "四", status: "" },
      { day: "五", status: "休" },
      { day: "六", status: "✓" },
      { day: "日", status: "" },
    ],
  },
  "desk-clean": {
    name: "每天整理桌面 30 秒",
    category: "生活秩序",
    identity: "我正在成為能維持秩序的人",
    minimumVersion: "整理桌面 30 秒",
    idealVersion: "整理桌面 3 分鐘",
    currentStreak: "2 天",
    totalCompleted: "4 次",
    weeklyRate: "2 / 7",
    weekRecords: [
      { day: "一", status: "" },
      { day: "二", status: "休" },
      { day: "三", status: "" },
      { day: "四", status: "✓" },
      { day: "五", status: "" },
      { day: "六", status: "✓" },
      { day: "日", status: "" },
    ],
  },
};

const notes = [
  "7/7：今天很累，但還是完成最低版本。",
  "7/6：狀態不錯，做了理想版本。",
];

export default async function HabitDetailPage({
  params,
}: HabitDetailPageProps) {
  const { habitId } = await params;
  const habit = habits[habitId];

  if (!habit) {
    return (
      <main className="min-h-dvh bg-[#F8F5EF] px-5 pb-28 pt-10 text-[#2F3E35]">
        <div className="mx-auto flex w-full max-w-md flex-col gap-5">
          <section className="mt-16 rounded-[2rem] bg-white p-6 shadow-[0_18px_55px_rgba(47,62,53,0.12)]">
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
          </section>
        </div>

        <BottomNavigation activeItem="habits" />
      </main>
    );
  }

  const stats = [
    { label: "目前連續", value: habit.currentStreak },
    { label: "累積完成", value: habit.totalCompleted },
    { label: "本週完成率", value: habit.weeklyRate },
  ];

  return (
    <main className="min-h-dvh bg-[#F8F5EF] px-5 pb-28 pt-10 text-[#2F3E35]">
      <div className="mx-auto flex w-full max-w-md flex-col gap-5">
        <header className="pt-6">
          <span className="inline-flex rounded-full bg-[#EAF3E9] px-3 py-1 text-xs font-semibold text-[#5F7F66]">
            {habit.category}
          </span>
          <h1 className="mt-3 text-4xl font-semibold leading-tight tracking-normal">
            {habit.name}
          </h1>
        </header>

        <section className="rounded-[2rem] bg-white p-5 shadow-[0_18px_55px_rgba(47,62,53,0.1)]">
          <p className="text-sm font-semibold text-[#8FB996]">身份句</p>
          <p className="mt-3 text-lg leading-8 text-[#53645A]">{habit.identity}</p>
        </section>

        <section className="grid gap-4">
          <div className="rounded-[1.75rem] bg-white p-5 shadow-[0_12px_36px_rgba(47,62,53,0.08)]">
            <p className="text-sm font-semibold text-[#7A8B80]">最低版本</p>
            <p className="mt-2 text-xl font-semibold">{habit.minimumVersion}</p>
          </div>
          <div className="rounded-[1.75rem] bg-white p-5 shadow-[0_12px_36px_rgba(47,62,53,0.08)]">
            <p className="text-sm font-semibold text-[#7A8B80]">理想版本</p>
            <p className="mt-2 text-xl font-semibold">{habit.idealVersion}</p>
          </div>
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

        <section className="rounded-[2rem] bg-white p-5 shadow-[0_18px_55px_rgba(47,62,53,0.1)]">
          <h2 className="text-xl font-semibold">本週紀錄</h2>
          <div className="mt-5 grid grid-cols-7 gap-2">
            {habit.weekRecords.map((record) => (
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
        </section>

        <section className="rounded-[2rem] bg-white p-5 shadow-[0_18px_55px_rgba(47,62,53,0.1)]">
          <h2 className="text-xl font-semibold">最近筆記</h2>
          <div className="mt-4 space-y-3 text-base leading-7 text-[#53645A]">
            {notes.map((note) => (
              <p className="rounded-3xl bg-[#F8F5EF] px-4 py-3" key={note}>
                {note}
              </p>
            ))}
          </div>
        </section>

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
        </div>
      </div>

      <BottomNavigation activeItem="habits" />
    </main>
  );
}
