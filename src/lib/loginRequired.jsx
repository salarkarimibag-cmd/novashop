"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";

const TOAST_ID = "login-required";

// سبد خرید روی سرور و وابسته به حساب کاربر است؛ مهمانی که دکمه‌ی «افزودن
// به سبد» را می‌زد، فقط خطای فنی «توکن ارسال نشده یا نامعتبر است» می‌دید.
// cartStore پیش از فرستادن درخواست این خطا را پرتاب می‌کند تا کامپوننت
// بتواند به‌جای خطای قرمز، پیام راهنمای ورود را نشان دهد.
export class LoginRequiredError extends Error {
  constructor() {
    super("برای خرید، اول وارد حساب کاربری خود شوید");
    this.name = "LoginRequiredError";
  }
}

// دکمه‌ی «ورود» داخل پیام. باید <button> باشد، نه <a>: sonner فشار دادن
// اشاره‌گر روی هر چیزی جز BUTTON را شروع «کشیدن برای بستن» حساب می‌کند و
// کلیکِ واقعی موس روی لینک هیچ‌وقت به آن نمی‌رسید. چون Toaster داخل درخت
// layout رندر می‌شود، این کامپوننت به router نرم Next دسترسی دارد.
function LoginAction({ href }) {
  const router = useRouter();

  return (
    <button
      type="button"
      onClick={() => {
        toast.dismiss(TOAST_ID);
        router.push(href);
      }}
      className="shrink-0 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700"
    >
      ورود
    </button>
  );
}

export function promptLogin() {
  // مسیر فعلی همراه کاربر می‌رود تا بعد از ورود به همین صفحه برگردد
  const current = window.location.pathname + window.location.search;

  toast.info("برای خرید، اول وارد حساب کاربری خود شوید", {
    // با یک id ثابت، کلیک‌های پشت‌سرهم چند پیام روی هم نمی‌سازند
    id: TOAST_ID,
    description: "بعد از ورود به همین صفحه برمی‌گردید و می‌توانید خریدتان را ادامه دهید.",
    duration: 8000,
    action: <LoginAction href={`/login?redirect=${encodeURIComponent(current)}`} />,
  });
}

// همه‌ی دکمه‌های «افزودن به سبد» خطا را از این‌جا نشان می‌دهند
export function notifyCartError(error, fallback) {
  if (error instanceof LoginRequiredError) {
    promptLogin();
    return;
  }

  toast.error(error?.message || fallback);
}

// فقط مسیرهای داخلی سایت پذیرفته می‌شوند. بدون این چک، لینکی مثل
// /login?redirect=https://evil.example کاربر را بعد از ورود به سایت
// دیگری می‌فرستاد (open redirect). "//host" و "/\host" هم در مرورگر
// آدرس خارجی‌اند و رد می‌شوند.
export function getRedirectPath() {
  const target = new URLSearchParams(window.location.search).get("redirect");

  if (!target || !target.startsWith("/") || target.startsWith("//") || target.startsWith("/\\")) {
    return "/";
  }

  return target;
}
