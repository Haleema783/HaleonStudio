-- Create rate limiting table for contact form submissions
CREATE TABLE public.contact_rate_limits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ip_address text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Index for fast IP lookups within time window
CREATE INDEX idx_contact_rate_limits_ip_created 
ON public.contact_rate_limits(ip_address, created_at DESC);

-- Enable RLS (service role bypasses RLS)
ALTER TABLE public.contact_rate_limits ENABLE ROW LEVEL SECURITY;

-- No public access - only edge function with service role can manage
-- This is intentional - the table should not be accessible from client