/*
  # Fix Auto Confirm User Function Search Path

  1. Changes
    - Update auto_confirm_user function to have a fixed search_path
    - This prevents security vulnerabilities related to search_path manipulation
  
  2. Security
    - Set search_path to empty string to prevent schema injection attacks
    - Explicitly qualify all references with schema names
*/

-- Drop and recreate the function with fixed search_path
CREATE OR REPLACE FUNCTION auto_confirm_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  -- If the email is not confirmed, automatically confirm it
  IF NEW.email_confirmed_at IS NULL THEN
    NEW.email_confirmed_at = NOW();
  END IF;
  
  RETURN NEW;
END;
$$;
