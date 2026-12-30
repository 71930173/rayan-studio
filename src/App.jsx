import { useEffect, useMemo, useState } from "react";
import { createGuestOrder, fetchStorefront } from "./lib/storeApi";
import { isSupabaseConfigured } from "./lib/supabase";
import AdminApp from "./AdminApp";
import OrderTracking from "./OrderTracking";
import {
  ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Check, ChevronDown,
  ChevronLeft, ChevronRight, Heart, Instagram, Menu, Minus, Plus, Search, ShoppingBag, Sparkles, X
} from "lucide-react";

const products = [
  { id: 1, name: "Sculpted Ceramic Vase", ar: "مزهرية سيراميك منحوتة", category: "Decor", arCategory: "ديكور", price: 32, oldPrice: 42, tag: "Bestseller", image: "https://images.unsplash.com/photo-1578500494198-246f612d3b3d?auto=format&fit=crop&w=900&q=85" },
  { id: 2, name: "Ribbed Glass Set", ar: "طقم كؤوس زجاجية", category: "Kitchen", arCategory: "مطبخ", price: 24, image: "https://images.unsplash.com/photo-1513558161293-cdaf765edfd4?auto=format&fit=crop&w=900&q=85" },
  { id: 3, name: "Linen Cushion Cover", ar: "غطاء وسادة كتان", category: "Living", arCategory: "منزل", price: 18, oldPrice: 25, tag: "−28%", image: "https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?auto=format&fit=crop&w=900&q=85" },
  { id: 4, name: "Oak Serving Board", ar: "لوح تقديم من خشب البلوط", category: "Kitchen", arCategory: "مطبخ", price: 29, image: "https://images.unsplash.com/photo-1603199506016-b9a594b593c0?auto=format&fit=crop&w=900&q=85" },
  { id: 5, name: "Ambient Table Lamp", ar: "مصباح طاولة هادئ", category: "Decor", arCategory: "ديكور", price: 56, tag: "New", image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=900&q=85" },
  { id: 6, name: "Minimal Ceramic Bowl", ar: "وعاء سيراميك بسيط", category: "Kitchen", arCategory: "مطبخ", price: 21, image: "https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=900&q=85" },
];


const productOptions = {
  1: { colors: [{name:"Sand",ar:"رملي",hex:"#c9b99f"},{name:"Charcoal",ar:"فحمي",hex:"#555650"}], sizes:["One size"], stock:{"Sand|One size":5,"Charcoal|One size":0}, gallery:["https://images.unsplash.com/photo-1578500494198-246f612d3b3d?auto=format&fit=crop&w=1100&q=90","https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=1100&q=90","https://images.unsplash.com/photo-1612196808214-b7e1d6145a8c?auto=format&fit=crop&w=1100&q=90"] },
  2: { colors: [{name:"Clear",ar:"شفاف",hex:"#d9dedb"},{name:"Amber",ar:"كهرماني",hex:"#b87942"},{name:"Smoke",ar:"دخاني",hex:"#777b79"}], sizes:["Set of 2","Set of 4"], stock:{"Clear|Set of 2":8,"Clear|Set of 4":4,"Amber|Set of 2":3,"Amber|Set of 4":0,"Smoke|Set of 2":0,"Smoke|Set of 4":0}, gallery:["https://images.unsplash.com/photo-1513558161293-cdaf765edfd4?auto=format&fit=crop&w=1100&q=90","https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=1100&q=90","https://images.unsplash.com/photo-1532634896-26909d0d4b9b?auto=format&fit=crop&w=1100&q=90"] },
  3: { colors: [{name:"Oat",ar:"شوفاني",hex:"#c9bda8"},{name:"Olive",ar:"زيتوني",hex:"#777a60"},{name:"Clay",ar:"طيني",hex:"#a96f5e"}], sizes:["45 × 45 cm","50 × 50 cm"], stock:{"Oat|45 × 45 cm":7,"Oat|50 × 50 cm":3,"Olive|45 × 45 cm":2,"Olive|50 × 50 cm":0,"Clay|45 × 45 cm":0,"Clay|50 × 50 cm":0}, gallery:["https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?auto=format&fit=crop&w=1100&q=90","https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?auto=format&fit=crop&w=1100&q=90","https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1100&q=90"] },
  4: { colors: [{name:"Natural Oak",ar:"بلوط طبيعي",hex:"#b58a5b"},{name:"Dark Walnut",ar:"جوز داكن",hex:"#60432f"}], sizes:["Small","Large"], stock:{"Natural Oak|Small":4,"Natural Oak|Large":2,"Dark Walnut|Small":0,"Dark Walnut|Large":3}, gallery:["https://images.unsplash.com/photo-1603199506016-b9a594b593c0?auto=format&fit=crop&w=1100&q=90","https://images.unsplash.com/photo-1594736797933-d0c3d9e7a9c1?auto=format&fit=crop&w=1100&q=90","https://images.unsplash.com/photo-1603199506016-b9a594b593c0?auto=format&fit=crop&w=1100&q=90"] },
  5: { colors: [{name:"Ivory",ar:"عاجي",hex:"#e6dfd0"},{name:"Black",ar:"أسود",hex:"#30312d"}], sizes:["One size"], stock:{"Ivory|One size":3,"Black|One size":0}, gallery:["https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=1100&q=90","https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=1100&q=90","https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=1100&q=90"] },
  6: { colors: [{name:"Chalk",ar:"طباشيري",hex:"#e5dfd2"},{name:"Terracotta",ar:"تيراكوتا",hex:"#a96750"}], sizes:["Small","Medium","Large"], stock:{"Chalk|Small":5,"Chalk|Medium":3,"Chalk|Large":0,"Terracotta|Small":0,"Terracotta|Medium":2,"Terracotta|Large":1}, gallery:["https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=1100&q=90","https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=1100&q=90","https://images.unsplash.com/photo-1578500494198-246f612d3b3d?auto=format&fit=crop&w=1100&q=90"] }
};

const copy = {
  en: {
    announcement: "A LITTLE SOMETHING BEAUTIFUL — FREE DELIVERY ON ORDERS OVER $75",
    nav: ["Home", "Shop", "Collections", "Our story", "My orders"],
    search: "Search for something lovely...",
    heroEyebrow: "THE ART OF EVERYDAY LIVING",
    heroTitle: "Make room for\nbeautiful things.",
    heroText: "Thoughtful details. Timeless pieces. A more beautiful everyday starts here.",
    explore: "Explore the collection",
    note: "Curated for the way you live.",
    shopBy: "A PLACE FOR EVERYTHING",
    categoriesTitle: "Find your kind of lovely.",
    categories: ["All pieces", "Decor", "Kitchen", "Living"],
    featured: "THE GOOD THINGS",
    featuredTitle: "Little details. Big difference.",
    outOfStockEyebrow: "CURRENTLY UNAVAILABLE",
    outOfStockTitle: "Temporarily out of stock.",
    outOfStockLabel: "OUT OF STOCK",
    viewAll: "View all pieces",
    add: "Add to bag", buyNow: "Buy now", details: "View details", color: "Colour", size: "Size", unavailable: "Sold out", lowStock: "Only {count} left", description: "Thoughtfully selected to bring a little more beauty to everyday moments.", galleryLabel: "Product gallery", close: "Close product details",
    sale: "Sale",
    new: "New",
    best: "Bestseller",
    storyEyebrow: "A SLOWER, LOVELIER WAY",
    storyTitle: "The everyday deserves a little extra.",
    storyText: "Rayan Studio brings together considered home, kitchen and lifestyle pieces — chosen to make ordinary moments feel special.",
    storyButton: "A little about us",
    newsletter: "A note from us, now and then.",
    newsletterText: "New arrivals, thoughtful finds and little things worth sharing.",
    email: "Your email address",
    subscribe: "Sign me up",
    footerText: "Thoughtful pieces for a beautiful everyday.",
    rights: "© 2026 Rayan Studio. Made for living well.",
    bag: "Your bag",
    empty: "Your bag is waiting for something lovely.",
    subtotal: "Subtotal",
    checkout: "Continue to checkout",
    continue: "Continue shopping",
    searchResults: "Search results",
    noResults: "No pieces found. Try another search.",
    clearSearch: "Clear search and view all pieces",
    favorites: "Favorites", saved: "Saved pieces", emptyFavorites: "Your saved pieces will appear here.", removeFavorite: "Remove", viewDetails: "View details",
    showing: "Showing", pageOf: "of", pieces: "pieces", previous: "Previous page", next: "Next page",
    language: "العربية",
  },
  ar: {
    announcement: "تفاصيل جميلة لحياتك اليومية — توصيل مجاني للطلبات فوق ٧٥$",
    nav: ["الرئيسية", "تسوّق", "المجموعات", "قصتنا", "طلباتي"],
    search: "ابحث عن شيء جميل...",
    heroEyebrow: "فن الحياة اليومية",
    heroTitle: "مساحة لأشياء\nتستحق الجمال.",
    heroText: "تفاصيل مدروسة وقطع خالدة. يومك الجميل يبدأ من هنا.",
    explore: "اكتشف المجموعة",
    note: "اختيارات تليق بأسلوب حياتك.",
    shopBy: "لكل شيء مكانه",
    categoriesTitle: "اكتشف ما يشبه ذوقك.",
    categories: ["كل المنتجات", "ديكور", "مطبخ", "منزل"],
    featured: "اختياراتنا المميزة",
    featuredTitle: "تفاصيل صغيرة. فرق كبير.",
    outOfStockEyebrow: "غير متوفر حالياً",
    outOfStockTitle: "منتجات نفد مخزونها مؤقتاً.",
    outOfStockLabel: "نفد المخزون",
    viewAll: "عرض كل المنتجات",
    add: "أضف إلى السلة", buyNow: "اشترِ الآن", details: "عرض التفاصيل", color: "اللون", size: "الحجم", unavailable: "نفد المخزون", lowStock: "بقي {count} فقط", description: "قطعة مختارة بعناية لتضيف لمسة من الجمال إلى تفاصيل يومك.", galleryLabel: "صور المنتج", close: "إغلاق تفاصيل المنتج",
    sale: "تخفيض",
    new: "جديد",
    best: "الأكثر مبيعاً",
    storyEyebrow: "أسلوب أجمل للحياة",
    storyTitle: "التفاصيل اليومية تستحق المزيد من الجمال.",
    storyText: "يجمع Rayan Studio قطعاً مختارة بعناية للمنزل والمطبخ ونمط الحياة، لتجعل اللحظات العادية أكثر تميزاً.",
    storyButton: "قصتنا",
    newsletter: "رسالة صغيرة منّا إليك.",
    newsletterText: "وصل حديثاً، اختيارات مميزة وأشياء جميلة تستحق المشاركة.",
    email: "بريدك الإلكتروني",
    subscribe: "اشترك",
    footerText: "قطع مختارة بعناية ليوم أجمل.",
    rights: "© 2026 Rayan Studio. صُنع لتعيش أجمل.",
    bag: "سلة مشترياتك",
    empty: "سلتك بانتظار شيء جميل.",
    subtotal: "المجموع",
    checkout: "متابعة إلى إتمام الطلب",
    continue: "متابعة التسوق",
    searchResults: "نتائج البحث",
    noResults: "لم نعثر على منتجات تطابق بحثك.",
    clearSearch: "مسح البحث وعرض كل المنتجات",
    favorites: "المفضلة", saved: "منتجاتك المفضلة", emptyFavorites: "لم تحفظ أي منتجات بعد.", removeFavorite: "إزالة", viewDetails: "عرض التفاصيل",
    showing: "عرض", pageOf: "من", pieces: "منتجات", previous: "الصفحة السابقة", next: "الصفحة التالية",
    language: "English",
  },
};

const fallbackCategories = [
  { slug: "Decor", name_en: "Decor", name_ar: "ديكور" },
  { slug: "Kitchen", name_en: "Kitchen", name_ar: "مطبخ" },
  { slug: "Living", name_en: "Living", name_ar: "منزل" },
];
const PRODUCTS_PER_PAGE = 12;
const getPageItems = (current, total) => {
  if (total <= 5) return Array.from({ length: total }, (_, index) => index + 1);
  const pages = new Set([1, total, current, current - 1, current + 1]);
  if (current <= 3) [2, 3, 4].forEach((page) => pages.add(page));
  if (current >= total - 2) [total - 3, total - 2, total - 1].forEach((page) => pages.add(page));
  const sorted = [...pages].filter((page) => page >= 1 && page <= total).sort((a, b) => a - b);
  return sorted.reduce((items, page, index) => {
    if (index && page - sorted[index - 1] > 1) items.push("ellipsis-" + page);
    items.push(page);
    return items;
  }, []);
};

function StorefrontApp() {
  const [catalogProducts, setCatalogProducts] = useState(products);
  const [catalogOptions, setCatalogOptions] = useState(productOptions);
  const [catalogCategories, setCatalogCategories] = useState(fallbackCategories);
  const [lang, setLang] = useState("en");
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [cart, setCart] = useState(() => {
    try { const stored = localStorage.getItem("rayan-studio-cart"); return stored ? JSON.parse(stored) : []; }
    catch { return []; }
  });
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [checkoutBusy, setCheckoutBusy] = useState(false);
  const [checkoutItems, setCheckoutItems] = useState(null);
  const [checkoutError, setCheckoutError] = useState("");
  const [completedOrder, setCompletedOrder] = useState(null);
  const [checkoutForm, setCheckoutForm] = useState({ customer_name: "", customer_email: "", customer_phone: "", shipping_address: "", shipping_city: "", shipping_country: "Lebanon", customer_notes: "" });
  const [favoritesOpen, setFavoritesOpen] = useState(false);
  const [favorites, setFavorites] = useState(() => {
    try { const stored = localStorage.getItem("rayan-studio-favorites"); return stored ? JSON.parse(stored) : []; }
    catch { return []; }
  });
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedColor, setSelectedColor] = useState("");
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedQty, setSelectedQty] = useState(1);
  const [purchaseIntent, setPurchaseIntent] = useState("add");
  const [activeImage, setActiveImage] = useState(0);
  const [notice, setNotice] = useState("");
  useEffect(() => {
    if (!isSupabaseConfigured) return undefined;
    let cancelled = false;
    fetchStorefront()
      .then(({ products: remoteProducts, options: remoteOptions, categories: remoteCategories }) => {
        if (!cancelled) {
          if (remoteProducts.length) {
            setCatalogProducts(remoteProducts);
            setCatalogOptions(remoteOptions);
            // Repair carts saved before the live Supabase catalog finished loading.
            setCart((current) => current.map((item) => {
              const savedName = String(item.name || "").trim().toLowerCase();
              const product = remoteProducts.find((candidate) =>
                (item.slug && candidate.slug === item.slug) ||
                (savedName && String(candidate.name || "").trim().toLowerCase() === savedName)
              );
              if (!product) return item;
              const variantId = remoteOptions[product.id]?.variantIds?.[item.color + "|" + item.size];
              if (!variantId) return item;
              return {
                ...item,
                ...product,
                id: product.id,
                variantId,
                variantKey: product.id + "-" + item.color + "-" + item.size,
              };
            }));
          }
          if (remoteCategories?.length) setCatalogCategories(remoteCategories);
        }
      })
      .catch((error) => console.error("Rayan Studio catalog could not be loaded:", error));
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    try { localStorage.setItem("rayan-studio-favorites", JSON.stringify(favorites)); } catch { /* Storage may be unavailable. */ }
  }, [favorites]);

  useEffect(() => {
    try { localStorage.setItem("rayan-studio-cart", JSON.stringify(cart)); } catch { /* Storage may be unavailable. */ }
  }, [cart]);

  const t = copy[lang];
  const rtl = lang === "ar";

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = rtl ? "rtl" : "ltr";
  }, [lang, rtl]);

  useEffect(() => {
    if (!selectedProduct && !cartOpen && !favoritesOpen && !checkoutOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setSelectedProduct(null);
        setCartOpen(false);
        setCheckoutOpen(false);
        setCheckoutItems(null);
        setFavoritesOpen(false);
        setMobileOpen(false);
        setMobileSearchOpen(false);
      }
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedProduct, cartOpen, favoritesOpen, checkoutOpen]);

  const visibleProducts = useMemo(() => catalogProducts.filter((p) => {
    const categoryMatch = category === "All" || (p.categorySlug || p.category) === category;
    const searchMatch = !query || [p.name, p.ar, p.category, p.arCategory].join(" ").toLowerCase().includes(query.toLowerCase());
    return categoryMatch && searchMatch;
  }), [catalogProducts, category, query]);
  const totalPages = Math.ceil(visibleProducts.length / PRODUCTS_PER_PAGE);
  const activePage = Math.min(currentPage, Math.max(totalPages, 1));
  const paginatedProducts = useMemo(() => visibleProducts.slice((activePage - 1) * PRODUCTS_PER_PAGE, activePage * PRODUCTS_PER_PAGE), [visibleProducts, activePage]);
  const pageItems = getPageItems(activePage, totalPages);
  useEffect(() => { setCurrentPage(1); }, [category, query]);
  const goToPage = (page) => {
    setCurrentPage(Math.max(1, Math.min(totalPages, page)));
    document.getElementById("shop")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  useEffect(() => {
    if (!query.trim()) return undefined;
    const timer = window.setTimeout(() => {
      document.getElementById("shop")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 650);
    return () => window.clearTimeout(timer);
  }, [query]);

  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const favoriteProducts = catalogProducts.filter((product) => favorites.includes(product.id));
  const toggleFavorite = (productId) => setFavorites((current) => current.includes(productId) ? current.filter((id) => id !== productId) : [...current, productId]);
  const checkoutLines = checkoutItems ?? cart;
  const subtotal = checkoutLines.reduce((sum, item) => sum + item.price * item.qty, 0);
  const checkoutItemCount = checkoutLines.reduce((sum, item) => sum + item.qty, 0);

  const stockFor = (product, color, size) => catalogOptions[product.id]?.stock?.[color + "|" + size] ?? productOptions[product.id]?.stock?.[color + "|" + size] ?? 0;
  const availableSizes = (product, color) => (catalogOptions[product.id] || productOptions[product.id]).sizes.filter((size) => stockFor(product, color, size) > 0);
  const outOfStockProducts = catalogProducts.filter((product) => {
    const options = catalogOptions[product.id] || productOptions[product.id];
    return options.colors.every((color) => options.sizes.every((size) => stockFor(product, color.name, size) === 0));
  });
  const openProduct = (product, intent = "add") => {
    const options = catalogOptions[product.id] || productOptions[product.id];
    const firstColor = options.colors.find((color) => options.sizes.some((size) => stockFor(product, color.name, size) > 0));
    const firstSize = firstColor ? availableSizes(product, firstColor.name)[0] : options.sizes[0];
    setSelectedProduct(product); setSelectedColor(firstColor?.name || options.colors[0].name);
    setSelectedSize(firstSize); setSelectedQty(1); setPurchaseIntent(intent); setActiveImage(0);
  };
  const addToCart = (product, color = selectedColor, size = selectedSize, quantity = selectedQty) => {
    const available = stockFor(product, color, size);
    if (!available || quantity > available) { setNotice(rtl ? "الكمية المطلوبة غير متوفرة" : "That quantity is not available"); return; }
    const variantKey = product.id + "-" + color + "-" + size;
    setCart((current) => {
      const found = current.find((item) => item.variantKey === variantKey);
      const variantId = catalogOptions[product.id]?.variantIds?.[color + "|" + size];
      return found ? current.map((item) => item.variantKey === variantKey ? { ...item, ...product, color, size, variantKey, variantId: variantId || item.variantId, qty: Math.min(available, item.qty + quantity) } : item) : [...current, { ...product, color, size, variantKey, variantId, qty: quantity }];
    });
    setSelectedProduct(null); setNotice(rtl ? "تمت إضافة المنتج إلى السلة" : "Added to your bag");
    window.setTimeout(() => setNotice(""), 2200);
  };
  const startBuyNow = (product, color = selectedColor, size = selectedSize, quantity = selectedQty) => {
    const available = stockFor(product, color, size);
    if (!available || quantity > available) { setNotice(rtl ? "الكمية المطلوبة غير متوفرة" : "That quantity is not available"); return; }
    const variantId = catalogOptions[product.id]?.variantIds?.[color + "|" + size];
    const line = { ...product, color, size, variantKey: product.id + "-" + color + "-" + size, variantId, qty: quantity };
    setCheckoutItems([line]);
    setSelectedProduct(null);
    setCheckoutError("");
    setCompletedOrder(null);
    setCheckoutOpen(true);
  };
  const changeQty = (variantKey, amount) => setCart((current) => current.map((item) => item.variantKey === variantKey ? { ...item, qty: Math.min(stockFor(item, item.color, item.size), item.qty + amount) } : item).filter((item) => item.qty > 0));

  const submitCheckout = async (event) => {
    event.preventDefault();
    if (checkoutBusy || !checkoutLines.length) return;
    setCheckoutBusy(true); setCheckoutError("");
    try {
      // Resolve every cart line against a fresh database catalog at checkout.
      // Never rely on a possibly stale variant ID stored in localStorage.
      const { products: liveProducts, options: liveOptions } = await fetchStorefront();
      const normalize = (value) => String(value || "").trim().toLocaleLowerCase();
      const items = checkoutLines.map((item) => {
        const product = liveProducts.find((candidate) =>
          (item.slug && candidate.slug === item.slug) ||
          (candidate.id === item.id) ||
          (normalize(item.name) && normalize(candidate.name) === normalize(item.name)) ||
          (normalize(item.ar) && normalize(candidate.ar) === normalize(item.ar))
        );
        if (!product) return { variant_id: null, quantity: item.qty };
        const variants = liveOptions[product.id]?.variantIds || {};
        const wanted = normalize(item.color) + "|" + normalize(item.size);
        const variantId = Object.entries(variants).find(([key]) => normalize(key) === wanted)?.[1];
        return { variant_id: variantId || null, quantity: item.qty };
      });
      if (items.some((item) => !item.variant_id)) throw new Error("stale-cart");
      const result = await createGuestOrder({ ...checkoutForm, items });
      setCompletedOrder(result); if (checkoutItems === null) setCart([]);
    } catch (error) {
      console.error("Rayan Studio checkout failed:", error);
      const message = String(error?.message || "");
      setCheckoutError(message === "stale-cart" ? (rtl ? "بعض المنتجات قديمة في السلة. احذفها وأضفها مجدداً." : "Some bag items are outdated. Remove them and add them again.") : message.includes("Insufficient stock") || message.includes("no longer available") ? (rtl ? "تغيّرت الكمية المتوفرة لأحد المنتجات. حدّث السلة وحاول مجدداً." : "Stock availability has changed. Review your bag and try again.") : message.includes("valid customer") ? (rtl ? "يرجى التأكد من الاسم ورقم الهاتف وعنوان التوصيل." : "Please check your name, phone number and delivery address.") : (rtl ? "تعذّر إرسال الطلب الآن. تحقق من البيانات وحاول مجدداً." : "Your order could not be submitted. Check your details and try again."));
    } finally { setCheckoutBusy(false); }
  };
  const closeCheckout = () => { setCheckoutOpen(false); setCompletedOrder(null); setCheckoutError(""); setCheckoutItems(null); };

  const categoryLabel = (item) => rtl ? item.name_ar : item.name_en;

  return (
    <div className={rtl ? "site rtl" : "site"} dir={rtl ? "rtl" : "ltr"}>
      <div className="announcement"><Sparkles size={13} /> <span>{t.announcement}</span></div>
      <header className="header">
        <button className="icon-button mobile-menu" aria-label={rtl ? "فتح القائمة" : "Open menu"} aria-expanded={mobileOpen} aria-controls="primary-navigation" onClick={() => setMobileOpen(!mobileOpen)}><Menu /></button>
        <nav id="primary-navigation" className={mobileOpen ? "main-nav open" : "main-nav"}>
          {t.nav.map((item, i) => <a key={item} href={i === 1 ? "#shop" : i === 3 ? "#story" : i === 4 ? "#track" : "#top"} onClick={() => setMobileOpen(false)}>{item}</a>)}
        </nav>
        <a href="#top" className="wordmark" aria-label="Rayan Studio home">RAYAN<span>STUDIO</span><i>.</i></a>
        <div className="header-actions">
          <button className="mobile-search-toggle icon-button" aria-label={rtl ? "فتح البحث" : "Open search"} aria-expanded={mobileSearchOpen} onClick={() => setMobileSearchOpen((open) => !open)}><Search size={19} /></button>
          <label className={mobileSearchOpen ? "search-box mobile-search-expanded" : "search-box"}><Search size={17} /><input value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" }); }} placeholder={t.search} /></label>
          <button className="language-button" onClick={() => setLang(rtl ? "en" : "ar")}>{t.language}</button>
          <button className="icon-button favorites-button" aria-label={t.favorites} onClick={() => setFavoritesOpen(true)}>
            <Heart size={19} /><span className="bag-label">{t.favorites}</span>{favorites.length > 0 && <b className="bag-count">{favorites.length}</b>}
          </button>
          <button className="icon-button bag-button" aria-label={rtl ? "فتح سلة المشتريات" : "Open shopping bag"} onClick={() => setCartOpen(true)}>
            <ShoppingBag size={19} /><span className="bag-label">{t.bag}</span>{cartCount > 0 && <b className="bag-count">{cartCount}</b>}
          </button>
        </div>
      </header>

      <main id="top">
        <section className="hero">
          <div className="hero-copy">
            <div className="eyebrow"><span />{t.heroEyebrow}</div>
            <h1>{t.heroTitle.split("\n").map((line, i) => <span key={i}>{line}</span>)}</h1>
            <p>{t.heroText}</p>
            <a href="#shop" className="primary-button">{t.explore}<ArrowUpRight size={17} /></a>
            <div className="hero-note"><span className="note-line" />{t.note}</div>
          </div>
          <div className="hero-visual">
            <img className="hero-image" src="https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1500&q=90" alt="Warm, curated modern living room" />
            <div className="image-caption"><span>01 / 03</span><span>THE ART OF HOME</span></div>
            <div className="floating-stamp"><span>LIVE</span><b>beautifully</b><span>EVERY DAY</span></div>
          </div>
          <div className="hero-side-note">OBJECTS WITH INTENTION — EST. 2026</div>
        </section>

        <section className="category-intro section-wrap">
          <div className="section-kicker">{t.shopBy}</div>
          <h2>{t.categoriesTitle}</h2>
          <div className="category-pills">
            {[{ slug: "All", name_en: t.categories[0], name_ar: t.categories[0] }, ...catalogCategories].map((item) => <button key={item.slug} className={category === item.slug ? "category-pill active" : "category-pill"} onClick={() => { setCategory(item.slug); document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" }); }}>{item.slug === "All" ? t.categories[0] : categoryLabel(item)} <ArrowUpRight size={14} /></button>)}
          </div>
        </section>

        <section className="catalogProducts-section section-wrap" id="shop">
          <div className="section-heading">
            <div><div className="section-kicker">{t.featured}</div><h2>{query ? t.searchResults : t.featuredTitle}</h2></div>
            <a href="#shop" className="text-link" onClick={() => { setCategory("All"); setQuery(""); }}>{t.viewAll}<ArrowUpRight size={16} /></a>
          </div>
          <form className="catalog-search" onSubmit={(e) => { e.preventDefault(); document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" }); }}>
            <Search size={17} />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t.search} aria-label={t.search} />
            {query && <button type="button" onClick={() => setQuery("")} aria-label={rtl ? "مسح البحث" : "Clear search"}><X size={16} /></button>}
          </form>
          {query.trim() && <div className="search-feedback">{visibleProducts.length} {rtl ? "منتجات" : visibleProducts.length === 1 ? "piece found" : "pieces found"}</div>}
          <div className="product-grid">
            {paginatedProducts.map((product, index) => (
              <article className="product-card" key={product.id}>
                <div className="product-image-wrap" onClick={() => openProduct(product)}>
                  <img src={product.image} alt={rtl ? product.ar : product.name} loading="lazy" />
                  {product.tag && <span className="product-tag">{product.tag === "New" ? t.new : product.tag === "Bestseller" ? t.best : product.tag}</span>}
                  
                  <button className="quick-add" onClick={(event) => { event.stopPropagation(); openProduct(product); }}><ArrowUpRight size={17} />{t.details}</button>
                </div>
                <div className="product-info" onClick={() => openProduct(product)} role="button" tabIndex={0} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); openProduct(product); } }}>
                  <div><span className="product-category">{rtl ? product.arCategory : product.category}</span><span className="product-index">{String((activePage - 1) * PRODUCTS_PER_PAGE + index + 1).padStart(2, "0")}</span></div>
                  <h3>{rtl ? product.ar : product.name}</h3>
                  <div className="price-row"><strong>${product.price.toFixed(2)}</strong>{product.oldPrice && <del>${product.oldPrice.toFixed(2)}</del>}</div>
                </div>
                <div className="product-card-actions">
                  <button type="button" className="product-card-add" onClick={() => openProduct(product, "add")}>{t.add}</button>
                  <button type="button" className="product-card-buy" onClick={() => openProduct(product, "buy")}>{t.buyNow}</button>
                </div>
              </article>
            ))}
            {visibleProducts.length === 0 && <div className="no-results"><span className="no-results-mark"><Search size={22} /></span><strong>{t.noResults}</strong><p>{rtl ? "جرّب اسماً أو تصنيفاً مختلفاً." : "Try a different product name or category."}</p><button type="button" onClick={() => { setQuery(""); setCategory("All"); }}>{t.clearSearch}</button></div>}
          </div>
          {totalPages > 1 && <nav className="catalog-pagination" aria-label={rtl ? "التنقل بين صفحات المنتجات" : "Product pages"}>
            <div className="pagination-meta"><span>{t.showing}</span> <strong>{(activePage - 1) * PRODUCTS_PER_PAGE + 1}–{Math.min(activePage * PRODUCTS_PER_PAGE, visibleProducts.length)}</strong> <span>{t.pageOf}</span> <strong>{visibleProducts.length}</strong> <span>{t.pieces}</span></div>
            <div className="pagination-controls">
              <button type="button" className="pagination-arrow" onClick={() => goToPage(activePage - 1)} disabled={activePage === 1} aria-label={t.previous}><ChevronLeft size={17} /></button>
              {pageItems.map((item) => typeof item === "number"
                ? <button type="button" key={"page-" + item} className={activePage === item ? "pagination-number active" : "pagination-number"} aria-current={activePage === item ? "page" : undefined} onClick={() => goToPage(item)}>{String(item).padStart(2, "0")}</button>
                : <span className="pagination-ellipsis" key={item}>···</span>)}
              <button type="button" className="pagination-arrow" onClick={() => goToPage(activePage + 1)} disabled={activePage === totalPages} aria-label={t.next}><ChevronRight size={17} /></button>
            </div>
            <div className="pagination-progress" aria-hidden="true"><span style={{ width: ((activePage / totalPages) * 100) + "%" }} /></div>
          </nav>}
        </section>

        {outOfStockProducts.length > 0 && <section className="catalogProducts-section out-of-stock-section section-wrap" aria-labelledby="out-of-stock-title">
          <div className="section-heading">
            <div><div className="section-kicker">{t.outOfStockEyebrow}</div><h2 id="out-of-stock-title">{t.outOfStockTitle}</h2></div>
          </div>
          <div className="product-grid">
            {outOfStockProducts.map((product) => (
              <article className="product-card out-of-stock-card" key={"out-of-stock-" + product.id}>
                <div className="product-image-wrap" onClick={() => openProduct(product)}>
                  <img src={product.image} alt={rtl ? product.ar : product.name} loading="lazy" />
                  <span className="stock-status-tag">{t.outOfStockLabel}</span>
                  <button className="quick-add" onClick={(event) => { event.stopPropagation(); openProduct(product); }}><ArrowUpRight size={17} />{t.details}</button>
                </div>
                <div className="product-info" onClick={() => openProduct(product)} role="button" tabIndex={0} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); openProduct(product); } }}>
                  <div><span className="product-category">{rtl ? product.arCategory : product.category}</span><span className="product-index">{t.outOfStockLabel}</span></div>
                  <h3>{rtl ? product.ar : product.name}</h3>
                  <div className="price-row"><strong>${product.price.toFixed(2)}</strong>{product.oldPrice && <del>${product.oldPrice.toFixed(2)}</del>}</div>
                </div>
              </article>
            ))}
          </div>
        </section>}

        <section className="story-section" id="story">
          <div className="story-image"><img src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=85" alt="Thoughtfully styled home interior" /></div>
          <div className="story-copy"><div className="section-kicker">{t.storyEyebrow}</div><h2>{t.storyTitle}</h2><p>{t.storyText}</p><a href="#top" className="text-link">{t.storyButton}<ArrowUpRight size={16} /></a><div className="story-number">R / S — 001</div></div>
        </section>

        <OrderTracking lang={lang} />

        <section className="newsletter-section">
          <div className="newsletter-mark">R.</div>
          <div><div className="section-kicker">A GOOD THING IN YOUR INBOX</div><h2>{t.newsletter}</h2><p>{t.newsletterText}</p></div>
          <div className="newsletter-form newsletter-coming-soon"><span>{rtl ? "قريباً — نعمل على تجهيز رسالتنا البريدية." : "Coming soon — our newsletter is being prepared."}</span></div>
        </section>
      </main>

      <footer className="footer">
        <div className="footer-top"><a href="#top" className="wordmark footer-logo">RAYAN<span>STUDIO</span><i>.</i></a><p>{t.footerText}</p><a className="social-link" href="https://instagram.com" target="_blank" rel="noreferrer"><Instagram size={17} /> Instagram <ArrowUpRight size={13} /></a></div>
        <div className="footer-bottom"><span>{t.rights}</span><span>LEBANON · ONLINE STORE</span><a href="#top">BACK TO TOP ↑</a></div>
      </footer>

      {selectedProduct && (() => {
        const options = catalogOptions[selectedProduct.id] || productOptions[selectedProduct.id];
        const gallery = options.gallery;
        const currentStock = stockFor(selectedProduct, selectedColor, selectedSize);
        const chosenColor = options.colors.find((color) => color.name === selectedColor);
        return <div className="product-modal-backdrop" onClick={() => setSelectedProduct(null)}>
          <section className="product-modal" role="dialog" aria-modal="true" onClick={(event) => event.stopPropagation()}>
            <button className="product-modal-close" onClick={() => setSelectedProduct(null)} aria-label={t.close}><X size={20} /></button>
            <div className="product-gallery">
              <div className="product-main-image"><img src={gallery[activeImage]} alt={rtl ? selectedProduct.ar : selectedProduct.name} /></div>
              <div className="product-thumbnails">{gallery.map((src, index) => <button key={selectedProduct.id + "-" + index} className={activeImage === index ? "product-thumb active" : "product-thumb"} onClick={() => setActiveImage(index)}><img src={src} alt={t.galleryLabel + " " + (index + 1)} /></button>)}</div>
            </div>
            <div className="product-detail-copy">
              <span className="product-category">{rtl ? selectedProduct.arCategory : selectedProduct.category}</span>
              <h2>{rtl ? selectedProduct.ar : selectedProduct.name}</h2>
              <div className="detail-price"><strong>${selectedProduct.price.toFixed(2)}</strong>{selectedProduct.oldPrice && <del>${selectedProduct.oldPrice.toFixed(2)}</del>}</div>
              <button type="button" className={favorites.includes(selectedProduct.id) ? "favorite-detail-button active" : "favorite-detail-button"} onClick={() => toggleFavorite(selectedProduct.id)}><Heart size={16} fill={favorites.includes(selectedProduct.id) ? "currentColor" : "none"} />{favorites.includes(selectedProduct.id) ? (rtl ? "أُضيف إلى المفضلة" : "Saved to favorites") : (rtl ? "أضف إلى المفضلة" : "Add to favorites")}</button>
              <p className="detail-description">{t.description}</p>
              <div className="variant-block"><div className="variant-heading"><span>{t.color}</span><strong>{rtl ? chosenColor?.ar : selectedColor}</strong></div>
                <div className="color-options">{options.colors.map((color) => {
                  const inStock = options.sizes.some((size) => stockFor(selectedProduct, color.name, size) > 0);
                  return <button key={color.name} className={"color-option " + (selectedColor === color.name ? "active " : "") + (!inStock ? "sold-out" : "")} style={{ "--swatch": color.hex }} disabled={!inStock} onClick={() => { setSelectedColor(color.name); setSelectedSize(availableSizes(selectedProduct, color.name)[0] || ""); setSelectedQty(1); setActiveImage(0); }} aria-label={color.name} title={rtl ? color.ar : color.name}><span /></button>;
                })}</div>
              </div>
              <div className="variant-block"><div className="variant-heading"><span>{t.size}</span></div>
                <div className="size-options">{options.sizes.filter((size) => stockFor(selectedProduct, selectedColor, size) > 0).map((size) => {
                  const inStock = stockFor(selectedProduct, selectedColor, size) > 0;
                  return <button key={size} className={"size-option " + (selectedSize === size ? "active " : "") + (!inStock ? "sold-out" : "")} disabled={!inStock} onClick={() => { setSelectedSize(size); setSelectedQty(1); }}>{size}</button>;
                })}</div>
              </div>
              <div className="detail-stock">{currentStock > 0 ? (currentStock <= 3 ? t.lowStock.replace("{count}", currentStock) : (rtl ? "متوفر في المخزون" : "In stock")) : t.unavailable}</div>
              <div className="detail-purchase-row">
                <div className="detail-quantity"><button disabled={selectedQty <= 1} onClick={() => setSelectedQty((qty) => Math.max(1, qty - 1))}><Minus size={14} /></button><span>{selectedQty}</span><button disabled={selectedQty >= currentStock} onClick={() => setSelectedQty((qty) => Math.min(currentStock, qty + 1))}><Plus size={14} /></button></div>
                <button className="primary-button detail-add-button" disabled={!currentStock} onClick={() => purchaseIntent === "buy" ? startBuyNow(selectedProduct) : addToCart(selectedProduct)}>{purchaseIntent === "buy" ? t.buyNow : t.add}<ArrowRight size={17} /></button>
              </div>
              <div className="detail-assurance"><span><Check size={14} /> {rtl ? "اختيارات بجودة مدروسة" : "Thoughtfully selected quality"}</span><span><Check size={14} /> {rtl ? "تجربة تسوق آمنة" : "A considered shopping experience"}</span></div>
            </div>
          </section>
        </div>;
      })()}

      {favoritesOpen && <div className="drawer-backdrop favorites-backdrop" onClick={() => setFavoritesOpen(false)}>
        <aside className="cart-drawer favorites-drawer" onClick={(event) => event.stopPropagation()}>
          <div className="drawer-header"><h2>{t.saved} <span>({favoriteProducts.length})</span></h2><button className="icon-button" onClick={() => setFavoritesOpen(false)} aria-label={rtl ? "إغلاق المفضلة" : "Close favorites"}><X /></button></div>
          {favoriteProducts.length === 0 ? <div className="empty-cart"><Heart size={34} /><p>{t.emptyFavorites}</p><button className="primary-button" onClick={() => setFavoritesOpen(false)}>{t.continue}<ArrowLeft size={16} /></button></div> : <div className="cart-items favorites-items">{favoriteProducts.map((product) => <div className="cart-item favorite-item" key={product.id}><img src={product.image} alt={rtl ? product.ar : product.name} /><div className="cart-item-info"><h3>{rtl ? product.ar : product.name}</h3><strong>${product.price.toFixed(2)}</strong><button className="favorite-view-button" onClick={() => { setFavoritesOpen(false); openProduct(product); }}>{t.viewDetails}</button></div><button className="remove-item" onClick={() => toggleFavorite(product.id)} aria-label={t.removeFavorite}><X size={15} /></button></div>)}</div>}
        </aside>
      </div>}

      {checkoutOpen && <div className="checkout-backdrop" onClick={closeCheckout}>
        <section className="checkout-modal" role="dialog" aria-modal="true" aria-labelledby="checkout-title" dir={rtl ? "rtl" : "ltr"} onClick={(event) => event.stopPropagation()}>
          <button type="button" className="checkout-close" onClick={closeCheckout} aria-label={rtl ? "إغلاق" : "Close"}><X size={19} /></button>
          {completedOrder ? <div className="checkout-success">
            <span className="checkout-success-mark"><Check size={27} /></span>
            <div className="section-kicker">{rtl ? "تم استلام طلبك" : "ORDER RECEIVED"}</div>
            <h2 id="checkout-title">{rtl ? "شكراً لطلبك." : "Thank you for your order."}</h2>
            <p>{rtl ? "تم إرسال طلبك بنجاح. سنتواصل معك لتأكيد تفاصيل التوصيل." : "Your order has been placed successfully. We will contact you to confirm delivery details."}</p>
            <div className="checkout-order-number"><span>{rtl ? "رقم الطلب" : "Order number"}</span><strong>{completedOrder.order_number}</strong></div>
            <div className="checkout-order-number"><span>{rtl ? "الإجمالي" : "Order total"}</span><strong>$ {Number(completedOrder.total || 0).toFixed(2)}</strong></div>
            <p className="checkout-payment-note">{rtl ? "طريقة الدفع: نقداً عند الاستلام" : "Payment: Cash on delivery"}</p>
            <button type="button" className="primary-button checkout-submit" onClick={closeCheckout}>{rtl ? "متابعة التسوق" : "Continue shopping"}<ArrowRight size={16} /></button>
          </div> : <>
            <div className="section-kicker">{rtl ? "خطوة أخيرة" : "ONE LAST STEP"}</div>
            <h2 id="checkout-title">{rtl ? "تفاصيل التوصيل" : "Delivery details"}</h2>
            <p className="checkout-intro">{rtl ? "أدخل معلوماتك لإرسال الطلب. الدفع نقداً عند الاستلام." : "Enter your details to place your order. Payment is cash on delivery."}</p>
            <div className="checkout-order-summary"><span>{checkoutItemCount} {rtl ? "منتجات" : "items"}</span><strong>$ {subtotal.toFixed(2)}</strong></div>
            <form className="checkout-form" onSubmit={submitCheckout}>
              <label>{rtl ? "الاسم الكامل *" : "Full name *"}<input required minLength={2} maxLength={120} autoComplete="name" value={checkoutForm.customer_name} onChange={(e) => setCheckoutForm((v) => ({ ...v, customer_name: e.target.value }))} /></label>
              <div className="checkout-form-row">
                <label>{rtl ? "رقم الهاتف *" : "Phone number *"}<input required minLength={5} maxLength={40} type="tel" autoComplete="tel" value={checkoutForm.customer_phone} onChange={(e) => setCheckoutForm((v) => ({ ...v, customer_phone: e.target.value }))} /></label>
                <label>{rtl ? "البريد الإلكتروني" : "Email (optional)"}<input type="email" maxLength={254} autoComplete="email" value={checkoutForm.customer_email} onChange={(e) => setCheckoutForm((v) => ({ ...v, customer_email: e.target.value }))} /></label>
              </div>
              <label>{rtl ? "عنوان التوصيل *" : "Delivery address *"}<input required minLength={5} maxLength={500} autoComplete="street-address" value={checkoutForm.shipping_address} onChange={(e) => setCheckoutForm((v) => ({ ...v, shipping_address: e.target.value }))} /></label>
              <div className="checkout-form-row">
                <label>{rtl ? "المدينة" : "City"}<input maxLength={120} autoComplete="address-level2" value={checkoutForm.shipping_city} onChange={(e) => setCheckoutForm((v) => ({ ...v, shipping_city: e.target.value }))} /></label>
                <label>{rtl ? "البلد" : "Country"}<input required maxLength={120} autoComplete="country-name" value={checkoutForm.shipping_country} onChange={(e) => setCheckoutForm((v) => ({ ...v, shipping_country: e.target.value }))} /></label>
              </div>
              <label>{rtl ? "ملاحظات إضافية (اختياري)" : "Order notes (optional)"}<textarea rows={2} maxLength={1000} value={checkoutForm.customer_notes} onChange={(e) => setCheckoutForm((v) => ({ ...v, customer_notes: e.target.value }))} /></label>
              {checkoutError && <p className="checkout-error" role="alert">{checkoutError}</p>}
              <div className="checkout-order-summary"><span>{rtl ? "الإجمالي قبل التوصيل" : "Subtotal before delivery"}</span><strong>$ {subtotal.toFixed(2)}</strong></div>
              <button type="submit" className="primary-button checkout-submit" disabled={checkoutBusy || !checkoutLines.length}>{checkoutBusy ? (rtl ? "جارٍ إرسال الطلب..." : "Placing order...") : (rtl ? "تأكيد الطلب — الدفع عند الاستلام" : "Place order — cash on delivery")}<ArrowRight size={16} /></button>
              <p className="checkout-secure-note">{rtl ? "لن يتم خصم أي مبلغ إلكترونياً." : "No online payment will be taken."}</p>
            </form>
          </>}
        </section>
      </div>}

      {notice && <div className="toast"><Check size={16} />{notice}</div>}

      {cartOpen && <div className="drawer-backdrop" onClick={() => setCartOpen(false)}>
        <aside className="cart-drawer" onClick={(e) => e.stopPropagation()}>
          <div className="drawer-header"><h2>{t.bag} <span>({cartCount})</span></h2><button className="icon-button" onClick={() => setCartOpen(false)} aria-label="Close bag"><X /></button></div>
          {cart.length === 0 ? <div className="empty-cart"><ShoppingBag size={34} /><p>{t.empty}</p><button className="primary-button" onClick={() => setCartOpen(false)}>{t.continue}<ArrowLeft size={16} /></button></div> : <>
            <div className="cart-items">{cart.map((item) => <div className="cart-item" key={item.variantKey}><img src={item.image} alt="" /><div className="cart-item-info"><h3>{rtl ? item.ar : item.name}</h3><p className="cart-variant">{item.color} · {item.size}</p><strong>${item.price.toFixed(2)}</strong><div className="quantity-control"><button onClick={() => changeQty(item.variantKey, -1)} aria-label="Decrease quantity"><Minus size={13} /></button><span>{item.qty}</span><button onClick={() => changeQty(item.variantKey, 1)} aria-label="Increase quantity"><Plus size={13} /></button></div></div><button className="remove-item" onClick={() => changeQty(item.variantKey, -item.qty)}><X size={15} /></button></div>)}</div>
            <div className="cart-summary"><div><span>{t.subtotal}</span><strong>${subtotal.toFixed(2)}</strong></div><p>{rtl ? "تُحسب رسوم التوصيل عند تأكيد الطلب." : "Delivery fees are calculated when your order is placed."}</p><button className="primary-button checkout-button" onClick={() => { setCartOpen(false); setCheckoutItems(null); setCheckoutError(""); setCompletedOrder(null); setCheckoutOpen(true); }}>{t.checkout}<ArrowRight size={17} /></button></div>
          </>}
        </aside>
      </div>}
    </div>
  );
}

export default function App() {
  const recoveryCallback = window.location.hash.includes("type=recovery") || window.location.hash.includes("access_token=") && window.location.hash.includes("type=recovery");
  const adminPath = window.location.hash === "#admin" || window.location.pathname.endsWith("/admin") || recoveryCallback;
  return adminPath ? <AdminApp /> : <StorefrontApp />;
}
