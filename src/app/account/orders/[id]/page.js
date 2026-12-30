"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import useOrderStore from "@/store/orderStore";
import OrderTimeline from "@/components/account/orders/OrderTimeline";
import OrderStatus from "@/components/account/orders/OrderStatus";
import Badge from "@/components/ui/Badge/Badge";
import Button from "@/components/ui/Button";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import EmptyState from "@/components/ui/EmptyState/EmptyState";
import { CANCELLABLE_STATUSES, ORDER_STATUS } from "@/constants/orderStatus";
import { PAYMENT_METHODS, PAYMENT_STATUS } from "@/constants/payment";
import formatAddress from "@/lib/formatAddress";
import formatPrice from "@/lib/formatPrice";

export default function OrderDetailPage() {
  const { id } = useParams();

  const order = useOrderStore((state) => state.currentOrder);

  const fetchOrderById = useOrderStore((state) => state.fetchOrderById);

  const cancelOrder = useOrderStore((state) => state.cancelOrder);

  const [confirmOpen, setConfirmOpen] = useState(false);

  const [cancelling, setCancelling] = useState(false);

  const handleCancel = async () => {
    try {
      setCancelling(true);

      await cancelOrder(id);

      toast.success("سفارش لغو شد");

      setConfirmOpen(false);
    } catch (error) {
      // مثلاً سفارش در همین فاصله ارسال شده باشد؛ پیام دقیق از بک‌اند می‌آید
      toast.error(error.message || "لغو سفارش انجام نشد");
    } finally {
      setCancelling(false);
    }
  };

  // خطا همراه شناسه‌اش نگه داشته می‌شود؛ با رفتن به سفارش دیگر، خطای
  // سفارش قبلی خودبه‌خود نادیده گرفته می‌شود و لازم نیست جایی ریست شود
  const [loadError, setLoadError] = useState(null);

  const loadOrder = useCallback(() => {
    fetchOrderById(id).catch((error) => {
      setLoadError({ id, status: error.status, message: error.message });
    });
  }, [id, fetchOrderById]);

  useEffect(() => {
    if (id) loadOrder();
  }, [id, loadOrder]);

  const handleRetry = () => {
    setLoadError(null);
    loadOrder();
  };

  // بدون این بخش، اگر دریافت سفارش شکست بخورد (شناسه‌ی اشتباه، سفارشِ
  // کاربر دیگر، قطعی سرور یا اینترنت)، صفحه برای همیشه اسکلتِ بارگذاری
  // نشان می‌داد و کاربر هیچ راهی برای فهمیدن یا ادامه نداشت
  if (loadError?.id === id) {
    // 400 = شناسه با فرمت اشتباه، 404 = سفارش نیست یا مال این کاربر نیست؛
    // تلاش دوباره فایده‌ای ندارد. بقیه (5xx یا قطعی شبکه) موقتی‌اند.
    const notFound = loadError.status === 400 || loadError.status === 404;

    // خطای شبکه (fetch) status ندارد و پیامش انگلیسی است ("Failed to
    // fetch")؛ فقط پیام‌هایی که از بک‌اند آمده‌اند به کاربر نشان داده می‌شوند
    const serverMessage = loadError.status ? loadError.message : null;

    return (
      <main className="min-h-screen bg-gray-50 px-4 py-10 dark:bg-gray-950">
        <div className="mx-auto max-w-5xl rounded-2xl bg-white p-8 shadow dark:bg-gray-900">
          <EmptyState
            icon={notFound ? "🔍" : "⚠️"}
            title={notFound ? "سفارش پیدا نشد" : "دریافت سفارش انجام نشد"}
            description={
              notFound
                ? "این سفارش وجود ندارد یا به حساب شما تعلق ندارد."
                : serverMessage || "اتصال به سرور برقرار نشد. دوباره تلاش کنید."
            }
            action={
              <div className="flex flex-wrap justify-center gap-3">
                {!notFound && <Button onClick={handleRetry}>تلاش دوباره</Button>}

                <Link
                  href="/account/orders"
                  className="rounded-xl border border-gray-200 px-5 py-3 hover:bg-gray-50 dark:border-gray-800 dark:hover:bg-gray-800"
                >
                  بازگشت به سفارش‌ها
                </Link>
              </div>
            }
          />
        </div>
      </main>
    );
  }

  // بدون این چک، رفتن از جزئیاتِ سفارش A به سفارش B، تا رسیدن پاسخِ
  // fetch جدید، سفارشِ قبلی را زیر شناسه‌ی جدید نشان می‌دهد
  if (!order || order._id !== id) {
    return (
      <main className="min-h-screen bg-gray-50 px-4 py-10 dark:bg-gray-950">
        <div className="mx-auto max-w-5xl rounded-2xl bg-white p-8 shadow dark:bg-gray-900">
          <div className="animate-pulse space-y-5">
            <div className="h-8 w-64 rounded bg-gray-200 dark:bg-gray-800" />

            <div className="h-40 rounded-xl bg-gray-200 dark:bg-gray-800" />

            <div className="h-40 rounded-xl bg-gray-200 dark:bg-gray-800" />
          </div>
        </div>
      </main>
    );
  }

  const status = order.status || "pending";

  // بک‌اند فقط این دو مقدار را برای paymentMethod می‌پذیرد (enum روی مدل و
  // اسکیمای اعتبارسنجی سفارش)، پس هیچ سفارش واقعی مقدار سومی ندارد
  const paymentTitle = PAYMENT_METHODS[order.paymentMethod];

  const payment = PAYMENT_STATUS[order.paymentStatus];

  // فاکتور باید همان چیزی را نشان دهد که سرور ثبت کرده، نه چیزی که
  // فرانت دوباره حساب می‌کند؛ وگرنه جمع روی صفحه با مبلغ پرداختی نمی‌خواند.
  const subtotal =
    order.subtotal ??
    order.items?.reduce((sum, item) => sum + item.price * item.quantity, 0) ??
    0;

  const shipping = order.shippingCost ?? 0;

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10 dark:bg-gray-950">
      <div className="mx-auto max-w-6xl">
        {/* Header */}

        <div
          className="
          mb-8
          flex
          flex-col
          gap-3
          md:flex-row
          md:items-center
          md:justify-between
        "
        >
          <h1 className="text-3xl font-bold">
            جزئیات سفارش #{String(order._id).slice(-8)}
          </h1>

          {order.createdAt && (
            <p className="text-sm text-gray-500 dark:text-gray-400">
              تاریخ سفارش:{" "}
              {new Date(order.createdAt).toLocaleDateString("fa-IR")}
            </p>
          )}
        </div>

        <div className="grid gap-8 lg:grid-cols-3">
          {/* Products */}

          <section
            className="
            rounded-2xl
            border
            border-gray-200
            bg-white
            p-6
            shadow-sm
            lg:col-span-2
            dark:border-gray-800
            dark:bg-gray-900
            "
          >
            <h2 className="mb-6 text-xl font-bold">کالاهای سفارش</h2>

            <div className="space-y-5">
              {order.items?.map((item, index) => (
                <div
                  key={index}
                  className="
                  flex
                  gap-4
                  border-b
                  border-gray-200
                  pb-5
                  dark:border-gray-800
                  "
                >
                  <div
                    className="
                    relative
                    h-20
                    w-20
                    overflow-hidden
                    rounded-xl
                    bg-gray-100
                    dark:bg-gray-800
                    "
                  >
                    {item.image && (
                      <Image
                        src={item.image}
                        alt={item.title || "product"}
                        fill
                        sizes="80px"
                        className="object-contain p-2"
                      />
                    )}
                  </div>

                  <div
                    className="
                    flex-1
                    "
                  >
                    <p className="font-semibold">
                      {item.title || item.product?.title || "محصول"}
                    </p>

                    <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                      تعداد: {item.quantity}
                    </p>

                    <p className="mt-2 font-bold">
                      {formatPrice(item.price * item.quantity)}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div
              className="
              mt-6
              space-y-3
              border-t
              border-gray-200
              pt-5
              dark:border-gray-800
            "
            >
              <div className="flex justify-between">
                <span>مبلغ کالاها</span>

                <span>{formatPrice(subtotal)}</span>
              </div>

              <div className="flex justify-between">
                <span>هزینه ارسال</span>

                <span>
                  {shipping === 0 ? "رایگان" : formatPrice(shipping)}
                </span>
              </div>

              <div
                className="
                flex
                justify-between
                border-t
                border-gray-200
                pt-4
                text-lg
                font-bold
                dark:border-gray-800
              "
              >
                <span>مبلغ نهایی</span>

                <span>{formatPrice(order.totalPrice)}</span>
              </div>
            </div>
          </section>

          {/* Sidebar */}

          <aside className="space-y-6">
            <div
              className="
              rounded-2xl
              border
              border-gray-200
              bg-white
              p-6
              dark:border-gray-800
              dark:bg-gray-900
            "
            >
              <h2 className="mb-5 font-bold">وضعیت سفارش</h2>

              <span
                className="
                rounded-full
                bg-yellow-100
                px-3
                py-1
                text-sm
                dark:bg-yellow-950/40
                dark:text-yellow-400
              "
              >
                {ORDER_STATUS[status]?.title}
              </span>

              <div className="mt-5">
                <OrderTimeline status={status} />
              </div>

              <OrderStatus order={order} />

              {/* همان شرطی که بک‌اند اعمال می‌کند؛ بعد از ارسال، دکمه دیده نمی‌شود */}
              {CANCELLABLE_STATUSES.includes(status) && (
                <Button
                  variant="outline"
                  onClick={() => setConfirmOpen(true)}
                  className="mt-5 w-full text-red-600 dark:text-red-400"
                >
                  لغو سفارش
                </Button>
              )}
            </div>

            <div
              className="
              rounded-2xl
              border
              border-gray-200
              bg-white
              p-6
              dark:border-gray-800
              dark:bg-gray-900
            "
            >
              <h2 className="mb-4 font-bold">اطلاعات ارسال</h2>

              <p>{order.address?.fullName}</p>

              <p className="mt-2 text-gray-500 dark:text-gray-400">{order.address?.phone}</p>

              <p className="mt-3">
                {order.address?.province}
                {" - "}
                {order.address?.city}
              </p>

              <p className="mt-2 text-gray-600 dark:text-gray-400">
                {formatAddress(order.address)}
              </p>

              <p className="mt-2 text-gray-500 dark:text-gray-400">
                کد پستی: {order.address?.postalCode}
              </p>

              <p className="mt-4 font-semibold">روش ارسال: ارسال عادی</p>
            </div>

            <div
              className="
              rounded-2xl
              border
              border-gray-200
              bg-white
              p-6
              dark:border-gray-800
              dark:bg-gray-900
            "
            >
              <h2 className="mb-4 font-bold">پرداخت</h2>

              <div className="flex items-center justify-between gap-4">
                <span>{paymentTitle}</span>

                <Badge variant={payment.variant}>{payment.title}</Badge>
              </div>
            </div>
          </aside>
        </div>

        <Link
          href="/account/orders"
          className="
          mt-8
          inline-block
          rounded-xl
          border
          border-gray-200
          bg-white
          px-5
          py-3
          hover:bg-gray-50
          dark:border-gray-800
          dark:bg-gray-900
          dark:hover:bg-gray-800
          "
        >
          بازگشت به سفارش‌ها
        </Link>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="لغو سفارش"
        description="سفارش لغو می‌شود و کالاها به انبار برمی‌گردند. این عمل قابل بازگشت نیست."
        confirmText="لغو سفارش"
        cancelText="منصرف شدم"
        loadingText="در حال لغو..."
        loading={cancelling}
        onConfirm={handleCancel}
        // تا پاسخ سرور نرسیده، بستن دیالوگ (Escape یا کلیک بیرون) نتیجه را پنهان می‌کرد
        onCancel={() => !cancelling && setConfirmOpen(false)}
      />
    </main>
  );
}
