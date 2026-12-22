"use client";

import { useId, useState } from "react";
import { ChevronDown } from "lucide-react";

import Badge from "@/components/ui/Badge/Badge";
import Button from "@/components/ui/Button";
import {
  CANCELLABLE_STATUSES,
  NEXT_STATUS,
  ORDER_STATUS,
} from "@/constants/orderStatus";
import { PAYMENT_METHODS, PAYMENT_STATUS } from "@/constants/payment";
import formatAddress from "@/lib/formatAddress";
import formatPrice from "@/lib/formatPrice";
import formatShippingCost from "@/lib/formatShippingCost";

const STATUS_BADGES = {
  pending: "warning",
  processing: "primary",
  shipped: "new",
  delivered: "success",
  cancelled: "danger",
};

const formatDate = (date) =>
  new Date(date).toLocaleString("fa-IR", {
    dateStyle: "short",
    timeStyle: "short",
  });

// یک سفارش در جدول پنل ادمین: ردیف خلاصه، و ردیف جزئیات که با دکمه‌ی
// «جزئیات» باز می‌شود. جزئیات درخواست جدا نمی‌خواهد؛ فهرست بک‌اند سفارش
// را کامل (کالاها و آدرس) برمی‌گرداند.
export default function OrderRow({ order, disabled, onAdvance, onCancel }) {
  const [expanded, setExpanded] = useState(false);
  const detailsId = useId();

  const next = NEXT_STATUS[order.status];
  const payment = PAYMENT_STATUS[order.paymentStatus];
  const canCancel = CANCELLABLE_STATUSES.includes(order.status);

  // اگر حساب مشتری حذف شده باشد، populate در بک‌اند null برمی‌گرداند؛
  // گیرنده و شماره‌اش هنوز در آدرس خود سفارش هست
  const customer = order.user ?? {
    name: order.address.fullName,
    phone: order.address.phone,
  };

  return (
    <>
      <tr className="border-t border-gray-200 first:border-0 dark:border-gray-800">
        <td className="py-3 pl-4">
          <p className="font-medium" dir="ltr">
            #{order._id.slice(-8)}
          </p>

          <p className="text-xs text-gray-500 dark:text-gray-400">
            {formatDate(order.createdAt)}
          </p>
        </td>

        <td className="py-3 pl-4">
          <p className="font-medium">{customer.name}</p>

          <p className="text-xs text-gray-500 dark:text-gray-400">
            {customer.phone}
          </p>
        </td>

        <td className="py-3 pl-4 font-semibold">
          {formatPrice(order.totalPrice)}
        </td>

        <td className="py-3 pl-4">
          <Badge variant={STATUS_BADGES[order.status]}>
            {ORDER_STATUS[order.status]?.title ?? "نامشخص"}
          </Badge>
        </td>

        <td className="py-3">
          <div className="flex items-center justify-end gap-2">
            {next && (
              <Button
                className="!px-3 !py-1.5 text-xs"
                disabled={disabled}
                onClick={() => onAdvance(order)}
              >
                {next.action}
              </Button>
            )}

            {canCancel && (
              <Button
                variant="danger"
                className="!px-3 !py-1.5 text-xs"
                disabled={disabled}
                onClick={() => onCancel(order)}
              >
                لغو سفارش
              </Button>
            )}

            <Button
              variant="outline"
              className="!px-3 !py-1.5 text-xs"
              aria-expanded={expanded}
              aria-controls={detailsId}
              onClick={() => setExpanded((current) => !current)}
            >
              جزئیات
              <ChevronDown
                size={14}
                aria-hidden="true"
                className={`transition ${expanded ? "rotate-180" : ""}`}
              />
            </Button>
          </div>
        </td>
      </tr>

      <tr id={detailsId} hidden={!expanded}>
        <td colSpan={5} className="pb-4">
          <div className="grid gap-6 rounded-xl bg-gray-50 p-4 text-sm md:grid-cols-2 dark:bg-gray-800/50">
            <div>
              <h3 className="mb-2 font-bold">کالاها</h3>

              <ul className="space-y-1.5">
                {order.items.map((item) => (
                  <li
                    key={item.product}
                    className="flex justify-between gap-4"
                  >
                    <span>
                      {item.title} × {item.quantity.toLocaleString("fa-IR")}
                    </span>

                    <span>{formatPrice(item.price * item.quantity)}</span>
                  </li>
                ))}
              </ul>

              <p className="mt-2 flex justify-between gap-4 border-t border-gray-200 pt-2 text-gray-500 dark:border-gray-700 dark:text-gray-400">
                <span>هزینه ارسال</span>

                <span>{formatShippingCost(order.shippingCost)}</span>
              </p>

              <p className="mt-2 flex items-center justify-between gap-4">
                <span>{PAYMENT_METHODS[order.paymentMethod]}</span>

                <Badge variant={payment.variant}>{payment.title}</Badge>
              </p>
            </div>

            <div>
              <h3 className="mb-2 font-bold">ارسال به</h3>

              <p>
                {order.address.fullName}، {order.address.phone}
              </p>

              <p className="mt-1">
                {order.address.province}، {order.address.city}،{" "}
                {formatAddress(order.address)}
              </p>

              <p className="mt-1">کد پستی: {order.address.postalCode}</p>
            </div>
          </div>
        </td>
      </tr>
    </>
  );
}
