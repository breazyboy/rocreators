create type public.app_role as enum ('owner', 'staff');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  role public.app_role not null,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create policy "Members read own roles" on public.user_roles
  for select to authenticated using (user_id = (select auth.uid()));

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;

insert into public.user_roles (user_id, role)
values ('8a3d38d3-cab4-4dcc-854a-8dd386987608', 'owner')
on conflict (user_id, role) do nothing;

create table public.member_bans (
  user_id uuid primary key,
  reason text not null default '',
  created_by uuid not null,
  created_at timestamptz not null default now()
);
grant select on public.member_bans to authenticated;
grant all on public.member_bans to service_role;
alter table public.member_bans enable row level security;
create policy "Members read own ban" on public.member_bans
  for select to authenticated using (user_id = (select auth.uid()));

create table public.moderation_actions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  handle text not null default '',
  action text not null,
  reason text not null default '',
  staff_user_id uuid not null,
  created_at timestamptz not null default now()
);
create index moderation_actions_user_idx on public.moderation_actions (user_id, created_at desc);
grant select on public.moderation_actions to authenticated;
grant all on public.moderation_actions to service_role;
alter table public.moderation_actions enable row level security;
create policy "Members read notices about themselves" on public.moderation_actions
  for select to authenticated using (user_id = (select auth.uid()));

create table public.staff_members (
  id uuid primary key default gen_random_uuid(),
  department text not null,
  name text not null,
  title text not null,
  handle text,
  position integer not null default 0,
  created_at timestamptz not null default now()
);
create index staff_members_order_idx on public.staff_members (department, position, created_at);
grant select on public.staff_members to anon, authenticated;
grant all on public.staff_members to service_role;
alter table public.staff_members enable row level security;
create policy "Everyone can read the staff list" on public.staff_members
  for select to anon, authenticated using (true);

insert into public.staff_members (department, name, title, handle, position)
values ('Leadership', 'iJava', 'Community Owner', 'ijava', 0);

alter table public.portfolios
  add column staff_hidden boolean not null default false,
  add column featured boolean not null default false;
create index portfolios_featured_idx on public.portfolios (created_at desc) where featured;

-- Members can never set the staff-only fields themselves; a banned member's new portfolio starts hidden.
create or replace function public.guard_portfolio_staff_fields()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if (select auth.uid()) is null then
    return new;
  end if;
  if tg_op = 'INSERT' then
    new.featured := false;
    new.staff_hidden := exists (select 1 from public.member_bans b where b.user_id = new.user_id);
  else
    new.featured := old.featured;
    new.staff_hidden := old.staff_hidden;
  end if;
  return new;
end;
$$;
revoke execute on function public.guard_portfolio_staff_fields() from public, anon, authenticated;

create trigger portfolios_guard_staff_fields
  before insert or update on public.portfolios
  for each row execute function public.guard_portfolio_staff_fields();

alter policy "Public can read published portfolios" on public.portfolios
  using (published and not staff_hidden);
alter policy "Members read published or own portfolios" on public.portfolios
  using ((published and not staff_hidden) or user_id = (select auth.uid()));
alter policy "Public can read projects of published portfolios" on public.portfolio_projects
  using (portfolio_id in (select id from public.portfolios where published and not staff_hidden));
alter policy "Members read published or own projects" on public.portfolio_projects
  using (user_id = (select auth.uid()) or portfolio_id in (select id from public.portfolios where published and not staff_hidden));