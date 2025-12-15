/*
  # Fix Admin Update Profile Policy

  1. Changes
    - Drop and recreate the admin update policy with proper WITH CHECK clause
    - This ensures admins can update any profile without restrictions

  2. Security
    - Admins can update any user profile
    - Regular users can only update their own profile
*/

-- Drop the existing policy
DROP POLICY IF EXISTS "Admins can update any profile" ON profiles;

-- Recreate with proper WITH CHECK clause
CREATE POLICY "Admins can update any profile"
  ON profiles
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
