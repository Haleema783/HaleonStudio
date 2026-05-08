-- Create function to clean up old rate limit records
CREATE OR REPLACE FUNCTION public.cleanup_old_rate_limits()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  DELETE FROM public.contact_rate_limits
  WHERE created_at < NOW() - INTERVAL '24 hours';
END;
$$;

-- Enable pg_cron extension if not already enabled
CREATE EXTENSION IF NOT EXISTS pg_cron WITH SCHEMA extensions;

-- Schedule the cleanup to run every hour
SELECT cron.schedule(
  'cleanup-rate-limits',
  '0 * * * *',
  'SELECT public.cleanup_old_rate_limits();'
);