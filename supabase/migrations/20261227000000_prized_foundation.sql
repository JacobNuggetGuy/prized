begin;

-- Prized uses its own names so this migration does not change unrelated objects.
-- Run first in a separate Supabase demo project.
create schema prized_private;
revoke all on schema prized_private from public, anon, authenticated;
grant usage on schema prized_private to authenticated;
alter default privileges in schema prized_private revoke execute on functions from public;

create table public.prized_stores (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null check (length(trim(name)) between 1 and 120),
  time_zone text not null default 'America/New_York',
  enabled boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.prized_memberships (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.prized_stores(id),
  user_id uuid references auth.users(id) on delete set null,
  role text not null default 'member' check (role in ('member','trainer','leader','operator')),
  status text not null default 'invited' check (status in ('invited','active','inactive')),
  joined_at timestamptz,
  created_at timestamptz not null default now(),
  unique (store_id, id),
  unique (store_id, user_id),
  check (status <> 'active' or joined_at is not null)
);

create table public.prized_member_permissions (
  store_id uuid not null,
  member_id uuid not null,
  capability text not null check (capability in (
    'staff.manage','schedule.edit','schedule.publish','training.manage','requests.review',
    'infractions.read','infractions.issue','infractions.waive','medical.review','bounties.manage',
    'calendar.manage','resources.manage','wallet.manage'
  )),
  granted_by uuid,
  granted_at timestamptz not null default now(),
  primary key (member_id, capability),
  foreign key (store_id, member_id) references public.prized_memberships(store_id,id) on delete cascade,
  foreign key (store_id, granted_by) references public.prized_memberships(store_id,id)
);

create table public.prized_departments (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.prized_stores(id),
  name text not null,
  sort_order integer not null default 0,
  active boolean not null default true,
  unique (store_id,id), unique (store_id,name)
);

create table public.prized_positions (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null,
  department_id uuid not null,
  name text not null,
  aliases text[] not null default '{}',
  typical_min smallint check (typical_min >= 0),
  typical_max smallint check (typical_max >= 0),
  sort_order integer not null default 0,
  active boolean not null default true,
  provisional boolean not null default false,
  unique (store_id,id), unique (department_id,name),
  foreign key (store_id,department_id) references public.prized_departments(store_id,id),
  check (typical_min is null or typical_max is null or typical_min <= typical_max)
);

create table public.prized_catalog_items (
  id uuid primary key default gen_random_uuid(),
  store_id uuid references public.prized_stores(id),
  kind text not null check (kind in ('menu','sauce','catering')),
  category text not null,
  display_name text not null,
  availability text,
  source_url text check (source_url is null or source_url like 'https://%'),
  enabled boolean not null default true,
  added_at timestamptz not null default now()
);
create unique index prized_catalog_global_name on public.prized_catalog_items(kind,lower(display_name)) where store_id is null;
create unique index prized_catalog_store_name on public.prized_catalog_items(store_id,kind,lower(display_name)) where store_id is not null;

create table public.prized_profiles (
  member_id uuid primary key,
  store_id uuid not null,
  first_name text not null check (length(trim(first_name)) between 1 and 80),
  last_name text not null check (length(trim(last_name)) between 1 and 80),
  display_name text not null check (length(trim(display_name)) between 1 and 120),
  avatar_object_key text,
  bio text check (length(bio) <= 600),
  passions text[] not null default '{}' check (cardinality(passions) <= 16),
  department_id uuid,
  favorite_position_id uuid,
  favorite_menu_item text,
  favorite_sauce text,
  equipped_font text,
  equipped_theme text,
  show_in_directory boolean not null default true,
  updated_at timestamptz not null default now(),
  foreign key (store_id,member_id) references public.prized_memberships(store_id,id) on delete cascade,
  foreign key (store_id,department_id) references public.prized_departments(store_id,id),
  foreign key (store_id,favorite_position_id) references public.prized_positions(store_id,id)
);

create table public.prized_user_settings (
  store_id uuid not null,
  member_id uuid primary key,
  onboarding_completed_at timestamptz,
  appearance text not null default 'system' check (appearance in ('system','light','dark')),
  notifications_enabled boolean not null default true,
  updated_at timestamptz not null default now(),
  foreign key (store_id,member_id) references public.prized_memberships(store_id,id) on delete cascade
);

create table public.prized_access_requests (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.prized_stores(id),
  requester_user_id uuid not null references auth.users(id) on delete cascade,
  first_name text not null,
  last_name text not null,
  department_id uuid,
  request_kind text not null check (request_kind in ('join','leader')),
  status text not null default 'pending' check (status in ('pending','approved','declined','withdrawn')),
  reviewed_by uuid,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  foreign key (store_id,department_id) references public.prized_departments(store_id,id),
  foreign key (store_id,reviewed_by) references public.prized_memberships(store_id,id)
);

create table public.prized_sign_in_days (
  store_id uuid not null,
  member_id uuid not null,
  store_date date not null,
  recorded_at timestamptz not null default now(),
  primary key (member_id,store_date),
  foreign key (store_id,member_id) references public.prized_memberships(store_id,id) on delete cascade
);

create table public.prized_streak_badges (
  slug text primary key,
  label text not null,
  min_days integer not null unique check (min_days > 0)
);
insert into public.prized_streak_badges values
  ('bronze','Bronze',1),('silver','Silver',91),('gold','Gold',181),
  ('platinum','Platinum',271),('diamond','Diamond',361);

create table public.prized_shifts (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null,
  member_id uuid not null,
  department_id uuid,
  store_date date not null,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  status text not null default 'draft' check (status in ('draft','published','cancelled')),
  published_at timestamptz,
  published_by uuid,
  external_id text,
  unique (store_id,id), unique (store_id,external_id),
  check (ends_at > starts_at),
  check (status <> 'published' or published_at is not null),
  foreign key (store_id,member_id) references public.prized_memberships(store_id,id),
  foreign key (store_id,department_id) references public.prized_departments(store_id,id),
  foreign key (store_id,published_by) references public.prized_memberships(store_id,id)
);
create index prized_shifts_week on public.prized_shifts(store_id,store_date,starts_at);

create table public.prized_shift_assignments (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null,
  shift_id uuid not null,
  position_id uuid not null,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  assigned_by uuid,
  updated_at timestamptz not null default now(),
  unique (shift_id,starts_at),
  check (ends_at > starts_at),
  foreign key (store_id,shift_id) references public.prized_shifts(store_id,id) on delete cascade,
  foreign key (store_id,position_id) references public.prized_positions(store_id,id),
  foreign key (store_id,assigned_by) references public.prized_memberships(store_id,id)
);

create table public.prized_calendar_events (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.prized_stores(id),
  title text not null,
  description text,
  event_type text not null check (event_type in ('promotion','spirit_night','employee_event')),
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  all_day boolean not null default false,
  published boolean not null default false,
  external_id text,
  created_by uuid,
  unique (store_id,external_id),
  check (ends_at > starts_at),
  foreign key (store_id,created_by) references public.prized_memberships(store_id,id)
);
create index prized_calendar_window on public.prized_calendar_events(store_id,starts_at);

create table public.prized_resources (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.prized_stores(id),
  slug text not null,
  category text not null check (category in ('policy','form','about','integration')),
  title text not null,
  body text,
  url text check (url is null or url like 'https://%'),
  sort_order integer not null default 0,
  published boolean not null default false,
  updated_at timestamptz not null default now(),
  unique (store_id,slug),
  check (body is not null or url is not null)
);

create table public.prized_task_templates (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.prized_stores(id),
  department_id uuid,
  title text not null,
  instructions text,
  phase text not null check (phase in ('opening','mid_shift','closing','any')),
  sort_order integer not null default 0,
  active boolean not null default true,
  unique (store_id,id),
  foreign key (store_id,department_id) references public.prized_departments(store_id,id)
);

create table public.prized_tasks (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null,
  template_id uuid not null,
  work_date date not null,
  status text not null default 'open' check (status in ('open','completed','skipped')),
  completed_by uuid,
  completed_at timestamptz,
  unique (template_id,work_date),
  check (status <> 'completed' or (completed_by is not null and completed_at is not null)),
  foreign key (store_id,template_id) references public.prized_task_templates(store_id,id),
  foreign key (store_id,completed_by) references public.prized_memberships(store_id,id)
);

create table public.prized_requests (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null,
  member_id uuid not null,
  kind text not null check (kind in (
    'time_off','availability','meeting','call_off','swap','wage_change','uniform_order','pto_redemption','bark_box'
  )),
  details text not null check (length(trim(details)) between 1 and 2400),
  status text not null default 'pending' check (status in ('pending','reviewing','approved','declined','withdrawn','closed')),
  starts_at timestamptz,
  ends_at timestamptz,
  shift_id uuid,
  reviewed_by uuid,
  reviewed_at timestamptz,
  submitted_at timestamptz not null default now(),
  check (ends_at is null or starts_at is null or ends_at > starts_at),
  unique (store_id,id),
  foreign key (store_id,member_id) references public.prized_memberships(store_id,id),
  foreign key (store_id,shift_id) references public.prized_shifts(store_id,id),
  foreign key (store_id,reviewed_by) references public.prized_memberships(store_id,id)
);

create table public.prized_training_items (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.prized_stores(id),
  title text not null,
  instructions text,
  url text check (url is null or url like 'https://%'),
  department_id uuid,
  active boolean not null default true,
  sort_order integer not null default 0,
  unique (store_id,id),
  foreign key (store_id,department_id) references public.prized_departments(store_id,id)
);

create table public.prized_training_assignments (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null,
  member_id uuid not null,
  item_id uuid not null,
  assigned_by uuid,
  status text not null default 'assigned' check (status in ('assigned','in_progress','completed','cancelled')),
  due_at timestamptz,
  completed_at timestamptz,
  assigned_at timestamptz not null default now(),
  unique (store_id,id),
  unique (member_id,item_id),
  foreign key (store_id,member_id) references public.prized_memberships(store_id,id),
  foreign key (store_id,item_id) references public.prized_training_items(store_id,id),
  foreign key (store_id,assigned_by) references public.prized_memberships(store_id,id)
);

create table public.prized_training_ratings (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null,
  assignment_id uuid not null,
  reviewer_id uuid not null,
  score smallint not null check (score between 1 and 5),
  notes text,
  recorded_at timestamptz not null default now(),
  foreign key (store_id,assignment_id) references public.prized_training_assignments(store_id,id) on delete cascade,
  foreign key (store_id,reviewer_id) references public.prized_memberships(store_id,id)
);

create table public.prized_bounties (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.prized_stores(id),
  title text not null check (length(trim(title)) between 1 and 120),
  description text not null,
  points integer not null check (points >= 0),
  status text not null default 'draft' check (status in ('draft','open','claimed','submitted','completed','cancelled')),
  created_by uuid not null,
  claimed_by uuid,
  reviewed_by uuid,
  before_photo_key text,
  after_photo_key text,
  due_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  unique (store_id,id),
  foreign key (store_id,created_by) references public.prized_memberships(store_id,id),
  foreign key (store_id,claimed_by) references public.prized_memberships(store_id,id),
  foreign key (store_id,reviewed_by) references public.prized_memberships(store_id,id)
);

create table public.prized_shop_items (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.prized_stores(id),
  sku text not null,
  label text not null,
  description text,
  kind text not null check (kind in ('profile_tag','font','theme','playlist_slot')),
  style_key text,
  price integer not null check (price >= 0),
  active boolean not null default true,
  sort_order integer not null default 0,
  unique (store_id,id), unique (store_id,sku)
);

create table public.prized_wallets (
  store_id uuid not null,
  member_id uuid primary key,
  balance integer not null default 0 check (balance >= 0),
  updated_at timestamptz not null default now(),
  foreign key (store_id,member_id) references public.prized_memberships(store_id,id)
);

create table public.prized_moolah_entries (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null,
  member_id uuid not null,
  operation_id uuid not null,
  amount integer not null check (amount <> 0),
  kind text not null check (kind in ('adjustment','bounty','shout_out_sent','shout_out_received','redemption','refund')),
  created_at timestamptz not null default now(),
  foreign key (store_id,member_id) references public.prized_memberships(store_id,id),
  unique (member_id,operation_id)
);
create index prized_wallet_history on public.prized_moolah_entries(member_id,created_at desc);

create table public.prized_redemptions (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null,
  member_id uuid not null,
  shop_item_id uuid not null,
  request_id uuid not null,
  price_paid integer not null check (price_paid >= 0),
  status text not null default 'redeemed' check (status in ('redeemed','refunded')),
  redeemed_at timestamptz not null default now(),
  unique (member_id,request_id),
  foreign key (store_id,member_id) references public.prized_memberships(store_id,id),
  foreign key (store_id,shop_item_id) references public.prized_shop_items(store_id,id)
);

create table public.prized_profile_tracks (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null,
  member_id uuid not null,
  title text not null,
  artist text,
  url text not null check (url like 'https://%'),
  sort_order integer not null default 0,
  visible boolean not null default true,
  foreign key (store_id,member_id) references public.prized_memberships(store_id,id) on delete cascade,
  unique (store_id,id)
);

create table public.prized_feed_posts (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.prized_stores(id),
  author_id uuid not null,
  kind text not null check (kind in ('announcement','post','shout_out','bounty','song')),
  title text not null check (length(trim(title)) between 1 and 140),
  body text not null check (length(body) <= 2400),
  recipient_id uuid,
  bounty_id uuid,
  track_id uuid,
  moolah integer not null default 0 check (moolah >= 0),
  publication text not null default 'draft' check (publication in ('draft','published','hidden')),
  request_id uuid,
  created_at timestamptz not null default now(),
  unique (store_id,id), unique (author_id,request_id),
  check (moolah = 0 or kind = 'shout_out'),
  check (kind <> 'shout_out' or (recipient_id is not null and recipient_id <> author_id)),
  check (kind <> 'bounty' or bounty_id is not null),
  check (kind <> 'song' or track_id is not null),
  foreign key (store_id,author_id) references public.prized_memberships(store_id,id),
  foreign key (store_id,recipient_id) references public.prized_memberships(store_id,id),
  foreign key (store_id,bounty_id) references public.prized_bounties(store_id,id),
  foreign key (store_id,track_id) references public.prized_profile_tracks(store_id,id)
);
create index prized_feed_page on public.prized_feed_posts(store_id,created_at desc,id);

create table public.prized_feed_reactions (
  store_id uuid not null,
  post_id uuid not null,
  member_id uuid not null,
  created_at timestamptz not null default now(),
  primary key (post_id,member_id),
  foreign key (store_id,post_id) references public.prized_feed_posts(store_id,id) on delete cascade,
  foreign key (store_id,member_id) references public.prized_memberships(store_id,id)
);

create table public.prized_infraction_rules (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.prized_stores(id),
  label text not null,
  points integer not null check (points > 0),
  active boolean not null default false,
  effective_from date,
  unique (store_id,id)
);

create table public.prized_infractions (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null,
  member_id uuid not null,
  rule_id uuid not null,
  points_at_issue integer not null check (points_at_issue > 0),
  reason text not null,
  occurred_at timestamptz not null,
  issued_by uuid not null,
  issued_at timestamptz not null default now(),
  status text not null default 'issued' check (status in ('issued','waiver_pending','waived')),
  waived_by uuid,
  waived_at timestamptz,
  waiver_reason text,
  unique (store_id,id),
  check (status <> 'waived' or (waived_by is not null and waived_at is not null and waiver_reason is not null)),
  foreign key (store_id,member_id) references public.prized_memberships(store_id,id),
  foreign key (store_id,rule_id) references public.prized_infraction_rules(store_id,id),
  foreign key (store_id,issued_by) references public.prized_memberships(store_id,id),
  foreign key (store_id,waived_by) references public.prized_memberships(store_id,id)
);
create index prized_infractions_recent on public.prized_infractions(member_id,occurred_at desc);

create table public.prized_medical_requests (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null,
  member_id uuid not null,
  infraction_id uuid,
  document_object_key text,
  status text not null default 'pending' check (status in ('pending','reviewing','accepted','declined','withdrawn')),
  submitted_at timestamptz not null default now(),
  reviewed_by uuid,
  reviewed_at timestamptz,
  delete_after timestamptz,
  foreign key (store_id,member_id) references public.prized_memberships(store_id,id),
  foreign key (store_id,infraction_id) references public.prized_infractions(store_id,id),
  foreign key (store_id,reviewed_by) references public.prized_memberships(store_id,id)
);

create table public.prized_audit_events (
  id bigint generated always as identity primary key,
  store_id uuid not null references public.prized_stores(id),
  actor_id uuid,
  action text not null,
  entity_type text not null,
  entity_id uuid not null,
  created_at timestamptz not null default now(),
  foreign key (store_id,actor_id) references public.prized_memberships(store_id,id)
);

create function prized_private.verified_identity() returns boolean
language sql stable set search_path = ''
as $$
  select auth.uid() is not null and (auth.jwt()->>'is_anonymous') = 'false'
$$;

create function prized_private.current_member(p_store uuid) returns uuid
language sql stable security definer set search_path = ''
as $$
  select m.id from public.prized_memberships m join public.prized_stores s on s.id = m.store_id
  where prized_private.verified_identity() and m.user_id = (select auth.uid())
    and m.store_id = p_store and m.status = 'active' and s.enabled
$$;

create function prized_private.has_capability(p_store uuid,p_capability text) returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.prized_member_permissions p
    where p.store_id = p_store and p.member_id = prized_private.current_member(p_store)
      and p.capability = p_capability
  )
