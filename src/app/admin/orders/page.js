"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { AlertCircle, RotateCw } from "lucide-react";

import OrderRow from "@/components/admin/OrderRow";
import Button from "@/components/ui/Button";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import EmptyState from "@/components/ui/EmptyState/EmptyState";
import Pagination from "@/components/ui/Pagination/Pagination";
import Select from "@/components/ui/Select/Select";
import Spinner from "@/components/ui/Spinner/Spinner";

import adminOrderService from "@/services/adminOrderService";
import { NEXT_STATUS, ORDER_STATUS } from "@/constants/orderStatus";

const PAGE_SIZE = 20;

// هر دو کار تأیید می‌خواهند، چون هیچ‌کدام برگشت ندارد: بک‌اند سفارش را
// به مرحله‌ی قبل برنمی‌گرداند و سفارش لغوشده دوباره زنده نمی‌شود
function getConfirmContent({ type, order }) {
  const number = order._id.slice(-8);

  if (type === "cancel") {
    return {
      title: "لغو سفارش",
      description: `سفارش ${number} لغو می‌شود و موجودی کالاهایش به انبار برمی‌گردد. این کار قابل بازگشت نیست.`,
      confirmText: "لغو سفارش",
    };
  }

  const next = NEXT_STATUS[order.status];

  return {
    title: next.action,
    description: `وضعیت سفارش ${number} به «${ORDER_STATUS[next.status].title}» تغییر می‌کند. این کار قابل بازگشت نیست.`,
    confirmText: next.action,
  };
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // همان الگوی admin/products/page.js: تابع واکشی داخل effect است، پس
  // برای دریافت دوباره‌ی فهرست فقط این عدد را افزایش می‌دهیم
  const [reloadToken, setReloadToken] = useState(0);

  // کاری که منتظر تأیید ادمین است: { type: "advance" | "cancel", order }
  const [pendingAction, setPendingAction] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    // پاسخ کندترِ فیلتر یا صفحه‌ی قبلی نباید فهرست جدید را بازنویسی کند
    let ignore = false;

    async function loadOrders() {
      setLoading(true);
      setError(null);

      try {
        const result = await adminOrderService.list({
          page,
          limit: PAGE_SIZE,
          status,
        });

        if (ignore) return;

        const lastPage = Math.max(result.pages, 1);

        // با تغییر وضعیت آخرین سفارشِ صفحه‌ی آخر، آن صفحه دیگر وجود ندارد
        if (page > lastPage) {
          setPage(lastPage);
          return;
        }

        setOrders(result.orders);
        setPages(lastPage);
      } catch (err) {
        if (!ignore) {
          setError(err.message || "دریافت سفارش‌ها انجام نشد");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    loadOrders();

    return () => {
      ignore = true;
    };
  }, [page, status, reloadToken]);

  const reload = () => setReloadToken((token) => token + 1);

  const handleFilterChange = (event) => {
    setStatus(event.target.value);
    // صفحه‌ی ۳ِ فهرست قبلی شاید در فهرست فیلترشده اصلاً وجود نداشته باشد
    setPage(1);
  };

  const handleConfirm = async () => {
    const { type, order } = pendingAction;

    setSaving(true);

    try {
      const result =
        type === "cancel"
          ? await adminOrderService.cancel(order._id)
          : await adminOrderService.updateStatus(
              order._id,
              NEXT_STATUS[order.status].status,
            );

      toast.success(result.message);
    } catch (err) {
      toast.error(err.message || "تغییر سفارش انجام نشد");
    } finally {
      setSaving(false);
      setPendingAction(null);

      // در موفقیت، سفارش شاید دیگر در فیلتر فعلی نباشد. در خطا هم احتمالاً
      // کس دیگری زودتر تغییرش داده (مثلاً مشتری لغو کرده)، پس در هر دو
      // حالت فهرست باید از سرور تازه شود.
      reload();
    }
  };

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
      <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <h1 className="text-2xl font-bold">مدیریت سفارش‌ها</h1>

        <Select
          aria-label="فیلتر وضعیت سفارش"
          value={status}
          onChange={handleFilterChange}
          className="!py-2 text-sm md:!w-auto"
        >
          <option value="">همه‌ی وضعیت‌ها</option>

          {Object.entries(ORDER_STATUS).map(([key, item]) => (
            <option key={key} value={key}>
              {item.title}
            </option>
          ))}
        </Select>
      </div>

      {error && !loading && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-8 text-center dark:border-red-900/50 dark:bg-red-950/30">
          <AlertCircle size={28} className="mx-auto text-red-500" />

          <p className="mt-3 font-semibold">سفارش‌ها بارگذاری نشد</p>

          <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">{error}</p>

          <Button variant="outline" className="mt-4" onClick={reload}>
            <RotateCw size={18} />
            تلاش دوباره
          </Button>
        </div>
      )}

      {loading && orders.length === 0 && (
        <div className="py-16">
          <Spinner />
        </div>
      )}

      {!loading && !error && orders.length === 0 && (
        <EmptyState
          icon="🧾"
          title={status ? "سفارشی با این وضعیت نیست" : "هنوز سفارشی ثبت نشده"}
          description={
            status
              ? "وضعیت دیگری را انتخاب کنید."
              : "سفارش‌های مشتریان در همین‌جا نمایش داده می‌شوند."
          }
        />
      )}

      {/* حین دریافت دوباره، ردیف‌های قبلی کم‌رنگ می‌مانند تا با هر تغییر
          وضعیت، جدول یک لحظه ناپدید نشود و صفحه نپرد */}
      {!error && orders.length > 0 && (
        <div
          aria-busy={loading}
          className={`transition-opacity ${loading ? "opacity-60" : ""}`}
        >
          <div className="overflow-x-auto">
            <table className="w-full min-w-max text-right">
              <thead>
                <tr className="border-b border-gray-200 text-sm text-gray-500 dark:border-gray-800 dark:text-gray-400">
                  <th className="py-3 pl-4 font-medium">سفارش</th>
                  <th className="py-3 pl-4 font-medium">مشتری</th>
                  <th className="py-3 pl-4 font-medium">مبلغ</th>
                  <th className="py-3 pl-4 font-medium">وضعیت</th>
                  {/* aria-label، نه متن sr-only: آن position: absolute
                      دارد و از کادر اسکرول بیرون می‌زند، پس کل صفحه در
                      موبایل افقی اسکرول می‌خورد */}
                  <th className="py-3 font-medium" aria-label="عملیات" />
                </tr>
              </thead>

              <tbody>
                {orders.map((order) => (
                  <OrderRow
                    key={order._id}
                    order={order}
                    disabled={loading || saving}
                    onAdvance={() => setPendingAction({ type: "advance", order })}
                    onCancel={() => setPendingAction({ type: "cancel", order })}
                  />
                ))}
              </tbody>
            </table>
          </div>

          <Pagination currentPage={page} totalPages={pages} onPageChange={setPage} />
        </div>
      )}

      <ConfirmDialog
        open={Boolean(pendingAction)}
        {...(pendingAction ? getConfirmContent(pendingAction) : {})}
        loadingText="در حال انجام..."
        loading={saving}
        onConfirm={handleConfirm}
        onCancel={() => setPendingAction(null)}
      />
    </div>
  );
}
