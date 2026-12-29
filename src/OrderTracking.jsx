import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, PackageSearch, RefreshCw } from "lucide-react";
import { listGuestOrders, trackGuestOrder } from "./lib/storeApi";
import "./orderTracking.css";

const messages = {
  en: {
    eyebrow: "HERE WHEN YOU NEED US",
    title: "Your orders, together.",
    intro: "View your recent purchases or look up an order using its number and checkout phone.",
    myOrders: "My orders", trackOrder: "Track an order", recent: "Recent orders",
    emptyTitle: "No orders here yet.", emptyText: "Orders placed from this browser will appear here automatically.",
    loadingOrders: "Loading your orders...", loadError: "We couldn't load your orders. Please try again.",
    refresh: "Refresh", viewDetails: "View details", back: "Back to my orders",
    orderNumber: "Order number", phone: "Phone number", submit: "Find my order",
    loading: "Searching...", notFound: "We couldn't find an order with those details. Please check the order number and phone number.",
    error: "We couldn't retrieve your order right now. Please try again.",
    status: "Order status", payment: "Payment status", placed: "Placed on", items: "Order items",
    quantity: "Qty", subtotal: "Subtotal", shipping: "Delivery", total: "Total",
    cash: "Cash on delivery", ordersCount: "orders",
    statuses: { pending: "Pending", confirmed: "Confirmed", processing: "Processing", shipped: "Shipped", delivered: "Delivered", cancelled: "Cancelled", paid: "Paid", failed: "Failed", refunded: "Refunded" },
  },
  ar: {
    eyebrow: "نحن هنا لمساعدتك",
    title: "طلباتك في مكان واحد.",
    intro: "اطّلع على مشترياتك الأخيرة أو ابحث عن طلب باستخدام رقمه ورقم الهاتف المسجّل عند الشراء.",
    myOrders: "طلباتي", trackOrder: "تتبّع طلباً", recent: "أحدث الطلبات",
    emptyTitle: "لا توجد طلبات محفوظة هنا بعد.", emptyText: "ستظهر تلقائياً هنا الطلبات التي تنفذها من هذا المتصفح.",
    loadingOrders: "جارٍ تحميل طلباتك...", loadError: "تعذّر تحميل الطلبات. حاول مجدداً.",
    refresh: "تحديث", viewDetails: "عرض التفاصيل", back: "العودة إلى طلباتي",
    orderNumber: "رقم الطلب", phone: "رقم الهاتف", submit: "ابحث عن طلبي",
    loading: "جارٍ البحث...", notFound: "لم نعثر على طلب بهذه البيانات. يرجى التأكد من رقم الطلب ورقم الهاتف.",
    error: "تعذّر جلب تفاصيل طلبك حالياً. حاول مجدداً.",
    status: "حالة الطلب", payment: "حالة الدفع", placed: "تاريخ الطلب", items: "منتجات الطلب",
    quantity: "الكمية", subtotal: "المجموع الفرعي", shipping: "التوصيل", total: "الإجمالي",
    cash: "نقداً عند الاستلام", ordersCount: "طلبات",
    statuses: { pending: "قيد الانتظار", confirmed: "تم التأكيد", processing: "قيد التجهيز", shipped: "تم الشحن", delivered: "تم التوصيل", cancelled: "ملغى", paid: "مدفوع", failed: "فشل الدفع", refunded: "مسترد" },
  },
};

const money = (value) => "$" + Number(value || 0).toFixed(2);
const formatDate = (value, rtl) => value
  ? new Intl.DateTimeFormat(rtl ? "ar-LB" : "en-US", { dateStyle: "long", timeStyle: "short" }).format(new Date(value))
  : "";

function OrderDetails({ order, t, rtl, onBack }) {
  return (
    <div className="tracking-result" aria-live="polite">
      {onBack && <button type="button" className="orders-back" onClick={onBack}><ArrowLeft size={15} />{t.back}</button>}
      <div className="tracking-result-top">
        <div>
          <span className="tracking-result-label">{t.orderNumber}</span>
          <strong>{order.order_number}</strong>
          <span className="tracking-date">{t.placed}: {formatDate(order.created_at, rtl)}</span>
        </div>
        <CheckCircle2 size={25} />
      </div>
      <div className="tracking-status-grid">
        <div><span>{t.status}</span><strong>{t.statuses[order.status] || order.status}</strong></div>
        <div><span>{t.payment}</span><strong>{t.statuses[order.payment_status] || order.payment_status}</strong></div>
      </div>
      <div className="tracking-items">
        <h3>{t.items}</h3>
        {(order.items || []).map((item, index) => (
          <div className="tracking-item" key={order.order_number + "-" + index}>
            <div>
              <strong>{rtl ? (item.product_name_ar || item.product_name_en) : item.product_name_en}</strong>
              <span>{item.variant_label}</span>
              <small>{t.quantity}: {item.quantity}</small>
            </div>
            <strong>{money(item.line_total)}</strong>
          </div>
        ))}
      </div>
      <div className="tracking-totals">
        <div><span>{t.subtotal}</span><strong>{money(order.subtotal)}</strong></div>
        <div><span>{t.shipping}</span><strong>{Number(order.shipping_fee || 0) === 0 ? (rtl ? "مجاناً" : "Free") : money(order.shipping_fee)}</strong></div>
        <div className="tracking-grand-total"><span>{t.total}</span><strong>{money(order.total)}</strong></div>
      </div>
      <p className="tracking-payment-method">{t.cash}</p>
    </div>
  );
}

