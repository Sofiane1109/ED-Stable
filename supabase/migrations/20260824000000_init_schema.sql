-- Stable MVP schema: projects, project_links, project_notes
-- client_id column is included on purpose (no clients table yet) so a future
-- clients feature does not require an ALTER TABLE migration.

create extension if not exists "pgcrypto";

create type project_status as enum ('prospect', 'active', 'paused', 'done');
create type project_link_type as enum ('github', 'live', 'host', 'db');

create table projects (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  status project_status not null default 'prospect',
  description text,
  client_id uuid,
  created_at timestamptz not null default now()
);

create table project_links (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects (id) on delete cascade,
  type project_link_type not null,
  url text not null
);

create table project_notes (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects (id) on delete cascade,
  content text not null,
  created_at timestamptz not null default now()
);

create index project_links_project_id_idx on project_links (project_id);
create index project_notes_project_id_idx on project_notes (project_id);

alter table projects enable row level security;
alter table project_links enable row level security;
alter table project_notes enable row level security;

-- Single-user dashboard for now: allow full access to authenticated requests.
-- Tighten this once auth/ownership is introduced.
create policy "Allow all to authenticated" on projects
  for all to authenticated using (true) with check (true);

create policy "Allow all to authenticated" on project_links
  for all to authenticated using (true) with check (true);

create policy "Allow all to authenticated" on project_notes
  for all to authenticated using (true) with check (true);
