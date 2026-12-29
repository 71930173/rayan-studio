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

export async function createGuestOrder(order) {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error("The store is not connected to its database.");
  }

  const { data, error } = await supabase.rpc("create_guest_order", {
    p_order: order,
  });

  if (error) throw error;
  return data;
}


export async function trackGuestOrder(orderNumber, phone) {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error("The store is not connected to its database.");
  }

  const { data, error } = await supabase.rpc("track_guest_order", {
    p_order_number: orderNumber,
    p_phone: phone,
  });

  if (error) throw error;
  return data;
}
