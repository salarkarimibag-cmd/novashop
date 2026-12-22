// کلیدها همان مقادیر enum فیلدهای paymentMethod و paymentStatus در
// order.model.js بک‌اندند.
export const PAYMENT_METHODS = {
  cash: "پرداخت در محل",
  online: "پرداخت آنلاین",
};

// variant نام رنگ کامپوننت Badge است.
//
// pending عمداً «پرداخت نشده» است، نه «در انتظار پرداخت»: سفارش لغوشده هم
// همین مقدار را دارد و دیگر منتظر هیچ پرداختی نیست.
export const PAYMENT_STATUS = {
  pending: { title: "پرداخت نشده", variant: "warning" },
  paid: { title: "پرداخت شده", variant: "success" },
  failed: { title: "پرداخت ناموفق", variant: "danger" },
};
