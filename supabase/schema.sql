-- =====================================================================
--  ReWear · Supabase schema
--  Run in Supabase Dashboard → SQL Editor (one go). Safe to re-run on an empty project.
--  Tables: profiles (users), items, wishlist, swap_likes, matches, conversations,
--          messages, donations_claims, orders, recoins_transactions
-- =====================================================================

create extension if not exists "pgcrypto";

-- ---------- enums ----------
do $$ begin create type item_mode as enum ('resell', 'swap', 'donate'); exception when duplicate_object then null; end $$;
do $$ begin create type item_condition as enum ('Brand New', 'Like New', 'Good', 'Used'); exception when duplicate_object then null; end $$;
do $$ begin create type item_status as enum ('available', 'reserved', 'swapped', 'sold', 'claimed'); exception when duplicate_object then null; end $$;
do $$ begin create type claim_type as enum ('self', 'ngo_pickup'); exception when duplicate_object then null; end $$;

-- ---------- users / profiles ----------
create table if not exists public.profiles (
  id             uuid primary key references auth.users (id) on delete cascade,
  full_name      text,
  avatar_url     text,
  city           text,
  bio            text,
  rating         numeric(2,1) default 5.0,
  items_rehomed  int  not null default 0,
  recoins        int  not null default 0,
  created_at     timestamptz not null default now()
);

-- ---------- items ----------
create table if not exists public.items (
  id              uuid primary key default gen_random_uuid(),
  owner_id        uuid not null references public.profiles (id) on delete cascade,
  title           text not null check (char_length(title) between 3 and 120),
  brand           text,
  category        text not null,          -- kurti | kurta | saree | lehenga | jeans | tshirt | shirt | dress | jacket | hoodie
  gender          text not null,          -- Women | Men | Unisex | Kids
  size            text not null,
  condition       item_condition not null,
  mode            item_mode not null,
  price           int check (price is null or price >= 0),   -- ₹; null for swap, 0 for donate
  original_price  int,
  city            text not null,
  times_worn      int not null default 0,
  material        text,
  description     text,
  images          text[] not null default '{}',
  status          item_status not null default 'available',
  likes_count     int not null default 0,
  contact_name    text,                   -- shown on the listing so buyers can reach the seller directly
  contact_phone   text check (contact_phone is null or contact_phone ~ '^[6-9][0-9]{9}$'),
  contact_email   text check (contact_email is null or contact_email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  created_at      timestamptz not null default now(),
  constraint resell_needs_price check (mode <> 'resell' or price > 0)
);
-- already ran an older version of this file? these add the contact columns safely
alter table public.items add column if not exists contact_name text;
alter table public.items add column if not exists contact_phone text;
alter table public.items add column if not exists contact_email text;

create index if not exists items_mode_status_idx on public.items (mode, status, created_at desc);
create index if not exists items_owner_idx on public.items (owner_id);
create index if not exists items_city_idx on public.items (city);

-- ---------- wishlist ----------
create table if not exists public.wishlist (
  user_id    uuid references public.profiles (id) on delete cascade,
  item_id    uuid references public.items (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, item_id)
);

-- ---------- swap zone ----------
create table if not exists public.swap_likes (
  id               uuid primary key default gen_random_uuid(),
  liker_id         uuid not null references public.profiles (id) on delete cascade,
  item_id          uuid not null references public.items (id) on delete cascade,
  offered_item_id  uuid references public.items (id) on delete set null,
  created_at       timestamptz not null default now(),
  unique (liker_id, item_id)
);

create table if not exists public.matches (
  id          uuid primary key default gen_random_uuid(),
  user_a      uuid not null references public.profiles (id) on delete cascade,
  user_b      uuid not null references public.profiles (id) on delete cascade,
  item_a      uuid not null references public.items (id) on delete cascade,  -- belongs to user_a
  item_b      uuid not null references public.items (id) on delete cascade,  -- belongs to user_b
  status      text not null default 'pending', -- pending | completed | cancelled
  created_at  timestamptz not null default now()
);

-- ---------- chat ----------
create table if not exists public.conversations (
  id            uuid primary key default gen_random_uuid(),
  item_id       uuid references public.items (id) on delete set null,
  user_a        uuid not null references public.profiles (id) on delete cascade,
  user_b        uuid not null references public.profiles (id) on delete cascade,
  match_id      uuid references public.matches (id) on delete set null,
  last_message  text,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  unique (item_id, user_a, user_b)
);

create table if not exists public.messages (
  id               uuid primary key default gen_random_uuid(),
  conversation_id  uuid not null references public.conversations (id) on delete cascade,
  sender_id        uuid not null references public.profiles (id) on delete cascade,
  body             text not null check (char_length(body) between 1 and 2000),
  created_at       timestamptz not null default now()
);
create index if not exists messages_conv_idx on public.messages (conversation_id, created_at);

-- ---------- donations ----------
create table if not exists public.donations_claims (
  id              uuid primary key default gen_random_uuid(),
  item_id         uuid references public.items (id) on delete cascade,  -- null for a bulk NGO pickup
  claimer_id      uuid not null references public.profiles (id) on delete cascade,
  claim_type      claim_type not null default 'self',
  ngo_name        text,
  pickup_address  text,
  pickup_date     date,
  bags            int,
  contact_phone   text,
  status          text not null default 'requested',  -- requested | scheduled | completed
  created_at      timestamptz not null default now()
);

-- ---------- orders (resell) ----------
create table if not exists public.orders (
  id          uuid primary key default gen_random_uuid(),
  item_id     uuid not null references public.items (id),
  buyer_id    uuid not null references public.profiles (id),
  seller_id   uuid not null references public.profiles (id),
  amount      int not null,
  status      text not null default 'placed',  -- placed | shipped | delivered | cancelled
  created_at  timestamptz not null default now()
);

-- ---------- ReCoins ----------
create table if not exists public.recoins_transactions (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.profiles (id) on delete cascade,
  amount      int not null,
  reason      text not null,
  ref_id      uuid,
  created_at  timestamptz not null default now()
);

-- =====================================================================
--  Triggers & functions
-- =====================================================================

-- New auth user → profile + 200 ReCoins welcome bonus
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, avatar_url)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name'), new.raw_user_meta_data->>'avatar_url')
  on conflict (id) do nothing;
  insert into public.recoins_transactions (user_id, amount, reason) values (new.id, 200, 'Welcome bonus');
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

