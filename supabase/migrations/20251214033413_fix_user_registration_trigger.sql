/*
  # Arreglar el sistema de registro de usuarios

  1. Cambios
    - Actualizar la función handle_new_user para manejar correctamente username y display_name desde los metadatos
    - Asegurar que el username sea único y maneje correctamente los valores por defecto
    - Agregar manejo de errores más robusto
  
  2. Notas
    - El username y display_name ahora se obtienen de los metadatos del usuario
    - Si no se proporciona username, se genera uno único a partir del email
    - Esto evita conflictos de username durante el registro
*/

-- Recrear handle_new_user con mejor manejo de username y display_name
DROP FUNCTION IF EXISTS handle_new_user() CASCADE;
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  base_username text;
  final_username text;
  username_suffix int := 0;
  username_exists boolean;
BEGIN
  -- Obtener username de los metadatos o generar uno del email
  base_username := COALESCE(
    NEW.raw_user_meta_data->>'username',
    split_part(NEW.email, '@', 1)
  );
  
  -- Limpiar el username (solo letras, números y guiones bajos)
  base_username := lower(regexp_replace(base_username, '[^a-z0-9_]', '', 'g'));
  
  -- Asegurar que el username no esté vacío
  IF base_username = '' OR base_username IS NULL THEN
    base_username := 'user';
  END IF;
  
  final_username := base_username;
  
  -- Verificar si el username ya existe y agregar sufijo si es necesario
  LOOP
    SELECT EXISTS(
      SELECT 1 FROM profiles WHERE username = final_username
    ) INTO username_exists;
    
    EXIT WHEN NOT username_exists;
    
    username_suffix := username_suffix + 1;
    final_username := base_username || username_suffix::text;
  END LOOP;
  
  -- Insertar el perfil con username único
  INSERT INTO profiles (id, email, username, display_name, coins)
  VALUES (
    NEW.id,
    NEW.email,
    final_username,
    COALESCE(NEW.raw_user_meta_data->>'display_name', final_username),
    1
  );
  
  RETURN NEW;
EXCEPTION
  WHEN unique_violation THEN
    -- Si aún hay conflicto, agregar timestamp para asegurar unicidad
    final_username := base_username || '_' || extract(epoch from now())::bigint::text;
    INSERT INTO profiles (id, email, username, display_name, coins)
    VALUES (
      NEW.id,
      NEW.email,
      final_username,
      COALESCE(NEW.raw_user_meta_data->>'display_name', final_username),
      1
    );
    RETURN NEW;
  WHEN OTHERS THEN
    -- En caso de cualquier otro error, registrar y continuar
    RAISE WARNING 'Error en handle_new_user: %', SQLERRM;
    RETURN NEW;
END;
$$;

-- Recrear el trigger
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION handle_new_user();