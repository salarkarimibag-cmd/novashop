"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import Button from "@/components/ui/Button";
import useCart from "@/hooks/useCart";
import useCheckoutStore from "@/store/checkoutStore";
import useOrderStore from "@/store/orderStore";
import useAddressStore from "@/store/addressStore";
import formatPrice from "@/lib/formatPrice";
import formatShippingCost from "@/lib/formatShippingCost";

export default function OrderSummary() {
  const router = useRouter();

  const [loading, setLoading] = useState(false);

  // همه‌ی مبلغ‌ها را سرور حساب کرده، با همان فرمولی که سفارش را می‌سازد؛
  // پس «مبلغ قابل پرداخت» اینجا همان مبلغ فاکتور است.
  const {
    items,
    totalQuantity,
    totalPrice,
    shippingCost,
    payable,
    error: cartError,
    fetchCart,
    resetCart,
  } = useCart();

  // null یعنی مبلغ هنوز از سرور نیامده؛ مشتری نباید سفارشی ثبت کند که
  // مبلغش را ندیده است
  const amountReady = payable !== null;

  const paymentMethod = useCheckoutStore((state) => state.paymentMethod);

  const clearCheckout = useCheckoutStore((state) => state.clearCheckout);

  const createOrder = useOrderStore((state) => state.createOrder);

  const selectedAddress = useAddressStore(
    (state) =>
      state.selectedAddress ||
      state.addresses.find((address) => address.isDefault),
  );

  // بک‌اند هنوز تخفیف ندارد (discount سفارش همیشه صفر است)
  const discount = 0;

  const handleSubmitOrder = async () => {
    if (loading) return;

    if (!items.length) {
      toast.error("سبد خرید شما خالی است");
      return;
    }

    if (!selectedAddress?._id) {
      toast.error("لطفاً آدرس ارسال را انتخاب کنید");
      return;
    }

    try {
      setLoading(true);

      const order = await createOrder({
        addressId: selectedAddress._id,

        paymentMethod: paymentMethod || "cash",
      });

      // سرور سبد را هنگام ساخت سفارش خالی کرده (claimForOrder)، پس اینجا
      // فقط state محلی هم‌تراز می‌شود. درخواست DELETE اضافه‌ای که قبلاً
      // اینجا بود نه await می‌شد و نه catch — یعنی خطایش از try/catch فرار
      // می‌کرد و صفحه را می‌ترکاند.
      resetCart();

      clearCheckout();

      toast.success("سفارش با موفقیت ثبت شد");

      router.push(`/order-success?id=${order._id}`);
    } catch (error) {
      console.error("CREATE ORDER ERROR:", error);

      toast.error(error?.message || "ثبت سفارش انجام نشد");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="sticky top-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
      <h2 className="mb-6 text-xl font-bold">خلاصه سفارش</h2>

      <div className="space-y-4 text-sm">
        <div className="flex justify-between">
          <span>تعداد کالا</span>

          <span>{totalQuantity}</span>
        </div>

        <div className="flex justify-between">
          <span>جمع خرید</span>

          <span>{formatPrice(totalPrice)}</span>
        </div>

        <div className="flex justify-between">
          <span>هزینه ارسال</span>

          <span>{formatShippingCost(shippingCost)}</span>
        </div>

        <div className="flex justify-between">
          <span>تخفیف</span>

          <span>{formatPrice(discount)}</span>
        </div>

        <hr className="border-gray-200 dark:border-gray-800" />

        <div className="flex justify-between text-lg font-bold">
          <span>مبلغ قابل پرداخت</span>

          <span>{amountReady ? formatPrice(payable) : "—"}</span>
        </div>
      </div>

      {!amountReady && cartError && (
        <div
          role="alert"
          className="mt-6 rounded-xl bg-red-50 p-3 text-center text-sm text-red-700 dark:bg-red-950/40 dark:text-red-400"
        >
          <p>مبلغ سفارش دریافت نشد.</p>

          <button
            type="button"
            onClick={fetchCart}
            className="mt-1 font-semibold underline"
          >
            تلاش دوباره
          </button>
        </div>
      )}

      <Button
        onClick={handleSubmitOrder}
        disabled={loading || !amountReady}
        className="mt-6 w-full"
      >
        {loading ? "در حال ثبت..." : "ثبت سفارش نهایی"}
      </Button>
    </div>
  );
}
