/*
  # Arreglar Constraints de Payment Requests
  
  1. Cambios
    - Actualizar constraint payment_type para incluir 'vip_plus'
    - Actualizar constraint payment_method para incluir 'tigo' y 'bank'
    
  2. Motivo
    - Los usuarios pueden solicitar VIP+ además de VIP
    - Se agregaron métodos de pago Tigo Money y Transferencia Bancaria
    
  3. Seguridad
    - Mantener todas las políticas RLS existentes
*/

-- Eliminar constraint antiguo de payment_type
ALTER TABLE payment_requests 
DROP CONSTRAINT IF EXISTS payment_requests_payment_type_check;

-- Crear nuevo constraint con 'vip_plus' incluido
ALTER TABLE payment_requests
ADD CONSTRAINT payment_requests_payment_type_check 
CHECK (payment_type IN ('coins', 'vip', 'vip_plus'));

-- Eliminar constraint antiguo de payment_method
ALTER TABLE payment_requests
DROP CONSTRAINT IF EXISTS payment_requests_payment_method_check;

-- Crear nuevo constraint con todos los métodos de pago
ALTER TABLE payment_requests
ADD CONSTRAINT payment_requests_payment_method_check 
CHECK (payment_method IN ('paypal', 'qr', 'tigo', 'bank'));