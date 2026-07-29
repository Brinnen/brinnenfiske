-- Access control: pending/approved/blocked + admin role
-- Prevent privilege escalation; tighten event access to approved users only.

alter table public.profiles
  add column if not exists role text not null default 'member',
  add column if not exists status text not null default 'pending',
  add column if not exists updated_at timestamptz not null default now();

do $$ begin
  alter table public.profiles
    add constraint profiles_role_check check (role in ('admin', 'member'));
exception when duplicate_object then null;
end $$;

do $$ begin
  alter table public.profiles
    add constraint profiles_status_check check (status in ('pending', 'approved', 'blocked'));
exception when duplicate_object then null;
end $$;

update public.profiles
set status = 'approved',
    role = case when lower(email) = 'axel.brinnen@gmail.com' then 'admin' else role end,
    updated_at = now()
where status = 'pending' or lower(email) = 'axel.brinnen@gmail.com';

update public.profiles
set role = 'admin', status = 'approved', updated_at = now()
where lower(email) = 'axel.brinnen@gmail.com';

create or replace function private.is_approved_user()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.status = 'approved'
  );
$$;

create or replace function private.is_admin_user()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role = 'admin' and p.status = 'approved'
  );
$$;

create or replace function public.is_approved()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select private.is_approved_user();
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select private.is_admin_user();
$$;

revoke all on function public.is_approved() from public;
revoke all on function public.is_admin() from public;
grant execute on function public.is_approved() to authenticated;
grant execute on function public.is_admin() to authenticated;

create or replace function private.is_event_member(p_event_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select private.is_approved_user() and exists (
    select 1 from public.event_participants ep
    where ep.event_id = p_event_id
      and (
        ep.user_id = auth.uid()
        or lower(ep.email) = lower(coalesce(auth.jwt() ->> 'email', ''))
      )
  );
$$;

create or replace function private.is_event_owner(p_event_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select private.is_approved_user() and exists (
    select 1 from public.event_participants ep
    where ep.event_id = p_event_id
      and ep.role = 'owner'
      and ep.user_id = auth.uid()
  );
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_role text := 'member';
  v_status text := 'pending';
begin
  if lower(new.email) = 'axel.brinnen@gmail.com' then
    v_role := 'admin';
    v_status := 'approved';
  end if;

  insert into public.profiles (id, email, display_name, role, status)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1)),
    v_role,
    v_status
  );

  if v_status = 'approved' then
    update public.event_participants
    set user_id = new.id, joined_at = now()
    where lower(email) = lower(new.email) and user_id is null;
  end if;

  return new;
end;
$$;

create or replace function public.protect_profile_privileges()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'UPDATE' then
    if not private.is_admin_user() then
      new.role := old.role;
      new.status := old.status;
    end if;

    if old.role = 'admin' and old.status = 'approved'
       and (new.role is distinct from 'admin' or new.status is distinct from 'approved') then
      if (
        select count(*) from public.profiles
        where role = 'admin' and status = 'approved' and id <> old.id
      ) = 0 then
        raise exception 'Kan inte ta bort den sista adminen';
      end if;
    end if;

    new.updated_at := now();
  end if;
  return new;
end;
$$;

drop trigger if exists protect_profile_privileges on public.profiles;
create trigger protect_profile_privileges
  before update on public.profiles
  for each row execute function public.protect_profile_privileges();

drop policy if exists "Profiles are viewable by authenticated users" on public.profiles;
drop policy if exists "Users can insert own profile" on public.profiles;
drop policy if exists "Users can update own profile" on public.profiles;
drop policy if exists "Users can view own or approved profiles" on public.profiles;
drop policy if exists "Admins can view all profiles" on public.profiles;
drop policy if exists "Admins can update profiles" on public.profiles;

create policy "Users can view own or approved profiles"
  on public.profiles for select to authenticated
  using (
    id = auth.uid()
    or (private.is_approved_user() and status = 'approved')
    or private.is_admin_user()
  );

create policy "Users can insert own profile"
  on public.profiles for insert to authenticated
  with check (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

create policy "Admins can update profiles"
  on public.profiles for update to authenticated
  using (private.is_admin_user())
  with check (private.is_admin_user());

drop policy if exists "Authenticated users can view all events" on public.events;
drop policy if exists "Authenticated users can create events" on public.events;
drop policy if exists "Approved users can view events" on public.events;
drop policy if exists "Approved users can create events" on public.events;

create policy "Approved users can view events"
  on public.events for select to authenticated
  using (private.is_approved_user());

create policy "Approved users can create events"
  on public.events for insert to authenticated
  with check (private.is_approved_user() and created_by = auth.uid());

drop policy if exists "Authenticated users can view participants" on public.event_participants;
drop policy if exists "Users can join events themselves" on public.event_participants;
drop policy if exists "Approved users can view participants" on public.event_participants;
drop policy if exists "Approved users can join events themselves" on public.event_participants;

create policy "Approved users can view participants"
  on public.event_participants for select to authenticated
  using (private.is_approved_user() or private.is_admin_user());

create policy "Approved users can join events themselves"
  on public.event_participants for insert to authenticated
  with check (
    private.is_approved_user()
    and auth.uid() = user_id
    and role = 'participant'
    and lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );

create or replace function public.link_invites_on_approval()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'UPDATE'
     and new.status = 'approved'
     and old.status is distinct from 'approved' then
    update public.event_participants
    set user_id = new.id,
        joined_at = coalesce(joined_at, now()),
        display_name = coalesce(display_name, new.display_name)
    where lower(email) = lower(new.email)
      and user_id is null;
  end if;
  return new;
end;
$$;

drop trigger if exists link_invites_on_approval on public.profiles;
create trigger link_invites_on_approval
  after update of status on public.profiles
  for each row execute function public.link_invites_on_approval();