-- Keep profiles.recoins in sync with the ledger
create or replace function public.apply_recoins() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  update public.profiles set recoins = recoins + new.amount where id = new.user_id;
  return new;
end $$;
drop trigger if exists on_recoins_txn on public.recoins_transactions;
create trigger on_recoins_txn after insert on public.recoins_transactions for each row execute function public.apply_recoins();

-- Listing rewards: +10 resell, +30 swap, +50 donate
create or replace function public.reward_listing() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.recoins_transactions (user_id, amount, reason, ref_id)
  values (new.owner_id, case new.mode when 'donate' then 50 when 'swap' then 30 else 10 end, 'Listed “' || new.title || '”', new.id);
  return new;
end $$;
drop trigger if exists on_item_listed on public.items;
create trigger on_item_listed after insert on public.items for each row execute function public.reward_listing();

-- Wishlist → likes_count
create or replace function public.sync_likes() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then update public.items set likes_count = likes_count + 1 where id = new.item_id;
  else update public.items set likes_count = greatest(0, likes_count - 1) where id = old.item_id; end if;
  return null;
end $$;
drop trigger if exists on_wishlist_change on public.wishlist;
create trigger on_wishlist_change after insert or delete on public.wishlist for each row execute function public.sync_likes();

-- Swap like → mutual like creates a match, a conversation and +30 ReCoins each
create or replace function public.handle_swap_like() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  liked_owner uuid;
  reciprocal  record;
  m_id        uuid;
begin
  select owner_id into liked_owner from public.items where id = new.item_id;
  if liked_owner = new.liker_id then raise exception 'You cannot swap with yourself'; end if;

  select sl.item_id into reciprocal
  from public.swap_likes sl join public.items i on i.id = sl.item_id
  where sl.liker_id = liked_owner and i.owner_id = new.liker_id and i.status = 'available'
  order by sl.created_at desc limit 1;

  if found then
    insert into public.matches (user_a, user_b, item_a, item_b)
    values (new.liker_id, liked_owner, reciprocal.item_id, new.item_id) returning id into m_id;
    insert into public.conversations (item_id, user_a, user_b, match_id, last_message)
    values (new.item_id, new.liker_id, liked_owner, m_id, 'You matched! Say hi 👋')
    on conflict (item_id, user_a, user_b) do update set match_id = excluded.match_id;
    insert into public.recoins_transactions (user_id, amount, reason, ref_id)
    values (new.liker_id, 30, 'Swap match', m_id), (liked_owner, 30, 'Swap match', m_id);
  end if;
  return new;
end $$;
drop trigger if exists on_swap_like on public.swap_likes;
create trigger on_swap_like after insert on public.swap_likes for each row execute function public.handle_swap_like();

-- Messages bump their conversation
create or replace function public.bump_conversation() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  update public.conversations set last_message = left(new.body, 140), updated_at = new.created_at where id = new.conversation_id;
  return new;
end $$;
drop trigger if exists on_message on public.messages;
create trigger on_message after insert on public.messages for each row execute function public.bump_conversation();