$$;

create function prized_private.visible_team_member(p_store uuid,p_member uuid) returns boolean
language sql stable security definer set search_path = ''
as $$
  select prized_private.current_member(p_store) is not null and exists (
    select 1 from public.prized_memberships m
      where m.store_id = p_store and m.id = p_member and m.status = 'active'
  )
$$;

grant execute on function prized_private.verified_identity(), prized_private.current_member(uuid),
  prized_private.has_capability(uuid,text), prized_private.visible_team_member(uuid,uuid) to authenticated;

do $$
declare t text;
begin
  foreach t in array array[
    'stores','memberships','member_permissions','departments','positions','catalog_items','profiles','user_settings',
    'access_requests','sign_in_days','streak_badges','shifts','shift_assignments','calendar_events','resources',
    'task_templates','tasks','requests','training_items','training_assignments','training_ratings','bounties',
    'shop_items','wallets','moolah_entries','redemptions','profile_tracks','feed_posts','feed_reactions',
    'infraction_rules','infractions','medical_requests','audit_events'
  ] loop
    execute format('alter table public.%I enable row level security', 'prized_' || t);
    execute format('revoke all on table public.%I from public, anon, authenticated', 'prized_' || t);
    execute format('grant select on table public.%I to authenticated', 'prized_' || t);
  end loop;
  foreach t in array array['departments','positions','task_templates','tasks'] loop
    execute format(
      'create policy member_read on public.%I for select to authenticated using (prized_private.current_member(store_id) is not null)',
      'prized_' || t
    );
  end loop;
