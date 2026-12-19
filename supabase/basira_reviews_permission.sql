-- Upgrade the dedicated Basira database. Projects remain independent of review approval.
alter table public.basira_projects
  add column if not exists reviews_enabled boolean not null default false;
alter table public.basira_projects
  add constraint basira_reviews_client_only check (not reviews_enabled or kind='client');
create or replace function basira_private.can_review(pid text) returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from auth.users u join basira_private.review_invites i on i.email=lower(u.email)
 join public.basira_projects p on p.id=i.project_id join public.basira_companies c on c.id=p.company_id
 where u.id=auth.uid() and u.email_confirmed_at is not null and i.project_id=pid and i.enabled and p.kind='client' and p.published and not p.archived and p.reviews_enabled and c.public_consent);
$$;
alter policy reviews_public on public.basira_reviews to anon,authenticated using(
 status='approved' and consent and exists(
 select 1 from public.basira_projects p join public.basira_companies c on c.id=p.company_id
 where p.id=project_id and p.kind='client' and p.published and not p.archived and p.reviews_enabled and c.public_consent)
);
