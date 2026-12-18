-- Preserve the original course version, lesson IDs, answer key and all user data.
-- Widen only the existing lesson ID constraint; RLS and grants are unchanged.
begin;
alter table public.enphisim_training_progress
  drop constraint enphisim_training_progress_lesson_id_check,
  add constraint enphisim_training_progress_lesson_id_check check (lesson_id between 1 and 126);
commit;
