"use client";

import useCartStore, { selectTotalQuantity } from "@/store/cartStore";

export default function useCart() {
  const items = useCartStore((state) => state.items);

  const totalPrice = useCartStore((state) => state.totalPrice);

  const shippingCost = useCartStore((state) => state.shippingCost);

  const payable = useCartStore((state) => state.payable);

  const amountToFreeShipping = useCartStore((state) => state.amountToFreeShipping);

  const error = useCartStore((state) => state.error);

  const fetchCart = useCartStore((state) => state.fetchCart);

  const addItem = useCartStore((state) => state.addItem);

  const removeItem = useCartStore((state) => state.removeItem);

  const increaseQuantity = useCartStore((state) => state.increaseQuantity);

  const decreaseQuantity = useCartStore((state) => state.decreaseQuantity);

  // resetCart فقط state محلی را خالی می‌کند. برای پایان چک‌اوت همین لازم است،
  // چون سرور خودش سبد را هنگام ثبت سفارش خالی کرده. clearCart که درخواست
  // DELETE می‌فرستد، در استور باقی است برای دکمه‌ی «خالی کردن سبد».
  const resetCart = useCartStore((state) => state.resetCart);

  const totalQuantity = useCartStore(selectTotalQuantity);

  return {
    items,
    error,

    fetchCart,
    addItem,
    removeItem,

    increaseQuantity,
    decreaseQuantity,

    resetCart,

    totalQuantity,
    totalPrice,
    shippingCost,
    payable,
    amountToFreeShipping,
  };
}
