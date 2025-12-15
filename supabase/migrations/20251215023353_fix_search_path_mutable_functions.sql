/*
  # Arreglar funciones con search_path mutable

  1. Cambios
    - Agregar `SET search_path TO 'public'` a todas las funciones trigger que no lo tienen
    - Esto previene vulnerabilidades de seguridad relacionadas con search_path
*/

-- Recrear función update_notifications_updated_at con search_path fijo
CREATE OR REPLACE FUNCTION update_notifications_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- Recrear función update_support_ticket_updated_at con search_path fijo
CREATE OR REPLACE FUNCTION update_support_ticket_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- Recrear función update_conversation_timestamp con search_path fijo
CREATE OR REPLACE FUNCTION update_conversation_timestamp()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  UPDATE conversations
  SET last_message_at = now()
  WHERE id = NEW.conversation_id;
  RETURN NEW;
END;
$$;