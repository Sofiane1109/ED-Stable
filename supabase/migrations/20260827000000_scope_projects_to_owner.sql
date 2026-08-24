-- Scope all data to the owning user, so a second account never sees another's projects.

alter table projects add column user_id uuid references auth.users (id) on delete cascade;

-- Backfill: assign every existing project to the first (and, until now, only) user.
update projects set user_id = (select id from auth.users order by created_at asc limit 1)
where user_id is null;

alter table projects alter column user_id set not null;
alter table projects alter column user_id set default auth.uid();

drop policy "Allow all to authenticated" on projects;
drop policy "Allow all to authenticated" on project_links;
drop policy "Allow all to authenticated" on project_notes;
drop policy "Allow all to authenticated" on project_tasks;

create policy "Users manage own projects" on projects
  for all to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users manage own project links" on project_links
  for all to authenticated
  using (exists (select 1 from projects p where p.id = project_links.project_id and p.user_id = auth.uid()))
  with check (exists (select 1 from projects p where p.id = project_links.project_id and p.user_id = auth.uid()));

create policy "Users manage own project notes" on project_notes
  for all to authenticated
  using (exists (select 1 from projects p where p.id = project_notes.project_id and p.user_id = auth.uid()))
  with check (exists (select 1 from projects p where p.id = project_notes.project_id and p.user_id = auth.uid()));

create policy "Users manage own project tasks" on project_tasks
  for all to authenticated
  using (exists (select 1 from projects p where p.id = project_tasks.project_id and p.user_id = auth.uid()))
  with check (exists (select 1 from projects p where p.id = project_tasks.project_id and p.user_id = auth.uid()));
