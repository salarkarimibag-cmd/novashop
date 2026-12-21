"use client";

import { useEffect, useEffectEvent, useId, useRef } from "react";
import { AlertTriangle } from "lucide-react";

import Button from "@/components/ui/Button";

// المان‌هایی که با Tab فوکوس می‌گیرند؛ برای نگه داشتن فوکوس داخل دیالوگ
const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

// دیالوگ تأیید عمومی برای عملیات غیرقابل‌بازگشت (حذف محصول، حذف آدرس، ...).
// جایگزین window.confirm است چون آن بومی مرورگر است، رعایت RTL/تم تیره
// را نمی‌کند و همان مشکل alert() را دارد که در پروژه ممنوع است.
//
// دسترس‌پذیری: نقش alertdialog و aria-modal به صفحه‌خوان می‌گویند یک
// پنجره‌ی تأیید باز شده؛ فوکوس با باز شدن روی «انصراف» می‌رود (گزینه‌ی امن)،
// Tab داخل دیالوگ می‌چرخد و بعد از بسته شدن به دکمه‌ای که آن را باز کرد
// برمی‌گردد.
export default function ConfirmDialog({
  open,
  title,
  description,
  confirmText = "حذف",
  cancelText = "انصراف",
  // متن دکمه‌ی تأیید حین انجام کار؛ پیش‌فرض همان رفتار قبلی برای حذف است
  loadingText = "در حال حذف...",
  loading = false,
  onConfirm,
  onCancel,
}) {
  const titleId = useId();
  const descriptionId = useId();
  const dialogRef = useRef(null);
  const cancelButtonRef = useRef(null);

  // حین انجام کار دکمه‌ها غیرفعال‌اند، پس Esc و کلیک بیرون هم نباید
  // دیالوگ را ببندند؛ وگرنه کاربر فکر می‌کند عملیات لغو شده است
  const requestCancel = () => {
    if (!loading) onCancel();
  };

  // useEffectEvent همیشه آخرین onCancel و loading را می‌بیند، بدون اینکه
  // افکت پایین با هر رندر (و هر تابع inline والد) دوباره اجرا شود
  const handleKeyDown = useEffectEvent((event) => {
    if (event.key === "Escape") {
      requestCancel();
      return;
    }

    if (event.key !== "Tab") return;

    const dialog = dialogRef.current;
    if (!dialog) return;

    const focusable = [...dialog.querySelectorAll(FOCUSABLE_SELECTOR)];

    // حین loading هیچ دکمه‌ی فعالی نیست؛ فوکوس روی خود دیالوگ می‌ماند
    if (focusable.length === 0) {
      event.preventDefault();
      dialog.focus();
      return;
    }

    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const active = document.activeElement;

    if (event.shiftKey && (active === first || !dialog.contains(active))) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && (active === last || !dialog.contains(active))) {
      event.preventDefault();
      first.focus();
    }
  });

  useEffect(() => {
    if (!open) return;

    // مقدار قبلی ذخیره و بعد برگردانده می‌شود، نه اینکه "auto" تحمیل شود؛
    // اگر کشوی سبد یا لایه‌ی دیگری اسکرول را قفل کرده باشد، خراب نمی‌شود
    const previousOverflow = document.body.style.overflow;
    const previouslyFocused = document.activeElement;

    document.body.style.overflow = "hidden";
    cancelButtonRef.current?.focus();

    const listener = (event) => handleKeyDown(event);
    document.addEventListener("keydown", listener);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", listener);

      // اگر دکمه‌ی بازکننده هنوز در صفحه است فوکوس به آن برمی‌گردد
      // (مثلاً بعد از لغو سفارش، دکمه‌ی «لغو سفارش» دیگر وجود ندارد)
      if (previouslyFocused?.isConnected) previouslyFocused.focus();
    };
  }, [open]);

  if (!open) return null;

  return (
    <div
      onClick={requestCancel}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
    >
      <div
        ref={dialogRef}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descriptionId : undefined}
        tabIndex={-1}
        onClick={(event) => event.stopPropagation()}
        className="w-full max-w-sm rounded-2xl bg-white p-6 text-center shadow-2xl outline-none dark:bg-gray-900"
      >
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-100 dark:bg-red-950/40">
          <AlertTriangle
            size={22}
            className="text-red-500"
            aria-hidden="true"
          />
        </div>

        <h2 id={titleId} className="mt-4 text-lg font-bold">
          {title}
        </h2>

        {description && (
          <p
            id={descriptionId}
            className="mt-2 text-sm text-gray-500 dark:text-gray-400"
          >
            {description}
          </p>
        )}

        <div className="mt-6 flex gap-3">
          <Button
            ref={cancelButtonRef}
            variant="outline"
            onClick={onCancel}
            disabled={loading}
            className="flex-1"
          >
            {cancelText}
          </Button>

          <Button
            variant="danger"
            onClick={onConfirm}
            disabled={loading}
            aria-busy={loading}
            className="flex-1"
          >
            {loading ? loadingText : confirmText}
          </Button>
        </div>
      </div>
    </div>
  );
}
