import { BottomNavigation } from "../components/bottom-navigation";

type Ability = {
  name: string;
  level: string;
  exp: number;
  progress: number;
};

const abilities: Ability[] = [
  { name: "智力", level: "Lv.3", exp: 20, progress: 72 },
  { name: "恢復力", level: "Lv.2", exp: 5, progress: 42 },
  { name: "心性", level: "Lv.1", exp: 2, progress: 24 },
  { name: "體力", level: "Lv.1", exp: 1, progress: 16 },
  { name: "秩序", level: "Lv.1", exp: 1, progress: 16 },
];

const earnedTitles = ["一點點學徒", "火種守護者"];

export default function GrowthPage() {
  return (
    <main className="min-h-dvh bg-[#F8F5EF] px-5 pb-28 pt-10 text-[#2F3E35]">
      <div className="mx-auto flex w-full max-w-md flex-col gap-5">
        <header className="pt-6">
          <p className="text-sm font-medium text-[#6C7D70]">
            你正在累積每一天的一點點
          </p>
          <h1 className="mt-3 text-5xl font-semibold tracking-normal">成長</h1>
        </header>

        <section className="rounded-[2rem] bg-white p-6 shadow-[0_18px_55px_rgba(47,62,53,0.12)]">
          <p className="text-sm font-semibold text-[#8FB996]">總累積</p>
          <h2 className="mt-3 text-3xl font-semibold leading-tight">
            你已經完成 20 次微行動
          </h2>
          <p className="mt-5 rounded-3xl bg-[#F8F5EF] px-5 py-4 text-base leading-7 text-[#53645A]">
            你正在慢慢成為：每天接觸日文的人
          </p>
        </section>

        <section
          aria-labelledby="abilities-heading"
          className="rounded-[2rem] bg-white p-5 shadow-[0_18px_55px_rgba(47,62,53,0.1)]"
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
                      {ability.level}，{ability.exp} exp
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
        </section>

        <section
          aria-labelledby="titles-heading"
          className="rounded-[2rem] bg-white p-5 shadow-[0_18px_55px_rgba(47,62,53,0.1)]"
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
            </div>
          </div>

          <div className="mt-5 rounded-3xl bg-[#F8F5EF] px-5 py-4">
            <p className="text-sm font-semibold text-[#7A8B80]">下一個稱號</p>
            <p className="mt-2 text-lg font-semibold">穩定行動者</p>
            <p className="mt-1 text-base leading-7 text-[#53645A]">
              條件：累積完成 30 次
            </p>
          </div>
        </section>

        <section className="rounded-[1.75rem] bg-[#EAF3E9] p-5">
          <p className="text-base leading-7">小行動不是沒有用。</p>
          <p className="mt-1 text-base leading-7">
            它們正在慢慢留下痕跡。
          </p>
        </section>
      </div>

      <BottomNavigation activeItem="growth" />
    </main>
  );
}
