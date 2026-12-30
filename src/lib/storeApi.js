import { supabase, isSupabaseConfigured } from "./supabase";

export async function fetchStorefront() {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error("Supabase environment variables are not configured.");
  }

  const [{ data, error }, { data: categoryRows, error: categoryError }] = await Promise.all([
    supabase
    .from("products")
    .select(`
      id, slug, name_en, name_ar, price, compare_at_price, tag, sort_order,
      categories ( slug, name_en, name_ar ),
      product_images ( id, image_url, is_primary, sort_order ),
      product_variants (
        id, color_name_en, color_name_ar, color_hex,
        size_label, stock_quantity, is_active
      )
    `)
    .eq("is_active", true)
    .is("deleted_at", null)
    .order("sort_order", { ascending: true }),
    supabase.from("categories").select("id, slug, name_en, name_ar, sort_order").eq("is_active", true).order("sort_order", { ascending: true }),
  ]);

  if (error) throw error;
  if (categoryError) throw categoryError;

  const options = {};
  const products = (data || []).map((row) => {
    const images = [...(row.product_images || [])].sort((a, b) => {
      if (a.is_primary !== b.is_primary) return a.is_primary ? -1 : 1;
      return a.sort_order - b.sort_order;
    });
    const variants = (row.product_variants || []).filter((variant) => variant.is_active);
    const colors = [];
    const sizes = [];
    const stock = {};
    const variantIds = {};

    variants.forEach((variant) => {
      if (!colors.some((color) => color.name === variant.color_name_en)) {
        colors.push({
          name: variant.color_name_en,
          ar: variant.color_name_ar,
          hex: variant.color_hex,
        });
      }
      if (!sizes.includes(variant.size_label)) sizes.push(variant.size_label);
      const key = variant.color_name_en + "|" + variant.size_label;
      stock[key] = variant.stock_quantity;
      variantIds[key] = variant.id;
    });

    options[row.id] = {
      colors,
      sizes,
      stock,
      variantIds,
      gallery: images.map((image) => image.image_url),
    };

    return {
      id: row.id,
      slug: row.slug,
      name: row.name_en,
      ar: row.name_ar,
      category: row.categories?.name_en || "All",
      arCategory: row.categories?.name_ar || "",
      categorySlug: row.categories?.slug || "",
      price: Number(row.price),
      oldPrice: row.compare_at_price == null ? null : Number(row.compare_at_price),
      tag: row.tag,
      image: images[0]?.image_url || "",
    };
  });

  const categories = (categoryRows || []).map((row) => ({
    id: row.id,
    slug: row.slug,
    name_en: row.name_en,
    name_ar: row.name_ar,
  }));

  return { products, options, categories };
}

const GUEST_ACCESS_STORAGE_KEY = "rayan-studio-guest-order-access-v1";

export function getGuestOrderAccessToken() {
  let token = window.localStorage.getItem(GUEST_ACCESS_STORAGE_KEY);
  if (/^[a-f0-9]{64}$/.test(token || "")) return token;

  if (!window.crypto?.getRandomValues) {
    throw new Error("Secure browser storage is unavailable. Please use an updated browser.");
  }

  const bytes = new Uint8Array(32);
  window.crypto.getRandomValues(bytes);
  token = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
  window.localStorage.setItem(GUEST_ACCESS_STORAGE_KEY, token);
  return token;
}

export async function createGuestOrder(order) {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error("The store is not connected to its database.");
  }

  const accessToken = getGuestOrderAccessToken();
  const { data, error } = await supabase.rpc("create_guest_order_with_access", {
    p_order: order,
    p_access_token: accessToken,
  });

  if (error) throw error;
  window.dispatchEvent(new Event("rayan-order-created"));
  return data;
}

export async function listGuestOrders() {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error("The store is not connected to its database.");
  }

  const accessToken = window.localStorage.getItem(GUEST_ACCESS_STORAGE_KEY);
  if (!/^[a-f0-9]{64}$/.test(accessToken || "")) return [];

  const { data, error } = await supabase.rpc("list_guest_orders", {
    p_access_token: accessToken,
  });

  if (error) throw error;
  return Array.isArray(data) ? data : [];
}

export async function cancelGuestOrder(orderNumber) {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error("The store is not connected to its database.");
  }

  const accessToken = window.localStorage.getItem(GUEST_ACCESS_STORAGE_KEY);
  if (!/^[a-f0-9]{64}$/.test(accessToken || "")) {
    throw new Error("Order access is unavailable in this browser.");
  }

  const { data, error } = await supabase.rpc("cancel_guest_order", {
    p_order_number: orderNumber,
    p_access_token: accessToken,
  });

  if (error) throw error;
  if (data?.success) window.dispatchEvent(new Event("rayan-order-created"));
  return data;
}

export async function trackGuestOrder(orderNumber, phone) {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error("The store is not connected to its database.");
  }

  const accessToken = getGuestOrderAccessToken();
  const { data, error } = await supabase.rpc("claim_guest_order", {
    p_order_number: orderNumber,
    p_phone: phone,
    p_access_token: accessToken,
  });

  if (error) throw error;
  window.dispatchEvent(new Event("rayan-order-created"));
  return data;
}
