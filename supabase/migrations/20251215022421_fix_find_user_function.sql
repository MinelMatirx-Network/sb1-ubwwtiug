/*
  # Arreglar función find_user_by_username_or_email

  1. Cambios
    - Eliminar referencia a columna 'role' que no existe
    - Usar columna 'is_admin' en su lugar
    - Mantener funcionalidad de búsqueda por username o email
*/

-- Eliminar función existente y recrearla correctamente
DROP FUNCTION IF EXISTS find_user_by_username_or_email(text);

CREATE OR REPLACE FUNCTION find_user_by_username_or_email(search_term text)
RETURNS TABLE(user_id uuid, user_email text, user_username text, user_is_admin boolean)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  RETURN QUERY
  SELECT id, email, username, is_admin
  FROM profiles
  WHERE username = search_term OR email = search_term;
END;
$$;