end $$;

create policy store_read on public.prized_stores for select to authenticated
  using (prized_private.current_member(id) is not null);
create policy membership_read on public.prized_memberships for select to authenticated
  using ((prized_private.verified_identity() and user_id = (select auth.uid()))
    or prized_private.has_capability(store_id,'staff.manage'));
create policy permission_read on public.prized_member_permissions for select to authenticated
  using (member_id = prized_private.current_member(store_id) or prized_private.has_capability(store_id,'staff.manage'));
create policy catalog_read on public.prized_catalog_items for select to authenticated
  using (enabled and (store_id is null or prized_private.current_member(store_id) is not null));
create policy badge_read on public.prized_streak_badges for select to authenticated using (true);
create policy profile_read on public.prized_profiles for select to authenticated
  using (member_id = prized_private.current_member(store_id)
    or (show_in_directory and prized_private.visible_team_member(store_id,member_id))
    or prized_private.has_capability(store_id,'staff.manage'));
create policy settings_read on public.prized_user_settings for select to authenticated
  using (member_id = prized_private.current_member(store_id));
create policy access_request_read on public.prized_access_requests for select to authenticated
  using ((prized_private.verified_identity() and requester_user_id = (select auth.uid()))
    or prized_private.has_capability(store_id,'staff.manage'));
create policy streak_read on public.prized_sign_in_days for select to authenticated
  using (member_id = prized_private.current_member(store_id));
create policy shift_read on public.prized_shifts for select to authenticated
  using ((status = 'published' and prized_private.current_member(store_id) is not null)
    or prized_private.has_capability(store_id,'schedule.edit')
    or prized_private.has_capability(store_id,'schedule.publish'));
create policy shift_assignment_read on public.prized_shift_assignments for select to authenticated
  using (exists (select 1 from public.prized_shifts s where s.id = shift_id));
create policy calendar_event_read on public.prized_calendar_events for select to authenticated
  using ((published and prized_private.current_member(store_id) is not null)
    or prized_private.has_capability(store_id,'calendar.manage'));
create policy resource_read on public.prized_resources for select to authenticated
  using ((published and prized_private.current_member(store_id) is not null)
    or prized_private.has_capability(store_id,'resources.manage'));
create policy request_read on public.prized_requests for select to authenticated
  using (member_id = prized_private.current_member(store_id) or prized_private.has_capability(store_id,'requests.review'));
create policy training_item_read on public.prized_training_items for select to authenticated
  using (prized_private.has_capability(store_id,'training.manage')
    or exists (select 1 from public.prized_training_assignments a
      where a.item_id = prized_training_items.id and a.member_id = prized_private.current_member(a.store_id)));
create policy assignment_read on public.prized_training_assignments for select to authenticated
  using (member_id = prized_private.current_member(store_id) or prized_private.has_capability(store_id,'training.manage'));
create policy rating_read on public.prized_training_ratings for select to authenticated
  using (prized_private.has_capability(store_id,'training.manage'));
create policy bounty_read on public.prized_bounties for select to authenticated
  using ((status <> 'draft' and prized_private.current_member(store_id) is not null)
    or prized_private.has_capability(store_id,'bounties.manage'));
create policy shop_read on public.prized_shop_items for select to authenticated
  using ((active and prized_private.current_member(store_id) is not null)
    or prized_private.has_capability(store_id,'wallet.manage'));
create policy wallet_read on public.prized_wallets for select to authenticated
  using (member_id = prized_private.current_member(store_id) or prized_private.has_capability(store_id,'wallet.manage'));
create policy ledger_read on public.prized_moolah_entries for select to authenticated
  using (member_id = prized_private.current_member(store_id) or prized_private.has_capability(store_id,'wallet.manage'));
create policy receipt_read on public.prized_redemptions for select to authenticated
  using (member_id = prized_private.current_member(store_id) or prized_private.has_capability(store_id,'wallet.manage'));
create policy track_read on public.prized_profile_tracks for select to authenticated
  using (member_id = prized_private.current_member(store_id)
    or (visible and prized_private.visible_team_member(store_id,member_id)));
create policy feed_read on public.prized_feed_posts for select to authenticated
  using ((publication = 'published' and prized_private.current_member(store_id) is not null)
    or (publication = 'draft' and author_id = prized_private.current_member(store_id)));
create policy reaction_read on public.prized_feed_reactions for select to authenticated
  using (exists (select 1 from public.prized_feed_posts p where p.id = post_id and p.publication = 'published'));
create policy infraction_rule_read on public.prized_infraction_rules for select to authenticated
  using ((active and prized_private.current_member(store_id) is not null)
    or prized_private.has_capability(store_id,'infractions.read'));
create policy infraction_read on public.prized_infractions for select to authenticated
  using (member_id = prized_private.current_member(store_id) or prized_private.has_capability(store_id,'infractions.read'));
create policy medical_read on public.prized_medical_requests for select to authenticated
  using (member_id = prized_private.current_member(store_id) or prized_private.has_capability(store_id,'medical.review'));
create policy audit_read on public.prized_audit_events for select to authenticated
  using (prized_private.has_capability(store_id,'staff.manage'));

-- A schedule block must fit its parent shift. Lock the parent to also serialize concurrent edits.
create function prized_private.check_assignment() returns trigger language plpgsql
set search_path = '' as $$
declare shift_start timestamptz; shift_end timestamptz;
begin
  select starts_at, ends_at into shift_start, shift_end from public.prized_shifts
  where id = new.shift_id and store_id = new.store_id for update;
  if not found or new.starts_at < shift_start or new.ends_at > shift_end then
    raise exception 'Position assignment must fit within its shift';
  end if;
  if exists (select 1 from public.prized_shift_assignments a
    where a.shift_id = new.shift_id and a.id <> new.id
      and a.starts_at < new.ends_at and a.ends_at > new.starts_at) then
    raise exception 'Position assignments for a shift cannot overlap';
  end if;
  return new;
end $$;

create trigger prized_assignment_bounds before insert or update on public.prized_shift_assignments
  for each row execute function prized_private.check_assignment();

create function prized_private.check_shift_resize() returns trigger language plpgsql
set search_path = '' as $$
begin
  if exists (select 1 from public.prized_shift_assignments a where a.shift_id = old.id
    and (a.starts_at < new.starts_at or a.ends_at > new.ends_at)) then
    raise exception 'Adjust position assignments before shortening the shift';
  end if;
  return new;
end $$;

create trigger prized_shift_bounds before update of starts_at,ends_at on public.prized_shifts
  for each row execute function prized_private.check_shift_resize();

-- Wallet writes are transactional. The app never writes balances or ledger rows directly.
create function public.prized_publish_shout_out(
  p_store uuid, p_recipient uuid, p_body text, p_amount integer, p_request_id uuid
) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  sender uuid := prized_private.current_member(p_store);
  message text := trim(coalesce(p_body,''));
  post_id uuid;
  existing public.prized_feed_posts%rowtype;
begin
  if sender is null or p_recipient is null or sender = p_recipient or p_request_id is null
    or p_amount is null or p_amount < 0 or length(message) not between 1 and 320 then
    raise exception 'Invalid shout-out';
  end if;
  if not exists (select 1 from public.prized_memberships where id = p_recipient
    and store_id = p_store and status = 'active') then
    raise exception 'Recipient is unavailable';
  end if;
  insert into public.prized_feed_posts (
    store_id,author_id,kind,title,body,recipient_id,moolah,publication,request_id
  ) values (p_store,sender,'shout_out','Shout-out',message,p_recipient,p_amount,'published',p_request_id)
  on conflict (author_id,request_id) do nothing returning id into post_id;
  if post_id is null then
    select * into existing from public.prized_feed_posts
    where author_id = sender and request_id = p_request_id;
    if existing.kind <> 'shout_out' or existing.recipient_id is distinct from p_recipient
      or existing.body <> message or existing.moolah <> p_amount then
      raise exception 'Request ID is already in use';
    end if;
    return existing.id;
  end if;
  if p_amount > 0 then
    perform member_id from public.prized_wallets
      where store_id = p_store and member_id in (sender,p_recipient) order by member_id for update;
    if (select count(*) from public.prized_wallets
        where store_id = p_store and member_id in (sender,p_recipient)) <> 2 then
      raise exception 'Both participants need a wallet';
    end if;
    update public.prized_wallets set balance = balance - p_amount, updated_at = now()
      where store_id = p_store and member_id = sender and balance >= p_amount;
    if not found then raise exception 'Insufficient Moolah'; end if;
    update public.prized_wallets set balance = balance + p_amount, updated_at = now()
      where store_id = p_store and member_id = p_recipient;
    insert into public.prized_moolah_entries(store_id,member_id,operation_id,amount,kind)
      values (p_store,sender,post_id,-p_amount,'shout_out_sent'),
        (p_store,p_recipient,post_id,p_amount,'shout_out_received');
  end if;
  return post_id;
end $$;

create function public.prized_redeem_item(p_store uuid,p_item uuid,p_request_id uuid) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  member uuid := prized_private.current_member(p_store);
  item public.prized_shop_items%rowtype;
  receipt public.prized_redemptions%rowtype;
  new_receipt_id uuid;
