/*
  # Permitir a usuarios verificar si emails están configurados
  
  1. Cambios
    - Crear política RLS para que usuarios autenticados puedan verificar si el sistema de emails está activo
    - Solo pueden ver is_enabled y si hay resend_api_key (sin ver el valor real)
    - No pueden ver la API key real ni otros datos sensibles
  
  2. Seguridad
    - Los usuarios solo pueden verificar SI está configurado
    - NO pueden leer la API key ni datos sensibles
    - Solo admins pueden ver/editar la configuración completa
*/

-- Crear una vista segura que solo expone si el email está configurado
CREATE OR REPLACE VIEW email_config_status AS
SELECT 
  is_enabled,
  CASE 
    WHEN resend_api_key IS NOT NULL AND resend_api_key != '' THEN true 
    ELSE false 
  END as is_configured
FROM email_settings;

-- Permitir a todos los usuarios autenticados ver el estado
ALTER VIEW email_config_status SET (security_invoker = true);

-- Grant permissions
GRANT SELECT ON email_config_status TO authenticated;
