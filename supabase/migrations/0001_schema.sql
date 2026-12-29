-- NovaCart database. Run once in the Supabase SQL editor, then run seed.sql.

create table public.staff (
  user_id uuid primary key references auth.users (id) on delete cascade,
  added_at timestamptz not null default now()
);

-- Who counts as staff. Security definer lets policies read the staff table
-- without exposing it to visitors.
create function public.is_staff() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.staff where user_id = (select auth.uid())) $$;

alter table public.staff enable row level security;  -- no policies: unreachable through the API
grant execute on function public.is_staff() to anon, authenticated;

create table public.products (
  id text primary key check (id ~ '^[a-z0-9_-]{1,80}$'),
  name text not null check (char_length(name) between 2 and 120),
  category text not null check (category in ('Seating', 'Lighting', 'Table', 'Audio', 'Carry')),
  price integer not null check (price > 0),               -- US cents
  was_price integer check (was_price > price),
  image text not null,
  blurb text not null,
  description text not null default '',
  details text[] not null default '{}',
  stock integer not null default 0 check (stock >= 0),
  low_stock_at integer not null default 5 check (low_stock_at >= 0),
  visible boolean not null default true,
  created_at timestamptz not null default now()
);

create sequence public.order_number start 1100;

create table public.orders (
  id text primary key default 'NC-' || nextval('public.order_number'),
  items jsonb not null check (jsonb_typeof(items) = 'array'),
  subtotal integer not null check (subtotal >= 0),
  shipping integer not null check (shipping >= 0),
  total integer not null check (total = subtotal + shipping),
  name text not null check (char_length(name) between 2 and 120),
  email text not null check (email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' and char_length(email) <= 254),
  address text not null check (char_length(address) between 4 and 200),
  city text not null check (char_length(city) between 1 and 100),
  postcode text not null check (char_length(postcode) between 3 and 12),
  country text not null check (char_length(country) between 1 and 100),
  status text not null default 'Placed' check (status in ('Placed', 'Packed', 'Shipped', 'Delivered', 'Cancelled')),
  created_at timestamptz not null default now()
);
create index orders_newest on public.orders (created_at desc);

alter table public.products enable row level security;
alter table public.orders enable row level security;

create policy "Anyone sees visible products" on public.products for select using (visible or public.is_staff());
create policy "Staff add products" on public.products for insert to authenticated with check (public.is_staff());
create policy "Staff edit products" on public.products for update to authenticated using (public.is_staff()) with check (public.is_staff());
create policy "Staff delete products" on public.products for delete to authenticated using (public.is_staff());

-- Visitors cannot touch orders directly. They go through place_order below.
create policy "Staff read orders" on public.orders for select to authenticated using (public.is_staff());
create policy "Staff edit orders" on public.orders for update to authenticated using (public.is_staff()) with check (public.is_staff());

grant select on public.products to anon, authenticated;
grant insert, update, delete on public.products to authenticated;
grant select on public.orders to authenticated;
grant update (status) on public.orders to authenticated;

-- Places an order in one transaction. Prices and stock come from the database,
-- never from the browser, and rows are locked so the last item sells only once.
create function public.place_order(p_items jsonb, p_customer jsonb)
returns public.orders
language plpgsql security definer set search_path = ''
as $$
declare
  line record;
  item public.products;
  lines jsonb := '[]';
  sum_cents integer := 0;
  fee integer;
  result public.orders;
begin
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) not between 1 and 50 then
    raise exception 'Your bag is empty.';
  end if;

  -- One row per product, always locked in the same order to avoid deadlocks.
  for line in
    select x->>'product_id' as product_id, sum((x->>'qty')::integer) as qty, min((x->>'qty')::integer) as smallest
    from jsonb_array_elements(p_items) x group by 1 order by 1
  loop
    if line.smallest < 1 then raise exception 'Quantities must be at least 1.'; end if;
    select * into item from public.products where id = line.product_id and visible for update;
    if not found then raise exception 'One of the items is no longer sold.'; end if;
    if item.stock < line.qty then raise exception 'Only % of % left in stock.', item.stock, item.name; end if;
    update public.products set stock = stock - line.qty where id = item.id;
    sum_cents := sum_cents + item.price * line.qty;
    lines := lines || jsonb_build_object('productId', item.id, 'name', item.name, 'price', item.price, 'qty', line.qty, 'image', item.image);
  end loop;

  fee := case when sum_cents >= 15000 then 0 else 1200 end;
  insert into public.orders (items, subtotal, shipping, total, name, email, address, city, postcode, country)
  values (lines, sum_cents, fee, sum_cents + fee, p_customer->>'name', p_customer->>'email', p_customer->>'address',
          p_customer->>'city', p_customer->>'postcode', p_customer->>'country')
  returning * into result;
  return result;
end $$;
revoke execute on function public.place_order(jsonb, jsonb) from public;
grant execute on function public.place_order(jsonb, jsonb) to anon, authenticated;

-- Cancelling returns the items to stock, once.
create function public.restock_cancelled() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if old.status = 'Cancelled' and new.status <> 'Cancelled' then
    raise exception 'A cancelled order cannot be reopened.';
  end if;
  if new.status = 'Cancelled' and old.status <> 'Cancelled' then
    update public.products p set stock = p.stock + (i->>'qty')::integer
    from jsonb_array_elements(new.items) i where p.id = i->>'productId';
  end if;
  return new;
end $$;
create trigger restock_cancelled before update of status on public.orders
for each row execute function public.restock_cancelled();
