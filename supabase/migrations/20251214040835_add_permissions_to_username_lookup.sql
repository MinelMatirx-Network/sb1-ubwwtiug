/*
  # Agregar Permisos para Búsqueda de Usuario por Username

  1. Permisos
    - Permitir a usuarios anónimos y autenticados ejecutar la función find_user_by_username_or_email
    - Esta función es necesaria para permitir login con username o email
  
  2. Seguridad
    - La función ya tiene SECURITY DEFINER para acceso controlado
    - Solo expone información pública necesaria para login (email)
*/

-- Otorgar permisos de ejecución para usuarios anónimos y autenticados
GRANT EXECUTE ON FUNCTION find_user_by_username_or_email(text) TO anon;
GRANT EXECUTE ON FUNCTION find_user_by_username_or_email(text) TO authenticated;
