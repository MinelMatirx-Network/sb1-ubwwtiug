/*
  # Fix Admin Payment Approval - Políticas RLS
  
  1. Cambios
    - Elimina la política restrictiva "Users can create own notifications" que impide a admins crear notificaciones para otros
    - Simplifica las políticas de notificaciones para asegurar que los admins puedan crear notificaciones para cualquier usuario
    - Asegura que las políticas de profiles permitan actualizaciones sin problemas
    
  2. Seguridad
    - Los admins pueden crear notificaciones para cualquier usuario
    - Los usuarios regulares solo pueden crear notificaciones para sí mismos (para casos de auto-eliminación de posts)
    - Mantiene todas las restricciones de seguridad existentes
*/

-- Eliminar las políticas existentes de notificaciones para INSERT
DROP POLICY IF EXISTS "Admins can create notifications" ON notifications;
DROP POLICY IF EXISTS "Users can create own notifications" ON notifications;

-- Crear una nueva política combinada más clara
-- Los admins pueden crear notificaciones para cualquier usuario
-- Los usuarios regulares solo para sí mismos
CREATE POLICY "Insert notifications policy"
  ON notifications
  FOR INSERT
  TO authenticated
  WITH CHECK (
    -- Es admin (puede crear para cualquier usuario)
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.is_admin = true
    )
    OR
    -- O es el propio usuario (solo para sí mismo)
    auth.uid() = user_id
  );

-- Asegurar que la política de UPDATE de profiles funcione correctamente
-- Recrear para estar seguros
DROP POLICY IF EXISTS "Admins can update any profile" ON profiles;

CREATE POLICY "Admins can update any profile"
  ON profiles
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles profiles_1
      WHERE profiles_1.id = auth.uid()
      AND profiles_1.is_admin = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles profiles_1
      WHERE profiles_1.id = auth.uid()
      AND profiles_1.is_admin = true
    )
  );
