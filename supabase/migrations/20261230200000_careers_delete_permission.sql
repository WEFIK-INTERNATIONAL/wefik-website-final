-- Permanent deletion of applicants: admins by role, others by per-person grant.
insert into public.permissions (id, description) values
  ('careers.delete', 'Permanently delete job applicants and their resumes')
on conflict (id) do nothing;
