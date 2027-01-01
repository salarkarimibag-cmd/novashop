"use client";

import { useEffect, useRef } from "react";
import { Copy } from "lucide-react";
import { toast } from "sonner";

import Button from "@/components/ui/Button";

// رمز موقتی که سرور فقط یک بار برمی‌گرداند. دیالوگ نیست، تا با کلیک بیرون
// یا Esc ناخواسته بسته نشود؛ فقط دکمه‌ی «بستن» آن را می‌بندد.
export default function TemporaryPasswordCard({ userName, password, onClose }) {
  const cardRef = useRef(null);

  // کاربر ممکن است پایین جدول باشد؛ فوکوس، کارت را به دید می‌آورد و
  // صفحه‌خوان هم متنش را می‌خواند
  useEffect(() => {
    cardRef.current?.focus();
  }, [password]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(password);

      toast.success("رمز موقت کپی شد");
    } catch {
      toast.error("کپی انجام نشد؛ رمز را دستی بردارید");
    }
  };

  return (
    <section
      ref={cardRef}
      tabIndex={-1}
      aria-label={`رمز موقت ${userName}`}
      className="mb-6 scroll-mt-32 rounded-xl border border-amber-300 bg-amber-50 p-5 outline-none dark:border-amber-900/60 dark:bg-amber-950/30"
    >
      <h2 className="font-bold">رمز موقت «{userName}»</h2>

      <p
        dir="ltr"
        className="my-4 text-center font-mono text-2xl font-bold tracking-widest select-all"
      >
        {password}
      </p>

      <p className="text-sm leading-7 text-gray-600 dark:text-gray-400">
        این رمز فقط همین یک بار نمایش داده می‌شود. از مشتری بخواهید بعد از
        ورود، آن را در صفحه‌ی پروفایل عوض کند.
      </p>

      <div className="mt-4 flex gap-3">
        <Button className="!px-4 !py-2 text-sm" onClick={handleCopy}>
          <Copy size={16} />
          کپی رمز
        </Button>

        <Button
          variant="outline"
          className="!px-4 !py-2 text-sm"
          onClick={onClose}
        >
          بستن
        </Button>
      </div>
    </section>
  );
}
