/*
  # Arreglar Seguridad de Funciones

  1. Correcciones de Seguridad
    - Establecer search_path inmutable en todas las funciones
    - Usar SECURITY DEFINER cuando sea apropiado
    - Prevenir vulnerabilidades de inyección

  2. Funciones Actualizadas
    - is_user_banned
    - auto_assign_admin
    - handle_new_user
    - check_expired_vip
    - check_and_reset_daily_posts
    - find_user_by_username_or_email
*/

-- Eliminar triggers primero
DROP TRIGGER IF EXISTS on_profile_created_assign_admin ON profiles;
DROP TRIGGER IF EXISTS trigger_auto_assign_admin ON profiles;
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

-- Ahora eliminar y recrear funciones con search_path inmutable

-- Recrear is_user_banned con search_path inmutable
DROP FUNCTION IF EXISTS is_user_banned(uuid) CASCADE;
CREATE OR REPLACE FUNCTION is_user_banned(user_uuid uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM user_bans
    WHERE user_id = user_uuid
    AND is_active = true
  );
END;
$$;

-- Recrear auto_assign_admin con search_path inmutable
DROP FUNCTION IF EXISTS auto_assign_admin() CASCADE;
CREATE OR REPLACE FUNCTION auto_assign_admin()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  admin_count integer;
BEGIN
  SELECT COUNT(*) INTO admin_count
  FROM profiles
  WHERE role = 'admin';

  IF admin_count = 0 THEN
    NEW.role := 'admin';
  END IF;

  RETURN NEW;
END;
$$;

-- Recrear handle_new_user con search_path inmutable
DROP FUNCTION IF EXISTS handle_new_user() CASCADE;
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO profiles (id, email, username)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'username', split_part(NEW.email, '@', 1))
  );
  RETURN NEW;
END;
$$;

-- Recrear check_expired_vip con search_path inmutable
DROP FUNCTION IF EXISTS check_expired_vip() CASCADE;
CREATE OR REPLACE FUNCTION check_expired_vip()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE profiles
  SET 
    vip_tier = 'none',
    vip_expiry = NULL,
    daily_posts_count = 0,
    updated_at = NOW()
  WHERE vip_tier != 'none'
    AND vip_expiry IS NOT NULL
    AND vip_expiry < NOW();
END;
$$;

-- Recrear check_and_reset_daily_posts con search_path inmutable
DROP FUNCTION IF EXISTS check_and_reset_daily_posts() CASCADE;
CREATE OR REPLACE FUNCTION check_and_reset_daily_posts()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE profiles
  SET 
    daily_posts_count = 0,
    last_post_date = CURRENT_DATE,
    updated_at = NOW()
  WHERE last_post_date < CURRENT_DATE;
END;
$$;

-- Recrear find_user_by_username_or_email con search_path inmutable
DROP FUNCTION IF EXISTS find_user_by_username_or_email(text) CASCADE;
CREATE OR REPLACE FUNCTION find_user_by_username_or_email(search_term text)
RETURNS TABLE(user_id uuid, user_email text, user_username text, user_role text)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT id, email, username, role
  FROM profiles
  WHERE username = search_term OR email = search_term;
END;
$$;

-- Recrear todos los triggers
CREATE TRIGGER on_profile_created_assign_admin
  BEFORE INSERT ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION auto_assign_admin();

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION handle_new_user();
