/*
  # Corregir Function Search Path Mutable

  1. Problema
    - La función `update_support_ticket_updated_at` tiene un search_path mutable
    - Esto puede causar comportamientos inesperados y es un riesgo de seguridad

  2. Solución
    - Agregar `SET search_path = public` a la función
    - Esto hace que la función siempre use el schema público

  3. Seguridad
    - Mejora la seguridad al prevenir ataques de search_path
    - La función sigue siendo SECURITY INVOKER por defecto
*/

-- Recrear la función con search_path explícito
CREATE OR REPLACE FUNCTION public.update_support_ticket_updated_at()
RETURNS TRIGGER
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  IF NEW.status = 'closed' AND OLD.status != 'closed' THEN
    NEW.closed_at = now();
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;
