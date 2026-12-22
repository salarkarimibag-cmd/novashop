"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

import cartService from "@/services/cartService";
import useAuthStore from "@/store/authStore";
import { LoginRequiredError } from "@/lib/loginRequired";

// مبلغ‌هایی که سرور برای سبد حساب می‌کند و فرانت فقط نمایششان می‌دهد.
// هزینه‌ی ارسال و مبلغ قابل پرداخت عمداً اینجا حساب نمی‌شوند: سرور همان
// فرمولی را به کار می‌برد که موقع ثبت سفارش به کار می‌برد، پس checkout
// همان مبلغی را نشان می‌دهد که فاکتور می‌گیرد.
//
// null یعنی «هنوز از سرور نیامده» (مثلاً سبدی که پیش از این تغییر در
// localStorage ذخیره شده)، نه صفر؛ صفر برای هزینه‌ی ارسال یعنی «رایگان».
const EMPTY_TOTALS = {
  totalPrice: 0,
  shippingCost: null,
  payable: null,
  amountToFreeShipping: null,
};

const pickTotals = (cart) => ({
  totalPrice: cart?.totalPrice ?? EMPTY_TOTALS.totalPrice,
  shippingCost: cart?.shippingCost ?? EMPTY_TOTALS.shippingCost,
  payable: cart?.payable ?? EMPTY_TOTALS.payable,
  amountToFreeShipping: cart?.amountToFreeShipping ?? EMPTY_TOTALS.amountToFreeShipping,
});

const useCartStore = create(
  persist(
    (set, get) => ({
      items: [],

      ...EMPTY_TOTALS,

      loading: false,

      error: null,

      // جلوگیری از درخواست‌های همزمان
      isFetching: false,

      // =========================
      // آپدیت State Cart
      // =========================
      updateCartState: (cart) => {
        const items = cart?.items || [];

        set({
          items,

          ...pickTotals(cart),
        });
      },

      // =========================
      // دریافت Cart از Backend
      // =========================
      fetchCart: async () => {
        const state = get();

        // جلوگیری از loop
        if (state.isFetching) {
          return;
        }

        // سبد خرید سرور-محور است؛ بدون ورود، درخواست حتماً رد می‌شود
        if (!useAuthStore.getState().token) {
          return;
        }

        try {
          set({
            loading: true,
            error: null,
            isFetching: true,
          });

          const res = await cartService.getCart();

          get().updateCartState(res.data);
        } catch (error) {
          set({
            error: error.message,
          });

          console.error("FETCH CART ERROR:", error);
        } finally {
          set({
            loading: false,
            isFetching: false,
          });
        }
      },

      // =========================
      // افزودن محصول
      // =========================
      addItem: async (productId, quantity = 1) => {
        // سبد مهمان وجود ندارد؛ بدون این چک درخواست بی‌توکن می‌رفت و
        // کاربر فقط خطای فنی ۴۰۱ می‌دید
        if (!useAuthStore.getState().token) {
          throw new LoginRequiredError();
        }

        try {
          set({
            loading: true,
            error: null,
          });

          const res = await cartService.addToCart(String(productId), quantity);

          get().updateCartState(res.data);

          return res.data;
        } catch (error) {
          set({
            error: error.message,
          });

          throw error;
        } finally {
          set({
            loading: false,
          });
        }
      },

      // =========================
      // افزایش تعداد
      // =========================
      increaseQuantity: async (productId) => {
        try {
          const res = await cartService.increaseQuantity(productId);

          get().updateCartState(res.data);
        } catch (error) {
          set({
            error: error.message,
          });

          throw error;
        }
      },

      // =========================
      // کاهش تعداد
      // =========================
      decreaseQuantity: async (productId) => {
        try {
          const res = await cartService.decreaseQuantity(productId);

          get().updateCartState(res.data);
        } catch (error) {
          set({
            error: error.message,
          });

          throw error;
        }
      },

      // =========================
      // حذف محصول
      // =========================
      removeItem: async (productId) => {
        try {
          const res = await cartService.removeItem(productId);

          get().updateCartState(res.data);
        } catch (error) {
          set({
            error: error.message,
          });

          throw error;
        }
      },

      // =========================
      // پاک کردن Cart
      // =========================
      clearCart: async () => {
        try {
          await cartService.clearCart();

          set({
            items: [],

            ...EMPTY_TOTALS,
          });
        } catch (error) {
          set({
            error: error.message,
          });

          throw error;
        }
      },

      // =========================
      // Reset
      // =========================
      resetCart: () => {
        set({
          items: [],

          ...EMPTY_TOTALS,

          error: null,
        });
      },

      clearError: () => {
        set({
          error: null,
        });
      },
    }),

    {
      name: "nova-cart",

      skipHydration: true,

      // فقط داده‌ی واقعی سبد ذخیره می‌شود، نه وضعیت موقتِ درخواست‌ها
      partialize: (state) => ({
        items: state.items,
        ...pickTotals(state),
      }),

      // partialize فقط جلوی *نوشتنِ* فیلدهای موقت را می‌گیرد؛ کاربرهایی که
      // localStorage‌شان از قبل از این تغییر یک isFetching/loading قدیمی
      // ذخیره‌شده دارند، بدون merge دستی همان مقدار خراب را rehydrate
      // می‌کنند و fetchCart برای همیشه قفل می‌ماند
      merge: (persistedState, currentState) => ({
        ...currentState,
        items: persistedState?.items ?? currentState.items,
        ...pickTotals(persistedState),
      }),
    },
  ),
);

/**
 * تعداد کل کالاهای سبد.
 *
 * از روی items محاسبه می‌شود و در state نگهداری نمی‌شود، تا هیچ‌وقت
 * با محتوای واقعی سبد ناهماهنگ نشود.
 */
export const selectTotalQuantity = (state) =>
  state.items.reduce((sum, item) => sum + item.quantity, 0);

export default useCartStore;
