CREATE POLICY "Members read own media" ON storage.objects
  FOR SELECT TO authenticated USING (
    bucket_id = 'portfolio-media' AND (storage.foldername(name))[1] = (select auth.uid())::text
  );