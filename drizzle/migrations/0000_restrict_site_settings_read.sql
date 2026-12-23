ALTER TABLE public.site_settings ADD COLUMN IF NOT EXISTS is_public boolean NOT NULL DEFAULT false;
DROP POLICY IF EXISTS "Site settings are publicly readable" ON public.site_settings;
DROP POLICY IF EXISTS "Admins can manage site settings" ON public.site_settings;
CREATE POLICY "Public site settings readable by visitors" ON public.site_settings FOR SELECT TO anon USING (is_public);
CREATE POLICY "Site settings readable by signed-in users" ON public.site_settings FOR SELECT TO authenticated USING (is_public OR (select public.has_role((select auth.uid()), 'admin'::app_role)));
CREATE POLICY "Admins can insert site settings" ON public.site_settings FOR INSERT TO authenticated WITH CHECK ((select public.has_role((select auth.uid()), 'admin'::app_role)));
CREATE POLICY "Admins can update site settings" ON public.site_settings FOR UPDATE TO authenticated USING ((select public.has_role((select auth.uid()), 'admin'::app_role))) WITH CHECK ((select public.has_role((select auth.uid()), 'admin'::app_role)));
CREATE POLICY "Admins can delete site settings" ON public.site_settings FOR DELETE TO authenticated USING ((select public.has_role((select auth.uid()), 'admin'::app_role)));