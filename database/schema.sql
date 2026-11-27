-- Portfolio schema for Supabase PostgreSQL. Safe to re-run after review.

create table if not exists public.profiles (
  id uuid primary key default '00000000-0000-0000-0000-000000000001'::uuid,
  name text not null check (length(btrim(name)) between 1 and 120),
  title text not null default '',
  professional_title text not null default '',
  bio text not null default '',
  email text not null default '',
  phone text not null default '',
  location text not null default '',
  profile_image_url text,
  cv_url text,
  social_links jsonb not null default '{}'::jsonb check (jsonb_typeof(social_links) = 'object'),
  education jsonb not null default '[]'::jsonb check (jsonb_typeof(education) = 'array'),
  experience jsonb not null default '[]'::jsonb check (jsonb_typeof(experience) = 'array'),
  services jsonb not null default '[]'::jsonb check (jsonb_typeof(services) = 'array'),
  interests jsonb not null default '[]'::jsonb check (jsonb_typeof(interests) = 'array'),
  hobbies jsonb not null default '[]'::jsonb check (jsonb_typeof(hobbies) = 'array'),
  updated_at timestamptz not null default now(),
  constraint profiles_cv_pdf_url_check check (cv_url is null or cv_url ~* '^https?://')
);

-- The API edits one profile row with this fixed ID; this index prevents accidental extras.
create unique index if not exists profiles_singleton_idx on public.profiles ((true));

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(btrim(title)) > 0),
  description text not null default '',
  category text not null default 'General',
  technologies jsonb not null default '[]'::jsonb check (jsonb_typeof(technologies) = 'array'),
  image_url text,
  screenshot_urls jsonb not null default '[]'::jsonb check (jsonb_typeof(screenshot_urls) = 'array'),
  project_url text,
  repository_url text,
  problem text not null default '',
  objectives jsonb not null default '[]'::jsonb check (jsonb_typeof(objectives) = 'array'),
  features jsonb not null default '[]'::jsonb check (jsonb_typeof(features) = 'array'),
  process text not null default '',
  is_featured boolean not null default false,
  is_published boolean not null default false,
  sort_order integer not null default 0 check (sort_order >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint projects_urls_http_check check (
    (project_url is null or project_url ~* '^https?://') and
    (repository_url is null or repository_url ~* '^https?://') and
    (image_url is null or image_url ~* '^https?://')
  )
);

create table if not exists public.skills (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(btrim(name)) > 0),
  category text not null default 'General',
  proficiency smallint check (proficiency between 0 and 100),
  is_learning boolean not null default false,
  sort_order integer not null default 0 check (sort_order >= 0),
  created_at timestamptz not null default now(),
  constraint skills_name_category_unique unique (name, category)
);

create table if not exists public.certificates (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(btrim(name)) > 0),
  issuer text not null check (length(btrim(issuer)) > 0),
  issue_date date,
  category text not null default 'Professional development',
  image_url text,
  credential_url text,
  is_published boolean not null default true,
  sort_order integer not null default 0 check (sort_order >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint certificates_urls_http_check check (
    (image_url is null or image_url ~* '^https?://') and
    (credential_url is null or credential_url ~* '^https?://')
  )
);

create table if not exists public.achievements (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(btrim(title)) > 0),
  description text not null default '',
  category text not null default 'Achievement',
  achieved_on date,
  image_url text,
  evidence_url text,
  is_featured boolean not null default false,
  is_published boolean not null default true,
  sort_order integer not null default 0 check (sort_order >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint achievements_urls_http_check check (
    (image_url is null or image_url ~* '^https?://') and
    (evidence_url is null or evidence_url ~* '^https?://')
  )
);

-- This table is private. Contact messages are inserted/read only by the API service role.
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(btrim(name)) between 1 and 120),
  email text not null check (position('@' in email) > 1),
  subject text not null check (length(btrim(subject)) between 1 and 180),
  message text not null check (length(btrim(message)) between 10 and 8000),
  is_read boolean not null default false,
  is_replied boolean not null default false,
  created_at timestamptz not null default now(),
  ip_address inet,
  user_agent text check (user_agent is null or length(user_agent) <= 500),
  replied_at timestamptz,
  constraint contact_messages_reply_state_check check (is_replied or replied_at is null)
);

-- Upgrade columns that may be missing when applying this file to the earlier app schema.
alter table public.profiles alter column email set default '';
alter table public.projects add column if not exists updated_at timestamptz not null default now();
alter table public.skills add column if not exists created_at timestamptz not null default now();
alter table public.certificates add column if not exists created_at timestamptz not null default now();
alter table public.certificates add column if not exists updated_at timestamptz not null default now();
alter table public.achievements add column if not exists created_at timestamptz not null default now();
alter table public.achievements add column if not exists updated_at timestamptz not null default now();

create index if not exists projects_public_order_idx on public.projects (is_published, sort_order, created_at desc);
create index if not exists projects_created_idx on public.projects (created_at desc);
create index if not exists skills_order_idx on public.skills (sort_order, category);
create index if not exists certificates_public_order_idx on public.certificates (is_published, sort_order);
create index if not exists achievements_public_order_idx on public.achievements (is_published, sort_order);
create index if not exists contact_messages_created_idx on public.contact_messages (created_at desc);
create index if not exists contact_messages_ip_created_idx on public.contact_messages (ip_address, created_at desc);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at before update on public.profiles
for each row execute function public.set_updated_at();

drop trigger if exists projects_set_updated_at on public.projects;
create trigger projects_set_updated_at before update on public.projects
for each row execute function public.set_updated_at();

drop trigger if exists certificates_set_updated_at on public.certificates;
create trigger certificates_set_updated_at before update on public.certificates
for each row execute function public.set_updated_at();

drop trigger if exists achievements_set_updated_at on public.achievements;
create trigger achievements_set_updated_at before update on public.achievements
for each row execute function public.set_updated_at();