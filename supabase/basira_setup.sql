-- Only apply to the dedicated Basira project.
create schema if not exists basira_private;
revoke all on schema basira_private from public, anon, authenticated;
grant usage on schema basira_private to authenticated;
create table basira_private.owners(email text primary key check(email=lower(email)));
create table public.basira_companies(
 id uuid primary key default gen_random_uuid(), name text not null check(length(name) between 1 and 150),
 logo_url text not null default '', website_url text not null default '',
 public_consent boolean not null default false
);
create table public.basira_projects(
 id text primary key check(id ~ '^[A-Za-z0-9_-]+$'), kind text not null default 'portfolio' check(kind in ('portfolio','client')),
 published boolean not null default false, archived boolean not null default false,
 featured boolean not null default false, reviews_enabled boolean not null default false, company_id uuid references public.basira_companies(id),
 data jsonb not null check(jsonb_typeof(data)='object'), updated_at timestamptz not null default now(),
 check(kind='portfolio' and company_id is null or kind='client' and company_id is not null),
 constraint basira_reviews_client_only check (not reviews_enabled or kind='client')
);
create table basira_private.review_invites(
 project_id text references public.basira_projects(id), email text not null check(email=lower(email)), enabled boolean not null default true,
 primary key(project_id,email)
);
create table public.basira_reviews(
 id uuid primary key default gen_random_uuid(), project_id text not null references public.basira_projects(id),
 user_id uuid not null default auth.uid() references auth.users(id), reviewer_display text not null check(length(reviewer_display) between 1 and 80),
 rating int not null check(rating between 1 and 5), body text not null check(length(body) between 10 and 1200),
 language text not null default 'en' check(language in ('en','nl')), consent boolean not null default false,
 status text not null default 'pending' check(status in ('pending','approved','rejected')),
 created_at timestamptz not null default now(), unique(project_id,user_id)
);
alter table public.basira_projects enable row level security;
alter table public.basira_companies enable row level security;
alter table public.basira_reviews enable row level security;
alter table basira_private.owners enable row level security;
alter table basira_private.review_invites enable row level security;
create function basira_private.is_admin() returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from auth.users u join basira_private.owners o on o.email=lower(u.email)
 where u.id=auth.uid() and u.email_confirmed_at is not null);
$$;
create function basira_private.can_review(pid text) returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from auth.users u join basira_private.review_invites i on i.email=lower(u.email)
 join public.basira_projects p on p.id=i.project_id join public.basira_companies c on c.id=p.company_id
 where u.id=auth.uid() and u.email_confirmed_at is not null and i.project_id=pid and i.enabled and p.kind='client' and p.published and not p.archived and p.reviews_enabled and c.public_consent);
$$;
create function public.basira_admin_status() returns boolean language sql stable security invoker set search_path='' as $$select basira_private.is_admin()$$;
create function public.basira_review_status(pid text) returns boolean language sql stable security invoker set search_path='' as $$select basira_private.can_review(pid)$$;
-- Private invite contents never appear in the Data API. Admin-only RPC enforces authorization before writing.
create function basira_private.set_invite(pid text, em text, active boolean) returns void language plpgsql security definer set search_path='' as $$
begin
 if not basira_private.is_admin() then raise exception 'Forbidden' using errcode='42501'; end if;
 if not exists(select 1 from public.basira_projects where id=pid and kind='client') then raise exception 'Client project required'; end if;
 insert into basira_private.review_invites(project_id,email,enabled) values(pid,lower(trim(em)),active)
 on conflict(project_id,email) do update set enabled=excluded.enabled;
end;$$;
create function public.basira_set_invite(pid text, em text, active boolean) returns void language sql security invoker set search_path='' as $$ select basira_private.set_invite(pid,em,active) $$;
revoke all on all functions in schema basira_private from public, anon, authenticated;
grant execute on function basira_private.is_admin(), basira_private.can_review(text), basira_private.set_invite(text,text,boolean) to authenticated;
revoke all on function public.basira_admin_status(), public.basira_review_status(text), public.basira_set_invite(text,text,boolean) from public, anon, authenticated;
grant execute on function public.basira_admin_status(), public.basira_review_status(text), public.basira_set_invite(text,text,boolean) to authenticated;
revoke all on public.basira_companies,public.basira_projects,public.basira_reviews from anon, authenticated;
grant select on public.basira_projects,public.basira_companies to anon,authenticated;
grant insert,update,delete on public.basira_projects,public.basira_companies to authenticated;
-- Review author ID is not a public field: use column-level grants so neither anonymous visitors nor other customers see it.
grant select(id,project_id,reviewer_display,rating,body,language,consent,status,created_at) on public.basira_reviews to anon,authenticated;
grant insert(project_id,reviewer_display,rating,body,language,consent) on public.basira_reviews to authenticated;
grant update(status) on public.basira_reviews to authenticated;
create policy companies_public on public.basira_companies for select to anon,authenticated using(public_consent);
create policy companies_admin on public.basira_companies for all to authenticated using((select basira_private.is_admin())) with check((select basira_private.is_admin()));
create policy projects_public on public.basira_projects for select to anon,authenticated using(published and not archived and (kind='portfolio' or exists(select 1 from public.basira_companies c where c.id=company_id and c.public_consent)));
create policy projects_admin on public.basira_projects for all to authenticated using((select basira_private.is_admin())) with check((select basira_private.is_admin()));
create policy reviews_public on public.basira_reviews for select to anon,authenticated using(status='approved' and consent and exists(select 1 from public.basira_projects p join public.basira_companies c on c.id=p.company_id where p.id=project_id and p.kind='client' and p.published and not p.archived and p.reviews_enabled and c.public_consent));
create policy reviews_admin on public.basira_reviews for select to authenticated using((select basira_private.is_admin()));
create policy reviews_own on public.basira_reviews for select to authenticated using(user_id=(select auth.uid()));
create policy reviews_submit on public.basira_reviews for insert to authenticated with check(user_id=(select auth.uid()) and status='pending' and consent and basira_private.can_review(project_id));
create policy reviews_moderate on public.basira_reviews for update to authenticated using((select basira_private.is_admin())) with check((select basira_private.is_admin()));
create index basira_projects_company_idx on public.basira_projects(company_id);
create index basira_reviews_project_idx on public.basira_reviews(project_id);
create index basira_reviews_user_idx on public.basira_reviews(user_id);
