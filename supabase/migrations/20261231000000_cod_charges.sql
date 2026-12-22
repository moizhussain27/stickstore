-- Delivery: Rs 300 for Cash on Delivery, Rs 250 for bank transfer. Rs 200 COD security fee.
-- Run once, before the site update that uses it goes live. Later changes: Admin -> Settings.
begin;

alter table public.store_settings
  add column if not exists bank_transfer_fee numeric(12, 2) check (bank_transfer_fee is null or bank_transfer_fee >= 0),
  add column if not exists cod_advance numeric(12, 2) not null default 0 check (cod_advance >= 0);

-- Only the first run fills these in, so a change made later in Admin is kept.
update public.store_settings
   set shipping_fee = 300, bank_transfer_fee = 250, cod_advance = 200
 where id = 1 and bank_transfer_fee is null;

commit;

notify pgrst, 'reload schema';

select shipping_fee as cod_delivery, bank_transfer_fee as bank_delivery, cod_advance as cod_security_fee,
       free_shipping_threshold as cod_free_from, bank_transfer_free_threshold as bank_free_from
from public.store_settings where id = 1;
