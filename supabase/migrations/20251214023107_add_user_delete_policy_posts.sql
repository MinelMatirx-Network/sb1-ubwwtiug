/*
  # Agregar política DELETE para publicaciones de usuarios

  1. Cambios
    - Agregar política DELETE para que los usuarios puedan eliminar sus propias publicaciones

  2. Security
    - Los usuarios solo pueden eliminar sus propias publicaciones
    - Se requiere autenticación
*/

-- Users can delete their own posts
CREATE POLICY "Users can delete own posts"
  ON posts
  FOR DELETE
  TO authenticated
  USING (user_id = auth.uid());
