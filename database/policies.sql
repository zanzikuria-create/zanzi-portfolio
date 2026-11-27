alter table profiles enable row level security;
alter table projects enable row level security;
alter table skills enable row level security;
alter table certificates enable row level security;
alter table achievements enable row level security;
alter table contact_messages enable row level security;

alter table profiles force row level security;
alter table projects force row level security;
alter table skills force row level security;
alter table certificates force row level security;
alter table achievements force row level security;
alter table contact_messages force row level security;

revoke all privileges on table
	profiles, projects, skills, certificates, achievements, contact_messages
from public, anon, authenticated;

grant select on table profiles, projects, skills, certificates, achievements to anon, authenticated;
grant all privileges on table profiles, projects, skills, certificates, achievements, contact_messages to service_role;

drop policy if exists "Public can read profiles" on profiles;
create policy "Public can read profiles" on profiles for select to anon, authenticated using (true);

drop policy if exists "Public can read published projects" on projects;
create policy "Public can read published projects" on projects for select to anon, authenticated using (is_published);

drop policy if exists "Public can read skills" on skills;
create policy "Public can read skills" on skills for select to anon, authenticated using (true);

drop policy if exists "Public can read published certificates" on certificates;
create policy "Public can read published certificates" on certificates for select to anon, authenticated using (is_published);

drop policy if exists "Public can read published achievements" on achievements;
create policy "Public can read published achievements" on achievements for select to anon, authenticated using (is_published);