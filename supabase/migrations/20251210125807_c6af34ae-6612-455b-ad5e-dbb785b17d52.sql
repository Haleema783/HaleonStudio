-- Drop existing restrictive policies
DROP POLICY IF EXISTS "Anyone can view published projects" ON public.projects;
DROP POLICY IF EXISTS "Admins can view all projects" ON public.projects;

-- Create permissive policies instead
CREATE POLICY "Anyone can view published projects"
ON public.projects
FOR SELECT
TO public
USING (status = 'published');

CREATE POLICY "Admins can view all projects"
ON public.projects
FOR SELECT
TO authenticated
USING (has_role(auth.uid(), 'admin'));