alter table public.products
  add column if not exists price_locked boolean not null default false;

-- Resolve the price against the current row when the update takes its row lock.
-- A lock saved after the sync read its catalog snapshot still protects the price.
create or replace function public.update_atlascom_products(updates jsonb)
returns void
language sql
set search_path = ''
as $$
  update public.products as product
  set title = incoming.title,
      name = incoming.title,
      name_fr = incoming.title,
      stock = incoming.stock,
      vendor = case when product.vendor = 'Atlascom' then '' else coalesce(product.vendor, '') end,
      price = case when product.price_locked then product.price
                   else coalesce(incoming.supplier_price, nullif(product.price, 0), product.compare_price, 0)
              end,
      compare_price = coalesce(product.compare_price,
        case when product.price_locked then product.price
             else coalesce(incoming.supplier_price, nullif(product.price, 0), 0)
        end)
  from jsonb_to_recordset(updates) as incoming(id integer, sku text, title text, stock integer, supplier_price numeric)
  where product.id = incoming.id and product.sku = incoming.sku;
$$;

revoke execute on function public.update_atlascom_products(jsonb) from public, anon, authenticated;
grant execute on function public.update_atlascom_products(jsonb) to service_role;
