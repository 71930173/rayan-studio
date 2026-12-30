import { useEffect, useMemo, useState } from "react";
import {
  Activity, ArrowDown, ArrowUp, BadgePercent, Boxes, Check, ChevronDown,
  CircleAlert, ClipboardList, CloudUpload, DollarSign, Eye, EyeOff, ImagePlus,
  LayoutDashboard, LogOut, Package, PackageX, Pencil, Plus, Save, Search, Settings,
  ShoppingBag, Tags, Trash2, UserRound, X
} from "lucide-react";
import { isSupabaseConfigured, supabase } from "./lib/supabase";
import "./admin.css";


const ADMIN_TRANSLATIONS = {
  "نظرة عامة": "Overview",
  "المنتجات": "Products",
  "التصنيفات": "Categories",
  "الطلبات": "Orders",
  "نفد المخزون": "Out of stock",
  "لا توجد منتجات نفد مخزونها.": "No out-of-stock products.",
  "المنتجات التي وصلت كميتها إلى صفر تظهر هنا. افتح تعديل المنتج وأضف الكمية الجديدة.": "Products with zero stock appear here. Edit a product and add the new quantity.",
  "نفد المخزون": "Out of stock",
  "إعادة توفير المخزون": "Restock",
  "الكمية المتاحة": "Available quantity",
  "سلة المحذوفات": "Trash",
  "استعادة": "Restore",
  "حذف نهائياً": "Delete permanently",
  "لا توجد منتجات محذوفة.": "The trash is empty.",
  "هل تريد نقل هذا المنتج إلى سلة المحذوفات؟": "Move this product to the trash?",
  "هل تريد استعادة هذا المنتج؟": "Restore this product?",
  "هل تريد حذف هذا المنتج نهائياً؟ لا يمكن التراجع عن ذلك.": "Permanently delete this product? This cannot be undone.",
  "تم نقل المنتج إلى سلة المحذوفات.": "Product moved to the trash.",
  "تمت استعادة المنتج بنجاح.": "Product restored successfully.",
  "تم حذف المنتج نهائياً.": "Product permanently deleted.",
  "تعذّر نقل المنتج إلى سلة المحذوفات.": "Could not move the product to the trash.",
  "تعذّرت استعادة المنتج.": "Could not restore the product.",
  "تعذّر حذف المنتج نهائياً. قد يكون مرتبطاً بطلب سابق.": "Could not permanently delete the product. It may be linked to an existing order.",
  "تأكيد العملية": "Confirm action",
  "حذف التصنيف": "Delete category",
  "حذف التصنيف «{name}»؟": "Delete category “{name}”?",
  "لا يمكن حذف تصنيف مرتبط بمنتجات. انقل المنتجات أولاً.": "This category has products assigned. Move them before deleting.",
  "تم حذف التصنيف.": "Category deleted.",
  "تم حفظ المنتج وتحديث بياناته.": "Product saved and updated.",
  "تم حفظ التصنيف.": "Category saved.",
  "تم حفظ إعدادات المتجر.": "Store settings saved.",
  "تم إخفاء المنتج.": "Product hidden.",
  "تم نشر المنتج.": "Product published.",
  "تم إلغاء الطلب وإرجاع الكمية إلى المخزون.": "Order cancelled and stock restored.",
  "تم تحديث الطلب.": "Order updated.",
  "المنتج": "Product",
  "إعدادات المتجر": "Store settings",
  "مساحة العمل": "WORKSPACE",
  "مدير المتجر": "Store administrator",
  "تسجيل الخروج": "Sign out",
  "عرض المتجر": "View storefront",
  "تحديث البيانات": "Refresh data",
  "مساحة إدارة RAYAN STUDIO": "RAYAN STUDIO ADMIN",
  "كل تفاصيل متجرك، في مكان واحد.": "Your store, all in one place.",
  "تابع المنتجات والمخزون والطلبات وحدّث متجرك بسهولة.": "Manage products, inventory and orders with ease.",
  "إضافة منتج جديد": "Add new product",
  "المنتجات المنشورة": "Published products",
  "من أصل": "of",
  "منتج": "products",
  "الطلبات الجديدة": "New orders",
  "بانتظار المراجعة": "Awaiting review",
  "المبيعات المدفوعة": "Paid sales",
  "من الطلبات المدفوعة": "From paid orders",
  "وحدات المخزون": "Inventory units",
  "متغير منخفض المخزون": "low-stock variants",
  "أحدث الطلبات": "Latest orders",
  "كل الطلبات": "All orders",
  "لا توجد طلبات بعد.": "No orders yet.",
  "تنبيهات المخزون": "Stock alerts",
  "قطعة": "units",
  "لا توجد تنبيهات مخزون حالياً.": "No stock alerts right now.",
  "إدارة المنتجات": "Product management",
  "تحكّم بالأسعار والصور والألوان والمقاسات والمخزون.": "Manage prices, images, colors, sizes and stock.",
  "منتج جديد": "New product",
  "ابحث عن منتج…": "Search products…",
  "المنتج": "Product",
  "التصنيف": "Category",
  "السعر": "Price",
  "المخزون": "Stock",
  "الحالة": "Status",
  "الإجراءات": "Actions",
  "وحدة": "units",
  "منشور": "Published",
  "مخفي": "Hidden",
  "تعديل": "Edit",
  "إخفاء": "Hide",
  "نشر": "Publish",
  "حذف": "Delete",
  "لا توجد منتجات مطابقة.": "No matching products.",
  "نظّم مجموعات المتجر بالعربية والإنجليزية.": "Organize your store collections in Arabic and English.",
  "إضافة تصنيف": "Add category",
  "طلبات العملاء": "Customer orders",
  "راجع التفاصيل وحدّث حالة كل طلب.": "Review details and update each order.",
  "طلب": "orders",
  "الكل": "All",
  "حالة الطلب": "Order status",
  "حالة الدفع": "Payment status",
  "طريقة الدفع": "Payment method",
  "ملاحظة العميل:": "Customer note:",
  "لا توجد طلبات في هذا التصنيف.": "No orders in this category.",
  "تحكّم بقواعد الشحن والعملة.": "Manage shipping rules and currency.",
  "رسوم الشحن": "Shipping fee",
  "تُطبّق على الطلبات التي لا تصل إلى حد الشحن المجاني.": "Applied to orders below the free-shipping threshold.",
  "حد الشحن المجاني": "Free shipping threshold",
  "قيمة الطلب التي يصبح عندها الشحن مجانياً.": "Order value at which shipping becomes free.",
  "العملة": "Currency",
  "حفظ الإعدادات": "Save settings",
  "مرحباً بعودتك.": "Welcome back.",
  "البريد الإلكتروني أو كلمة المرور غير صحيحة.": "Email or password is incorrect.",
  "سجّل الدخول للوصول إلى إدارة المتجر.": "Sign in to access your store dashboard.",
  "البريد الإلكتروني": "Email address",
  "كلمة المرور": "Password",
  "جارٍ الدخول…": "Signing in…",
  "تسجيل الدخول": "Sign in",
  "العودة إلى المتجر": "Back to storefront",
  "لا توجد صلاحية مدير.": "Admin access required.",
  "الحساب مسجّل، لكنه غير مضاف إلى قائمة مديري المتجر. أضف حسابك إلى جدول admin_roles ثم سجّل الدخول مجدداً.": "This account is signed in but is not assigned an admin role. Add it to admin_roles, then sign in again.",
  "جارٍ التحقق من صلاحيات الدخول…": "Verifying access…",
  "لوحة الإدارة": "Admin dashboard",
  "يجب إعداد متغيرات Supabase في إعدادات GitHub Actions أولاً.": "Supabase environment variables must be configured in GitHub Actions first.",
  "كل": "All",
  "المعلومات الأساسية": "Basic information",
  "اسم المنتج بالإنجليزية": "Product name (English)",
  "اسم المنتج بالعربية": "Product name (Arabic)",
  "رابط المنتج (Slug)": "Product URL (slug)",
  "اختر التصنيف": "Choose a category",
  "السعر قبل التخفيض": "Compare-at price",
  "شارة المنتج": "Product badge",
  "الوصف بالإنجليزية": "Description (English)",
  "الوصف بالعربية": "Description (Arabic)",
  "نشر المنتج في المتجر": "Publish product in storefront",
  "صور المنتج": "Product images",
  "ارفع صوراً من هاتفك. أول صورة ستكون الصورة الرئيسية.": "Upload images from your device. The first image will be the main image.",
  "رفع صور": "Upload images",
  "الصورة الرئيسية": "Main image",
  "صورة ": "Image ",
  "اجعلها رئيسية": "Set as main image",
  "إزالة الصورة": "Remove image",
  "لم تتم إضافة صور بعد": "No images added yet",
  "الألوان والمقاسات والمخزون": "Colors, sizes & inventory",
  "كل لون ومقاس له كمية ورمز SKU مستقل.": "Each color and size has its own stock quantity and SKU.",
  "إضافة متغير": "Add variant",
  "متغير #": "Variant #",
  "اللون (EN)": "Color (EN)",
  "اللون (AR)": "Color (AR)",
  "رمز اللون": "Color code",
  "المقاس": "Size",
  "الكمية": "Quantity",
  "اختياري": "Optional",
  "هذا المتغير متاح للبيع": "This variant is available for sale",
  "أضف لوناً ومقاساً واحداً على الأقل قبل حفظ المنتج.": "Add at least one color and size before saving.",
  "إلغاء": "Cancel",
  "حفظ المنتج": "Save product",
  "تعديل المنتج": "Edit product",
  "حفظ التصنيف": "Save category",
  "تعديل التصنيف": "Edit category",
  "تصنيف نشط": "Active category",
  "الاسم بالإنجليزية": "Name (English)",
  "الاسم بالعربية": "Name (Arabic)",
  "الرابط": "URL slug",
  "الترتيب": "Sort order"
};
Object.assign(ADMIN_TRANSLATIONS, {
  "تعديل المنتج": "Edit product",
  "الصورة الرئيسية": "Main image",
  "صورة ": "Image ",
  "اجعلها رئيسية": "Set as main image",
  "إزالة الصورة": "Remove image",
  "متغير #": "Variant #",
  "أضف لوناً ومقاساً واحداً على الأقل قبل حفظ المنتج.": "Add at least one color and size before saving.",
  "جارٍ الحفظ…": "Saving…",
  "حفظ المنتج": "Save product",
  "إضافة تصنيف": "Add category",
  "تعديل التصنيف": "Edit category",
  "حفظ التصنيف": "Save category",
  "تصنيف نشط": "Active category",
  "الاسم بالإنجليزية": "Name (English)",
  "الاسم بالعربية": "Name (Arabic)",
  "الرابط": "URL slug",
  "الترتيب": "Sort order",
  "New / Bestseller / عرض خاص": "New / Bestseller / Special offer",
  "اختياري": "Optional",
  "هذا المتغير متاح للبيع": "This variant is available for sale",
  "حذف المنتج": "Delete product",
  "لا يمكن حذف تصنيف مرتبط بمنتجات. انقل المنتجات أولاً.": "This category has products assigned. Move them before deleting.",
  "حذف التصنيف": "Delete category",
  "تم حفظ المنتج وتحديث بياناته.": "Product saved and updated.",
  "تم حفظ التصنيف.": "Category saved.",
  "تم حفظ إعدادات المتجر.": "Store settings saved.",
  "تم تحديث الطلب.": "Order updated.",
  "تم إخفاء المنتج.": "Product hidden.",
  "تم نشر المنتج.": "Product published."
});

