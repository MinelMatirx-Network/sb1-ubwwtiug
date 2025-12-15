/*
  # Configurar Storage para Chat

  1. Crear bucket
    - Nombre: `chat-media`
    - Público: Sí

  2. Políticas de Storage
    - Usuarios autenticados pueden subir a su carpeta
    - Usuarios autenticados pueden leer archivos de sus conversaciones
    - Los archivos se organizan por user_id
*/

-- Crear bucket para medios de chat si no existe
INSERT INTO storage.buckets (id, name, public)
VALUES ('chat-media', 'chat-media', true)
ON CONFLICT (id) DO NOTHING;

-- Eliminar políticas existentes si existen
DROP POLICY IF EXISTS "Users can upload to own folder" ON storage.objects;
DROP POLICY IF EXISTS "Users can view chat media" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete own files" ON storage.objects;

-- Política para permitir subir archivos a carpeta propia
CREATE POLICY "Users can upload to own folder"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'chat-media'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- Política para permitir leer todos los archivos de chat
CREATE POLICY "Users can view chat media"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (bucket_id = 'chat-media');

-- Política para permitir eliminar archivos propios
CREATE POLICY "Users can delete own files"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'chat-media'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );