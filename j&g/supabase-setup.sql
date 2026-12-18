-- Ejecuta este script una sola vez en Supabase -> SQL Editor -> New query -> Run
-- Antes de correrlo, crea el bucket "fotos" en Storage y márcalo como "Public bucket".

drop policy if exists "Ver las 4 fotos" on storage.objects;
drop policy if exists "Subir las 4 fotos" on storage.objects;
drop policy if exists "Actualizar las 4 fotos" on storage.objects;

-- También elimina las políticas de nombres anteriores si llegaste a correrlas
drop policy if exists "Ver fotos" on storage.objects;
drop policy if exists "Subir fotos" on storage.objects;
drop policy if exists "Actualizar fotos" on storage.objects;

create policy "Ver las 4 fotos"
on storage.objects for select
to public
using (
  bucket_id = 'fotos'
  and name in ('foto1.jpg', 'foto2.jpg', 'foto3.jpg', 'foto4.jpg')
);

create policy "Subir las 4 fotos"
on storage.objects for insert
to public
with check (
  bucket_id = 'fotos'
  and name in ('foto1.jpg', 'foto2.jpg', 'foto3.jpg', 'foto4.jpg')
);

create policy "Actualizar las 4 fotos"
on storage.objects for update
to public
using (
  bucket_id = 'fotos'
  and name in ('foto1.jpg', 'foto2.jpg', 'foto3.jpg', 'foto4.jpg')
)
with check (
  bucket_id = 'fotos'
  and name in ('foto1.jpg', 'foto2.jpg', 'foto3.jpg', 'foto4.jpg')
);
