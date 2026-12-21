"use client";

import { Truck } from "lucide-react";

import useCart from "@/hooks/useCart";
import formatPrice from "@/lib/formatPrice";
import formatShippingCost from "@/lib/formatShippingCost";

// فروشگاه فقط یک روش ارسال دارد، پس اینجا چیزی برای انتخاب کردن نیست.
// این بخش صرفاً هزینه‌ی واقعیِ همین سفارش را توضیح می‌دهد. هر دو عدد را
// سرور همراه سبد خرید می‌فرستد، با همان فرمولی که سفارش را می‌سازد؛ پس
// با «خلاصه سفارش» و فاکتور یکی است.
export default function ShippingInfo() {
  const { shippingCost, amountToFreeShipping } = useCart();

  return (
    <div>
      <h2 className="mb-6 text-xl font-bold">روش ارسال</h2>

      <div className="flex items-center justify-between rounded-xl border border-gray-200 p-4 dark:border-gray-800">
        <div className="flex items-center gap-4">
          <Truck size={22} />

          <div>
            <p className="font-semibold">ارسال عادی</p>

            <p className="text-sm text-gray-500 dark:text-gray-400">۳ تا ۵ روز کاری</p>
          </div>
        </div>

        <span className="font-bold">{formatShippingCost(shippingCost)}</span>
      </div>

      {/* تا وقتی سرور جواب نداده، توضیحی نمی‌دهیم که ممکن است غلط باشد */}
      {shippingCost !== null && (
        <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">
          {shippingCost === 0
            ? "ارسال این سفارش رایگان است."
            : `هزینه ارسال ${formatPrice(
                shippingCost,
              )} است. با ${formatPrice(amountToFreeShipping)} خرید بیشتر، ارسال رایگان می‌شود.`}
        </p>
      )}
    </div>
  );
}
