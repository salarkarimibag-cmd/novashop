import { create } from "zustand";
import { persist } from "zustand/middleware";

// تا وقتی درگاه بانکی وصل نشده، پرداخت در محل تنها روش واقعی است.
// اگر پیش‌فرض «online» بماند، مشتری خیال می‌کند پرداخت کرده و
// سفارشش برای همیشه در وضعیت «در انتظار پرداخت» می‌ماند.
const DEFAULT_PAYMENT_METHOD = "cash";

// آدرس تحویل اینجا نگهداری نمی‌شود: سفارش با شناسه‌ی یکی از آدرس‌های
// ذخیره‌شده روی سرور ثبت می‌شود، پس addressStore صاحب آن است.
// این استور فقط انتخاب‌های موقتِ همین صفحه‌ی تسویه را نگه می‌دارد.
const useCheckoutStore = create(
  persist(
    (set) => ({
      paymentMethod: DEFAULT_PAYMENT_METHOD,

      note: "",

      setPaymentMethod: (method) =>
        set({
          paymentMethod: method,
        }),

      setNote: (note) =>
        set({
          note,
        }),

      clearCheckout: () =>
        set({
          paymentMethod: DEFAULT_PAYMENT_METHOD,

          note: "",
        }),
    }),

    {
      name: "nova-checkout",
      skipHydration: true,

      // نسخه ۱: پیش‌فرض از «online» به «cash» تغییر کرد. مرورگرهایی که
      // هنوز «online» را از نسخه‌ی قبلی ذخیره دارند، با این مهاجرت به
      // پرداخت در محل برمی‌گردند؛ وگرنه گزینه‌ی غیرفعال انتخاب‌شده می‌ماند.
      version: 1,

      migrate: (persistedState) => ({
        ...persistedState,
        paymentMethod: DEFAULT_PAYMENT_METHOD,
      }),
    },
  ),
);

export default useCheckoutStore;
