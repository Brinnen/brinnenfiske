-- Allow admins to delete quiz questions
drop policy if exists "Creator or owner can delete quiz questions" on public.quiz_questions;
drop policy if exists "Creator owner or admin can delete quiz questions" on public.quiz_questions;
create policy "Creator owner or admin can delete quiz questions"
  on public.quiz_questions for delete to authenticated
  using (
    created_by = auth.uid()
    or is_event_owner(event_id)
    or private.is_admin_user()
  );

update public.quiz_questions
set question_text = 'Hur stor blir största fisken (kg)?'
where question_text = 'Hur stor blir största fisken (cm)?';

delete from public.quiz_answers
where question_id in (
  select id from public.quiz_questions
  where question_text = 'Vem får störst fisk? (Vikt)'
);

delete from public.quiz_questions
where question_text = 'Vem får störst fisk? (Vikt)';
