/*
  # Add test email field to email settings

  1. Changes
    - Add `test_email` column to `email_settings` table
      - This stores the email that can receive test emails when using onboarding@resend.dev
      - Required for Resend's testing restrictions
  
  2. Security
    - No RLS changes needed as the table already has proper policies
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'email_settings' AND column_name = 'test_email'
  ) THEN
    ALTER TABLE email_settings ADD COLUMN test_email text;
  END IF;
END $$;

-- Update existing record with the admin email from profiles
UPDATE email_settings
SET test_email = (
  SELECT email FROM profiles WHERE is_admin = true LIMIT 1
)
WHERE test_email IS NULL;