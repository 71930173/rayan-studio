import { useState } from "react";
import { ArrowRight, CheckCircle2, PackageSearch } from "lucide-react";
import { trackGuestOrder } from "./lib/storeApi";
import "./orderTracking.css";

const messages = {
  en: {
    eyebrow: "HERE WHEN YOU NEED US",
    title: "Track your order.",
    intro: "Enter the order number and the phone number used at checkout.",
    orderNumber: "Order number",
    phone: "Phone number",
    submit: "Track my order",
    loading: "Searching...",
    notFound: "We couldn't find an order with those details. Please check the order number and phone number.",
    error: "We couldn't retrieve your order right now. Please try again.",
    status: "Order status",
    payment: "Payment status",
    placed: "Placed on",
    items: "Order items",
    quantity: "Qty",
    subtotal: "Subtotal",
    shipping: "Delivery",
    total: "Total",
    cash: "Cash on delivery",
    statuses: {
      pending: "Pending", confirmed: "Confirmed", processing: "Processing",
      shipped: "Shipped", delivered: "Delivered", cancelled: "Cancelled",
      paid: "Paid", failed: "Failed", refunded: "Refunded",
    },
  },
  ar: {
    eyebrow: "نحن هنا لمساعدتك",
    title: "تتبّع طلبك.",
    intro: "أدخل رقم الطلب ورقم الهاتف اللذين استخدمتهما عند إتمام الشراء.",
    orderNumber: "رقم الطلب",
    phone: "رقم الهاتف",
    submit: "تتبّع طلبي",
    loading: "جارٍ البحث...",
    notFound: "لم نعثر على طلب بهذه البيانات. يرجى التأكد من رقم الطلب ورقم الهاتف.",
    error: "تعذّر جلب تفاصيل طلبك حالياً. حاول مجدداً.",
    status: "حالة الطلب",
    payment: "حالة الدفع",
    placed: "تاريخ الطلب",
    items: "منتجات الطلب",
    quantity: "الكمية",
    subtotal: "المجموع الفرعي",
    shipping: "التوصيل",
    total: "الإجمالي",
    cash: "نقداً عند الاستلام",
    statuses: {
      pending: "قيد الانتظار", confirmed: "تم التأكيد", processing: "قيد التجهيز",
      shipped: "تم الشحن", delivered: "تم التوصيل", cancelled: "ملغى",
      paid: "مدفوع", failed: "فشل الدفع", refunded: "مسترد",
    },
  },
};

const money = (value) => "$" + Number(value || 0).toFixed(2);

export default function OrderTracking({ lang = "en" }) {
  const rtl = lang === "ar";
  const t = messages[rtl ? "ar" : "en"];
  const [orderNumber, setOrderNumber] = useState("");
  const [phone, setPhone] = useState("");
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    if (loading) return;
    setLoading(true);
    setError("");
    setOrder(null);
    try {
      const result = await trackGuestOrder(orderNumber.trim(), phone.trim());
      if (!result) setError(t.notFound);
      else setOrder(result);
    } catch (err) {
      console.error("Order tracking lookup failed:", err);
      setError(t.error);
    } finally {
      setLoading(false);
    }
  };

  const dateText = order?.created_at
    ? new Intl.DateTimeFormat(rtl ? "ar-LB" : "en-US", { dateStyle: "long", timeStyle: "short" }).format(new Date(order.created_at))
    : "";

  return (
    <section className="tracking-section section-wrap" id="track" dir={rtl ? "rtl" : "ltr"}>
      <div className="tracking-heading">
        <div className="section-kicker">{t.eyebrow}</div>
        <h2>{t.title}</h2>
        <p>{t.intro}</p>
      </div>
      <div className="tracking-card">
        <form className="tracking-form" onSubmit={submit}>
          <label>
            {t.orderNumber}
            <input
              required
              minLength={8}
              maxLength={80}
              autoComplete="off"
              placeholder="RS-YYYYMMDD-XXXXXXXX"
              value={orderNumber}
              onChange={(event) => setOrderNumber(event.target.value)}
            />
          </label>
          <label>
            {t.phone}
            <input
              required
              type="tel"
              minLength={5}
              maxLength={40}
              autoComplete="tel"
              placeholder={rtl ? "أدخل رقم الهاتف" : "Enter your phone number"}
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
            />
          </label>
          <button className="primary-button tracking-submit" type="submit" disabled={loading}>
            {loading ? t.loading : t.submit}<ArrowRight size={16} />
          </button>
        </form>
        {error && <p className="tracking-message tracking-error" role="alert">{error}</p>}
        {order && (
          <div className="tracking-result" aria-live="polite">
            <div className="tracking-result-top">
              <div>
                <span className="tracking-result-label">{t.orderNumber}</span>
                <strong>{order.order_number}</strong>
                <span className="tracking-date">{t.placed}: {dateText}</span>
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
        )}
      </div>
      <div className="tracking-footnote"><PackageSearch size={16} />{rtl ? "لا تحتاج إلى إنشاء حساب لتتبّع طلبك." : "No account is needed to track your order."}</div>
    </section>
  );
}
