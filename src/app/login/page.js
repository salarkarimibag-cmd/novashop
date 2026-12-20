"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";

import AuthLayout from "@/components/auth/AuthLayout";
import LoginForm from "@/components/auth/LoginForm";
import useAuthStore from "@/store/authStore";
import authService from "@/services/authService";
import { getRedirectPath } from "@/lib/loginRequired";

export default function LoginPage() {
  const router = useRouter();

  const login = useAuthStore((state) => state.login);

  const handleLogin = async (values) => {
    try {
      const session = await authService.login(values);

      login(session);

      toast.success("خوش آمدید");

      // کاربری که از پیام «اول وارد شوید» آمده، به صفحه‌ی محصولی برمی‌گردد
      // که می‌خواست بخرد. پارامتر موقع ارسال فرم خوانده می‌شود، نه با
      // useSearchParams، تا صفحه‌ی ورود به مرز Suspense نیاز نداشته باشد
      router.push(getRedirectPath());
    } catch (error) {
      toast.error(error.message || "ورود ناموفق بود");
    }
  };

  return (
    <AuthLayout
      title="ورود به حساب کاربری"
      footerText="حساب کاربری ندارید؟"
      footerLink="/register"
      footerLinkText="ثبت‌نام"
    >
      <LoginForm onSubmit={handleLogin} />
    </AuthLayout>
  );
}
