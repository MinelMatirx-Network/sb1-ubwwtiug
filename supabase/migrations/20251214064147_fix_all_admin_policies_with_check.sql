/*
  # Fix All Admin Policies WITH CHECK Clauses

  1. Changes
    - Add WITH CHECK clauses to all admin UPDATE policies
    - This ensures admins can successfully update records without RLS blocking them

  2. Security
    - Admins retain full control over their respective tables
    - Regular users maintain their existing restrictions
*/

-- Fix payment_requests admin update policy
DROP POLICY IF EXISTS "Admins can update payment requests" ON payment_requests;

CREATE POLICY "Admins can update payment requests"
  ON payment_requests
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.is_admin = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.is_admin = true
    )
  );

-- Verify notifications admin insert policy exists with proper WITH CHECK
DROP POLICY IF EXISTS "Admins can create notifications" ON notifications;

CREATE POLICY "Admins can create notifications"
  ON notifications
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.is_admin = true
    )
  );
