-- Enable Row Level Security
alter table profiles enable row level security;
alter table projects enable row level security;
alter table skills enable row level security;
alter table certificates enable row level security;
alter table achievements enable row level security;
alter table contact_messages enable row level security;

-- Force Row Level Security
alter table profiles force row level security;
alter table projects force row level security;
alter table skills force row level security;
alter table certificates force row level security;
alter table achievements force row level security;
alter table contact_messages force row level security;

-- Remove existing table permissions from public-facing roles
revoke all privileges on table
    profiles, projects, skills, certificates, achievements, contact_messages
from public, anon, authenticated;

-- Public users can read only the portfolio content tables.
-- Profiles are intentionally excluded.
grant select on table
    projects, skills, certificates, achievements
to anon, authenticated;

-- Backend service role retains the permissions needed by the API.
grant all privileges on table
    profiles, projects, skills, certificates, achievements, contact_messages
to service_role;

-- Remove direct public profile access.
drop policy if exists "Public can read profiles" on profiles;

-- Public can read published projects.
drop policy if exists "Public can read published projects" on projects;
create policy "Public can read published projects"
on projects for select to anon, authenticated
using (is_published);

-- Public can read skills.
drop policy if exists "Public can read skills" on skills;
create policy "Public can read skills"
on skills for select to anon, authenticated
using (true);

-- Public can read published certificates.
drop policy if exists "Public can read published certificates" on certificates;
create policy "Public can read published certificates"
on certificates for select to anon, authenticated
using (is_published);

-- Public can read published achievements.
drop policy if exists "Public can read published achievements" on achievements;
create policy "Public can read published achievements"
on achievements for select to anon, authenticated
using (is_published);