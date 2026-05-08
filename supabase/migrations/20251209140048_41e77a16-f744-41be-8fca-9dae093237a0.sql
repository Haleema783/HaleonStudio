-- Create services table
CREATE TABLE public.services (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title text NOT NULL,
  description text NOT NULL,
  icon text NOT NULL DEFAULT 'Code2',
  category text NOT NULL DEFAULT 'main',
  display_order integer DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;

-- RLS policies
CREATE POLICY "Anyone can view services" ON public.services
FOR SELECT USING (true);

CREATE POLICY "Admins can insert services" ON public.services
FOR INSERT WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can update services" ON public.services
FOR UPDATE USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can delete services" ON public.services
FOR DELETE USING (has_role(auth.uid(), 'admin'::app_role));

-- Update trigger
CREATE TRIGGER update_services_updated_at
BEFORE UPDATE ON public.services
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Seed main services
INSERT INTO public.services (title, description, icon, category, display_order) VALUES
('Custom Website Development', 'Tailored websites built from scratch to match your unique brand and requirements.', 'Code2', 'main', 1),
('E-Commerce Store Development', 'Full-featured online stores with secure checkout and inventory management.', 'ShoppingCart', 'main', 2),
('Portfolio Website Creation', 'Stunning portfolios that showcase your work and attract potential clients.', 'Palette', 'main', 3),
('Landing Page Design', 'High-converting landing pages designed to capture leads and drive sales.', 'Layout', 'main', 4),
('Website Redesign', 'Transform your outdated website into a modern, high-performing site.', 'RefreshCw', 'main', 5),
('Admin Dashboards', 'Powerful admin panels to manage your website content and users efficiently.', 'LayoutDashboard', 'main', 6);

-- Seed free services
INSERT INTO public.services (title, description, icon, category, display_order) VALUES
('8 Months Free Maintenance', 'Free bug fixes and updates for 8 months after launch.', 'Wrench', 'free', 1),
('Fully Mobile Responsive', 'Your website will look perfect on all devices and screen sizes.', 'Smartphone', 'free', 2),
('Basic SEO Optimization', 'On-page SEO setup to help your site rank better in search engines.', 'Search', 'free', 3),
('Domain Setup Support', 'Help connecting your domain name to your new website.', 'Globe', 'free', 4),
('SSL Certificate Setup', 'Adds HTTPS security lock, protecting data and building visitor trust.', 'Shield', 'free', 5);