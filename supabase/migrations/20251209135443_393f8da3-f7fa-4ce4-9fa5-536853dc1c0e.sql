-- Create skills table
CREATE TABLE public.skills (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  level integer NOT NULL DEFAULT 80,
  color text NOT NULL DEFAULT 'from-primary to-accent',
  display_order integer DEFAULT 0,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.skills ENABLE ROW LEVEL SECURITY;

-- Anyone can view skills
CREATE POLICY "Anyone can view skills"
ON public.skills
FOR SELECT
USING (true);

-- Admins can manage skills
CREATE POLICY "Admins can insert skills"
ON public.skills
FOR INSERT
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can update skills"
ON public.skills
FOR UPDATE
USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can delete skills"
ON public.skills
FOR DELETE
USING (has_role(auth.uid(), 'admin'::app_role));

-- Add trigger for updated_at
CREATE TRIGGER update_skills_updated_at
BEFORE UPDATE ON public.skills
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Insert default skills
INSERT INTO public.skills (name, level, color, display_order) VALUES
('HTML', 95, 'from-orange-500 to-red-500', 1),
('CSS', 90, 'from-blue-500 to-indigo-500', 2),
('JavaScript', 85, 'from-yellow-400 to-orange-500', 3),
('React', 88, 'from-cyan-400 to-blue-500', 4),
('Next.js', 80, 'from-gray-600 to-gray-800', 5),
('Tailwind CSS', 92, 'from-teal-400 to-cyan-500', 6),
('Git & GitHub', 85, 'from-gray-700 to-black', 7),
('Framer Motion', 75, 'from-pink-500 to-purple-500', 8),
('Firebase', 70, 'from-yellow-500 to-orange-500', 9);