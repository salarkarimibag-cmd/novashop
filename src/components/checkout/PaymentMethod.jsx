"use client";

import { CreditCard, Wallet } from "lucide-react";
import useCheckoutStore from "@/store/checkoutStore";

// «available: false» یعنی گزینه نمایش داده می‌شود ولی قابل انتخاب نیست.
// پرداخت آنلاین تا وصل شدن درگاه بانکی غیرفعال است: بک‌اند هنوز هیچ
// درگاهی ندارد و سفارش آنلاین هرگز به وضعیت «پرداخت‌شده» نمی‌رسید.
const METHODS = [
  {
    id: "cash",
    title: "پرداخت در محل",
    description: "پرداخت هنگام تحویل سفارش",
    icon: Wallet,
    available: true,
  },

  {
    id: "online",
    title: "پرداخت آنلاین",
    description: "پرداخت از طریق درگاه بانکی",
    icon: CreditCard,
    available: false,
  },
];

export default function PaymentMethod() {
  const paymentMethod = useCheckoutStore((state) => state.paymentMethod);

  const setPaymentMethod = useCheckoutStore((state) => state.setPaymentMethod);

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
      <h2 className="mb-6 text-xl font-bold">روش پرداخت</h2>

      <div className="space-y-4">
        {METHODS.map((method) => {
          const Icon = method.icon;

          const active = method.available && paymentMethod === method.id;

          let stateClasses =
            "cursor-pointer border-gray-200 hover:border-gray-300 dark:border-gray-700 dark:hover:border-gray-500";

          if (!method.available) {
            stateClasses = "cursor-not-allowed border-gray-200 opacity-60 dark:border-gray-700";
          } else if (active) {
            stateClasses = "cursor-pointer border-black bg-gray-50 dark:border-white dark:bg-gray-800";
          }

          return (
            <label
              key={method.id}
              htmlFor={method.id}
              className={`flex items-center justify-between rounded-xl border p-4 transition ${stateClasses}`}
            >
              <div className="flex items-center gap-4">
                <input
                  id={method.id}
                  type="radio"
                  name="paymentMethod"
                  value={method.id}
                  checked={active}
                  disabled={!method.available}
                  onChange={() => setPaymentMethod(method.id)}
                  className="h-4 w-4 accent-black"
                />

                <Icon size={22} />

                <div>
                  <p className="font-semibold">{method.title}</p>

                  <p className="text-sm text-gray-500 dark:text-gray-400">{method.description}</p>
                </div>
              </div>

              {!method.available && (
                <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600 dark:bg-gray-800 dark:text-gray-300">
                  به‌زودی
                </span>
              )}
            </label>
          );
        })}
      </div>
    </div>
  );
}
