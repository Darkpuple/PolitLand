CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM PUBLIC, anon;
GRANT USAGE ON SCHEMA private TO authenticated;

CREATE OR REPLACE FUNCTION private.current_app_role()
RETURNS text LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$ SELECT role FROM public.profiles WHERE id = auth.uid() $$;

CREATE OR REPLACE FUNCTION private.is_map_editor()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$ SELECT coalesce(private.current_app_role() IN ('admin','moderator'), false) $$;

CREATE OR REPLACE FUNCTION private.politland_is_admin()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$ SELECT EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin') $$;

CREATE OR REPLACE FUNCTION private.create_profile_for_new_user()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, username, email, role)
  VALUES (new.id, coalesce(new.raw_user_meta_data->>'username', split_part(new.email, '@', 1)), new.email, 'player')
  ON CONFLICT (id) DO UPDATE SET email = excluded.email;
  RETURN new;
END;
$$;

CREATE OR REPLACE FUNCTION private.write_admin_audit_log()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
DECLARE before_row jsonb; after_row jsonb; target text; verb text; summary text;
BEGIN
  IF tg_op = 'INSERT' THEN before_row := '{}'::jsonb; after_row := to_jsonb(new); verb := 'INSERT';
  ELSIF tg_op = 'UPDATE' THEN before_row := to_jsonb(old); after_row := to_jsonb(new); verb := 'UPDATE';
  ELSE before_row := to_jsonb(old); after_row := '{}'::jsonb; verb := 'DELETE';
  END IF;
  IF tg_table_name = 'profiles' THEN
    target := coalesce(after_row->>'id', before_row->>'id');
    IF tg_op = 'UPDATE' AND before_row->>'role' IS NOT DISTINCT FROM after_row->>'role'
       AND before_row->>'username' IS NOT DISTINCT FROM after_row->>'username' THEN RETURN new; END IF;
    summary := 'Изменение профиля: ' || coalesce(after_row->>'username', before_row->>'username', target);
  ELSIF tg_table_name = 'country_edits' THEN
    target := coalesce(after_row->>'country_key', before_row->>'country_key');
    summary := 'Изменение территории: ' || target;
  ELSE
    target := coalesce(after_row->>'id', before_row->>'id');
    summary := 'Изменение пользовательской области: ' || target;
  END IF;
  INSERT INTO public.admin_audit_logs(actor_id, action, target_id, details)
  VALUES (auth.uid(), lower(tg_table_name) || '_' || lower(verb), target,
    jsonb_build_object('summary', summary, 'before', before_row, 'after', after_row));
  IF tg_op = 'DELETE' THEN RETURN old; ELSE RETURN new; END IF;
END;
$$;

REVOKE ALL ON FUNCTION private.current_app_role() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION private.is_map_editor() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION private.politland_is_admin() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION private.create_profile_for_new_user() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION private.write_admin_audit_log() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION private.current_app_role() TO authenticated;
GRANT EXECUTE ON FUNCTION private.is_map_editor() TO authenticated;
GRANT EXECUTE ON FUNCTION private.politland_is_admin() TO authenticated;

DROP POLICY IF EXISTS "Profiles visible to owner and admins" ON public.profiles;
CREATE POLICY "Profiles visible to owner and admins" ON public.profiles FOR SELECT TO authenticated
USING (id = (SELECT auth.uid()) OR (SELECT private.current_app_role()) = 'admin');
DROP POLICY IF EXISTS "Admins manage profiles" ON public.profiles;
CREATE POLICY "Admins manage profiles" ON public.profiles FOR UPDATE TO authenticated
USING ((SELECT private.current_app_role()) = 'admin')
WITH CHECK ((SELECT private.current_app_role()) = 'admin');
DROP POLICY IF EXISTS "Admins read audit log" ON public.admin_audit_logs;
CREATE POLICY "Admins read audit log" ON public.admin_audit_logs FOR SELECT TO authenticated
USING ((SELECT private.current_app_role()) = 'admin');

DROP POLICY IF EXISTS "Editors add country edits" ON public.country_edits;
CREATE POLICY "Editors add country edits" ON public.country_edits FOR INSERT TO authenticated
WITH CHECK ((SELECT private.is_map_editor()) AND updated_by = (SELECT auth.uid()));
DROP POLICY IF EXISTS "Editors update country edits" ON public.country_edits;
CREATE POLICY "Editors update country edits" ON public.country_edits FOR UPDATE TO authenticated
USING ((SELECT private.is_map_editor()))
WITH CHECK ((SELECT private.is_map_editor()) AND updated_by = (SELECT auth.uid()));
DROP POLICY IF EXISTS "Editors delete country edits" ON public.country_edits;
CREATE POLICY "Editors delete country edits" ON public.country_edits FOR DELETE TO authenticated
USING ((SELECT private.is_map_editor()));

