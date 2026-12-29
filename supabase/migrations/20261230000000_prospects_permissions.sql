-- Lead Sheet in the portal: view for every staff role, edit by role for
-- admins and by per-person grant (public.user_permissions) for anyone else.
-- Role mapping lives in src/lib/auth/rbac.js; these rows make grants valid.
insert into public.permissions (id, description) values
  ('prospects.view', 'View the Lead Sheet (prospects) in the portal'),
  ('prospects.edit', 'Edit leads, log outreach and add Do Not Contact entries')
on conflict (id) do nothing;