Object.assign(ADMIN_TRANSLATIONS, {
  "ملف المدير": "Admin profile",
  "إعدادات حساب المدير": "Administrator account settings",
  "البريد الحالي": "Current email",
  "البريد الإلكتروني الجديد": "New email address",
  "كلمة المرور الحالية": "Current password",
  "تأكيد البريد الإلكتروني": "Confirm email address",
  "تغيير البريد الإلكتروني": "Change email address",
  "رمز التحقق": "Verification code",
  "أدخل الرمز المرسل إلى بريدك الإلكتروني.": "Enter the code sent to your email.",
  "تغيير كلمة المرور": "Change password",
  "إرسال رمز التحقق": "Send verification code",
  "كلمة المرور الجديدة": "New password",
  "تأكيد كلمة المرور الجديدة": "Confirm new password",
  "حفظ كلمة المرور الجديدة": "Save new password",
  "نسيت كلمة المرور؟": "Forgot password?",
  "استعادة كلمة المرور": "Reset password",
  "إرسال الرمز": "Send code",
  "إعادة إرسال الرمز": "Resend code",
  "تم تحديث كلمة المرور.": "Password updated successfully.",
  "التحقق من الرمز": "Verify code",
  "العودة لتسجيل الدخول": "Back to sign in",
  "تم إرسال رمز التحقق إلى بريدك الإلكتروني.": "A verification code has been sent to your email.",
  "تم تحديث كلمة المرور. سجّل الدخول بكلمة المرور الجديدة.": "Password updated. Sign in with your new password.",
  "تم إرسال طلب تغيير البريد. تحقق من رسالة التأكيد لإكمال العملية.": "Email change requested. Check your confirmation email to complete it.",
  "تم تأكيد البريد الإلكتروني بنجاح.": "Email address confirmed successfully.",
  "أدخل بريداً إلكترونياً صالحاً.": "Enter a valid email address.",
  "كلمة المرور يجب أن تتكون من 12 حرفاً على الأقل.": "Password must be at least 12 characters.",
  "كلمتا المرور غير متطابقتين.": "The passwords do not match.",
  "البريد الجديد هو نفسه البريد الحالي.": "The new email is the same as the current email.",
  "تحقق من بريدك الحالي لاستلام رمز استعادة كلمة المرور.": "Check your current inbox for the password recovery code.",
  "لا نخزن كلمة المرور في قاعدة بيانات المتجر؛ تتم إدارتها بأمان عبر Supabase Auth.": "Your password is not stored in the store database; Supabase Auth manages it securely.",
  "قد يطلب Supabase تأكيد البريد القديم والجديد قبل اعتماد التغيير.": "Supabase may require confirmation from both the old and new email addresses."
});

const sections = [
  { id: "overview", label: "نظرة عامة", icon: LayoutDashboard },
  { id: "products", label: "المنتجات", icon: Package },
  { id: "out-of-stock", label: "نفد المخزون", icon: PackageX },
  { id: "categories", label: "التصنيفات", icon: Tags },
  { id: "orders", label: "الطلبات", icon: ClipboardList },
  { id: "trash", label: "سلة المحذوفات", icon: Trash2 },
  { id: "settings", label: "إعدادات المتجر", icon: Settings },
  { id: "account", label: "ملف المدير", icon: UserRound },
];