-- Donation claims: item → claimed, donor +50; NGO pickup → requester +50
create or replace function public.handle_donation_claim() returns trigger
language plpgsql security definer set search_path = public as $$
declare donor uuid;
begin
  if new.claim_type = 'self' and new.item_id is not null then
    update public.items set status = 'claimed' where id = new.item_id and mode = 'donate' and status = 'available'
    returning owner_id into donor;
    if donor is null then raise exception 'Item is no longer available'; end if;
    update public.profiles set items_rehomed = items_rehomed + 1 where id = donor;
    insert into public.recoins_transactions (user_id, amount, reason, ref_id) values (donor, 50, 'Donation claimed', new.item_id);
  elsif new.claim_type = 'ngo_pickup' then
    insert into public.recoins_transactions (user_id, amount, reason, ref_id) values (new.claimer_id, 50, 'NGO pickup booked with ' || coalesce(new.ngo_name, 'partner NGO'), new.id);
  end if;
  return new;
end $$;
drop trigger if exists on_donation_claim on public.donations_claims;
create trigger on_donation_claim after insert on public.donations_claims for each row execute function public.handle_donation_claim();

-- Orders mark the item sold
create or replace function public.handle_order() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  update public.items set status = 'sold' where id = new.item_id and status = 'available';
  if not found then raise exception 'Item is no longer available'; end if;
  update public.profiles set items_rehomed = items_rehomed + 1 where id = new.seller_id;
  return new;
end $$;
drop trigger if exists on_order on public.orders;
create trigger on_order after insert on public.orders for each row execute function public.handle_order();

-- =====================================================================
--  Row Level Security
-- =====================================================================
alter table public.profiles             enable row level security;
alter table public.items                enable row level security;
alter table public.wishlist             enable row level security;
alter table public.swap_likes           enable row level security;
alter table public.matches              enable row level security;
alter table public.conversations        enable row level security;
alter table public.messages             enable row level security;
alter table public.donations_claims     enable row level security;
alter table public.orders               enable row level security;
alter table public.recoins_transactions enable row level security;

create policy "profiles are public"        on public.profiles for select using (true);
create policy "update own profile"         on public.profiles for update using (auth.uid() = id);

create policy "items are public"           on public.items for select using (true);
create policy "insert own items"           on public.items for insert with check (auth.uid() = owner_id);
create policy "update own items"           on public.items for update using (auth.uid() = owner_id);
create policy "delete own items"           on public.items for delete using (auth.uid() = owner_id);

create policy "own wishlist"               on public.wishlist for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "insert own swap likes"      on public.swap_likes for insert with check (auth.uid() = liker_id);
create policy "see likes on/by me"         on public.swap_likes for select using (
  auth.uid() = liker_id or auth.uid() = (select owner_id from public.items where id = item_id));

create policy "see my matches"             on public.matches for select using (auth.uid() in (user_a, user_b));
create policy "update my matches"          on public.matches for update using (auth.uid() in (user_a, user_b));

create policy "see my conversations"       on public.conversations for select using (auth.uid() in (user_a, user_b));
create policy "start a conversation"       on public.conversations for insert with check (auth.uid() in (user_a, user_b));

create policy "read messages in my convos" on public.messages for select using (
  exists (select 1 from public.conversations c where c.id = conversation_id and auth.uid() in (c.user_a, c.user_b)));
create policy "send messages in my convos" on public.messages for insert with check (
  auth.uid() = sender_id and exists (select 1 from public.conversations c where c.id = conversation_id and auth.uid() in (c.user_a, c.user_b)));

create policy "create own claims"          on public.donations_claims for insert with check (auth.uid() = claimer_id);
create policy "see claims on/by me"        on public.donations_claims for select using (
  auth.uid() = claimer_id or auth.uid() = (select owner_id from public.items where id = item_id));

create policy "place orders"               on public.orders for insert with check (auth.uid() = buyer_id);
create policy "see my orders"              on public.orders for select using (auth.uid() in (buyer_id, seller_id));

create policy "see my recoins"             on public.recoins_transactions for select using (auth.uid() = user_id);

-- =====================================================================
--  Storage: public bucket for item photos, users write to their own folder
-- =====================================================================
insert into storage.buckets (id, name, public) values ('item-images', 'item-images', true)
on conflict (id) do nothing;

create policy "item images are public" on storage.objects for select using (bucket_id = 'item-images');
create policy "upload to own folder"   on storage.objects for insert with check (
  bucket_id = 'item-images' and auth.uid()::text = (storage.foldername(name))[1]);
create policy "delete own images"      on storage.objects for delete using (
  bucket_id = 'item-images' and auth.uid()::text = (storage.foldername(name))[1]);

-- =====================================================================
--  Realtime: chat + match notifications
-- =====================================================================
alter publication supabase_realtime add table public.messages, public.matches;
