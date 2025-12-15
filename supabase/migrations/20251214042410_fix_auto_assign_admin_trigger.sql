/*
  # Arreglar trigger de auto-asignación de admin

  1. Cambios
    - Eliminar función obsoleta que usa columna "role"
    - Recrear función correcta que usa "is_admin"
    
  2. Notas
    - La columna "role" no existe, solo "is_admin"
    - Corrección para prevenir errores en inserts
*/

-- Eliminar función obsoleta
DROP FUNCTION IF EXISTS auto_assign_admin() CASCADE;

-- Recrear función correcta
CREATE OR REPLACE FUNCTION auto_assign_admin()
RETURNS TRIGGER AS $$
DECLARE
  admin_count INTEGER;
BEGIN
  -- Verificar si hay administradores existentes
  SELECT COUNT(*) INTO admin_count
  FROM profiles
  WHERE is_admin = true;

  -- Si no hay admins y es el primer usuario, hacer admin
  IF admin_count = 0 THEN
    NEW.is_admin := true;
    NEW.display_name := COALESCE(NEW.display_name, 'Administrador');
  END IF;

  -- Lista de correos admin específicos
  IF LOWER(NEW.email) IN ('minelmatrix.network@gmail.com', 'akilezfashion@gmail.com') THEN
    NEW.is_admin := true;
    NEW.display_name := COALESCE(NEW.display_name, 'Administrador');
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Recrear trigger
DROP TRIGGER IF EXISTS trigger_auto_assign_admin ON profiles;
CREATE TRIGGER trigger_auto_assign_admin
  BEFORE INSERT ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION auto_assign_admin();

-- Asegurar que los correos admin existentes estén marcados correctamente
UPDATE profiles
SET is_admin = true, display_name = COALESCE(display_name, 'Administrador'), updated_at = now()
WHERE LOWER(email) IN ('minelmatrix.network@gmail.com', 'akilezfashion@gmail.com');