const blankProduct = () => ({
  id: null, name_en: "", name_ar: "", slug: "", category_id: "",
  price: "", compare_at_price: "", description_en: "", description_ar: "",
  tag: "", is_active: true, images: [], variants: []
});
const blankVariant = () => ({
  id: null, color_name_en: "", color_name_ar: "", color_hex: "#c9b99f",
  size_label: "One size", sku: "", stock_quantity: 0, is_active: true
});
const money = (value) => "$" + Number(value || 0).toFixed(2);
const makeSlug = (value) => value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export default function AdminApp() {
  const [language, setLanguage] = useState(() => localStorage.getItem("rayan-admin-language") || "ar");
  const isArabic = language === "ar";
  const tx = (value) => isArabic ? value : (ADMIN_TRANSLATIONS[value] || value);
  const switchLanguage = () => setLanguage((current) => { const next = current === "ar" ? "en" : "ar"; localStorage.setItem("rayan-admin-language", next); return next; });
  const [session, setSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [section, setSection] = useState("overview");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [products, setProducts] = useState([]);
  const [archivedProducts, setArchivedProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [settings, setSettings] = useState({});
  const [search, setSearch] = useState("");
  const [editorOpen, setEditorOpen] = useState(false);
  const [draft, setDraft] = useState(blankProduct());
  const [categoryDraft, setCategoryDraft] = useState({ id: null, name_en: "", name_ar: "", sort_order: 0, is_active: true });
  const [categoryEditorOpen, setCategoryEditorOpen] = useState(false);
  const [settingsDraft, setSettingsDraft] = useState({ shipping_fee: 0, free_shipping_threshold: 75, currency: "USD" });
  const [orderFilter, setOrderFilter] = useState("all");
  const [authView, setAuthView] = useState("login");
  const [recoveryMode, setRecoveryMode] = useState("forgot");
  const [recoveryEmail, setRecoveryEmail] = useState("");
  const [recoveryCode, setRecoveryCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [authMessage, setAuthMessage] = useState("");
  const [newAdminEmail, setNewAdminEmail] = useState("");
  const [emailChangePassword, setEmailChangePassword] = useState("");
  const [pendingAdminEmail, setPendingAdminEmail] = useState("");
  const [emailChangeCode, setEmailChangeCode] = useState("");

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setAuthLoading(false);
      return undefined;
    }

    // Restore the persisted Supabase session on refresh. A browser/device
    // without a valid session will still receive null and see the login form.
    const { data: listener } = supabase.auth.onAuthStateChange((event, nextSession) => {
      setSession(nextSession);

      // Supabase's default recovery email opens a verified recovery link.
      // Turn that callback into the same in-app password form used by OTP.
      if (event === "PASSWORD_RECOVERY") {
        setRecoveryMode("forgot");
        setAuthView("set-password");
        setAuthMessage("");
        setError("");
      }

      if (event === "SIGNED_OUT" || !nextSession) {
        setAuthorized(false);
      }

      // Do not clear authorization on TOKEN_REFRESHED: refreshing the
      // access token must not log an already signed-in admin out.
      setAuthLoading(false);
    });

    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function verifyAdmin() {
      if (!session?.user?.id) { setAuthorized(false); return; }
      setAuthLoading(true);
      const { data, error: roleError } = await supabase
        .from("admin_roles").select("role").eq("user_id", session.user.id).maybeSingle();
      if (cancelled) return;
      if (roleError) setError(roleError.message);
      setAuthorized(Boolean(data && ["owner", "admin"].includes(data.role)));
      setAuthLoading(false);
    }
    verifyAdmin();
    return () => { cancelled = true; };
  }, [session]);

  async function loadData() {
    if (!supabase || !authorized) return;
    setLoading(true); setError("");
    try {
      const [productResult, archivedResult, categoryResult, orderResult, settingResult] = await Promise.all([
        supabase.from("products").select("*, categories(id,name_en,name_ar), product_images(*), product_variants(*)").is("deleted_at", null).order("created_at", { ascending: false }),
        supabase.from("products").select("*, categories(id,name_en,name_ar), product_images(*), product_variants(*)").not("deleted_at", "is", null).order("deleted_at", { ascending: false }),
        supabase.from("categories").select("*").order("sort_order"),
        supabase.from("orders").select("*, order_items(*)").order("created_at", { ascending: false }).limit(150),
        supabase.from("store_settings").select("*")
      ]);
      for (const result of [productResult, archivedResult, categoryResult, orderResult, settingResult]) if (result.error) throw result.error;
      setProducts(productResult.data || []);
      setArchivedProducts(archivedResult.data || []);
      setCategories(categoryResult.data || []);
      setOrders(orderResult.data || []);
      const map = {};
      (settingResult.data || []).forEach((item) => { map[item.key] = item.value; });
      setSettings(map);
      setSettingsDraft({
        shipping_fee: Number(map.shipping_fee?.amount ?? 0),
        free_shipping_threshold: Number(map.free_shipping_threshold?.amount ?? 75),
        currency: map.currency?.code || "USD"
      });
    } catch (err) { setError(err.message || "تعذّر تحميل بيانات المتجر."); }
    finally { setLoading(false); }
  }

  useEffect(() => { if (authorized) loadData(); }, [authorized]);

  function flash(message) {
    setNotice(tx(message));
    window.setTimeout(() => setNotice(""), 2600);
  }

  async function signIn(event) {
    event.preventDefault(); setSaving(true); setError(""); setAuthMessage("");
    const form = new FormData(event.currentTarget);
    try {
      const { error: loginError } = await supabase.auth.signInWithPassword({
        email: form.get("email"), password: form.get("password")
      });
      if (loginError) throw loginError;
    } catch (err) {
      const loginMessage = String(err?.message || "").toLowerCase();
      if (loginMessage.includes("invalid login credentials") || loginMessage.includes("invalid_credentials")) {
        setError(tx("البريد الإلكتروني أو كلمة المرور غير صحيحة."));
      } else {
        setError(err.message || "تعذّر تسجيل الدخول.");
      }
    } finally {
      setSaving(false);
    }
  }

  async function sendRecoveryCode(email, mode = "forgot") {
    const normalizedEmail = String(email || "").trim().toLowerCase();
    if (!normalizedEmail) { setError(tx("أدخل بريداً إلكترونياً صالحاً.")); return; }
    setSaving(true); setError(""); setAuthMessage("");
    try {
      // OTP verification is completed in this screen, so no redirect URL is needed.
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(normalizedEmail);
      if (resetError) throw resetError;
      setRecoveryEmail(normalizedEmail);
      setRecoveryMode(mode);
      setRecoveryCode("");
      setNewPassword("");
      setConfirmPassword("");
      setAuthView("recovery-code");
      setAuthMessage(tx("تم إرسال رمز التحقق إلى بريدك الإلكتروني."));
    } catch (err) {
      setError(err.message || "تعذّر إرسال رمز التحقق.");
    } finally {
      setSaving(false);
    }
  }

  async function verifyRecoveryCode(event) {
    event.preventDefault(); setSaving(true); setError(""); setAuthMessage("");
    try {
      const { error: verifyError } = await supabase.auth.verifyOtp({
        email: recoveryEmail,
        token: recoveryCode.trim(),
        type: "recovery"
      });
      if (verifyError) throw verifyError;
      setAuthView("set-password");
      setAuthMessage("");
    } catch (err) {
      setError(err.message || "رمز التحقق غير صالح أو منتهي الصلاحية.");
    } finally {
      setSaving(false);
    }
  }

  async function completePasswordReset(event) {
    event.preventDefault(); setSaving(true); setError(""); setAuthMessage("");
    try {
      if (newPassword.length < 12) throw new Error(tx("كلمة المرور يجب أن تتكون من 12 حرفاً على الأقل."));
      if (newPassword !== confirmPassword) throw new Error(tx("كلمتا المرور غير متطابقتين."));
      const { error: updateError } = await supabase.auth.updateUser({ password: newPassword });
      if (updateError) throw updateError;

      if (recoveryMode === "forgot") {
        // Revoke all active sessions after a recovery-based password reset.
        await supabase.auth.signOut({ scope: "global" });
        setSession(null);
        setAuthorized(false);
        setAuthView("login");
        setAuthMessage(tx("تم تحديث كلمة المرور. سجّل الدخول بكلمة المرور الجديدة."));
      } else {
        // Keep this verified admin session but revoke other devices.
        await supabase.auth.signOut({ scope: "others" });
        setAuthView("login");
        setSection("account");
        flash("تم تحديث كلمة المرور.");
      }
      setRecoveryCode("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      setError(err.message || "تعذّر تحديث كلمة المرور.");
    } finally {
      setSaving(false);
    }
  }

  async function startEmailChange(event) {
    event.preventDefault(); setSaving(true); setError(""); setAuthMessage("");
    const email = newAdminEmail.trim().toLowerCase();
    try {
      if (!email || !email.includes("@")) throw new Error(tx("أدخل بريداً إلكترونياً صالحاً."));
      if (email === String(session?.user?.email || "").toLowerCase()) throw new Error(tx("البريد الجديد هو نفسه البريد الحالي."));
      // Re-authenticate with the current password before changing the account identity.
      const { error: reauthError } = await supabase.auth.signInWithPassword({
        email: session.user.email,
        password: emailChangePassword
      });
      if (reauthError) throw reauthError;
      const { error: emailError } = await supabase.auth.updateUser({ email });
      if (emailError) throw emailError;
      setPendingAdminEmail(email);
      setEmailChangeCode("");
      setEmailChangePassword("");
      setAuthMessage(tx("تم إرسال طلب تغيير البريد. تحقق من رسالة التأكيد لإكمال العملية."));
    } catch (err) {
      setError(err.message || "تعذّر بدء تغيير البريد الإلكتروني.");
    } finally {
      setSaving(false);
    }
  }

  async function verifyAdminEmailChange(event) {
    event.preventDefault(); setSaving(true); setError(""); setAuthMessage("");
    try {
      const { error: verifyError } = await supabase.auth.verifyOtp({
        email: pendingAdminEmail,
        token: emailChangeCode.trim(),
        type: "email_change"
      });
      if (verifyError) throw verifyError;
      setPendingAdminEmail("");
      setEmailChangeCode("");
      setNewAdminEmail("");
      setAuthMessage(tx("تم تأكيد البريد الإلكتروني بنجاح."));
      await supabase.auth.refreshSession();
    } catch (err) {
      setError(err.message || "تعذّر تأكيد البريد الإلكتروني.");
    } finally {
      setSaving(false);
    }
  }

  async function signOut() {
    await supabase.auth.signOut();
    setSession(null); setAuthorized(false);
  }

  function openNewProduct() {
    setDraft({ ...blankProduct(), category_id: categories[0]?.id || "" });
    setEditorOpen(true); setError("");
  }

  function openEditProduct(product) {
    setDraft({
      id: product.id, name_en: product.name_en || "", name_ar: product.name_ar || "",
      slug: product.slug || "", category_id: product.category_id || "",
      price: String(product.price ?? ""), compare_at_price: product.compare_at_price == null ? "" : String(product.compare_at_price),
      description_en: product.description_en || "", description_ar: product.description_ar || "",
      tag: product.tag || "", is_active: product.is_active,
      images: [...(product.product_images || [])].sort((a,b) => a.sort_order - b.sort_order),
      variants: [...(product.product_variants || [])].sort((a,b) => a.created_at?.localeCompare(b.created_at || "") || 0)
    });
    setEditorOpen(true); setError("");
  }

  function updateDraft(key, value) { setDraft((current) => ({ ...current, [key]: value })); }
  function updateVariant(index, key, value) {
    setDraft((current) => ({ ...current, variants: current.variants.map((variant, i) => i === index ? { ...variant, [key]: value } : variant) }));
  }
  function removeVariant(index) { setDraft((current) => ({ ...current, variants: current.variants.filter((_, i) => i !== index) })); }
  function removeImage(index) { setDraft((current) => ({ ...current, images: current.images.filter((_, i) => i !== index) })); }

  async function uploadImages(event) {
    const files = Array.from(event.target.files || []);
    event.target.value = "";
    if (!files.length) return;
    setSaving(true); setError("");
    try {
      const uploaded = [];
      for (const file of files) {
        if (!file.type.startsWith("image/")) throw new Error("يرجى اختيار ملفات صور فقط.");
        if (file.size > 10 * 1024 * 1024) throw new Error("حجم كل صورة يجب أن يكون أقل من 10MB.");
        const safeName = file.name.toLowerCase().replace(/[^a-z0-9.-]+/g, "-");
        const path = "products/" + crypto.randomUUID() + "-" + safeName;
        const { error: uploadError } = await supabase.storage.from("product-images").upload(path, file, { contentType: file.type, cacheControl: "31536000" });
        if (uploadError) throw uploadError;
        const { data } = supabase.storage.from("product-images").getPublicUrl(path);
        uploaded.push({ id: null, image_url: data.publicUrl, is_primary: false, sort_order: draft.images.length + uploaded.length });
      }
      setDraft((current) => ({ ...current, images: [...current.images, ...uploaded].map((image, index) => ({ ...image, is_primary: index === 0, sort_order: index })) }));
    } catch (err) { setError(err.message || "تعذّر رفع الصور."); }
    finally { setSaving(false); }
  }

  async function saveProduct(event) {
    event.preventDefault(); setSaving(true); setError("");
    try {
      if (!draft.name_en.trim() || !draft.name_ar.trim() || !draft.category_id || Number(draft.price) < 0 || !draft.variants.length) {
        throw new Error("أكمل الاسم باللغتين والتصنيف والسعر وأضف متغيراً واحداً على الأقل.");
      }
      const productPayload = {
        name_en: draft.name_en.trim(), name_ar: draft.name_ar.trim(),
        slug: makeSlug(draft.name_en), category_id: draft.category_id,
        price: Number(draft.price), compare_at_price: draft.compare_at_price === "" ? null : Number(draft.compare_at_price),
        description_en: draft.description_en || null, description_ar: draft.description_ar || null,
        tag: draft.tag || null, is_active: draft.is_active, updated_at: new Date().toISOString()
      };
      let productId = draft.id;
      if (productId) {
        const { error: updateError } = await supabase.from("products").update(productPayload).eq("id", productId);
        if (updateError) throw updateError;
      } else {
        const { data, error: insertError } = await supabase.from("products").insert(productPayload).select("id").single();
        if (insertError) throw insertError;
        productId = data.id;
      }

      const imageIds = draft.images.filter((image) => image.id).map((image) => image.id);
      const { data: existingImages, error: imageReadError } = await supabase.from("product_images").select("id,image_url").eq("product_id", productId);
      if (imageReadError) throw imageReadError;
      const removedImages = (existingImages || []).filter((image) => !imageIds.includes(image.id));
      if (removedImages.length) {
        const { error: deleteError } = await supabase.from("product_images").delete().in("id", removedImages.map((image) => image.id));
        if (deleteError) throw deleteError;
        const paths = removedImages.map((image) => image.image_url.split("/product-images/")[1]?.split("?")[0]).filter(Boolean);
        if (paths.length) await supabase.storage.from("product-images").remove(paths);
      }
      const imageRows = draft.images.map((image, index) => ({
        ...(image.id ? { id: image.id } : {}),
        product_id: productId, image_url: image.image_url,
        is_primary: index === 0, sort_order: index,
        alt_en: draft.name_en, alt_ar: draft.name_ar
      }));
      if (imageRows.length) {
        const { error: imageSaveError } = await supabase.from("product_images").upsert(imageRows);
        if (imageSaveError) throw imageSaveError;
      }

      const currentVariants = draft.variants.filter((variant) => variant.id);
      const variantIds = currentVariants.map((variant) => variant.id);
      const { data: existingVariants, error: variantReadError } = await supabase.from("product_variants").select("id").eq("product_id", productId);
      if (variantReadError) throw variantReadError;
      const removedVariants = (existingVariants || []).filter((variant) => !variantIds.includes(variant.id)).map((variant) => variant.id);
      if (removedVariants.length) {
        const { error: removeError } = await supabase.from("product_variants").delete().in("id", removedVariants);
        if (removeError) throw removeError;
      }
      for (const variant of draft.variants) {
        const payload = {
          product_id: productId, color_name_en: variant.color_name_en.trim(),
          color_name_ar: variant.color_name_ar.trim(), color_hex: variant.color_hex,
          size_label: variant.size_label.trim(), sku: variant.sku || null,
          stock_quantity: Math.max(0, Number(variant.stock_quantity) || 0),
          is_active: variant.is_active !== false, updated_at: new Date().toISOString()
        };
        if (!payload.color_name_en || !payload.color_name_ar || !payload.size_label) throw new Error("أكمل اسم اللون باللغتين والمقاس لكل متغير.");
        const result = variant.id
          ? await supabase.from("product_variants").update(payload).eq("id", variant.id)
          : await supabase.from("product_variants").insert(payload);
        if (result.error) throw result.error;
      }
      setEditorOpen(false); await loadData(); flash("تم حفظ المنتج وتحديث بياناته.");
    } catch (err) { setError(err.message || "تعذّر حفظ المنتج."); }
    finally { setSaving(false); }
  }

  async function toggleProduct(product) {
    const { error: updateError } = await supabase.from("products").update({ is_active: !product.is_active }).eq("id", product.id);
    if (updateError) setError(updateError.message);
    else { await loadData(); flash(product.is_active ? "تم إخفاء المنتج." : "تم نشر المنتج."); }
  }

  async function deleteProduct(product) {
    const message = isArabic ? "هل تريد نقل هذا المنتج إلى سلة المحذوفات؟" : "Move this product to the trash?";
    if (!window.confirm(message)) return;
    const { error: updateError } = await supabase.from("products").update({ deleted_at: new Date().toISOString() }).eq("id", product.id);
    if (updateError) setError(tx("تعذّر نقل المنتج إلى سلة المحذوفات."));
    else { await loadData(); flash(tx("تم نقل المنتج إلى سلة المحذوفات.")); }
  }

  async function restoreProduct(product) {
    if (!window.confirm(tx("هل تريد استعادة هذا المنتج؟"))) return;
    const { error: restoreError } = await supabase.from("products").update({ deleted_at: null }).eq("id", product.id);
    if (restoreError) setError(tx("تعذّرت استعادة المنتج."));
    else { await loadData(); flash(tx("تمت استعادة المنتج بنجاح.")); }
  }

  async function permanentlyDeleteProduct(product) {
    if (!window.confirm(tx("هل تريد حذف هذا المنتج نهائياً؟ لا يمكن التراجع عن ذلك."))) return;
    const paths = (product.product_images || []).map((image) => image.image_url.split("/product-images/")[1]?.split("?")[0]).filter(Boolean);
    const { error: deleteError } = await supabase.from("products").delete().eq("id", product.id);
    if (deleteError) setError(tx("تعذّر حذف المنتج نهائياً. قد يكون مرتبطاً بطلب سابق."));
    else {
      if (paths.length) await supabase.storage.from("product-images").remove(paths);
      await loadData(); flash(tx("تم حذف المنتج نهائياً."));
    }
  }

  function openCategory(category = null) {
    setCategoryDraft(category ? { ...category } : { id: null, name_en: "", name_ar: "", sort_order: categories.length + 1, is_active: true });
    setCategoryEditorOpen(true); setError("");
  }

  async function saveCategory(event) {
    event.preventDefault(); setSaving(true); setError("");
    try {
      const payload = { slug: makeSlug(categoryDraft.name_en), name_en: categoryDraft.name_en.trim(), name_ar: categoryDraft.name_ar.trim(), sort_order: Number(categoryDraft.sort_order) || 0, is_active: categoryDraft.is_active };
      const result = categoryDraft.id
        ? await supabase.from("categories").update(payload).eq("id", categoryDraft.id)
        : await supabase.from("categories").insert(payload);
      if (result.error) throw result.error;
      setCategoryEditorOpen(false); await loadData(); flash("تم حفظ التصنيف.");
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  }

  async function deleteCategory(category) {
    const confirmMessage = isArabic ? "حذف التصنيف «" + category.name_ar + "»؟" : "Delete category “" + category.name_en + "”?";
    if (!window.confirm(confirmMessage)) return;
    const { error: deleteError } = await supabase.from("categories").delete().eq("id", category.id);
    if (deleteError) setError(tx("لا يمكن حذف تصنيف مرتبط بمنتجات. انقل المنتجات أولاً."));
    else { await loadData(); flash("تم حذف التصنيف."); }
  }

  async function updateOrder(orderId, key, value) {
    const result = key === "status"
      ? await supabase.rpc("admin_set_order_status", { p_order_id: orderId, p_status: value })
      : key === "payment_status"
        ? await supabase.rpc("admin_set_order_payment_status", { p_order_id: orderId, p_payment_status: value })
        : await supabase.from("orders").update({ [key]: value, updated_at: new Date().toISOString() }).eq("id", orderId);
    if (result.error) setError(result.error.message);
    else { await loadData(); flash(key === "status" && value === "cancelled" ? "تم إلغاء الطلب وإرجاع الكمية إلى المخزون." : "تم تحديث الطلب."); }
  }

  async function saveSettings(event) {
    event.preventDefault(); setSaving(true); setError("");
    try {
      const rows = [
        { key: "shipping_fee", value: { amount: Number(settingsDraft.shipping_fee) || 0 }, is_public: false },
        { key: "free_shipping_threshold", value: { amount: Number(settingsDraft.free_shipping_threshold) || 0 }, is_public: true },
        { key: "currency", value: { code: settingsDraft.currency || "USD", symbol: settingsDraft.currency === "LBP" ? "ل.ل" : "$" }, is_public: true }
      ];
      const { error: saveError } = await supabase.from("store_settings").upsert(rows);
      if (saveError) throw saveError;
      await loadData(); flash("تم حفظ إعدادات المتجر.");
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  }

  const filteredProducts = useMemo(() => products.filter((product) => [product.name_en, product.name_ar, product.slug].join(" ").toLowerCase().includes(search.toLowerCase())), [products, search]);
  const filteredOrders = useMemo(() => orderFilter === "all" ? orders : orders.filter((order) => order.status === orderFilter), [orders, orderFilter]);
  const revenue = orders.filter((order) => order.payment_status === "paid").reduce((sum, order) => sum + Number(order.total), 0);
  const pendingOrders = orders.filter((order) => order.status === "pending").length;
  const lowStock = products.reduce((sum, product) => sum + (product.product_variants || []).filter((variant) => variant.is_active && variant.stock_quantity > 0 && variant.stock_quantity <= 3).length, 0);
  const outOfStockProducts = products.filter((product) => { const activeVariants = (product.product_variants || []).filter((variant) => variant.is_active); return activeVariants.length > 0 && activeVariants.every((variant) => Number(variant.stock_quantity) <= 0); });
  const totalUnits = products.reduce((sum, product) => sum + (product.product_variants || []).reduce((n, variant) => n + Number(variant.stock_quantity || 0), 0), 0);

  if (!isSupabaseConfigured) return <div className="admin-auth-shell" dir={isArabic ? "rtl" : "ltr"}><button type="button" className="admin-auth-language" onClick={switchLanguage}>{isArabic ? "English" : "العربية"}</button><div className="admin-auth-card"><b>RAYAN STUDIO</b><h1>{tx("لوحة الإدارة")}</h1><p>{tx("يجب إعداد متغيرات Supabase في إعدادات GitHub Actions أولاً.")}</p></div></div>;
  if (authLoading) return <div className="admin-auth-shell" dir={isArabic ? "rtl" : "ltr"}><button type="button" className="admin-auth-language" onClick={switchLanguage}>{isArabic ? "English" : "العربية"}</button><div className="admin-loading">{tx("جارٍ التحقق من صلاحيات الدخول…")}</div></div>;
  if (!session && authView === "forgot") return <div className="admin-auth-shell" dir={isArabic ? "rtl" : "ltr"}><button type="button" className="admin-auth-language" onClick={switchLanguage}>{isArabic ? "English" : "العربية"}</button><form className="admin-auth-card" onSubmit={(event) => { event.preventDefault(); const form = new FormData(event.currentTarget); sendRecoveryCode(form.get("email"), "forgot"); }}><span className="admin-kicker">RAYAN STUDIO / ACCOUNT RECOVERY</span><h1>{tx("استعادة كلمة المرور")}</h1><p>{isArabic ? "أدخل بريد حساب المدير وسنرسل رمز استعادة صالحاً لمرة واحدة." : "Enter your administrator email and we will send a one-time recovery code."}</p><label>{tx("البريد الإلكتروني")}<input name="email" type="email" required autoComplete="email" value={recoveryEmail} onChange={(e) => setRecoveryEmail(e.target.value)} /></label>{authMessage && <div className="admin-auth-message">{authMessage}</div>}{error && <div className="admin-error">{error}</div>}<button className="admin-primary" disabled={saving}>{saving ? (isArabic ? "جارٍ الإرسال…" : "Sending…") : tx("إرسال الرمز")}</button><button type="button" className="admin-auth-link" onClick={() => { setAuthView("login"); setError(""); setAuthMessage(""); }}>{tx("العودة لتسجيل الدخول")}</button></form></div>;

  if (!session && authView === "recovery-code") return <div className="admin-auth-shell" dir={isArabic ? "rtl" : "ltr"}><button type="button" className="admin-auth-language" onClick={switchLanguage}>{isArabic ? "English" : "العربية"}</button><form className="admin-auth-card" onSubmit={verifyRecoveryCode}><span className="admin-kicker">RAYAN STUDIO / VERIFY EMAIL</span><h1>{tx("رمز التحقق")}</h1><p>{isArabic ? "أرسلنا رمزاً إلى " + recoveryEmail : "We sent a code to " + recoveryEmail}</p><label>{tx("رمز التحقق")}<input required inputMode="numeric" autoComplete="one-time-code" maxLength={8} value={recoveryCode} onChange={(e) => setRecoveryCode(e.target.value.replace(/\D/g, "").slice(0, 8))} /></label>{authMessage && <div className="admin-auth-message">{authMessage}</div>}{error && <div className="admin-error">{error}</div>}<button className="admin-primary" disabled={saving}>{saving ? (isArabic ? "جارٍ التحقق…" : "Verifying…") : tx("التحقق من الرمز")}</button><button type="button" className="admin-auth-link" onClick={() => sendRecoveryCode(recoveryEmail, "forgot")}>{tx("إعادة إرسال الرمز")}</button><button type="button" className="admin-auth-link" onClick={() => { setAuthView("login"); setError(""); setAuthMessage(""); }}>{tx("العودة لتسجيل الدخول")}</button></form></div>;

  if (!session) return <div className="admin-auth-shell" dir={isArabic ? "rtl" : "ltr"}><button type="button" className="admin-auth-language" onClick={switchLanguage}>{isArabic ? "English" : "العربية"}</button><form className="admin-auth-card" onSubmit={signIn}><span className="admin-kicker">RAYAN STUDIO / PRIVATE ACCESS</span><h1>{tx("مرحباً بعودتك.")}</h1><p>{tx("سجّل الدخول للوصول إلى إدارة المتجر.")}</p><label>{tx("البريد الإلكتروني")}<input name="email" type="email" required autoComplete="username" /></label><label>{tx("كلمة المرور")}<input name="password" type="password" required autoComplete="current-password" /></label>{authMessage && <div className="admin-auth-message">{authMessage}</div>}{error && <div className="admin-error">{error}</div>}<button className="admin-primary" disabled={saving}>{saving ? (isArabic ? "جارٍ الدخول…" : "Signing in…") : (isArabic ? "تسجيل الدخول" : "Sign in")}</button><button type="button" className="admin-auth-link" onClick={() => { setRecoveryEmail(""); setAuthView("forgot"); setError(""); setAuthMessage(""); }}>{tx("نسيت كلمة المرور؟")}</button><a href="/rayan-studio/">{tx("العودة إلى المتجر")}</a></form></div>;

  if (authView === "recovery-code" && recoveryMode === "profile") return <div className="admin-auth-shell" dir={isArabic ? "rtl" : "ltr"}><button type="button" className="admin-auth-language" onClick={switchLanguage}>{isArabic ? "English" : "العربية"}</button><form className="admin-auth-card" onSubmit={verifyRecoveryCode}><span className="admin-kicker">RAYAN STUDIO / VERIFY ADMIN</span><h1>{tx("رمز التحقق")}</h1><p>{tx("تحقق من بريدك الحالي لاستلام رمز استعادة كلمة المرور.")} {recoveryEmail}</p><label>{tx("رمز التحقق")}<input required inputMode="numeric" autoComplete="one-time-code" maxLength={8} value={recoveryCode} onChange={(e) => setRecoveryCode(e.target.value.replace(/\D/g, "").slice(0, 8))} /></label>{authMessage && <div className="admin-auth-message">{authMessage}</div>}{error && <div className="admin-error">{error}</div>}<button className="admin-primary" disabled={saving}>{tx("التحقق من الرمز")}</button><button type="button" className="admin-auth-link" onClick={() => sendRecoveryCode(recoveryEmail, "profile")}>{tx("إعادة إرسال الرمز")}</button></form></div>;

  if (authView === "set-password" && session) return <div className="admin-auth-shell" dir={isArabic ? "rtl" : "ltr"}><form className="admin-auth-card" onSubmit={completePasswordReset}><span className="admin-kicker">RAYAN STUDIO / SECURE PASSWORD</span><h1>{tx("كلمة المرور الجديدة")}</h1><p>{tx("لا نخزن كلمة المرور في قاعدة بيانات المتجر؛ تتم إدارتها بأمان عبر Supabase Auth.")}</p><label>{tx("كلمة المرور الجديدة")}<input type="password" required minLength={12} autoComplete="new-password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} /></label><label>{tx("تأكيد كلمة المرور الجديدة")}<input type="password" required minLength={12} autoComplete="new-password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} /></label>{error && <div className="admin-error">{error}</div>}<button className="admin-primary" disabled={saving}>{tx("حفظ كلمة المرور الجديدة")}</button></form></div>;

  if (!authorized) return <div className="admin-auth-shell" dir={isArabic ? "rtl" : "ltr"}><button type="button" className="admin-auth-language" onClick={switchLanguage}>{isArabic ? "English" : "العربية"}</button><div className="admin-auth-card"><span className="admin-kicker">RAYAN STUDIO / ACCESS CONTROL</span><h1>{tx("لا توجد صلاحية مدير.")}</h1><p>{tx("الحساب مسجّل، لكنه غير مضاف إلى قائمة مديري المتجر. أضف حسابك إلى جدول admin_roles ثم سجّل الدخول مجدداً.")}</p>{error && <div className="admin-error">{error}</div>}<button className="admin-primary" onClick={signOut}>{tx("تسجيل الخروج")}</button></div></div>;

  return <div className="admin-shell" dir={isArabic ? "rtl" : "ltr"} lang={language}>
    <aside className="admin-sidebar">
      <a href="/rayan-studio/" className="admin-brand">RAYAN<span>STUDIO</span><i>.</i></a>
      <div className="admin-side-label">{tx("مساحة العمل")}</div>
      <nav>{sections.map((item) => { const Icon = item.icon; return <button key={item.id} className={section === item.id ? "active" : ""} onClick={() => { setSection(item.id); setError(""); }}><Icon size={18}/><span>{tx(item.label)}</span>{item.id === "orders" && pendingOrders > 0 && <b>{pendingOrders}</b>}</button>; })}</nav>
      <div className="admin-sidebar-bottom"><div className="admin-user-dot">{(session.user.email || "A").slice(0,1).toUpperCase()}</div><div className="admin-user-copy"><strong>{tx("مدير المتجر")}</strong><span>{session.user.email}</span></div><button title={tx("تسجيل الخروج")} onClick={signOut}><LogOut size={17}/></button></div>
    </aside>
    <main className="admin-main">
      <header className="admin-topbar"><div><span className="admin-kicker">RAYAN STUDIO / ADMIN</span><h1>{tx(sections.find((item) => item.id === section)?.label || "")}</h1></div><div className="admin-top-actions"><button type="button" onClick={switchLanguage} className="admin-language-toggle">{isArabic ? "English" : "العربية"}</button><a href="/rayan-studio/" target="_blank" rel="noreferrer"><Eye size={16}/>{tx("عرض المتجر")}</a><button onClick={loadData} disabled={loading}><Activity size={16}/>{tx("تحديث البيانات")}</button></div></header>
      {error && <div className="admin-alert"><CircleAlert size={17}/>{error}<button onClick={() => setError("")}><X size={15}/></button></div>}
      {notice && <div className="admin-toast"><Check size={16}/>{notice}</div>}
      {loading && <div className="admin-loading-line"/>}

      {section === "overview" && <section className="admin-section">
        <div className="admin-welcome"><div><span className="admin-kicker">{tx("مساحة إدارة RAYAN STUDIO")}</span><h2>{tx("كل تفاصيل متجرك، في مكان واحد.")}</h2><p>{tx("تابع المنتجات والمخزون والطلبات وحدّث متجرك بسهولة.")}</p></div><button className="admin-primary" onClick={openNewProduct}><Plus size={17}/>{tx("إضافة منتج جديد")}</button></div>
        <div className="admin-stats-grid">
          <article><span><Package/>{tx("المنتجات المنشورة")}</span><strong>{products.filter((p) => p.is_active).length}</strong><small>{isArabic ? "من أصل" : "of"} {products.length} {isArabic ? "منتج" : "products"}</small></article>
          <article><span><ClipboardList/>{tx("الطلبات الجديدة")}</span><strong>{pendingOrders}</strong><small>{tx("بانتظار المراجعة")}</small></article>
          <article><span><DollarSign/>{tx("المبيعات المدفوعة")}</span><strong>{money(revenue)}</strong><small>{tx("من الطلبات المدفوعة")}</small></article>
          <article><span><Boxes/>{tx("وحدات المخزون")}</span><strong>{totalUnits}</strong><small>{lowStock} {isArabic ? "متغير منخفض المخزون" : "low-stock variants"}</small></article>
        </div>
        <div className="admin-overview-grid"><div className="admin-panel"><div className="admin-panel-head"><div><span className="admin-kicker">LATEST ACTIVITY</span><h3>{tx("أحدث الطلبات")}</h3></div><button onClick={() => setSection("orders")}>{tx("كل الطلبات")}<ArrowUp size={15}/></button></div>{orders.slice(0,5).length ? orders.slice(0,5).map((order) => <div className="admin-mini-order" key={order.id}><div><strong>{order.order_number}</strong><span>{order.customer_name}</span></div><b>{money(order.total)}</b><em className={"status-pill " + order.status}>{order.status}</em></div>) : <div className="admin-empty">{tx("لا توجد طلبات بعد.")}</div>}</div>
          <div className="admin-panel"><div className="admin-panel-head"><div><span className="admin-kicker">STOCK WATCH</span><h3>{tx("تنبيهات المخزون")}</h3></div><Boxes size={20}/></div>{products.flatMap((p) => (p.product_variants || []).filter((v) => v.is_active && v.stock_quantity <= 3).map((v) => ({...v, productName:isArabic ? p.name_ar : p.name_en}))).slice(0,7).map((v) => <div className="admin-stock-row" key={v.id}><div><strong>{v.productName}</strong><span>{(isArabic ? v.color_name_ar : v.color_name_en)} · {v.size_label}</span></div><b className={v.stock_quantity === 0 ? "stock-zero" : ""}>{v.stock_quantity} قطعة</b></div>)}{lowStock === 0 && <div className="admin-empty">{tx("لا توجد تنبيهات مخزون حالياً.")}</div>}</div></div>
      </section>}

      {section === "products" && <section className="admin-section"><div className="admin-section-heading"><div><span className="admin-kicker">CATALOG MANAGEMENT</span><h2>{tx("إدارة المنتجات")}</h2><p>{tx("تحكّم بالأسعار والصور والألوان والمقاسات والمخزون.")}</p></div><button className="admin-primary" onClick={openNewProduct}><Plus size={17}/>{tx("منتج جديد")}</button></div><div className="admin-toolbar"><label><Search size={17}/><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={isArabic ? "ابحث عن منتج…" : "Search products…"}/></label><span>{filteredProducts.length} منتج</span></div><div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>{tx("المنتج")}</th><th>{tx("التصنيف")}</th><th>{tx("السعر")}</th><th>{tx("المخزون")}</th><th>{tx("الحالة")}</th><th>{tx("الإجراءات")}</th></tr></thead><tbody>{filteredProducts.map((product) => { const units=(product.product_variants||[]).reduce((n,v)=>n+Number(v.stock_quantity||0),0); return <tr key={product.id}><td><div className="admin-product-cell"><img src={product.product_images?.find((i)=>i.is_primary)?.image_url || product.product_images?.[0]?.image_url || ""} alt=""/><div><strong>{isArabic ? product.name_ar : product.name_en}</strong><span>{product.name_en}</span></div></div></td><td>{(isArabic ? product.categories?.name_ar : product.categories?.name_en) || "—"}</td><td><strong>{money(product.price)}</strong>{product.compare_at_price && <del>{money(product.compare_at_price)}</del>}</td><td><strong>{units}</strong><small>{tx("وحدة")}</small></td><td><span className={"admin-publish " + (units === 0 ? "hidden" : product.is_active ? "published" : "hidden")}>{units === 0 ? tx("نفد المخزون") : product.is_active ? (isArabic ? "منشور" : "Published") : (isArabic ? "مخفي" : "Hidden")}</span></td><td><div className="admin-row-actions"><button title={tx("تعديل")} onClick={()=>openEditProduct(product)}><Pencil size={16}/></button><button title={product.is_active?tx("إخفاء"):tx("نشر")} onClick={()=>toggleProduct(product)}>{product.is_active?<EyeOff size={16}/>:<Eye size={16}/>}</button><button title={tx("حذف")} className="danger" onClick={()=>deleteProduct(product)}><Trash2 size={16}/></button></div></td></tr>; })}</tbody></table>{filteredProducts.length===0&&<div className="admin-empty">{tx("لا توجد منتجات مطابقة.")}</div>}</div></section>}

      {section === "trash" && <section className="admin-section"><div className="admin-section-heading"><div><span className="admin-kicker">RECOVER DELETED ITEMS</span><h2>{tx("سلة المحذوفات")}</h2><p>{isArabic ? "يمكنك استعادة المنتجات أو حذفها نهائياً من هنا." : "Restore products or permanently remove them from here."}</p></div><span className="admin-count-badge">{archivedProducts.length} {isArabic ? "منتج" : "products"}</span></div><div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>{tx("المنتج")}</th><th>{tx("السعر")}</th><th>{isArabic ? "تاريخ الحذف" : "Deleted on"}</th><th>{tx("الإجراءات")}</th></tr></thead><tbody>{archivedProducts.map((product) => <tr key={product.id}><td><div className="admin-product-cell"><img src={product.product_images?.find((i)=>i.is_primary)?.image_url || product.product_images?.[0]?.image_url || ""} alt=""/><div><strong>{isArabic ? product.name_ar : product.name_en}</strong><span>{product.name_en}</span></div></div></td><td><strong>{money(product.price)}</strong></td><td>{product.deleted_at ? new Date(product.deleted_at).toLocaleString(isArabic ? "ar-LB" : "en-US") : "—"}</td><td><div className="admin-row-actions"><button title={tx("استعادة")} onClick={()=>restoreProduct(product)}><Activity size={16}/></button><button title={tx("حذف نهائياً")} className="danger" onClick={()=>permanentlyDeleteProduct(product)}><Trash2 size={16}/></button></div></td></tr>)}</tbody></table>{archivedProducts.length===0&&<div className="admin-empty">{tx("لا توجد منتجات محذوفة.")}</div>}</div></section>}

      {section === "out-of-stock" && <section className="admin-section"><div className="admin-section-heading"><div><span className="admin-kicker">INVENTORY RESTOCK</span><h2>{tx("نفد المخزون")}</h2><p>{tx("المنتجات التي وصلت كميتها إلى صفر تظهر هنا. افتح تعديل المنتج وأضف الكمية الجديدة.")}</p></div><span className="admin-count-badge">{outOfStockProducts.length} {isArabic ? "منتج" : "products"}</span></div><div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>{tx("المنتج")}</th><th>{tx("التصنيف")}</th><th>{tx("الكمية المتاحة")}</th><th>{tx("الحالة")}</th><th>{tx("الإجراءات")}</th></tr></thead><tbody>{outOfStockProducts.map((product) => <tr key={product.id}><td><div className="admin-product-cell"><img src={product.product_images?.find((i)=>i.is_primary)?.image_url || product.product_images?.[0]?.image_url || ""} alt=""/><div><strong>{isArabic ? product.name_ar : product.name_en}</strong><span>{product.name_en}</span></div></div></td><td>{(isArabic ? product.categories?.name_ar : product.categories?.name_en) || "—"}</td><td><strong className="stock-zero">0</strong></td><td><span className="admin-publish hidden">{tx("نفد المخزون")}</span></td><td><div className="admin-row-actions"><button title={tx("إعادة توفير المخزون")} onClick={()=>openEditProduct(product)}><Pencil size={16}/></button></div></td></tr>)}</tbody></table>{outOfStockProducts.length===0&&<div className="admin-empty">{tx("لا توجد منتجات نفد مخزونها.")}</div>}</div></section>}

      {section === "categories" && <section className="admin-section"><div className="admin-section-heading"><div><span className="admin-kicker">COLLECTIONS</span><h2>{tx("التصنيفات")}</h2><p>{tx("نظّم مجموعات المتجر بالعربية والإنجليزية.")}</p></div><button className="admin-primary" onClick={()=>openCategory()}><Plus size={17}/>{tx("إضافة تصنيف")}</button></div><div className="admin-category-grid">{categories.map((category) => <article key={category.id}><div className="admin-category-icon"><Tags/></div><div><h3>{category.name_ar}</h3><p>{category.name_en} · /{category.slug}</p></div><span>{products.filter((p)=>p.category_id===category.id).length} منتج</span><div className="admin-row-actions"><button onClick={()=>openCategory(category)}><Pencil size={16}/></button><button className="danger" onClick={()=>deleteCategory(category)}><Trash2 size={16}/></button></div></article>)}</div></section>}

      {section === "orders" && <section className="admin-section"><div className="admin-section-heading"><div><span className="admin-kicker">ORDER MANAGEMENT</span><h2>{tx("طلبات العملاء")}</h2><p>{tx("راجع التفاصيل وحدّث حالة كل طلب.")}</p></div><span className="admin-count-badge">{orders.length} طلب</span></div><div className="admin-order-filters"><button className={orderFilter==="all"?"active":""} onClick={()=>setOrderFilter("all")}>{tx("الكل")}</button>{["pending","confirmed","processing","shipped","delivered","cancelled"].map((s)=><button key={s} className={orderFilter===s?"active":""} onClick={()=>setOrderFilter(s)}>{s}</button>)}</div><div className="admin-orders-list">{filteredOrders.map((order)=> <article className="admin-order-card" key={order.id}><div className="admin-order-head"><div><span className="admin-kicker">{new Date(order.created_at).toLocaleString(isArabic ? "ar-LB" : "en-US")}</span><h3>{order.order_number}</h3><p>{order.customer_name} · {order.customer_phone}</p></div><strong>{money(order.total)}</strong></div><div className="admin-order-address">{order.shipping_address}{order.shipping_city ? "، "+order.shipping_city : ""} · {order.shipping_country}</div><div className="admin-order-items">{(order.order_items||[]).map((item)=><span key={item.id}>{(isArabic ? item.product_name_ar : item.product_name_en || item.product_name_ar)} · {item.variant_label} × {item.quantity}</span>)}</div><div className="admin-order-controls"><label>{tx("حالة الطلب")}<select value={order.status} disabled={["delivered","cancelled"].includes(order.status)} onChange={(e)=>updateOrder(order.id,"status",e.target.value)}>{["pending","confirmed","processing","shipped","delivered","cancelled"].map((s)=><option key={s} value={s}>{s}</option>)}</select>{["delivered","cancelled"].includes(order.status) && <small className="admin-order-status-locked">{isArabic ? "حالة نهائية — لا يمكن تعديلها" : "Final status — changes are locked"}</small>}</label><label>{tx("حالة الدفع")}<select value={order.payment_status} disabled={["paid","refunded"].includes(order.payment_status)} onChange={(e)=>updateOrder(order.id,"payment_status",e.target.value)}>{["pending","paid","failed","refunded"].map((s)=><option key={s} value={s}>{s}</option>)}</select>{["paid","refunded"].includes(order.payment_status) && <small className="admin-order-status-locked">{isArabic ? "حالة دفع نهائية — لا يمكن تعديلها" : "Final payment status — changes are locked"}</small>}</label><label>{tx("طريقة الدفع")}<input value={order.payment_method || ""} readOnly/></label></div>{order.customer_notes && <p className="admin-order-note">ملاحظة العميل: {order.customer_notes}</p>}</article>)}{filteredOrders.length===0&&<div className="admin-empty">{tx("لا توجد طلبات في هذا التصنيف.")}</div>}</div></section>}

      {section === "settings" && <section className="admin-section"><div className="admin-section-heading"><div><span className="admin-kicker">STORE CONFIGURATION</span><h2>{tx("إعدادات المتجر")}</h2><p>{tx("تحكّم بقواعد الشحن والعملة.")}</p></div></div><form className="admin-settings-card" onSubmit={saveSettings}><label>{tx("رسوم الشحن")}<input type="number" min="0" step="0.01" value={settingsDraft.shipping_fee} onChange={(e)=>setSettingsDraft({...settingsDraft,shipping_fee:e.target.value})}/><small>{tx("تُطبّق على الطلبات التي لا تصل إلى حد الشحن المجاني.")}</small></label><label>{tx("حد الشحن المجاني")}<input type="number" min="0" step="0.01" value={settingsDraft.free_shipping_threshold} onChange={(e)=>setSettingsDraft({...settingsDraft,free_shipping_threshold:e.target.value})}/><small>{tx("قيمة الطلب التي يصبح عندها الشحن مجانياً.")}</small></label><label>{tx("العملة")}<select value={settingsDraft.currency} onChange={(e)=>setSettingsDraft({...settingsDraft,currency:e.target.value})}><option value="USD">USD — دولار أمريكي</option><option value="LBP">LBP — ليرة لبنانية</option></select></label><button className="admin-primary" disabled={saving}><Save size={17}/>{tx("حفظ الإعدادات")}</button></form></section>}
      {section === "account" && <section className="admin-section">
        <div className="admin-section-heading"><div><span className="admin-kicker">ADMINISTRATOR / SECURITY</span><h2>{tx("ملف المدير")}</h2><p>{tx("إعدادات حساب المدير")}</p></div></div>
        <div className="admin-account-grid">
          <article className="admin-account-card">
            <h3>{tx("تغيير البريد الإلكتروني")}</h3>
            <p>{tx("قد يطلب Supabase تأكيد البريد القديم والجديد قبل اعتماد التغيير.")}</p>
            <label>{tx("البريد الحالي")}<input value={session.user.email || ""} readOnly dir="ltr" /></label>
            <form onSubmit={startEmailChange}>
              <label>{tx("البريد الإلكتروني الجديد")}<input type="email" required autoComplete="email" value={newAdminEmail} onChange={(e) => setNewAdminEmail(e.target.value)} /></label>
              <label>{tx("كلمة المرور الحالية")}<input type="password" required autoComplete="current-password" value={emailChangePassword} onChange={(e) => setEmailChangePassword(e.target.value)} /></label>
              <button className="admin-primary" disabled={saving}>{tx("تغيير البريد الإلكتروني")}</button>
            </form>
            {pendingAdminEmail && <form onSubmit={verifyAdminEmailChange}>
              <p>{isArabic ? "أدخل رمز التأكيد المرسل لإتمام تغيير البريد إلى " + pendingAdminEmail : "Enter the confirmation code sent to complete the change to " + pendingAdminEmail}</p>
              <label>{tx("رمز التحقق")}<input required inputMode="numeric" autoComplete="one-time-code" maxLength={8} value={emailChangeCode} onChange={(e) => setEmailChangeCode(e.target.value.replace(/\D/g, "").slice(0, 8))} /></label>
              <button className="admin-primary" disabled={saving}>{tx("تأكيد البريد الإلكتروني")}</button>
            </form>}
            {authMessage && <div className="admin-auth-message">{authMessage}</div>}
          </article>
          <article className="admin-account-card">
            <h3>{tx("تغيير كلمة المرور")}</h3>
            <p>{tx("تحقق من بريدك الحالي لاستلام رمز استعادة كلمة المرور.")}</p>
            <p className="admin-account-note">{tx("لا نخزن كلمة المرور في قاعدة بيانات المتجر؛ تتم إدارتها بأمان عبر Supabase Auth.")}</p>
            <button className="admin-primary" disabled={saving} onClick={() => sendRecoveryCode(session.user.email, "profile")}>{tx("إرسال رمز التحقق")}</button>
          </article>
        </div>
      </section>}
    </main>

    {editorOpen && <div className="admin-modal-backdrop" onMouseDown={(e)=>{if(e.target===e.currentTarget)setEditorOpen(false);}}><form className="admin-product-editor" onSubmit={saveProduct}>
      <header><div><span className="admin-kicker">PRODUCT EDITOR</span><h2>{draft.id ? tx("تعديل المنتج") : tx("إضافة منتج جديد")}</h2></div><button type="button" onClick={()=>setEditorOpen(false)}><X/></button></header>
      <div className="admin-editor-scroll">
        <section className="admin-form-section"><h3>{tx("المعلومات الأساسية")}</h3><div className="admin-form-grid"><label>{tx("اسم المنتج بالإنجليزية")}<input required value={draft.name_en} onChange={(e)=>updateDraft("name_en",e.target.value)}/></label><label>{tx("اسم المنتج بالعربية")}<input required value={draft.name_ar} onChange={(e)=>updateDraft("name_ar",e.target.value)}/></label><label>{tx("التصنيف")}<select required value={draft.category_id} onChange={(e)=>updateDraft("category_id",e.target.value)}><option value="">{tx("اختر التصنيف")}</option>{categories.map((c)=><option key={c.id} value={c.id}>{c.name_ar} · {c.name_en}</option>)}</select></label><label>{tx("السعر")}<input required type="number" min="0" step="0.01" value={draft.price} onChange={(e)=>updateDraft("price",e.target.value)}/></label><label>{tx("السعر قبل التخفيض")}<input type="number" min="0" step="0.01" value={draft.compare_at_price} onChange={(e)=>updateDraft("compare_at_price",e.target.value)}/></label><label>{tx("شارة المنتج")}<input placeholder="New / Bestseller / عرض خاص" value={draft.tag} onChange={(e)=>updateDraft("tag",e.target.value)}/></label></div><label>{tx("الوصف بالإنجليزية")}<textarea rows="3" value={draft.description_en} onChange={(e)=>updateDraft("description_en",e.target.value)}/></label><label>{tx("الوصف بالعربية")}<textarea rows="3" value={draft.description_ar} onChange={(e)=>updateDraft("description_ar",e.target.value)}/></label><label className="admin-switch"><input type="checkbox" checked={draft.is_active} onChange={(e)=>updateDraft("is_active",e.target.checked)}/><span>{tx("نشر المنتج في المتجر")}</span></label></section>
        <section className="admin-form-section"><div className="admin-form-section-head"><div><h3>{tx("صور المنتج")}</h3><p>{tx("ارفع صوراً من هاتفك. أول صورة ستكون الصورة الرئيسية.")}</p></div><label className="admin-upload-button"><ImagePlus size={17}/>{tx("رفع صور")}<input type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple onChange={uploadImages}/></label></div><div className="admin-image-grid">{draft.images.map((image,index)=><div className={"admin-image-tile "+(index===0?"primary":"")} key={image.id || image.image_url}><img src={image.image_url} alt=""/><span>{index===0?tx("الصورة الرئيسية"):tx("صورة ")+(index+1)}</span><div><button type="button" title={tx("اجعلها رئيسية")} onClick={()=>updateDraft("images",draft.images.map((item,i)=>({...item,is_primary:i===index})).sort((a,b)=>Number(b.is_primary)-Number(a.is_primary)))}><Check size={14}/></button><button type="button" title={tx("إزالة الصورة")} onClick={()=>removeImage(index)}><X size={14}/></button></div></div>)}{draft.images.length===0&&<div className="admin-image-placeholder"><CloudUpload/><span>{tx("لم تتم إضافة صور بعد")}</span></div>}</div></section>
        <section className="admin-form-section"><div className="admin-form-section-head"><div><h3>{tx("الألوان والمقاسات والمخزون")}</h3><p>{tx("كل لون ومقاس له كمية ورمز SKU مستقل.")}</p></div><button type="button" className="admin-outline-button" onClick={()=>updateDraft("variants",[...draft.variants,blankVariant()])}><Plus size={16}/>{tx("إضافة متغير")}</button></div><div className="admin-variants-list">{draft.variants.map((variant,index)=><div className="admin-variant-row" key={variant.id || "new-"+index}><div className="admin-variant-title"><span>{tx("متغير #")}{index+1}</span><button type="button" className="danger" onClick={()=>removeVariant(index)}><Trash2 size={15}/></button></div><div className="admin-variant-grid"><label>{tx("اللون (EN)")}<input required value={variant.color_name_en} onChange={(e)=>updateVariant(index,"color_name_en",e.target.value)}/></label><label>{tx("اللون (AR)")}<input required value={variant.color_name_ar} onChange={(e)=>updateVariant(index,"color_name_ar",e.target.value)}/></label><label>{tx("رمز اللون")}<input type="color" value={variant.color_hex || "#c9b99f"} onChange={(e)=>updateVariant(index,"color_hex",e.target.value)}/></label><label>{tx("المقاس")}<input required value={variant.size_label} onChange={(e)=>updateVariant(index,"size_label",e.target.value)} placeholder="One size / Small / 45 × 45 cm"/></label><label>{tx("الكمية")}<input type="number" min="0" step="1" value={variant.stock_quantity} onChange={(e)=>updateVariant(index,"stock_quantity",e.target.value)}/></label><label>SKU<input value={variant.sku || ""} onChange={(e)=>updateVariant(index,"sku",e.target.value)} placeholder={tx("اختياري")}/></label></div><label className="admin-switch"><input type="checkbox" checked={variant.is_active !== false} onChange={(e)=>updateVariant(index,"is_active",e.target.checked)}/><span>{tx("هذا المتغير متاح للبيع")}</span></label></div>)}{draft.variants.length===0&&<div className="admin-empty">{tx("أضف لوناً ومقاساً واحداً على الأقل قبل حفظ المنتج.")}</div>}</div></section>
      </div><footer><button type="button" className="admin-outline-button" onClick={()=>setEditorOpen(false)}>{tx("إلغاء")}</button><button className="admin-primary" disabled={saving}><Save size={17}/>{saving?tx("جارٍ الحفظ…"):tx("حفظ المنتج")}</button></footer>
    </form></div>}

    {categoryEditorOpen && <div className="admin-modal-backdrop" onMouseDown={(e)=>{if(e.target===e.currentTarget)setCategoryEditorOpen(false);}}><form className="admin-category-editor" onSubmit={saveCategory}><header><h2>{categoryDraft.id?tx("تعديل التصنيف"):tx("إضافة تصنيف")}</h2><button type="button" onClick={()=>setCategoryEditorOpen(false)}><X/></button></header><label>{tx("الاسم بالإنجليزية")}<input required value={categoryDraft.name_en} onChange={(e)=>setCategoryDraft({...categoryDraft,name_en:e.target.value})}/></label><label>{tx("الاسم بالعربية")}<input required value={categoryDraft.name_ar} onChange={(e)=>setCategoryDraft({...categoryDraft,name_ar:e.target.value})}/></label><label>{tx("الترتيب")}<input type="number" value={categoryDraft.sort_order} onChange={(e)=>setCategoryDraft({...categoryDraft,sort_order:e.target.value})}/></label><label className="admin-switch"><input type="checkbox" checked={categoryDraft.is_active} onChange={(e)=>setCategoryDraft({...categoryDraft,is_active:e.target.checked})}/><span>{tx("تصنيف نشط")}</span></label><footer><button type="button" className="admin-outline-button" onClick={()=>setCategoryEditorOpen(false)}>{tx("إلغاء")}</button><button className="admin-primary" disabled={saving}>{tx("حفظ التصنيف")}</button></footer></form></div>}
  </div>;
}
