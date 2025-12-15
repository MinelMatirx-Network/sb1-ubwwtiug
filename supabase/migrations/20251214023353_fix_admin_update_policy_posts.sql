/*
  # Corregir política de actualización para administradores

  1. Cambios
    - Eliminar política existente "Admins can update any post"
    - Recrear la política con WITH CHECK para permitir actualizaciones

  2. Seguridad
    - Los administradores pueden actualizar cualquier publicación
    - Se requiere que el usuario sea admin (is_admin = true en profiles)
    - Tanto USING como WITH CHECK verifican que el usuario es admin
*/

-- Drop the existing policy
DROP POLICY IF EXISTS "Admins can update any post" ON posts;

-- Recreate the policy with WITH CHECK
CREATE POLICY "Admins can update any post"
  ON posts FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid() AND profiles.is_admin = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid() AND profiles.is_admin = true
    )
  );
