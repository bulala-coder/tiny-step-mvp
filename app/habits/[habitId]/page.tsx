import Link from "next/link";
import { BottomNavigation } from "../../components/bottom-navigation";
import { getHabitById } from "../../lib/habits";

type HabitDetailPageProps = {
  params: Promise<{
    habitId: string;
  }>;
};

export default async function HabitDetailPage({
  params,
}: HabitDetailPageProps) {
  const { habitId } = await params;
  const habit = getHabitById(habitId);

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
    { label: "目前連續", value: `${habit.streakCount} 天` },
    { label: "累積完成", value: `${habit.totalCompleted} 次` },
    { label: "本週完成率", value: habit.weeklyCompletion },
  ];

  return (
    <main className="min-h-dvh bg-[#F8F5EF] px-5 pb-28 pt-10 text-[#2F3E35]">
      <div className="mx-auto flex w-full max-w-md flex-col gap-5">
        <header className="pt-6">
          <span className="inline-flex rounded-full bg-[#EAF3E9] px-3 py-1 text-xs font-semibold text-[#5F7F66]">
            {habit.categoryLabel}
          </span>
          <h1 className="mt-3 text-4xl font-semibold leading-tight tracking-normal">
            {habit.title}
          </h1>
        </header>

        <section className="rounded-[2rem] bg-white p-5 shadow-[0_18px_55px_rgba(47,62,53,0.1)]">
          <p className="text-sm font-semibold text-[#8FB996]">身份句</p>
          <p className="mt-3 text-lg leading-8 text-[#53645A]">
            {habit.identityStatement}
          </p>
        </section>

        <section className="grid gap-4">
          <div className="rounded-[1.75rem] bg-white p-5 shadow-[0_12px_36px_rgba(47,62,53,0.08)]">
            <p className="text-sm font-semibold text-[#7A8B80]">最低版本</p>
            <p className="mt-2 text-xl font-semibold">{habit.minimumAction}</p>
          </div>
          <div className="rounded-[1.75rem] bg-white p-5 shadow-[0_12px_36px_rgba(47,62,53,0.08)]">
            <p className="text-sm font-semibold text-[#7A8B80]">理想版本</p>
            <p className="mt-2 text-xl font-semibold">{habit.idealAction}</p>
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
        </section>

        <section className="rounded-[2rem] bg-white p-5 shadow-[0_18px_55px_rgba(47,62,53,0.1)]">
          <h2 className="text-xl font-semibold">最近筆記</h2>
          <div className="mt-4 space-y-3 text-base leading-7 text-[#53645A]">
            {habit.recentNotes.map((note) => (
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
