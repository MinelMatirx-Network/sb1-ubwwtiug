/*
  # Agregar política para que admins vean todos los posts

  1. Cambios
    - Agregar política SELECT para que administradores puedan ver TODOS los posts
    - Esto incluye posts activos e inactivos
    - Necesario para que admins puedan gestionar y actualizar cualquier publicación

  2. Seguridad
    - Solo usuarios con is_admin = true pueden acceder
    - Permite ver posts independientemente del estado is_active
    - Requerido para operaciones de moderación y gestión
*/

-- Add policy for admins to view all posts (active and inactive)
CREATE POLICY "Admins can view all posts"
  ON posts FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid() AND profiles.is_admin = true
    )
  );
