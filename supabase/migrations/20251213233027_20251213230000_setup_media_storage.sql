/*
  # Configurar Storage para Publicaciones

  1. Storage Buckets
    - `post-media` - Para fotos y videos de publicaciones (límite 50MB)
    
  2. Políticas de Storage
    - Los usuarios autenticados pueden subir sus propias imágenes/videos
    - Todos pueden ver el contenido (público)
    - Los usuarios pueden eliminar solo sus propios archivos

  3. Notas
    - Permite imágenes y videos
    - Límite de 50MB por archivo
*/

-- Crear bucket para contenido de publicaciones
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'post-media',
  'post-media',
  true,
  52428800,
  ARRAY['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'video/mp4', 'video/webm', 'video/quicktime']
)
ON CONFLICT (id) DO NOTHING;

-- Políticas para post-media
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'storage' 
    AND tablename = 'objects' 
    AND policyname = 'Users can upload their own post media'
  ) THEN
    CREATE POLICY "Users can upload their own post media"
    ON storage.objects FOR INSERT
    TO authenticated
    WITH CHECK (
      bucket_id = 'post-media' AND
      (storage.foldername(name))[1] = auth.uid()::text
    );
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'storage' 
    AND tablename = 'objects' 
    AND policyname = 'Anyone can view post media'
  ) THEN
    CREATE POLICY "Anyone can view post media"
    ON storage.objects FOR SELECT
    TO public
    USING (bucket_id = 'post-media');
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'storage' 
    AND tablename = 'objects' 
    AND policyname = 'Users can delete their own post media'
  ) THEN
    CREATE POLICY "Users can delete their own post media"
    ON storage.objects FOR DELETE
    TO authenticated
    USING (
      bucket_id = 'post-media' AND
      (storage.foldername(name))[1] = auth.uid()::text
    );
  END IF;
END $$;
