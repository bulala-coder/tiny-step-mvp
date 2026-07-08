export type HabitCategory =
  | "learning"
  | "movement"
  | "healthy-rhythm"
  | "sleep"
  | "emotion"
  | "work"
  | "finance"
  | "order"
  | "professional";

export type WeekLogStatus = "✓" | "休" | "";

export type Habit = {
  id: string;
  title: string;
  category: HabitCategory;
  categoryLabel: string;
  identityStatement: string;
  minimumAction: string;
  idealAction: string;
  streakCount: number;
  totalCompleted: number;
  weeklyCompletion: string;
  weekLog: Array<{
    day: string;
    status: WeekLogStatus;
  }>;
  recentNotes: string[];
};

export const demoHabits: Habit[] = [
  {
    id: "japanese-word",
    title: "每天看 1 個日文單字",
    category: "learning",
    categoryLabel: "學習",
    identityStatement: "我正在成為每天接觸日文的人",
    minimumAction: "看 1 個日文單字",
    idealAction: "背 3 個單字，並造 1 句",
    streakCount: 8,
    totalCompleted: 20,
    weeklyCompletion: "6 / 7",
    weekLog: [
      { day: "一", status: "✓" },
      { day: "二", status: "✓" },
      { day: "三", status: "✓" },
      { day: "四", status: "休" },
      { day: "五", status: "✓" },
      { day: "六", status: "✓" },
      { day: "日", status: "✓" },
    ],
    recentNotes: [
      "7/7：今天很累，但還是完成最低版本。",
      "7/6：狀態不錯，做了理想版本。",
    ],
  },
  {
    id: "squat",
    title: "每天做 1 下深蹲",
    category: "movement",
    categoryLabel: "運動",
    identityStatement: "我正在成為會照顧身體的人",
    minimumAction: "做 1 下深蹲",
    idealAction: "做 10 下深蹲",
    streakCount: 3,
    totalCompleted: 5,
    weeklyCompletion: "3 / 7",
    weekLog: [
      { day: "一", status: "✓" },
      { day: "二", status: "" },
      { day: "三", status: "✓" },
      { day: "四", status: "" },
      { day: "五", status: "休" },
      { day: "六", status: "✓" },
      { day: "日", status: "" },
    ],
    recentNotes: [
      "7/7：今天很累，但還是完成最低版本。",
      "7/6：狀態不錯，做了理想版本。",
    ],
  },
  {
    id: "desk-clean",
    title: "每天整理桌面 30 秒",
    category: "order",
    categoryLabel: "生活秩序",
    identityStatement: "我正在成為能維持秩序的人",
    minimumAction: "整理桌面 30 秒",
    idealAction: "整理桌面 3 分鐘",
    streakCount: 2,
    totalCompleted: 4,
    weeklyCompletion: "2 / 7",
    weekLog: [
      { day: "一", status: "" },
      { day: "二", status: "休" },
      { day: "三", status: "" },
      { day: "四", status: "✓" },
      { day: "五", status: "" },
      { day: "六", status: "✓" },
      { day: "日", status: "" },
    ],
    recentNotes: [
      "7/7：今天很累，但還是完成最低版本。",
      "7/6：狀態不錯，做了理想版本。",
    ],
  },
];

export function getHabitById(habitId: string) {
  return demoHabits.find((habit) => habit.id === habitId);
}