begin
  if member is null or p_item is null or p_request_id is null then raise exception 'Invalid redemption'; end if;
  perform 1 from public.prized_wallets where store_id = p_store and member_id = member for update;
  if not found then raise exception 'Wallet is unavailable'; end if;
  select * into receipt from public.prized_redemptions where member_id = member and request_id = p_request_id;
  if found then
    if receipt.shop_item_id <> p_item then raise exception 'Request ID is already in use'; end if;
    return receipt.id;
  end if;
  select * into item from public.prized_shop_items where store_id = p_store and id = p_item and active;
  if not found then raise exception 'Shop item is unavailable'; end if;
  if item.kind <> 'playlist_slot' and exists (select 1 from public.prized_redemptions
        where member_id = member and shop_item_id = p_item and status = 'redeemed') then
    raise exception 'Item is already owned';
  end if;
  update public.prized_wallets set balance = balance - item.price,updated_at = now()
    where member_id = member and balance >= item.price;
  if not found then raise exception 'Insufficient Moolah'; end if;
  insert into public.prized_redemptions(store_id,member_id,shop_item_id,request_id,price_paid)
    values (p_store,member,p_item,p_request_id,item.price) returning id into new_receipt_id;
  if item.price > 0 then
    insert into public.prized_moolah_entries(store_id,member_id,operation_id,amount,kind)
      values (p_store,member,new_receipt_id,-item.price,'redemption');
  end if;
  return new_receipt_id;
end $$;

revoke all on function public.prized_publish_shout_out(uuid,uuid,text,integer,uuid),
  public.prized_redeem_item(uuid,uuid,uuid) from public, anon, authenticated;
grant execute on function public.prized_publish_shout_out(uuid,uuid,text,integer,uuid),
  public.prized_redeem_item(uuid,uuid,uuid) to authenticated;

-- Demo tables live in a schema that PostgREST does not expose. No demo row is
-- an employee membership, even when someone turns on the sample leader view.
create table prized_private.demo_catalog (
  id boolean primary key default true check (id),
  fixtures jsonb not null check (jsonb_typeof(fixtures) = 'object')
);

create table prized_private.demo_sessions (
  owner_id uuid primary key references auth.users(id) on delete cascade,
  active boolean not null default true,
  appearance text not null default 'system' check (appearance in ('system','light','dark')),
  leader_preview boolean not null default false,
  training_completed boolean not null default false,
  updated_at timestamptz not null default now()
);

create table prized_private.demo_tasks (
  owner_id uuid not null references prized_private.demo_sessions(owner_id) on delete cascade,
  task_key text not null,
  done boolean not null,
  primary key (owner_id,task_key)
);

create table prized_private.demo_claims (
  owner_id uuid not null references prized_private.demo_sessions(owner_id) on delete cascade,
  title text not null,
  claimed_at timestamptz not null default now(),
  primary key (owner_id,title)
);

create table prized_private.demo_receipts (
  owner_id uuid not null references prized_private.demo_sessions(owner_id) on delete cascade,
  title text not null,
  price_paid int not null check (price_paid >= 0),
  purchased_at timestamptz not null default now(),
  primary key (owner_id,title)
);

create table prized_private.demo_requests (
  owner_id uuid not null references prized_private.demo_sessions(owner_id) on delete cascade,
  id uuid not null,
  kind text not null check (kind in ('time-off','availability','meeting','call-off','shout-out','post','swap')),
  details text not null check (length(trim(details)) between 1 and 320),
  created_at timestamptz not null default now(),
  primary key (owner_id,id)
);

create table prized_private.demo_reactions (
  owner_id uuid not null references prized_private.demo_sessions(owner_id) on delete cascade,
  post_id text not null,
  primary key (owner_id,post_id)
);

create function prized_private.demo_identity() returns uuid
language plpgsql stable set search_path = '' as $$
declare owner uuid := auth.uid();
begin
  if owner is null or coalesce(auth.jwt()->>'is_anonymous','false') <> 'true' then
    raise exception 'A demo session is required' using errcode = '42501';
  end if;
  return owner;
end $$;

create function prized_private.demo_snapshot(p_owner uuid) returns jsonb
language sql stable set search_path = '' as $$
  select jsonb_build_object(
    'catalog', c.fixtures,
    'active', coalesce(s.active,false),
    'activity', jsonb_build_object(
      'appearance',coalesce(s.appearance,'system'),
      'leader',coalesce(s.leader_preview,false),
      'training',coalesce(s.training_completed,false),
      'tasks', (c.fixtures->'initialTasks') ||
        coalesce((select jsonb_object_agg(t.task_key,t.done)
          from prized_private.demo_tasks t where t.owner_id = p_owner),'{}'::jsonb),
      'claimed',coalesce((select jsonb_agg(b.title order by b.claimed_at,b.title)
          from prized_private.demo_claims b where b.owner_id = p_owner),'[]'::jsonb),
      'purchases',coalesce((select jsonb_agg(r.title order by r.purchased_at,r.title)
          from prized_private.demo_receipts r where r.owner_id = p_owner),'[]'::jsonb),
      'balance', (c.fixtures->>'openingBalance')::integer -
        coalesce((select sum(r.price_paid) from prized_private.demo_receipts r where r.owner_id = p_owner),0),
      'requests',coalesce((select jsonb_agg(jsonb_build_object('id',r.id,'kind',r.kind,'details',r.details)
          order by r.created_at,r.id) from prized_private.demo_requests r where r.owner_id = p_owner),'[]'::jsonb),
      'likes',coalesce((select jsonb_agg(r.post_id order by r.post_id)
          from prized_private.demo_reactions r where r.owner_id = p_owner),'[]'::jsonb)
    )
  )
  from prized_private.demo_catalog c
  left join prized_private.demo_sessions s on s.owner_id = p_owner
  where c.id
$$;

create function public.prized_demo_load() returns jsonb language sql stable security definer set search_path = '' as $$
  select prized_private.demo_snapshot(prized_private.demo_identity())
$$;

create function public.prized_demo_open() returns jsonb language plpgsql security definer set search_path = '' as $$
declare owner uuid := prized_private.demo_identity();
begin
  insert into prized_private.demo_sessions(owner_id) values (owner)
    on conflict (owner_id) do update set active = true,updated_at = now();
  return prized_private.demo_snapshot(owner);
end $$;

create function public.prized_demo_reset() returns jsonb language plpgsql security definer set search_path = '' as $$
declare owner uuid := prized_private.demo_identity();
begin
  delete from prized_private.demo_sessions where owner_id = owner;
  return prized_private.demo_snapshot(owner);
end $$;

create function public.prized_demo_apply(p_action jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  owner uuid := prized_private.demo_identity();
  fixtures jsonb;
  action_kind text := p_action->>'type';
  target text := p_action->>'key';
  value text := p_action->>'value';
  state boolean;
  price int;
  opening_balance int;
  entry_id uuid;
  entry_details text;
begin
  if p_action is null or jsonb_typeof(p_action) <> 'object' then raise exception 'Invalid demo action'; end if;
  perform 1 from prized_private.demo_sessions where owner_id = owner and active for update;
  if not found then raise exception 'Open the demo before changing it'; end if;
  select c.fixtures into strict fixtures from prized_private.demo_catalog c where c.id;
  case action_kind
    when 'task' then
      if not coalesce((fixtures->'taskKeys') ? target,false) or value not in ('true','false') or value is null then
        raise exception 'Unknown demo task';
      end if;
      insert into prized_private.demo_tasks(owner_id,task_key,done) values (owner,target,value::boolean)
        on conflict (owner_id,task_key) do update set done = excluded.done;
    when 'claim' then
      if not exists (select 1 from jsonb_array_elements(fixtures->'bounties') b where b->>'title' = target) then
        raise exception 'Unknown demo bounty';
      end if;
      insert into prized_private.demo_claims(owner_id,title) values (owner,target) on conflict do nothing;
    when 'purchase' then
      select (r->>'value')::int into price from jsonb_array_elements(fixtures->'rewards') r
        where r->>'title' = target;
      if not found then raise exception 'Unknown demo reward'; end if;
      if not exists (select 1 from prized_private.demo_receipts where owner_id = owner and title = target) then
        opening_balance := (fixtures->>'openingBalance')::integer;
        if opening_balance - coalesce((select sum(price_paid) from prized_private.demo_receipts
            where owner_id = owner),0) < price then
          raise exception 'Insufficient demo Moolah';
        end if;
        insert into prized_private.demo_receipts(owner_id,title,price_paid) values (owner,target,price);
      end if;
    when 'request' then
      entry_id := (p_action->>'id')::uuid;
      entry_details := trim(coalesce(p_action->>'details',''));
      if entry_id is null then raise exception 'Missing demo request ID'; end if;
      insert into prized_private.demo_requests(owner_id,id,kind,details) values (owner,entry_id,value,entry_details)
        on conflict (owner_id,id) do nothing;
      if not exists (select 1 from prized_private.demo_requests r
        where r.owner_id = owner and r.id = entry_id and r.kind = value and r.details = entry_details) then
        raise exception 'Request ID is already in use';
      end if;
    when 'reaction' then
      if value not in ('true','false') or value is null or not (
        exists (select 1 from jsonb_array_elements(fixtures->'posts') post where post->>'id' = target)
        or exists (select 1 from prized_private.demo_requests r where r.owner_id = owner
          and r.id::text = target and r.kind in ('post','shout-out'))
      ) then raise exception 'Unknown demo post'; end if;
      if value = 'true' then
        insert into prized_private.demo_reactions(owner_id,post_id) values (owner,target) on conflict do nothing;
      else
        delete from prized_private.demo_reactions where owner_id = owner and post_id = target;
      end if;
    when 'training' then
      update prized_private.demo_sessions set training_completed = true where owner_id = owner;
    when 'leader' then
      if value not in ('true','false') or value is null then raise exception 'Invalid demo preview state'; end if;
      state := value::boolean;
      update prized_private.demo_sessions set leader_preview = state where owner_id = owner;
    when 'appearance' then
      update prized_private.demo_sessions set appearance = value where owner_id = owner;
    else raise exception 'Unknown demo action';
  end case;
  update prized_private.demo_sessions set updated_at = now() where owner_id = owner;
  return prized_private.demo_snapshot(owner);
end $$;

revoke all on function public.prized_demo_load(), public.prized_demo_open(),
  public.prized_demo_reset(), public.prized_demo_apply(jsonb) from public, anon, authenticated;
grant execute on function public.prized_demo_load(), public.prized_demo_open(),
  public.prized_demo_reset(), public.prized_demo_apply(jsonb) to authenticated;

-- Private media buckets are ready for approved server-side uploads. An object
-- becomes readable only through an authorized, published application record.
insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types) values
  ('prized-avatars','prized-avatars',false,5242880,array['image/jpeg','image/png','image/webp']),
  ('prized-bounty-media','prized-bounty-media',false,10485760,array['image/jpeg','image/png','image/webp']),
  ('prized-medical-documents','prized-medical-documents',false,10485760,array['application/pdf','image/jpeg','image/png']);

