export const LOCAL_HABITS_STORAGE_KEY = "tiny-step.local-habits";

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

function canUseLocalStorage() {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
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
  return updateLocalHabits(nextHabits);
}

export function clearLocalHabits() {
  if (!canUseLocalStorage()) {
    return false;
  }

  try {
    window.localStorage.removeItem(LOCAL_HABITS_STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}
