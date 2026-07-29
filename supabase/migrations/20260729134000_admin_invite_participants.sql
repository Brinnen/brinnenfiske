-- Allow admins to invite participants to any event
drop policy if exists "Admins can invite participants" on public.event_participants;
create policy "Admins can invite participants"
  on public.event_participants for insert to authenticated
  with check (private.is_admin_user());