create policy "Prized avatar through visible profile" on storage.objects for select to authenticated
  using (bucket_id = 'prized-avatars' and exists (
    select 1 from public.prized_profiles p where p.avatar_object_key = storage.objects.name
      and split_part(storage.objects.name,'/',1) = p.store_id::text
  ));
create policy "Prized photo through visible bounty" on storage.objects for select to authenticated
  using (bucket_id = 'prized-bounty-media' and exists (
    select 1 from public.prized_bounties b
    where storage.objects.name in (b.before_photo_key,b.after_photo_key)
      and split_part(storage.objects.name,'/',1) = b.store_id::text
  ));
create policy "Prized document through medical request" on storage.objects for select to authenticated
  using (bucket_id = 'prized-medical-documents' and exists (
    select 1 from public.prized_medical_requests r where r.document_object_key = storage.objects.name
      and split_part(storage.objects.name,'/',1) = r.store_id::text
  ));

-- The production shell ships disabled. Enabling it and adding real staff are
-- separate, owner-approved operations. The demo does not require a store row.
insert into public.prized_stores (slug,name,enabled) values ('waterfront','Waterfront',false);

insert into public.prized_departments(store_id,name,sort_order)
select s.id,d.name,d.sort_order from public.prized_stores s
cross join (values ('Front of House',10),('Back of House',20),('Leadership',30)) d(name,sort_order)
where s.slug = 'waterfront';

insert into public.prized_positions(store_id,department_id,name,typical_min,typical_max,sort_order,provisional)
select d.store_id,d.id,p.name,p.min_staff,p.max_staff,p.sort_order,p.provisional
from public.prized_departments d join public.prized_stores s on s.id = d.store_id
join (values
  ('Front of House','Register',1,2,10,false),
  ('Front of House','Mobile/Drinks',1,1,20,false),
  ('Front of House','Runner',1,null,30,false),
  ('Front of House','Drive-Thru Bagging',1,2,40,false),
  ('Front of House','Third-Party/Mobile/Carryout Bagging',1,2,50,false),
  ('Front of House','Expo',1,2,60,false),
  ('Front of House','Drive-Thru Drinks',1,1,70,false),
  ('Front of House','Desserts',1,2,80,false),
  ('Front of House','Dining Room',1,1,90,false),
  ('Front of House','Breaker/Stocker',null,null,100,false),
  ('Front of House','Extra',null,null,110,false),
  ('Back of House','Grill',null,null,10,true),
  ('Back of House','Fry Station',null,null,20,true),
  ('Back of House','Plating',null,null,30,true),
  ('Back of House','Prep/Prep Cook',null,null,40,true),
  ('Back of House','Dish/Wash Up',null,null,50,true)
) p(department,name,min_staff,max_staff,sort_order,provisional) on p.department = d.name
where s.slug = 'waterfront';

insert into public.prized_resources(store_id,slug,category,title,url,sort_order)
select s.id,r.slug,'policy',r.title,r.url,r.sort_order from public.prized_stores s
cross join (values
  ('four-aces','4 Aces','https://cfawaterfront.my.canva.site/cfa-website/#page-3',10),
  ('appearance','Appearance and Apparel Standards','https://cfawaterfront.my.canva.site/cfa-website/#page-8',20),
  ('faqs','FAQs','https://docs.google.com/document/d/1gtXQMD8wZgppJPo8USQNjDwaIT7AUeOpXtpSjNe4RTg/edit',30),
  ('employee-docs','Employee Documents','https://docs.google.com/document/d/19t_4ozRrYmOV481Q93-8076NJNkRX2lRhbjQO3O1heA/edit',40)
) r(slug,title,url,sort_order)
where s.slug = 'waterfront';

