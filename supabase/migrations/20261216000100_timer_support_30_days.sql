begin;

alter table public.list_timers
  drop constraint if exists list_timers_duration_seconds_check;

alter table public.list_timers
  drop constraint if exists list_timers_remaining_seconds_check;

alter table public.list_timers
  add constraint list_timers_duration_seconds_check
  check (duration_seconds between 60 and 2592000);

alter table public.list_timers
  add constraint list_timers_remaining_seconds_check
  check (remaining_seconds between 0 and 2592000);

commit;
