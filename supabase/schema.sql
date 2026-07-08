create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  onboarding_completed boolean default false,
  default_reminder_time time,
  coach_tone text default 'gentle',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists public.habits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  title text not null,
  category text not null,
  minimum_action text not null,
  ideal_action text,
  identity_statement text,
  reminder_time time,
  level integer default 1,
  status text default 'active',
  streak_count integer default 0,
  longest_streak integer default 0,
  total_completed integer default 0,
  last_checked_date date,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists public.habit_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  habit_id uuid references public.habits(id) on delete cascade not null,
  log_date date not null,
  status text not null,
  note text,
  energy_level text default 'normal',
  created_at timestamptz default now(),
  unique(user_id, habit_id, log_date)
);

create table if not exists public.user_stats (
  user_id uuid primary key references auth.users(id) on delete cascade,
  strength integer default 0,
  wisdom integer default 0,
  focus integer default 0,
  mindset integer default 0,
  orderliness integer default 0,
  skill integer default 0,
  resilience integer default 0,
  stability integer default 0,
  updated_at timestamptz default now()
);

create table if not exists public.badges (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  condition_type text not null,
  condition_value integer not null,
  icon text,
  created_at timestamptz default now()
);

create table if not exists public.user_badges (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  badge_id uuid references public.badges(id) on delete cascade not null,
  earned_at timestamptz default now(),
  unique(user_id, badge_id)
);

create table if not exists public.coach_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  habit_id uuid references public.habits(id) on delete set null,
  role text not null,
  scenario text default 'general',
  content text not null,
  created_at timestamptz default now()
);

create index if not exists habits_user_id_idx
on public.habits(user_id);

create index if not exists habit_logs_user_habit_date_idx
on public.habit_logs(user_id, habit_id, log_date);

create index if not exists coach_messages_user_created_at_idx
on public.coach_messages(user_id, created_at desc);

alter table public.profiles enable row level security;
alter table public.habits enable row level security;
alter table public.habit_logs enable row level security;
alter table public.user_stats enable row level security;
alter table public.badges enable row level security;
alter table public.user_badges enable row level security;
alter table public.coach_messages enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
on public.profiles
for select
to authenticated
using ((select auth.uid()) = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
on public.profiles
for update
to authenticated
using ((select auth.uid()) = id)
with check ((select auth.uid()) = id);

drop policy if exists "habits_select_own" on public.habits;
create policy "habits_select_own"
on public.habits
for select
to authenticated
using ((select auth.uid()) = user_id);

drop policy if exists "habits_insert_own" on public.habits;
create policy "habits_insert_own"
on public.habits
for insert
to authenticated
with check ((select auth.uid()) = user_id);

drop policy if exists "habits_update_own" on public.habits;
create policy "habits_update_own"
on public.habits
for update
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

drop policy if exists "habits_delete_own" on public.habits;
create policy "habits_delete_own"
on public.habits
for delete
to authenticated
using ((select auth.uid()) = user_id);

drop policy if exists "habit_logs_select_own" on public.habit_logs;
create policy "habit_logs_select_own"
on public.habit_logs
for select
to authenticated
using ((select auth.uid()) = user_id);

drop policy if exists "habit_logs_insert_own" on public.habit_logs;
create policy "habit_logs_insert_own"
on public.habit_logs
for insert
to authenticated
with check ((select auth.uid()) = user_id);

drop policy if exists "habit_logs_update_own" on public.habit_logs;
create policy "habit_logs_update_own"
on public.habit_logs
for update
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

drop policy if exists "user_stats_select_own" on public.user_stats;
create policy "user_stats_select_own"
on public.user_stats
for select
to authenticated
using ((select auth.uid()) = user_id);

drop policy if exists "user_stats_update_own" on public.user_stats;
create policy "user_stats_update_own"
on public.user_stats
for update
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

drop policy if exists "badges_select_authenticated" on public.badges;
create policy "badges_select_authenticated"
on public.badges
for select
to authenticated
using (true);

drop policy if exists "user_badges_select_own" on public.user_badges;
create policy "user_badges_select_own"
on public.user_badges
for select
to authenticated
using ((select auth.uid()) = user_id);

drop policy if exists "user_badges_insert_own" on public.user_badges;
create policy "user_badges_insert_own"
on public.user_badges
for insert
to authenticated
with check ((select auth.uid()) = user_id);

drop policy if exists "coach_messages_select_own" on public.coach_messages;
create policy "coach_messages_select_own"
on public.coach_messages
for select
to authenticated
using ((select auth.uid()) = user_id);

drop policy if exists "coach_messages_insert_own" on public.coach_messages;
create policy "coach_messages_insert_own"
on public.coach_messages
for insert
to authenticated
with check ((select auth.uid()) = user_id);

insert into public.badges (
  name,
  description,
  condition_type,
  condition_value,
  icon
)
select
  seed.name,
  seed.description,
  seed.condition_type,
  seed.condition_value,
  seed.icon
from (
  values
    ('起步者', '完成第一次微行動。', 'total_completed', 1, 'seed'),
    ('微光守護者', '連續完成 3 天。', 'streak_days', 3, 'spark'),
    ('一點點學徒', '連續完成 7 天。', 'streak_days', 7, 'leaf'),
    ('穩定行動者', '連續完成 14 天。', 'streak_days', 14, 'path'),
    ('自我養成者', '連續完成 30 天。', 'streak_days', 30, 'tree'),
    ('回軌者', '中斷後回來 3 次。', 'comeback_count', 3, 'return'),
    ('人生鍛造師', '累積完成 100 次微行動。', 'total_completed', 100, 'forge')
) as seed(name, description, condition_type, condition_value, icon)
where not exists (
  select 1
  from public.badges
  where public.badges.name = seed.name
);
