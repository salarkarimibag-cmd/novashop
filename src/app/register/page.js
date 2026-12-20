"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";

import AuthLayout from "@/components/auth/AuthLayout";
import RegisterForm from "@/components/auth/RegisterForm";
import useAuthStore from "@/store/authStore";
import authService from "@/services/authService";

export default function RegisterPage() {
  const router = useRouter();

  const login = useAuthStore((state) => state.login);

  const handleRegister = async (values) => {
    try {
      const session = await authService.register({
        name: values.fullName,
        phone: values.phone,
        password: values.password,
      });

      // همان مسیر صفحه‌ی ورود: نشست ذخیره می‌شود و AuthProvider بقیه
      // (بررسی پروفایل و دریافت سبد خرید) را انجام می‌دهد
      login(session);

      toast.success("ثبت‌نام انجام شد، خوش آمدید");

      router.push("/");
    } catch (error) {
      toast.error(error.message || "ثبت‌نام ناموفق بود");
    }
  };

  return (
    <AuthLayout
      title="ایجاد حساب کاربری"
      footerText="قبلاً ثبت‌نام کرده‌اید؟"
      footerLink="/login"
      footerLinkText="ورود"
    >
      <RegisterForm onSubmit={handleRegister} />
    </AuthLayout>
  );
}
