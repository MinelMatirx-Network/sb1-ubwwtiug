/*
  # Arreglar Function Search Path Mutable

  1. Cambios
    - Actualizar función `update_notifications_updated_at` para tener search_path inmutable
    - Agregar SECURITY DEFINER explícitamente
    - Establecer SET search_path TO '' para evitar ataques de inyección de esquema
    - Usar referencias completamente calificadas (public.notifications)

  2. Seguridad
    - Previene ataques de search_path hijacking
    - Mantiene la funcionalidad existente con mayor seguridad
*/

-- Recrear la función con search_path inmutable
CREATE OR REPLACE FUNCTION public.update_notifications_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;
