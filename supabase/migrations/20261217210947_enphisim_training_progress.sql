-- Isolated, personal practice records; not research participant data.
begin;
create table public.enphisim_training_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  course_version smallint not null default 1 check (course_version = 1),
  lesson_id smallint not null check (lesson_id between 1 and 39),
  answer_index smallint not null check (answer_index between 0 and 2),
  is_correct boolean generated always as (answer_index = ((lesson_id - 1) % 3)) stored,
  primary key (user_id, course_version, lesson_id)
);
alter table public.enphisim_training_progress enable row level security;
revoke all on public.enphisim_training_progress from anon, authenticated;
grant select, insert, update, delete on public.enphisim_training_progress to authenticated;
create policy enphisim_progress_read on public.enphisim_training_progress
  for select to authenticated using ((select auth.uid()) = user_id);
create policy enphisim_progress_insert on public.enphisim_training_progress
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy enphisim_progress_update on public.enphisim_training_progress
  for update to authenticated using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
create policy enphisim_progress_delete on public.enphisim_training_progress
  for delete to authenticated using ((select auth.uid()) = user_id);
commit;
