insert into profiles (id, name, title)
values ('00000000-0000-0000-0000-000000000001', 'Mildred Kuria', 'Developer')
on conflict (id) do update set name = excluded.name;