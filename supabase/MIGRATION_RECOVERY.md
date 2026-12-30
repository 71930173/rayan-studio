# Supabase migration recovery notes

## Important: preserve the live database

The Supabase project `rueuthnzwhbviavmmvgr` is the current source of truth for the live schema and customer data. Do not reset the project, run `supabase db reset`, or attempt to replay guessed historical migrations against it.

The live database currently reports these migration versions:

| Version | Name | SQL file in repository |
|---|---|---|
| 20261229095949 | rayan_studio_core_schema | Missing |
| 20261229100001 | rayan_guest_checkout | Missing |
| 20261229100005 | expose_safe_guest_checkout_rpc | Missing |
| 20261229100019 | tighten_catalog_rls_and_indexes | Missing |
| 20261229100425 | rayan_product_image_storage | Missing |
| 20261229100726 | admin_order_status_stock_control | Missing |
| 20261229105950 | add_product_recycle_bin | Missing |
| 20261229134503 | guest_my_orders_access | Present |
| 20261229134726 | guest_my_orders_function_hardening | Present |
| 20261229134809 | guest_track_order_function_hardening | Present |
| 20261230101718 | guest_order_cancellation | Present |
| 20261230101900 | guest_order_cancel_idempotency | Present |
| 20261230153351 | tighten_private_function_access | Present |
| 20261230153438 | restore_invoker_rpc_and_limit_admin_grants | Present |

## Current live schema inventory

The live project has these application tables:

- `public.categories`
- `public.products`
- `public.product_images`
- `public.product_variants`
- `public.admin_roles`
- `public.orders`
- `public.order_items`
- `public.store_settings`
- `public.admin_activity_logs`
- `private.guest_order_access`

RLS is enabled on all ten tables. The product image bucket is `product-images`, public for image delivery, limited to 10 MiB and JPEG, PNG, WebP, and AVIF.

## Recovery rules

1. Treat the seven missing historical SQL files as unrecovered source, not as permission to invent migrations.
2. Before restoring them, reconstruct the original sequence from the live catalog: table definitions and constraints, indexes, RLS policies, functions, grants, storage bucket configuration, and seed data.
3. Validate the reconstructed sequence on a separate disposable Supabase project or branch before using it for any fresh deployment.
4. Do not apply a reconstructed baseline to the current production project; its migration versions are already recorded and it contains live products and orders.
5. Keep the two later access-hardening migrations in version order. Their purpose is to keep the exposed public RPC wrappers as SECURITY INVOKER and the privileged implementation functions in the non-exposed `private` schema with narrowly scoped grants.

## Current verification

- Production project status: `ACTIVE_HEALTHY`.
- All ten application tables have RLS enabled.
- The current security advisor reports no critical findings. The remaining warning is Supabase Auth's disabled leaked-password protection; enable it in the Supabase Dashboard under Authentication settings when available.
- Guest checkout was exercised inside a transaction and rolled back. It returned a valid simulated order response; the test order was not persisted and the tested variant's stock remained unchanged.
- Invalid guest cancellation credentials return `invalid_access`.
- Anonymous execution of the admin payment-status RPC is denied by grants.

This file is documentation only. It does not modify the live schema or replace the missing historical migration SQL.
