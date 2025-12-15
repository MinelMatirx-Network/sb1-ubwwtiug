/*
  # Arreglar search_path de función auto_assign_admin

  1. Cambios
    - Agregar SET search_path = public para seguridad
    
  2. Notas
    - Previene ataques de search_path injection
    - Función solo accede a esquema public
*/

-- Recrear función con search_path seguro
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
$$ LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public;
