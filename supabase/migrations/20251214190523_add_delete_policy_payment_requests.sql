/*
  # Agregar política de eliminación para payment_requests

  1. Cambios
    - Permite que los administradores eliminen solicitudes de pago (para limpiar historial)
    
  2. Seguridad
    - Solo los administradores pueden eliminar solicitudes de pago
    - Se mantienen todas las demás restricciones de seguridad
*/

-- Política para que admins puedan eliminar solicitudes de pago
CREATE POLICY "Admins can delete payment requests"
  ON payment_requests
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.is_admin = true
    )
  );
