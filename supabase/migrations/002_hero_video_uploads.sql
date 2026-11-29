-- Allow admins to upload a custom homepage hero video to the campus-media bucket.
-- Images remain capped at 5 MB by application validation; the bucket-wide ceiling
-- rises to 50 MB to accommodate MP4/WebM hero clips. Existing RLS policies
-- (admin-only INSERT/UPDATE/DELETE, public SELECT) continue to apply.

UPDATE storage.buckets
SET
  file_size_limit = 52428800,
  allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp', 'video/mp4', 'video/webm']
WHERE id = 'campus-media';
