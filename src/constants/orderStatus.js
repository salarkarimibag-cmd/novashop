// کلیدها دقیقاً همان مقادیر enum فیلد status در order.model.js بک‌اند‌اند
// (pending، processing، shipped، delivered، cancelled). کلیدی که بک‌اند
// هرگز برنمی‌گرداند (مثل paid قبلی — وضعیت پرداخت فیلد جدای paymentStatus
// است) فقط یک مرحله‌ی همیشه‌خالی در تایم‌لاین می‌سازد، و وضعیتی که اینجا
// نباشد روی صفحه «نامشخص» نشان داده می‌شود.
//
// variant نام رنگ کامپوننت Badge است؛ پنل ادمین و صفحه‌های مشتری هر دو
// رنگ را از همین‌جا می‌گیرند.
export const ORDER_STATUS = {
  pending: {
    title: "ثبت سفارش",
    step: 1,
    variant: "warning",
  },

  processing: {
    title: "آماده‌سازی کالا",
    step: 2,
    variant: "primary",
  },

  shipped: {
    title: "ارسال شده",
    step: 3,
    variant: "new",
  },

  delivered: {
    title: "تحویل داده شد",
    step: 4,
    variant: "success",
  },

  // مرحله‌ای از تایم‌لاین نیست (step ندارد)، یک پایان جایگزین است
  cancelled: {
    title: "لغو شده",
    step: null,
    variant: "danger",
  },
};

// همان CANCELLABLE_STATUSES در order.repository.js بک‌اند: بعد از ارسال،
// لغو دیگر معنا ندارد. دکمه‌ی لغو فقط برای این وضعیت‌ها نشان داده می‌شود.
export const CANCELLABLE_STATUSES = ["pending", "processing"];

// مرحله‌ی بعدی سفارش در پنل ادمین؛ برعکسِ REQUIRED_STATUS در
// src/utils/orderStatus.js بک‌اند. قانون واقعی را بک‌اند اعمال می‌کند؛
// اینجا فقط تعیین می‌کند کدام دکمه نشان داده شود. وضعیتی که اینجا نیست
// (delivered و cancelled) مرحله‌ی بعد ندارد.
export const NEXT_STATUS = {
  pending: { status: "processing", action: "شروع آماده‌سازی" },
  processing: { status: "shipped", action: "ثبت ارسال" },
  shipped: { status: "delivered", action: "ثبت تحویل" },
};
