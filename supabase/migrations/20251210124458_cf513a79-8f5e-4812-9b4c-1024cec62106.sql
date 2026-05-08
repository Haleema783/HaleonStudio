-- Create contact_messages table for form submissions
CREATE TABLE public.contact_messages (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name text NOT NULL,
  email text NOT NULL,
  subject text NOT NULL,
  message text NOT NULL,
  status text NOT NULL DEFAULT 'unread',
  admin_response text,
  responded_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;

-- Anyone can submit messages
CREATE POLICY "Anyone can submit contact messages"
ON public.contact_messages FOR INSERT
WITH CHECK (true);

-- Admins can view all messages
CREATE POLICY "Admins can view contact messages"
ON public.contact_messages FOR SELECT
USING (has_role(auth.uid(), 'admin'));

-- Admins can update messages
CREATE POLICY "Admins can update contact messages"
ON public.contact_messages FOR UPDATE
USING (has_role(auth.uid(), 'admin'));

-- Admins can delete messages
CREATE POLICY "Admins can delete contact messages"
ON public.contact_messages FOR DELETE
USING (has_role(auth.uid(), 'admin'));

-- Create social_links table
CREATE TABLE public.social_links (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  platform text NOT NULL,
  url text NOT NULL,
  icon text NOT NULL,
  display_order integer DEFAULT 0,
  is_active boolean DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.social_links ENABLE ROW LEVEL SECURITY;

-- Anyone can view active social links
CREATE POLICY "Anyone can view active social links"
ON public.social_links FOR SELECT
USING (is_active = true);

-- Admins can view all social links
CREATE POLICY "Admins can view all social links"
ON public.social_links FOR SELECT
USING (has_role(auth.uid(), 'admin'));

-- Admins can insert social links
CREATE POLICY "Admins can insert social links"
ON public.social_links FOR INSERT
WITH CHECK (has_role(auth.uid(), 'admin'));

-- Admins can update social links
CREATE POLICY "Admins can update social links"
ON public.social_links FOR UPDATE
USING (has_role(auth.uid(), 'admin'));

-- Admins can delete social links
CREATE POLICY "Admins can delete social links"
ON public.social_links FOR DELETE
USING (has_role(auth.uid(), 'admin'));

-- Add update trigger for social_links
CREATE TRIGGER update_social_links_updated_at
BEFORE UPDATE ON public.social_links
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Seed initial social links
INSERT INTO public.social_links (platform, url, icon, display_order) VALUES
('LinkedIn', 'https://linkedin.com', 'Linkedin', 1),
('GitHub', 'https://github.com', 'Github', 2),
('Twitter', 'https://twitter.com', 'Twitter', 3);