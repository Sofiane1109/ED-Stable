create type task_status as enum ('todo', 'in_progress', 'done');

create table project_tasks (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects (id) on delete cascade,
  title text not null,
  status task_status not null default 'todo',
  position integer not null default 0,
  created_at timestamptz not null default now()
);

create index project_tasks_project_id_idx on project_tasks (project_id);

alter table project_tasks enable row level security;

create policy "Allow all to authenticated" on project_tasks
  for all to authenticated using (true) with check (true);

-- Manual drag order for the projects list.
alter table projects add column position integer;

update projects set position = sub.rn
from (
  select id, row_number() over (order by created_at asc) - 1 as rn
  from projects
) sub
where projects.id = sub.id;

alter table projects alter column position set not null;
alter table projects alter column position set default 0;
