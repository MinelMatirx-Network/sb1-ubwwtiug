/*
  # Configurar Storage para Comprobantes de Pago

  1. Bucket
    - `payment-proofs` - para comprobantes de pago
    - `admin-qr` - para imágenes QR del admin

  2. Políticas de Storage
    - Usuarios autenticados pueden subir comprobantes
    - Solo admins pueden subir QR
    - Todos pueden ver los archivos
*/

-- Crear bucket para comprobantes de pago
INSERT INTO storage.buckets (id, name, public)
VALUES ('payment-proofs', 'payment-proofs', true)
ON CONFLICT (id) DO NOTHING;

-- Crear bucket para QR del admin
INSERT INTO storage.buckets (id, name, public)
VALUES ('admin-qr', 'admin-qr', true)
ON CONFLICT (id) DO NOTHING;

-- Políticas para payment-proofs
CREATE POLICY "Authenticated users can upload payment proofs"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'payment-proofs' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can update own payment proofs"
ON storage.objects FOR UPDATE
TO authenticated
USING (
  bucket_id = 'payment-proofs' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Anyone can view payment proofs"
ON storage.objects FOR SELECT
TO authenticated
USING (bucket_id = 'payment-proofs');

CREATE POLICY "Users can delete own payment proofs"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'payment-proofs' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

-- Políticas para admin-qr
CREATE POLICY "Admins can upload QR images"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'admin-qr' AND
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid()
    AND profiles.is_admin = true
  )
);

CREATE POLICY "Admins can update QR images"
ON storage.objects FOR UPDATE
TO authenticated
USING (
  bucket_id = 'admin-qr' AND
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid()
    AND profiles.is_admin = true
  )
);

CREATE POLICY "Anyone can view QR images"
ON storage.objects FOR SELECT
TO authenticated
USING (bucket_id = 'admin-qr');

CREATE POLICY "Admins can delete QR images"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'admin-qr' AND
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid()
    AND profiles.is_admin = true
  )
);
