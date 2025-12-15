/*
  # Corregir Search Path de Función

  1. Cambios
    - Reemplazar función `update_conversation_timestamp` con search_path seguro
    - Agrega `SET search_path = ''` para prevenir ataques de search path injection
  
  2. Seguridad
    - Previene ataques de search path injection en funciones SECURITY DEFINER
*/

-- Reemplazar función con search_path seguro
CREATE OR REPLACE FUNCTION update_conversation_timestamp()
RETURNS trigger
SET search_path = ''
AS $$
BEGIN
  UPDATE public.conversations
  SET updated_at = now()
  WHERE id = NEW.conversation_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;