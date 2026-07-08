import { HabitDetailClient } from "./habit-detail-client";

type HabitDetailPageProps = {
  params: Promise<{
    habitId: string;
  }>;
};

export default async function HabitDetailPage({
  params,
}: HabitDetailPageProps) {
  const { habitId } = await params;

  return <HabitDetailClient habitId={habitId} />;
}
