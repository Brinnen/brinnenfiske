-- Allow approved users to browse all photos + quiz history globally (read-only).

drop policy if exists "Members can view event photos" on public.event_photos;
drop policy if exists "Approved users can view event photos" on public.event_photos;
create policy "Approved users can view event photos"
  on public.event_photos for select to authenticated
  using (private.is_approved_user());

drop policy if exists "Members can view quiz questions" on public.quiz_questions;
drop policy if exists "Approved users can view quiz questions" on public.quiz_questions;
create policy "Approved users can view quiz questions"
  on public.quiz_questions for select to authenticated
  using (private.is_approved_user());

drop policy if exists "Members can view quiz answers" on public.quiz_answers;
drop policy if exists "Approved users can view quiz answers" on public.quiz_answers;
create policy "Approved users can view quiz answers"
  on public.quiz_answers for select to authenticated
  using (private.is_approved_user());

drop policy if exists "Members can view event photo files" on storage.objects;
drop policy if exists "Approved users can view event photo files" on storage.objects;
create policy "Approved users can view event photo files"
  on storage.objects for select to authenticated
  using (bucket_id = 'event-photos' and private.is_approved_user());

insert into public.quiz_questions (event_id, question_text, question_type, sort_order, created_by)
select
  'd0277b42-a54e-42f8-add7-03df5d2c2bda'::uuid,
  q.question_text,
  q.question_type,
  q.sort_order,
  (select id from public.profiles where lower(email) = 'axel.brinnen@gmail.com' limit 1)
from (values
  ('Vem får högst poäng på Yatzy?', 'participant', 4),
  ('Vad blir högsta poäng på Yatzy?', 'number', 5)
) as q(question_text, question_type, sort_order)
where not exists (
  select 1 from public.quiz_questions existing
  where existing.event_id = 'd0277b42-a54e-42f8-add7-03df5d2c2bda'::uuid
    and existing.question_text = q.question_text
);
