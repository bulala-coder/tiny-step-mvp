export const LOCAL_HABITS_STORAGE_KEY = "tiny-step.local-habits";
export const LOCAL_HABIT_LOGS_STORAGE_KEY = "tiny-step.local-habit-logs";

export type LocalHabit = {
  id: string;
  title: string;
  category: string;
  categoryLabel: string;
  identityStatement: string;
  minimumAction: string;
  idealAction: string;
  reminderTime: string;
  createdAt: string;
};

export type LocalHabitLogStatus =
  | "completed_minimum"
  | "completed_ideal"
  | "rest";

export type LocalHabitLog = {
  id: string;
  habitId: string;
  logDate: string;
  status: LocalHabitLogStatus;
  note?: string;
  createdAt: string;
};

function canUseLocalStorage() {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function isLocalHabitLogStatus(status: unknown): status is LocalHabitLogStatus {
  return (
    status === "completed_minimum" ||
    status === "completed_ideal" ||
    status === "rest"
  );
}

export function getLocalDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export function getLocalHabits(): LocalHabit[] {
  if (!canUseLocalStorage()) {
    return [];
  }

  try {
    const storedHabits = window.localStorage.getItem(LOCAL_HABITS_STORAGE_KEY);

    if (!storedHabits) {
      return [];
    }

    const parsedHabits = JSON.parse(storedHabits);

    if (!Array.isArray(parsedHabits)) {
      return [];
    }

    return parsedHabits.filter((habit): habit is LocalHabit => {
      return (
        typeof habit?.id === "string" &&
        typeof habit?.title === "string" &&
        typeof habit?.category === "string" &&
        typeof habit?.categoryLabel === "string" &&
        typeof habit?.identityStatement === "string" &&
        typeof habit?.minimumAction === "string" &&
        typeof habit?.idealAction === "string" &&
        typeof habit?.reminderTime === "string" &&
        typeof habit?.createdAt === "string"
      );
    });
  } catch {
    return [];
  }
}

export function getLocalHabitLogs(habitId?: string): LocalHabitLog[] {
  if (!canUseLocalStorage()) {
    return [];
  }

  try {
    const storedLogs = window.localStorage.getItem(
      LOCAL_HABIT_LOGS_STORAGE_KEY,
    );

    if (!storedLogs) {
      return [];
    }

    const parsedLogs = JSON.parse(storedLogs);

    if (!Array.isArray(parsedLogs)) {
      return [];
    }

    const validLogs = parsedLogs.filter((log): log is LocalHabitLog => {
      return (
        typeof log?.id === "string" &&
        typeof log?.habitId === "string" &&
        typeof log?.logDate === "string" &&
        isLocalHabitLogStatus(log?.status) &&
        (typeof log?.note === "undefined" || typeof log?.note === "string") &&
        typeof log?.createdAt === "string"
      );
    });

    if (!habitId) {
      return validLogs;
    }

    return validLogs.filter((log) => log.habitId === habitId);
  } catch {
    return [];
  }
}

function updateLocalHabitLogs(logs: LocalHabitLog[]) {
  if (!canUseLocalStorage()) {
    return false;
  }

  try {
    window.localStorage.setItem(
      LOCAL_HABIT_LOGS_STORAGE_KEY,
      JSON.stringify(logs),
    );
    return true;
  } catch {
    return false;
  }
}

export function saveLocalHabitLog(log: LocalHabitLog) {
  if (!canUseLocalStorage()) {
    return false;
  }

  const currentLogs = getLocalHabitLogs();
  const nextLogs = [
    log,
    ...currentLogs.filter(
      (currentLog) =>
        currentLog.habitId !== log.habitId ||
        currentLog.logDate !== log.logDate,
    ),
  ];

  return updateLocalHabitLogs(nextLogs);
}

export function getTodayLocalHabitLog(habitId: string) {
  const today = getLocalDateString();

  return getLocalHabitLogs(habitId).find((log) => log.logDate === today);
}

export function deleteLocalHabitLogsByHabitId(habitId: string) {
  if (!canUseLocalStorage()) {
    return false;
  }

  const nextLogs = getLocalHabitLogs().filter((log) => log.habitId !== habitId);
  return updateLocalHabitLogs(nextLogs);
}

export function deleteTodayLocalHabitLog(habitId: string) {
  if (!canUseLocalStorage()) {
    return false;
  }

  const today = getLocalDateString();
  const nextLogs = getLocalHabitLogs().filter(
    (log) => log.habitId !== habitId || log.logDate !== today,
  );

  return updateLocalHabitLogs(nextLogs);
}

export function saveLocalHabit(habit: LocalHabit) {
  if (!canUseLocalStorage()) {
    return false;
  }

  try {
    const currentHabits = getLocalHabits();
    const nextHabits = [habit, ...currentHabits];
    window.localStorage.setItem(
      LOCAL_HABITS_STORAGE_KEY,
      JSON.stringify(nextHabits),
    );
    return true;
  } catch {
    return false;
  }
}

export function updateLocalHabits(habits: LocalHabit[]) {
  if (!canUseLocalStorage()) {
    return false;
  }

  try {
    window.localStorage.setItem(
      LOCAL_HABITS_STORAGE_KEY,
      JSON.stringify(habits),
    );
    return true;
  } catch {
    return false;
  }
}

export function deleteLocalHabit(id: string) {
  if (!canUseLocalStorage()) {
    return false;
  }

  const nextHabits = getLocalHabits().filter((habit) => habit.id !== id);
  const didUpdateHabits = updateLocalHabits(nextHabits);

  if (didUpdateHabits) {
    deleteLocalHabitLogsByHabitId(id);
  }

  return didUpdateHabits;
}

export function clearLocalHabits() {
  if (!canUseLocalStorage()) {
    return false;
  }

  try {
    window.localStorage.removeItem(LOCAL_HABITS_STORAGE_KEY);
    window.localStorage.removeItem(LOCAL_HABIT_LOGS_STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}
