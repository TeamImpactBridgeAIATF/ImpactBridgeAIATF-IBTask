begin;

alter table public.items
  add column if not exists due_date date,
  add column if not exists position integer not null default 0;

with ranked_items as (
  select id, row_number() over (
    partition by list_id
    order by created_at asc, id asc
  ) - 1 as next_position
  from public.items
)
update public.items as item
set position = ranked_items.next_position
from ranked_items
where item.id = ranked_items.id;

create index if not exists items_list_position_idx
  on public.items (list_id, position);

create table if not exists public.list_shares (
  list_id uuid not null references public.lists(id) on delete cascade,
  owner_id uuid not null references auth.users(id) on delete cascade,
  recipient_id uuid not null references auth.users(id) on delete cascade,
  recipient_email text not null,
  can_edit boolean not null default false,
  created_at timestamptz not null default now(),
  primary key (list_id, recipient_id),
  constraint list_shares_not_self check (owner_id <> recipient_id)
);

create table if not exists public.list_timers (
  list_id uuid primary key references public.lists(id) on delete cascade,
  duration_seconds integer not null check (duration_seconds between 60 and 86400),
  remaining_seconds integer not null check (remaining_seconds between 0 and 86400),
  status text not null check (status in ('paused', 'running', 'finished')),
  ends_at timestamptz,
  updated_at timestamptz not null default now()
);

alter table public.list_shares enable row level security;
alter table public.list_timers enable row level security;

grant select, insert, update, delete on public.list_shares to authenticated;
grant select, insert, update, delete on public.list_timers to authenticated;

create or replace function public.user_can_view_list(target_list_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.lists as list
    where list.id = target_list_id
      and list.user_id = (select auth.uid())
  ) or exists (
    select 1
    from public.list_shares as share
    where share.list_id = target_list_id
      and share.recipient_id = (select auth.uid())
  );
$$;

create or replace function public.user_can_edit_list(target_list_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.lists as list
    where list.id = target_list_id
      and list.user_id = (select auth.uid())
  ) or exists (
    select 1
    from public.list_shares as share
    where share.list_id = target_list_id
      and share.recipient_id = (select auth.uid())
      and share.can_edit
  );
$$;

revoke all on function public.user_can_view_list(uuid) from public;
revoke all on function public.user_can_edit_list(uuid) from public;
grant execute on function public.user_can_view_list(uuid) to authenticated;
grant execute on function public.user_can_edit_list(uuid) to authenticated;

create policy "shared users can view lists"
  on public.lists for select to authenticated
  using (public.user_can_view_list(id));

create policy "shared users can view items"
  on public.items for select to authenticated
  using (public.user_can_view_list(list_id));

create policy "list editors can add items"
  on public.items for insert to authenticated
  with check (
    public.user_can_edit_list(list_id)
    and (user_id = (select auth.uid()) or user_id = (
      select list.user_id from public.lists as list where list.id = list_id
    ))
  );

create policy "list editors can update items"
  on public.items for update to authenticated
  using (public.user_can_edit_list(list_id))
  with check (
    public.user_can_edit_list(list_id)
    and (user_id = (select auth.uid()) or user_id = (
      select list.user_id from public.lists as list where list.id = list_id
    ))
  );

create policy "list editors can delete items"
  on public.items for delete to authenticated
  using (public.user_can_edit_list(list_id));

create policy "owners and recipients can view shares"
  on public.list_shares for select to authenticated
  using (owner_id = (select auth.uid()) or recipient_id = (select auth.uid()));

create policy "owners can manage shares"
  on public.list_shares for all to authenticated
  using (
    owner_id = (select auth.uid())
    and exists (
      select 1
      from public.lists as list
      where list.id = list_id
        and list.user_id = (select auth.uid())
    )
  )
  with check (
    owner_id = (select auth.uid())
    and exists (
      select 1
      from public.lists as list
      where list.id = list_id
        and list.user_id = (select auth.uid())
    )
  );

create policy "list editors can view timers"
  on public.list_timers for select to authenticated
  using (public.user_can_view_list(list_id));

create policy "list editors can manage timers"
  on public.list_timers for all to authenticated
  using (public.user_can_edit_list(list_id))
  with check (public.user_can_edit_list(list_id));

create or replace function public.share_list(
  target_list_id uuid,
  invitee_email text,
  invitee_can_edit boolean default false
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_user_id uuid := (select auth.uid());
  invitee_id uuid;
  list_owner_id uuid;
begin
  if current_user_id is null then
    raise exception 'Authentication required';
  end if;

  select list.user_id into list_owner_id
  from public.lists as list
  where list.id = target_list_id;

  if list_owner_id is distinct from current_user_id then
    raise exception 'Only the list owner can share this list';
  end if;

  select auth_user.id into invitee_id
  from auth.users as auth_user
  where lower(auth_user.email) = lower(trim(invitee_email))
    and auth_user.id <> current_user_id;

  if invitee_id is null then
    raise exception 'A different registered user is required';
  end if;

  insert into public.list_shares (
    list_id, owner_id, recipient_id, recipient_email, can_edit
  )
  values (
    target_list_id, current_user_id, invitee_id, lower(trim(invitee_email)), invitee_can_edit
  )
  on conflict (list_id, recipient_id) do update
  set recipient_email = excluded.recipient_email,
      can_edit = excluded.can_edit;
end;
$$;

revoke all on function public.share_list(uuid, text, boolean) from public;
grant execute on function public.share_list(uuid, text, boolean) to authenticated;

create or replace function public.reorder_items(target_list_id uuid, item_ids uuid[])
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  requested_count integer := coalesce(cardinality(item_ids), 0);
  matching_count integer;
begin
  if not public.user_can_edit_list(target_list_id) then
    raise exception 'Not allowed to reorder items in this list';
  end if;

  if requested_count = 0 then
    return;
  end if;

  if (select count(distinct requested.item_id) from unnest(item_ids) as requested(item_id)) <> requested_count then
    raise exception 'Item IDs must be unique';
  end if;

  select count(*) into matching_count
  from public.items as item
  where item.list_id = target_list_id
    and item.id = any(item_ids);

  if matching_count <> requested_count then
    raise exception 'Every item must belong to this list';
  end if;

  update public.items as item
  set position = ordered.ordinality - 1
  from unnest(item_ids) with ordinality as ordered(item_id, ordinality)
  where item.id = ordered.item_id
    and item.list_id = target_list_id;
end;
$$;

revoke all on function public.reorder_items(uuid, uuid[]) from public;
grant execute on function public.reorder_items(uuid, uuid[]) to authenticated;

commit;