-- Source: official Chick-fil-A national menu, December 2026.
insert into public.prized_catalog_items(kind,category,display_name,availability,source_url) values
  ('menu','Breakfast','Chick-fil-A® Chicken Biscuit','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/breakfast'),
  ('menu','Breakfast','Spicy Chicken Biscuit','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/breakfast'),
  ('menu','Breakfast','Chick-fil-A Chick-n-Minis®','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/breakfast'),
  ('menu','Breakfast','Egg White Grill','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/breakfast'),
  ('menu','Breakfast','Hash Brown Scramble Burrito','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/breakfast'),
  ('menu','Breakfast','Hash Brown Scramble Bowl','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/breakfast'),
  ('menu','Breakfast','Chicken, Egg & Cheese Biscuit','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/breakfast'),
  ('menu','Breakfast','Bacon, Egg & Cheese Biscuit','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/breakfast'),
  ('menu','Breakfast','Sausage, Egg & Cheese Biscuit','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/breakfast'),
  ('menu','Breakfast','Chicken, Egg & Cheese Muffin','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/breakfast'),
  ('menu','Breakfast','Bacon, Egg & Cheese Muffin','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/breakfast'),
  ('menu','Breakfast','Sausage, Egg & Cheese Muffin','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/breakfast'),
  ('menu','Breakfast','Hash Browns','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/breakfast'),
  ('menu','Entrées','Chick-fil-A® Chicken Sandwich','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/entrees'),
  ('menu','Entrées','Spicy Deluxe Sandwich','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/entrees'),
  ('menu','Entrées','Spicy Chicken Sandwich','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/entrees'),
  ('menu','Entrées','Chick-fil-A® Nuggets','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/entrees'),
  ('menu','Entrées','Grilled Nuggets','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/entrees'),
  ('menu','Entrées','Chick-fil-A® Deluxe Sandwich','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/entrees'),
  ('menu','Entrées','Chick-fil-A Cool Wrap®','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/entrees'),
  ('menu','Entrées','Chick-fil-A Chick-n-Strips®','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/entrees'),
  ('menu','Entrées','Grilled Chicken Sandwich','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/entrees'),
  ('menu','Entrées','Chick-fil-A® Grilled Chicken Club Sandwich','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/entrees'),
  ('menu','Salads','Cobb Salad','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/salads'),
  ('menu','Salads','Spicy Southwest Salad','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/salads'),
  ('menu','Salads','Market Salad','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/salads'),
  ('menu','Sides','Chicken Tortilla Soup','Seasonal, listed on national site','https://www.chick-fil-a.com/menu/sides'),
  ('menu','Sides','Chick-fil-A Waffle Potato Fries®','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/sides'),
  ('menu','Sides','Fruit Cup','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/sides'),
  ('menu','Sides','Side Salad','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/sides'),
  ('menu','Sides','Mac & Cheese','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/sides'),
  ('menu','Sides','Chicken Noodle Soup','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/sides'),
  ('menu','Sides','Original Flavor Waffle Potato Chips','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/sides'),
  ('menu','Sides','Chick-fil-A® Sauce Flavored Waffle Potato Chips','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/sides'),
  ('menu','Sides','Buddy Fruits® Apple Sauce','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/sides'),
  ('menu','Sides','Kale Crunch Side','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/sides'),
  ('menu','Sides','Berry Parfait','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/sides'),
  ('menu','Kid’s meals','5 Ct Nuggets Kid’s Meal','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/kidsmeals'),
  ('menu','Kid’s meals','2 Ct Chick-n-Strips® Kid’s Meal','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/kidsmeals'),
  ('menu','Kid’s meals','5 Ct Grilled Nuggets Kid’s Meal','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/kidsmeals'),
  ('menu','Kid’s meals','Mac & Cheese Kid’s Meal','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/kidsmeals'),
  ('menu','Family style meals','Chick-fil-A Chick-n-Strips® Family Style Meal','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/family-style-meals'),
  ('menu','Family style meals','Chick-fil-A® Nuggets Family Style Meal','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/family-style-meals'),
  ('menu','Family style meals','Grilled Nuggets Family Style Meal','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/family-style-meals'),
  ('menu','Treats','Peppermint Chip Milkshake','Seasonal, participating locations','https://www.chick-fil-a.com/menu/treats'),
  ('menu','Treats','Pineapple Dragonfruit Frosted Lemonade','Seasonal, listed on national site','https://www.chick-fil-a.com/menu/treats'),
  ('menu','Treats','Frosted Lemonade','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/treats'),
  ('menu','Treats','Vanilla Milkshake','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/treats'),
  ('menu','Treats','Cookies & Cream Milkshake','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/treats'),
  ('menu','Treats','Chocolate Milkshake','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/treats'),
  ('menu','Treats','Strawberry Milkshake','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/treats'),
  ('menu','Treats','Chick-fil-A® Icedream® Cup','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/treats'),
  ('menu','Treats','Chick-fil-A® Icedream® Cone','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/treats'),
  ('menu','Treats','Chocolate Chunk Cookie','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/treats'),
  ('menu','Treats','Chocolate Fudge Brownie','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/treats'),
  ('menu','Beverages','Chick-fil-A® Lemonade','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/beverages'),
  ('menu','Beverages','Chick-fil-A® Diet Lemonade','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/beverages'),
  ('menu','Beverages','Sunjoy® (1/2 Sweet Tea, 1/2 Lemonade)','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/beverages'),
  ('menu','Beverages','Sunjoy® (1/2 Sweet Tea, 1/2 Diet Lemonade)','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/beverages'),
  ('menu','Beverages','Sunjoy® (1/2 Unsweet Tea, 1/2 Lemonade)','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/beverages'),
  ('menu','Beverages','Sunjoy® (1/2 Unsweet Tea, 1/2 Diet Lemonade)','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/beverages'),
  ('menu','Beverages','Freshly-Brewed Sweetened Iced Tea','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/beverages'),
  ('menu','Beverages','Freshly-Brewed Unsweetened Iced Tea','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/beverages'),
  ('menu','Beverages','DASANI® Bottled Water','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/beverages'),
  ('menu','Beverages','Honest Kids® Apple Juice','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/beverages'),
  ('menu','Beverages','Simply Orange®','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/beverages'),
  ('menu','Beverages','1% Chocolate Milk','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/beverages'),
  ('menu','Beverages','1% Milk','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/beverages'),
  ('menu','Beverages','Dr Pepper®','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/beverages'),
  ('menu','Beverages','Coca-Cola®','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/beverages'),
  ('menu','Coffee','Caramel Cream Cold Brew','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/coffee/cream-cold-brew'),
  ('menu','Coffee','Mocha Cream Cold Brew','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/coffee/cream-cold-brew'),
  ('menu','Coffee','Vanilla Cream Cold Brew','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/coffee/cream-cold-brew'),
  ('menu','Coffee','Cream Cold Brew','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/coffee/cream-cold-brew'),
  ('menu','Coffee','Caramel Iced Coffee','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/coffee/iced-coffee'),
  ('menu','Coffee','Mocha Iced Coffee','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/coffee/iced-coffee'),
  ('menu','Coffee','Vanilla Iced Coffee','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/coffee/iced-coffee'),
  ('menu','Coffee','Iced Coffee','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/coffee/iced-coffee'),
  ('menu','Coffee','Peppermint Iced Coffee','Seasonal, participating locations','https://www.chick-fil-a.com/menu/coffee/iced-coffee'),
  ('menu','Coffee','Hot Coffee','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/coffee/coffee'),
  ('menu','Coffee','Peppermint Hot Coffee','Seasonal, participating locations','https://www.chick-fil-a.com/menu/coffee/coffee'),
  ('menu','Coffee','Caramel Frosted Coffee','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/coffee/frosted-coffee'),
  ('menu','Coffee','Mocha Frosted Coffee','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/coffee/frosted-coffee'),
  ('menu','Coffee','Vanilla Frosted Coffee','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/coffee/frosted-coffee'),
  ('menu','Coffee','Frosted Coffee','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/coffee/frosted-coffee'),
  ('menu','Coffee','Peppermint Chip Frosted Coffee','Seasonal, participating locations','https://www.chick-fil-a.com/menu/coffee/frosted-coffee'),
  ('menu','Frosted sodas','Frosted Dr Pepper®','Flavor listed on national site, local fountain choices vary','https://www.chick-fil-a.com/menu/treats/frosted-sodas'),
  ('menu','Frosted sodas','Frosted Diet Dr Pepper®','Flavor listed on national site, local fountain choices vary','https://www.chick-fil-a.com/menu/treats/frosted-sodas'),
  ('menu','Frosted sodas','Frosted Barq’s® Root Beer','Flavor listed on national site, local fountain choices vary','https://www.chick-fil-a.com/menu/treats/frosted-sodas'),
  ('menu','Frosted sodas','Frosted Coke®','Flavor listed on national site, local fountain choices vary','https://www.chick-fil-a.com/menu/treats/frosted-sodas'),
  ('menu','Frosted sodas','Frosted Coca-Cola® Cherry','Flavor listed on national site, local fountain choices vary','https://www.chick-fil-a.com/menu/treats/frosted-sodas'),
  ('menu','Frosted sodas','Frosted Diet Coke®','Flavor listed on national site, local fountain choices vary','https://www.chick-fil-a.com/menu/treats/frosted-sodas'),
  ('menu','Frosted sodas','Frosted Coke® Zero Sugar','Flavor listed on national site, local fountain choices vary','https://www.chick-fil-a.com/menu/treats/frosted-sodas'),
  ('menu','Frosted sodas','Frosted Caffeine Free Diet Coke®','Flavor listed on national site, local fountain choices vary','https://www.chick-fil-a.com/menu/treats/frosted-sodas'),
  ('menu','Frosted sodas','Frosted Hi-C® Fruit Punch','Flavor listed on national site, local fountain choices vary','https://www.chick-fil-a.com/menu/treats/frosted-sodas'),
  ('menu','Frosted sodas','Frosted Hi-C® Orange','Flavor listed on national site, local fountain choices vary','https://www.chick-fil-a.com/menu/treats/frosted-sodas'),
  ('menu','Frosted sodas','Frosted Sprite®','Flavor listed on national site, local fountain choices vary','https://www.chick-fil-a.com/menu/treats/frosted-sodas'),
  ('menu','Frosted sodas','Frosted Fanta® Orange','Flavor listed on national site, local fountain choices vary','https://www.chick-fil-a.com/menu/treats/frosted-sodas'),
  ('menu','Frosted sodas','Frosted Fanta® Strawberry','Flavor listed on national site, local fountain choices vary','https://www.chick-fil-a.com/menu/treats/frosted-sodas'),
  ('menu','Frosted sodas','Frosted Powerade® Mountain Berry Blast','Flavor listed on national site, local fountain choices vary','https://www.chick-fil-a.com/menu/treats/frosted-sodas'),
  ('menu','Frosted sodas','Frosted Barq’s® Red Flash','Flavor listed on national site, local fountain choices vary','https://www.chick-fil-a.com/menu/treats/frosted-sodas'),
  ('menu','Frosted sodas','Frosted Mello Yello®','Flavor listed on national site, local fountain choices vary','https://www.chick-fil-a.com/menu/treats/frosted-sodas'),
  ('menu','Frosted sodas','Frosted Caffeine Free Barq’s® Root Beer','Flavor listed on national site, local fountain choices vary','https://www.chick-fil-a.com/menu/treats/frosted-sodas'),
  ('menu','Floats','Coke® Float','Flavor listed on national site, local fountain choices vary','https://www.chick-fil-a.com/menu/treats/floats'),
  ('menu','Floats','Coca-Cola® Cherry Float','Flavor listed on national site, local fountain choices vary','https://www.chick-fil-a.com/menu/treats/floats'),
  ('menu','Floats','Diet Coke® Float','Flavor listed on national site, local fountain choices vary','https://www.chick-fil-a.com/menu/treats/floats'),
  ('menu','Floats','Coke® Zero Sugar Float','Flavor listed on national site, local fountain choices vary','https://www.chick-fil-a.com/menu/treats/floats'),
  ('menu','Floats','Caffeine Free Diet Coke® Float','Flavor listed on national site, local fountain choices vary','https://www.chick-fil-a.com/menu/treats/floats'),
  ('menu','Floats','Barq’s® Root Beer Float','Flavor listed on national site, local fountain choices vary','https://www.chick-fil-a.com/menu/treats/floats'),
  ('menu','Floats','Caffeine Free Barq’s® Root Beer Float','Flavor listed on national site, local fountain choices vary','https://www.chick-fil-a.com/menu/treats/floats'),
  ('menu','Floats','Dr Pepper® Float','Flavor listed on national site, local fountain choices vary','https://www.chick-fil-a.com/menu/treats/floats'),
  ('menu','Floats','Diet Dr Pepper® Float','Flavor listed on national site, local fountain choices vary','https://www.chick-fil-a.com/menu/treats/floats'),
  ('menu','Floats','Hi-C® Fruit Punch Float','Flavor listed on national site, local fountain choices vary','https://www.chick-fil-a.com/menu/treats/floats'),
  ('menu','Floats','Hi-C® Orange Float','Flavor listed on national site, local fountain choices vary','https://www.chick-fil-a.com/menu/treats/floats'),
  ('menu','Floats','Sprite Float®','Flavor listed on national site, local fountain choices vary','https://www.chick-fil-a.com/menu/treats/floats'),
  ('menu','Floats','Fanta® Orange Float','Flavor listed on national site, local fountain choices vary','https://www.chick-fil-a.com/menu/treats/floats'),
  ('menu','Floats','Fanta® Strawberry Float','Flavor listed on national site, local fountain choices vary','https://www.chick-fil-a.com/menu/treats/floats'),
  ('menu','Floats','Powerade® Mountain Berry Blast Float','Flavor listed on national site, local fountain choices vary','https://www.chick-fil-a.com/menu/treats/floats'),
  ('menu','Floats','Barq’s® Red Flash Float','Flavor listed on national site, local fountain choices vary','https://www.chick-fil-a.com/menu/treats/floats'),
  ('menu','Floats','Mello Yello® Float','Flavor listed on national site, local fountain choices vary','https://www.chick-fil-a.com/menu/treats/floats'),
  ('menu','Gallon beverages','Gallon Pineapple Dragonfruit Lemonade','Seasonal, listed on national site','https://www.chick-fil-a.com/menu/beverages/seasonal-gallon-beverages'),
  ('menu','Gallon beverages','Gallon Pineapple Dragonfruit Diet Lemonade','Seasonal, listed on national site','https://www.chick-fil-a.com/menu/beverages/seasonal-gallon-beverages'),
  ('menu','Gallon beverages','Gallon Pineapple Dragonfruit Sunjoy® (1/2 Sweet Tea, 1/2 Lemonade)','Seasonal, listed on national site','https://www.chick-fil-a.com/menu/beverages/seasonal-gallon-beverages'),
  ('menu','Gallon beverages','Gallon Pineapple Dragonfruit Sunjoy® (1/2 Unsweet Tea, 1/2 Lemonade)','Seasonal, listed on national site','https://www.chick-fil-a.com/menu/beverages/seasonal-gallon-beverages'),
  ('menu','Gallon beverages','Gallon Pineapple Dragonfruit Sunjoy® (1/2 Sweet Tea, 1/2 Diet Lemonade)','Seasonal, listed on national site','https://www.chick-fil-a.com/menu/beverages/seasonal-gallon-beverages'),
  ('menu','Gallon beverages','Gallon Pineapple Dragonfruit Sunjoy® (1/2 Unsweet Tea, 1/2 Diet Lemonade)','Seasonal, listed on national site','https://www.chick-fil-a.com/menu/beverages/seasonal-gallon-beverages'),
  ('menu','Gallon beverages','Gallon Pineapple Dragonfruit Sweet Tea','Seasonal, listed on national site','https://www.chick-fil-a.com/menu/beverages/seasonal-gallon-beverages'),
  ('menu','Gallon beverages','Gallon Pineapple Dragonfruit Unsweet Tea','Seasonal, listed on national site','https://www.chick-fil-a.com/menu/beverages/seasonal-gallon-beverages'),
  ('menu','Coffee','Peppermint Cream Cold Brew','Seasonal, participating locations','https://www.chick-fil-a.com/menu/peppermint-chip'),
  ('sauce','Dipping sauces','Spicy Chick-fil-A® Sauce','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/dipping-sauces-and-dressings'),
  ('sauce','Dipping sauces','Barbeque Sauce','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/dipping-sauces-and-dressings'),
  ('sauce','Dipping sauces','Chick-fil-A® Sauce','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/dipping-sauces-and-dressings'),
  ('sauce','Dipping sauces','Garden Herb Ranch Sauce','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/dipping-sauces-and-dressings'),
  ('sauce','Dipping sauces','Honey Mustard Sauce','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/dipping-sauces-and-dressings'),
  ('sauce','Dipping sauces','Polynesian Sauce','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/dipping-sauces-and-dressings'),
  ('sauce','Dipping sauces','Sweet & Spicy Sriracha Sauce','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/dipping-sauces-and-dressings'),
  ('sauce','Dipping sauces','Zesty Buffalo Sauce','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/dipping-sauces-and-dressings'),
  ('sauce','Dipping sauces','Honey Roasted BBQ Sauce','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/dipping-sauces-and-dressings'),
  ('sauce','Salad dressings','Avocado Lime Ranch Dressing','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/dipping-sauces-and-dressings'),
  ('sauce','Salad dressings','Creamy Salsa Dressing','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/dipping-sauces-and-dressings'),
  ('sauce','Salad dressings','Fat-Free Honey Mustard Dressing','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/dipping-sauces-and-dressings'),
  ('sauce','Salad dressings','Garden Herb Ranch Dressing','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/dipping-sauces-and-dressings'),
  ('sauce','Salad dressings','Light Balsamic Vinaigrette Dressing','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/dipping-sauces-and-dressings'),
  ('sauce','Salad dressings','Light Italian Dressing','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/dipping-sauces-and-dressings'),
  ('sauce','Salad dressings','Zesty Apple Cider Vinaigrette Dressing','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/menu/dipping-sauces-and-dressings'),
  ('menu','Gallon beverages','Gallon Freshly-Brewed Iced Tea Sweetened','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/catering/drinks'),
  ('menu','Gallon beverages','Gallon Freshly-Brewed Iced Tea Unsweetened','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/catering/drinks'),
  ('menu','Gallon beverages','Gallon Chick-fil-A® Iced Tea (1/2 Sweet Tea, 1/2 Unsweet Tea)','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/catering/drinks'),
  ('menu','Gallon beverages','Gallon Chick-fil-A® Lemonade','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/catering/drinks'),
  ('menu','Gallon beverages','Gallon Chick-fil-A® Diet Lemonade','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/catering/drinks'),
  ('menu','Gallon beverages','Gallon Chick-fil-A® Lemonade (1/2 Lemonade, 1/2 Diet Lemonade)','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/catering/drinks'),
  ('menu','Gallon beverages','Gallon Sunjoy® (1/2 Sweet Tea, 1/2 Lemonade)','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/catering/drinks'),
  ('menu','Gallon beverages','Gallon Sunjoy® (1/2 Sweet Tea, 1/2 Diet Lemonade)','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/catering/drinks'),
  ('menu','Gallon beverages','Gallon Sunjoy® (1/2 Unsweet Tea, 1/2 Lemonade)','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/catering/drinks'),
  ('menu','Gallon beverages','Gallon Sunjoy® (1/2 Unsweet Tea, 1/2 Diet Lemonade)','Listed on national site, Waterfront availability unverified','https://www.chick-fil-a.com/catering/drinks'),
  ('catering','Breakfast','Chick-fil-A Chick-n-Minis® Tray','Listed on national catering menu, Waterfront availability unverified','https://www.chick-fil-a.com/catering/breakfast'),
  ('catering','Breakfast','10 ct Chick-fil-A Chick-n-Minis® Football-Shaped Tray','Listed on national catering menu, Waterfront availability unverified','https://www.chick-fil-a.com/catering/breakfast'),
  ('catering','Breakfast','Bacon Biscuit','Listed on national catering menu, Waterfront availability unverified','https://www.chick-fil-a.com/catering/breakfast'),
  ('catering','Breakfast','Sausage Biscuit','Listed on national catering menu, Waterfront availability unverified','https://www.chick-fil-a.com/catering/breakfast'),
  ('catering','Breakfast','Buttery Biscuit','Listed on national catering menu, Waterfront availability unverified','https://www.chick-fil-a.com/catering/breakfast'),
  ('catering','Breakfast','Berry Parfait w/ Granola','Listed on national catering menu, Waterfront availability unverified','https://www.chick-fil-a.com/catering/breakfast'),
  ('catering','Trays','Grilled Chicken Bundle','Listed on national catering menu, Waterfront availability unverified','https://www.chick-fil-a.com/catering/trays'),
  ('catering','Trays','30 ct Chick-fil-A® Nuggets Football-Shaped Tray','Listed on national catering menu, Waterfront availability unverified','https://www.chick-fil-a.com/catering/trays'),
  ('catering','Trays','Chick-fil-A Nugget Trays','Listed on national catering menu, Waterfront availability unverified','https://www.chick-fil-a.com/catering/trays'),
  ('catering','Trays','Chilled Chick-fil-A® Nugget Trays','Listed on national catering menu, Waterfront availability unverified','https://www.chick-fil-a.com/catering/trays'),
  ('catering','Trays','Chick-n-Strips™ Trays','Listed on national catering menu, Waterfront availability unverified','https://www.chick-fil-a.com/catering/trays'),
  ('catering','Trays','Chilled Chick-n-Strips® Trays','Listed on national catering menu, Waterfront availability unverified','https://www.chick-fil-a.com/catering/trays'),
  ('catering','Trays','Chilled Grilled Chicken Sub Sandwich Tray','Listed on national catering menu, Waterfront availability unverified','https://www.chick-fil-a.com/catering/trays'),
  ('catering','Trays','Spicy Chilled Grilled Chicken Sub Sandwich Tray','Listed on national catering menu, Waterfront availability unverified','https://www.chick-fil-a.com/catering/trays'),
  ('catering','Trays','Chick-fil-A® Cool Wrap Trays','Listed on national catering menu, Waterfront availability unverified','https://www.chick-fil-a.com/catering/trays'),
  ('catering','Trays','Southwest Veggie Wrap Trays','Listed on national catering menu, Waterfront availability unverified','https://www.chick-fil-a.com/catering/trays'),
  ('catering','Trays','Spicy Cool Wrap® Trays','Listed on national catering menu, Waterfront availability unverified','https://www.chick-fil-a.com/catering/trays'),
  ('catering','Trays','Fruit Tray','Listed on national catering menu, Waterfront availability unverified','https://www.chick-fil-a.com/catering/trays'),
  ('catering','Trays','Mac & Cheese Tray','Listed on national catering menu, Waterfront availability unverified','https://www.chick-fil-a.com/catering/trays'),
  ('catering','Trays','Garden Salad Tray','Listed on national catering menu, Waterfront availability unverified','https://www.chick-fil-a.com/catering/trays'),
  ('catering','Trays','Kale Crunch Side Tray','Listed on national catering menu, Waterfront availability unverified','https://www.chick-fil-a.com/catering/trays'),
  ('catering','Trays','Chocolate Chunk Cookie Tray','Listed on national catering menu, Waterfront availability unverified','https://www.chick-fil-a.com/catering/trays'),
  ('catering','Trays','Chocolate Fudge Brownie Tray','Listed on national catering menu, Waterfront availability unverified','https://www.chick-fil-a.com/catering/trays'),
  ('catering','Trays','Cookie & Brownie Tray','Listed on national catering menu, Waterfront availability unverified','https://www.chick-fil-a.com/catering/trays'),
  ('catering','Entrées','Chilled Grilled Chicken Sub Sandwich','Listed on national catering menu, Waterfront availability unverified','https://www.chick-fil-a.com/catering/entrees'),
  ('catering','Entrées','Spicy Chilled Grilled Chicken Sub Sandwich','Listed on national catering menu, Waterfront availability unverified','https://www.chick-fil-a.com/catering/entrees'),
  ('catering','Beverages','Bottled Sweet Tea','Listed on national catering menu, Waterfront availability unverified','https://www.chick-fil-a.com/catering/drinks'),
  ('catering','Beverages','Bottled Unsweet Tea','Listed on national catering menu, Waterfront availability unverified','https://www.chick-fil-a.com/catering/drinks'),
  ('catering','Beverages','Bottled Lemonade','Listed on national catering menu, Waterfront availability unverified','https://www.chick-fil-a.com/catering/drinks'),
  ('catering','Beverages','Bottled Diet Lemonade','Listed on national catering menu, Waterfront availability unverified','https://www.chick-fil-a.com/catering/drinks'),
  ('catering','Beverages','Bag of Ice','Listed on national catering menu, Waterfront availability unverified','https://www.chick-fil-a.com/catering/drinks'),
  ('catering','Beverages','Catering Coffee','Listed on national catering menu, Waterfront availability unverified','https://www.chick-fil-a.com/catering/drinks'),
  ('catering','Packaged meals','Chick-fil-A® Chicken Sandwich Packaged Meal','Listed on national catering menu, Waterfront availability unverified','https://www.chick-fil-a.com/catering/packaged-meals'),
  ('catering','Packaged meals','Spicy Chicken Sandwich Packaged Meal','Listed on national catering menu, Waterfront availability unverified','https://www.chick-fil-a.com/catering/packaged-meals'),
  ('catering','Packaged meals','8 ct Chick-fil-A® Nuggets Packaged Meal','Listed on national catering menu, Waterfront availability unverified','https://www.chick-fil-a.com/catering/packaged-meals'),
  ('catering','Packaged meals','Chilled Grilled Chicken Sub Packaged Meal','Listed on national catering menu, Waterfront availability unverified','https://www.chick-fil-a.com/catering/packaged-meals'),
  ('catering','Packaged meals','Spicy Chilled Grilled Chicken Sub Sandwich Packaged Meal','Listed on national catering menu, Waterfront availability unverified','https://www.chick-fil-a.com/catering/packaged-meals'),
  ('catering','Packaged meals','Chick-fil-A® Cool Wrap Packaged Meal','Listed on national catering menu, Waterfront availability unverified','https://www.chick-fil-a.com/catering/packaged-meals'),
  ('catering','Packaged meals','Spicy Cool Wrap® Packaged Meal','Listed on national catering menu, Waterfront availability unverified','https://www.chick-fil-a.com/catering/packaged-meals'),
  ('catering','Packaged meals','Southwest Veggie Wrap Packaged Meal','Listed on national catering menu, Waterfront availability unverified','https://www.chick-fil-a.com/catering/packaged-meals');