export default function OrderTracking({ lang = "en" }) {
  const rtl = lang === "ar";
  const t = messages[rtl ? "ar" : "en"];
  const [view, setView] = useState("mine");
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [ordersError, setOrdersError] = useState("");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [orderNumber, setOrderNumber] = useState("");
  const [phone, setPhone] = useState("");
  const [trackedOrder, setTrackedOrder] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const refreshOrders = async () => {
    setOrdersLoading(true);
    setOrdersError("");
    try {
      setOrders(await listGuestOrders());
    } catch (err) {
      console.error("My orders lookup failed:", err);
      setOrdersError(t.loadError);
    } finally {
      setOrdersLoading(false);
    }
  };

  useEffect(() => {
    refreshOrders();
    const handleOrderCreated = () => refreshOrders();
    window.addEventListener("rayan-order-created", handleOrderCreated);
    return () => window.removeEventListener("rayan-order-created", handleOrderCreated);
  }, [lang]);

  const submit = async (event) => {
    event.preventDefault();
    if (loading) return;
    setLoading(true);
    setError("");
    setTrackedOrder(null);
    try {
      const result = await trackGuestOrder(orderNumber.trim(), phone.trim());
      if (!result) setError(t.notFound);
      else {
        setTrackedOrder(result);
        await refreshOrders();
      }
    } catch (err) {
      console.error("Order tracking lookup failed:", err);
      setError(t.error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="tracking-section section-wrap" id="track" dir={rtl ? "rtl" : "ltr"}>
      <div className="tracking-heading">
        <div className="section-kicker">{t.eyebrow}</div>
        <h2>{t.title}</h2>
        <p>{t.intro}</p>
      </div>
      <div className="tracking-card">
        <div className="orders-tabs" role="tablist" aria-label={t.title}>
          <button type="button" role="tab" aria-selected={view === "mine"} className={view === "mine" ? "active" : ""} onClick={() => { setView("mine"); setTrackedOrder(null); setSelectedOrder(null); }}>{t.myOrders}</button>
          <button type="button" role="tab" aria-selected={view === "track"} className={view === "track" ? "active" : ""} onClick={() => { setView("track"); setSelectedOrder(null); }}>{t.trackOrder}</button>
        </div>

        {view === "mine" && (
          <div className="my-orders-panel">
            {selectedOrder ? (
              <OrderDetails order={selectedOrder} t={t} rtl={rtl} onBack={() => setSelectedOrder(null)} />
            ) : (
              <>
                <div className="my-orders-toolbar">
                  <h3>{t.recent} <span>({orders.length})</span></h3>
                  <button type="button" onClick={refreshOrders} disabled={ordersLoading}><RefreshCw size={14} />{t.refresh}</button>
                </div>
                {ordersLoading ? <p className="orders-empty">{t.loadingOrders}</p> :
                  ordersError ? <p className="tracking-message tracking-error" role="alert">{ordersError}</p> :
                  orders.length === 0 ? (
                    <div className="orders-empty">
                      <PackageSearch size={30} />
                      <strong>{t.emptyTitle}</strong>
                      <span>{t.emptyText}</span>
                      <button type="button" className="orders-empty-link" onClick={() => setView("track")}>{t.trackOrder}<ArrowRight size={14} /></button>
                    </div>
                  ) : (
                    <div className="my-orders-list">
                      {orders.map((order) => (
                        <button type="button" className="my-order-card" key={order.order_number} onClick={() => setSelectedOrder(order)}>
                          <span className="my-order-top"><strong>{order.order_number}</strong><span className={"order-status status-" + order.status}>{t.statuses[order.status] || order.status}</span></span>
                          <span className="my-order-meta">{formatDate(order.created_at, rtl)}</span>
                          <span className="my-order-bottom"><span>{(order.items || []).reduce((sum, item) => sum + Number(item.quantity || 0), 0)} {rtl ? "منتجات" : "items"}</span><strong>{money(order.total)}</strong></span>
                          <span className="my-order-view">{t.viewDetails}<ArrowRight size={13} /></span>
                        </button>
                      ))}
                    </div>
                  )
                }
              </>
            )}
          </div>
        )}

        {view === "track" && (
          <>
            <form className="tracking-form" onSubmit={submit}>
              <label>{t.orderNumber}<input required minLength={8} maxLength={80} autoComplete="off" placeholder="RS-YYYYMMDD-XXXXXXXX" value={orderNumber} onChange={(event) => setOrderNumber(event.target.value)} /></label>
              <label>{t.phone}<input required type="tel" minLength={5} maxLength={40} autoComplete="tel" placeholder={rtl ? "أدخل رقم الهاتف" : "Enter your phone number"} value={phone} onChange={(event) => setPhone(event.target.value)} /></label>
              <button className="primary-button tracking-submit" type="submit" disabled={loading}>{loading ? t.loading : t.submit}<ArrowRight size={16} /></button>
            </form>
            {error && <p className="tracking-message tracking-error" role="alert">{error}</p>}
            {trackedOrder && <OrderDetails order={trackedOrder} t={t} rtl={rtl} />}
          </>
        )}
      </div>
      <div className="tracking-footnote"><PackageSearch size={16} />{rtl ? "لا تحتاج إلى إنشاء حساب. تُحفظ طلبات هذا المتصفح بأمان." : "No account is needed. Orders from this browser are saved securely."}</div>
    </section>
  );
}
