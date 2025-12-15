/*
  # Agregar política DELETE para notificaciones

  1. Cambios
    - Agregar política DELETE para que los usuarios puedan eliminar sus propias notificaciones
    - Los admins pueden eliminar cualquier notificación

  2. Security
    - Los usuarios solo pueden eliminar sus propias notificaciones
    - Los administradores pueden eliminar cualquier notificación
*/

-- Users can delete their own notifications
CREATE POLICY "Users can delete own notifications"
  ON notifications
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Admins can delete any notification
CREATE POLICY "Admins can delete any notification"
  ON notifications
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.is_admin = true
    )
  );
