/*
  # Corregir función de búsqueda de usuario

  1. Cambios
    - Actualizar find_user_by_username_or_email para usar las columnas correctas
    - Eliminar referencia a columna 'role' que no existe
    - Usar solo id, email y username que son necesarios para login
  
  2. Notas
    - La función ahora devuelve solo los campos necesarios para el login
    - Simplifica la estructura de retorno
*/

-- Recrear función con columnas correctas
DROP FUNCTION IF EXISTS find_user_by_username_or_email(text) CASCADE;
CREATE OR REPLACE FUNCTION find_user_by_username_or_email(search_term text)
RETURNS TABLE(user_id uuid, user_email text, user_username text)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT id, email, username
  FROM profiles
  WHERE username = search_term OR email = search_term;
END;
$$;

-- Otorgar permisos de ejecución
GRANT EXECUTE ON FUNCTION find_user_by_username_or_email(text) TO anon;
GRANT EXECUTE ON FUNCTION find_user_by_username_or_email(text) TO authenticated;