insert into prized_private.demo_catalog(fixtures) values ($catalog$
{
  "shifts": [
    {
      "day": "Tue",
      "date": "19",
      "fullDate": "Tuesday, May 19",
      "time": "4:15–9:00 PM",
      "area": "Front of House",
      "position": "Front counter"
    },
    {
      "day": "Wed",
      "date": "20",
      "fullDate": "Wednesday, May 20",
      "time": "5:00–9:30 PM",
      "area": "Front of House",
      "position": ""
    },
    {
      "day": "Thu",
      "date": "21",
      "fullDate": "Thursday, May 21",
      "time": "",
      "area": "",
      "position": ""
    },
    {
      "day": "Fri",
      "date": "22",
      "fullDate": "Friday, May 22",
      "time": "2:00–8:00 PM",
      "area": "Front of House",
      "position": ""
    },
    {
      "day": "Sat",
      "date": "23",
      "fullDate": "Saturday, May 23",
      "time": "11:00 AM–5:00 PM",
      "area": "Front of House",
      "position": ""
    }
  ],
  "checklists": {
    "Front of House": {
      "Opening": [
        "Set up the front counter",
        "Stock the napkin and sauce stations",
        "Check the dining room"
      ],
      "Mid shift": [
        "Refill sauces and napkins",
        "Reset the beverage station",
        "Wipe tables in the dining room",
        "Check trash and floors"
      ],
      "Closing": [
        "Wipe the front counter",
        "Clean the beverage station",
        "Reset the dining room"
      ]
    },
    "Back of House": {
      "Opening": [
        "Set up prep stations",
        "Stock clean utensils",
        "Review the prep list"
      ],
      "Mid shift": [
        "Refill prep supplies",
        "Wipe prep surfaces",
        "Check the handoff list"
      ],
      "Closing": [
        "Sanitize the prep stations",
        "Return supplies to storage",
        "Complete the closing handoff"
      ]
    }
  },
  "bounties": [
    {
      "title": "Reset the lobby supply cart",
      "note": "Restock napkins, straws, and takeout bags.",
      "value": 10
    },
    {
      "title": "Detail the beverage station",
      "note": "Wipe the counter and clean the drip trays.",
      "value": 15
    }
  ],
  "rewards": [
    {
      "title": "First Class Prize Tag",
      "note": "A tag for your Prized profile",
      "value": 20
    },
    {
      "title": "Golden Spatula Prize Tag",
      "note": "A tag for your Prized profile",
      "value": 40
    }
  ],
  "posts": [
    {
      "id": "notice",
      "author": "Waterfront Leadership",
      "initials": "WL",
      "type": "Announcement",
      "time": "Today",
      "title": "Friday team huddle",
      "body": "We’ll meet by the front counter at 2:00 PM to go over the weekend handoff."
    },
    {
      "id": "shout",
      "author": "Maya R.",
      "initials": "MR",
      "type": "Shout-out",
      "time": "Yesterday",
      "title": "A shout-out for Avery",
      "body": "Thanks for jumping in to help close the dining room when we got busy."
    },
    {
      "id": "bounty",
      "author": "Jordan L.",
      "initials": "JL",
      "type": "Bounty completed",
      "time": "Yesterday",
      "title": "Beverage station reset",
      "body": "The counter and drip trays are ready for the next shift."
    }
  ],
  "coworkers": [
    {
      "name": "Maya R.",
      "role": "Front of House",
      "initials": "MR"
    },
    {
      "name": "Jordan L.",
      "role": "Back of House",
      "initials": "JL"
    },
    {
      "name": "Sam T.",
      "role": "Shift leader",
      "initials": "ST"
    },
    {
      "name": "Casey D.",
      "role": "Trainer",
      "initials": "CD"
    }
  ],
  "initialTasks": {
    "Front of House:Mid shift:Refill sauces and napkins": true
  },
  "openingBalance": 35,
  "profile": {
    "name": "Avery",
    "initials": "AV",
    "avatarInitial": "A",
    "department": "Front of House",
    "favoriteStation": "Front counter",
    "interests": "Cooking and photography",
    "streakBadge": "Bronze",
    "bestStreak": 12
  },
  "trainingItem": {
    "title": "Guest handoff refresher",
    "instructions": "Confirm the guest’s name before handing off the order. Check that their drinks are included, then thank them before they leave."
  },
  "taskKeys": [
    "Front of House:Opening:Set up the front counter",
    "Front of House:Opening:Stock the napkin and sauce stations",
    "Front of House:Opening:Check the dining room",
    "Front of House:Mid shift:Refill sauces and napkins",
    "Front of House:Mid shift:Reset the beverage station",
    "Front of House:Mid shift:Wipe tables in the dining room",
    "Front of House:Mid shift:Check trash and floors",
    "Front of House:Closing:Wipe the front counter",
    "Front of House:Closing:Clean the beverage station",
    "Front of House:Closing:Reset the dining room",
    "Back of House:Opening:Set up prep stations",
    "Back of House:Opening:Stock clean utensils",
    "Back of House:Opening:Review the prep list",
    "Back of House:Mid shift:Refill prep supplies",
    "Back of House:Mid shift:Wipe prep surfaces",
    "Back of House:Mid shift:Check the handoff list",
    "Back of House:Closing:Sanitize the prep stations",
    "Back of House:Closing:Return supplies to storage",
    "Back of House:Closing:Complete the closing handoff"
  ]
}
$catalog$::jsonb);

commit;
