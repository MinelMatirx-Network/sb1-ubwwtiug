/*
  # Desactivar confirmación de email

  1. Cambios
    - Crear un trigger que autoconfirma todos los nuevos usuarios
    - Esto permite que los usuarios puedan iniciar sesión inmediatamente después del registro
  
  2. Notas
    - Los usuarios podrán iniciar sesión sin necesidad de confirmar su email
    - Esto es importante para una mejor experiencia de usuario
*/

-- Crear función que autoconfirma el email
CREATE OR REPLACE FUNCTION auto_confirm_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Si el email no está confirmado, confirmarlo automáticamente
  IF NEW.email_confirmed_at IS NULL THEN
    NEW.email_confirmed_at = NOW();
  END IF;
  
  RETURN NEW;
END;
$$;

-- Crear trigger para autoconfirmar usuarios
DROP TRIGGER IF EXISTS trigger_auto_confirm_user ON auth.users;
CREATE TRIGGER trigger_auto_confirm_user
  BEFORE INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION auto_confirm_user();

-- Autoconfirmar cualquier usuario existente que no esté confirmado
UPDATE auth.users
SET email_confirmed_at = COALESCE(email_confirmed_at, NOW())
WHERE email_confirmed_at IS NULL;
