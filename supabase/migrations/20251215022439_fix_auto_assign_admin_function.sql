/*
  # Arreglar función auto_assign_admin

  1. Cambios
    - Usar columna 'is_admin' en lugar de 'role' que no existe
    - Asignar el primer usuario como admin automáticamente
*/

-- Recrear función con la columna correcta
CREATE OR REPLACE FUNCTION auto_assign_admin()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  admin_count integer;
BEGIN
  -- Contar cuántos admins existen
  SELECT COUNT(*) INTO admin_count
  FROM profiles
  WHERE is_admin = true;

  -- Si no hay admins, hacer al primer usuario admin
  IF admin_count = 0 THEN
    NEW.is_admin := true;
  END IF;

  RETURN NEW;
END;
$$;