DROP POLICY IF EXISTS "Editors add custom areas" ON public.custom_areas;
CREATE POLICY "Editors add custom areas" ON public.custom_areas FOR INSERT TO authenticated
WITH CHECK ((SELECT private.is_map_editor()) AND created_by = (SELECT auth.uid()));
DROP POLICY IF EXISTS "Editors update custom areas" ON public.custom_areas;
CREATE POLICY "Editors update custom areas" ON public.custom_areas FOR UPDATE TO authenticated
USING ((SELECT private.is_map_editor()));
DROP POLICY IF EXISTS "Editors delete custom areas" ON public.custom_areas;
CREATE POLICY "Editors delete custom areas" ON public.custom_areas FOR DELETE TO authenticated
USING ((SELECT private.is_map_editor()));

DROP POLICY IF EXISTS "Editors add state leaders" ON public.state_leaders;
CREATE POLICY "Editors add state leaders" ON public.state_leaders FOR INSERT TO authenticated
WITH CHECK ((SELECT private.is_map_editor()) AND updated_by = (SELECT auth.uid()));
DROP POLICY IF EXISTS "Editors update state leaders" ON public.state_leaders;
CREATE POLICY "Editors update state leaders" ON public.state_leaders FOR UPDATE TO authenticated
USING ((SELECT private.is_map_editor()))
WITH CHECK ((SELECT private.is_map_editor()) AND updated_by = (SELECT auth.uid()));
DROP POLICY IF EXISTS "Editors delete state leaders" ON public.state_leaders;
CREATE POLICY "Editors delete state leaders" ON public.state_leaders FOR DELETE TO authenticated
USING ((SELECT private.is_map_editor()));

DROP POLICY IF EXISTS "PolitLand permissions managed by admins" ON public.politland_role_permissions;
DROP POLICY IF EXISTS "PolitLand role permissions insert by admins" ON public.politland_role_permissions;
DROP POLICY IF EXISTS "PolitLand role permissions update by admins" ON public.politland_role_permissions;
DROP POLICY IF EXISTS "PolitLand role permissions delete by admins" ON public.politland_role_permissions;
CREATE POLICY "PolitLand role permissions insert by admins" ON public.politland_role_permissions FOR INSERT TO authenticated
WITH CHECK ((SELECT private.politland_is_admin()));
CREATE POLICY "PolitLand role permissions update by admins" ON public.politland_role_permissions FOR UPDATE TO authenticated
USING ((SELECT private.politland_is_admin())) WITH CHECK ((SELECT private.politland_is_admin()));
CREATE POLICY "PolitLand role permissions delete by admins" ON public.politland_role_permissions FOR DELETE TO authenticated
USING ((SELECT private.politland_is_admin()));

DROP POLICY IF EXISTS "PolitLand user permissions managed by admins" ON public.politland_user_permissions;
DROP POLICY IF EXISTS "PolitLand user permissions readable by owner or admin" ON public.politland_user_permissions;
CREATE POLICY "PolitLand user permissions readable by owner or admin" ON public.politland_user_permissions FOR SELECT TO authenticated
USING (user_id = (SELECT auth.uid()) OR (SELECT private.politland_is_admin()));
DROP POLICY IF EXISTS "PolitLand user permissions insert by admins" ON public.politland_user_permissions;
DROP POLICY IF EXISTS "PolitLand user permissions update by admins" ON public.politland_user_permissions;
DROP POLICY IF EXISTS "PolitLand user permissions delete by admins" ON public.politland_user_permissions;
CREATE POLICY "PolitLand user permissions insert by admins" ON public.politland_user_permissions FOR INSERT TO authenticated
WITH CHECK ((SELECT private.politland_is_admin()));
CREATE POLICY "PolitLand user permissions update by admins" ON public.politland_user_permissions FOR UPDATE TO authenticated
USING ((SELECT private.politland_is_admin())) WITH CHECK ((SELECT private.politland_is_admin()));
CREATE POLICY "PolitLand user permissions delete by admins" ON public.politland_user_permissions FOR DELETE TO authenticated
USING ((SELECT private.politland_is_admin()));

DROP TRIGGER IF EXISTS on_auth_user_created_world_rp ON auth.users;
CREATE TRIGGER on_auth_user_created_world_rp AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION private.create_profile_for_new_user();
DROP TRIGGER IF EXISTS audit_profiles_changes ON public.profiles;
CREATE TRIGGER audit_profiles_changes AFTER UPDATE ON public.profiles
FOR EACH ROW EXECUTE FUNCTION private.write_admin_audit_log();
DROP TRIGGER IF EXISTS audit_country_edits_changes ON public.country_edits;
CREATE TRIGGER audit_country_edits_changes AFTER INSERT OR UPDATE OR DELETE ON public.country_edits
FOR EACH ROW EXECUTE FUNCTION private.write_admin_audit_log();
DROP TRIGGER IF EXISTS audit_custom_areas_changes ON public.custom_areas;
CREATE TRIGGER audit_custom_areas_changes AFTER INSERT OR UPDATE OR DELETE ON public.custom_areas
FOR EACH ROW EXECUTE FUNCTION private.write_admin_audit_log();

DROP FUNCTION IF EXISTS public.is_map_editor();
DROP FUNCTION IF EXISTS public.current_app_role();
DROP FUNCTION IF EXISTS public.politland_is_admin();
DROP FUNCTION IF EXISTS public.create_profile_for_new_user();
DROP FUNCTION IF EXISTS public.write_admin_audit_log();
