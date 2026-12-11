begin;
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('pet-photo-intake', 'pet-photo-intake', false, 10485760, array['image/jpeg', 'image/png', 'image/webp']),
  ('pet-video-review', 'pet-video-review', false, 52428800, array['video/mp4'])
on conflict (id) do nothing;
commit;
