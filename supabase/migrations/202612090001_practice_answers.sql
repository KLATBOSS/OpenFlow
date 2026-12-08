create table public.practice_answers (
  learner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  exercise_id text not null check (length(exercise_id) between 1 and 160),
  answer jsonb not null check (answer in ('true','0','1','2','3')),
  primary key (learner_id, exercise_id)
);

alter table public.practice_answers enable row level security;
revoke all on public.practice_answers from public, anon, authenticated;
grant select, insert, update, delete on public.practice_answers to authenticated;
create policy own_answers on public.practice_answers for all to authenticated
  using (learner_id = (select auth.uid()))
  with check (learner_id = (select auth.uid()));
