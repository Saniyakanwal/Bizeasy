-- Additive migration: prevents duplicate WhatsApp notifications for one order.
-- Does not modify or delete existing Bizeasy customer, profile, product, or order data.
create table if not exists public.order_notification_logs (
  order_id text primary key,
  status text not null default 'sending' check (status in ('sending', 'sent', 'failed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.order_notification_logs enable row level security;
-- No client policies: only the server-side service-role client can access this table.
