insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
	('profile-images', 'profile-images', true, 8388608, array['image/jpeg', 'image/png', 'image/webp']::text[]),
	('project-images', 'project-images', true, 8388608, array['image/jpeg', 'image/png', 'image/webp']::text[]),
	('certificates', 'certificates', true, 8388608, array['application/pdf', 'image/jpeg', 'image/png', 'image/webp']::text[]),
	('achievement-images', 'achievement-images', true, 8388608, array['image/jpeg', 'image/png', 'image/webp']::text[]),
	('documents', 'documents', true, 8388608, array['application/pdf']::text[])
on conflict (id) do update set
	name = excluded.name,
	public = excluded.public,
	file_size_limit = excluded.file_size_limit,
	allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public can view portfolio assets" on storage.objects;
drop policy if exists "Authenticated admins can upload portfolio assets" on storage.objects;
create policy "Public can view portfolio assets"
on storage.objects for select to anon, authenticated
using (bucket_id in ('profile-images', 'project-images', 'certificates', 'achievement-images', 'documents'));