import Link from "next/link";

import AuthLayout from "@/components/auth/AuthLayout";

// بازیابی خودکار (پیامک/ایمیل) روی بک‌اند وجود ندارد. ادمین از صفحه‌ی
// مدیریت کاربران رمز موقت می‌سازد، پس کاربر به پشتیبانی هدایت می‌شود.
export default function ForgotPasswordPage() {
  return (
    <AuthLayout
      title="بازیابی رمز عبور"
      description="با پشتیبانی تماس بگیرید تا بعد از تأیید هویت، یک رمز موقت به شما بدهند. بعد از ورود، آن را در صفحه‌ی پروفایل عوض کنید."
      footerText="یادت اومد؟"
      footerLink="/login"
      footerLinkText="بازگشت به ورود"
    >
      <Link
        href="/contact"
        className="block w-full rounded-xl bg-black py-3 text-center font-semibold text-white transition hover:bg-gray-800 dark:bg-white dark:text-black dark:hover:bg-gray-200"
      >
        تماس با پشتیبانی
      </Link>
    </AuthLayout>
  );
}
