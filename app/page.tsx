const stats = [
  { label: "連續", value: "7 天" },
  { label: "累積", value: "19 次" },
  { label: "智力", value: "Lv.3" },
];

const actions = ["我完成了", "我想做更多", "今天先休息"];
const navItems = ["首頁", "習慣", "教練", "成長"];

export default function Home() {
  return (
    <main className="min-h-dvh bg-[#F8F5EF] px-5 pb-28 pt-10 text-[#2F3E35]">
      <div className="mx-auto flex w-full max-w-md flex-col gap-7">
        <header className="pt-6">
          <p className="text-sm font-medium text-[#6C7D70]">AI 微習慣養成 App</p>
          <h1 className="mt-3 text-5xl font-semibold tracking-normal">一點點</h1>
          <p className="mt-4 max-w-xs text-lg leading-8 text-[#53645A]">
            每天一點點，慢慢變成你想成為的人。
          </p>
        </header>

        <section
          aria-labelledby="today-habit"
          className="rounded-[2rem] bg-white p-6 shadow-[0_18px_55px_rgba(47,62,53,0.12)]"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <p id="today-habit" className="text-sm font-semibold text-[#8FB996]">
                今日一點點
              </p>
              <h2 className="mt-3 text-3xl font-semibold leading-tight">
                看 1 個日文單字
              </h2>
            </div>
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#EAF3E9] text-2xl">
              あ
            </div>
          </div>

          <p className="mt-5 rounded-3xl bg-[#F8F5EF] px-5 py-4 text-base leading-7 text-[#53645A]">
            我正在成為每天接觸日文的人
          </p>

          <div className="mt-6 flex flex-col gap-3">
            {actions.map((action, index) => (
              <button
                className={[
                  "min-h-12 rounded-full px-5 text-base font-semibold transition",
                  index === 0
                    ? "bg-[#8FB996] text-white shadow-[0_10px_24px_rgba(143,185,150,0.38)]"
                    : "bg-[#EEF4EC] text-[#2F3E35]",
                ].join(" ")}
                key={action}
                type="button"
              >
                {action}
              </button>
            ))}
          </div>
        </section>

        <section aria-label="成長統計" className="grid grid-cols-3 gap-3">
          {stats.map((stat) => (
            <div
              className="rounded-3xl bg-white px-3 py-4 text-center shadow-[0_12px_36px_rgba(47,62,53,0.08)]"
              key={stat.label}
            >
              <p className="text-xs font-medium text-[#7A8B80]">{stat.label}</p>
              <p className="mt-1 text-xl font-semibold">{stat.value}</p>
            </div>
          ))}
        </section>

        <section className="rounded-[1.75rem] bg-[#EAF3E9] p-5">
          <p className="text-sm font-semibold text-[#6C7D70]">今天的提醒</p>
          <p className="mt-2 text-base leading-7">
            不需要一次變很多，只要替未來的自己留下一個小小的證據。
          </p>
        </section>
      </div>

      <nav
        aria-label="主要導覽"
        className="fixed inset-x-0 bottom-0 border-t border-[#E5DED2] bg-[#F8F5EF]/95 px-5 py-3 backdrop-blur"
      >
        <div className="mx-auto grid max-w-md grid-cols-4 gap-2">
          {navItems.map((item) => (
            <a
              className="rounded-full px-2 py-3 text-center text-sm font-medium text-[#53645A] first:bg-white first:text-[#2F3E35] first:shadow-[0_8px_22px_rgba(47,62,53,0.08)]"
              href="#"
              key={item}
            >
              {item}
            </a>
          ))}
        </div>
      </nav>
    </main>
  );
}
