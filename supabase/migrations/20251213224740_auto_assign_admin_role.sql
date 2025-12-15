/*
  # Auto-asignar rol de administrador

  1. Nueva función
    - Función que automáticamente marca como admin a correos específicos al registrarse
  
  2. Trigger
    - Trigger que se ejecuta después de insertar en profiles
    - Marca is_admin = true para correos administrativos
*/

-- Función para auto-asignar admin
CREATE OR REPLACE FUNCTION auto_assign_admin()
RETURNS TRIGGER AS $$
BEGIN
  -- Lista de correos admin
  IF LOWER(NEW.email) IN ('minelmatrix.network@gmail.com', 'akilezfashion@gmail.com') THEN
    NEW.is_admin := true;
    NEW.display_name := COALESCE(NEW.display_name, 'Administrador');
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Crear trigger para nuevos registros
DROP TRIGGER IF EXISTS trigger_auto_assign_admin ON profiles;
CREATE TRIGGER trigger_auto_assign_admin
  BEFORE INSERT ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION auto_assign_admin();

-- También actualizar perfiles existentes si hay alguno
UPDATE profiles
SET is_admin = true, display_name = COALESCE(display_name, 'Administrador')
WHERE LOWER(email) IN ('minelmatrix.network@gmail.com', 'akilezfashion@gmail.com');
