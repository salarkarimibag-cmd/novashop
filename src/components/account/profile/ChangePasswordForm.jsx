"use client";

import { useFormik } from "formik";
import { toast } from "sonner";

import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import authService from "@/services/authService";
import useAuthStore from "@/store/authStore";
import changePasswordSchema from "@/validations/changePasswordSchema";

export default function ChangePasswordForm() {
  const login = useAuthStore((state) => state.login);

  const formik = useFormik({
    initialValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },

    validationSchema: changePasswordSchema,

    onSubmit: async ({ currentPassword, newPassword }, { resetForm }) => {
      try {
        const session = await authService.changePassword({
          currentPassword,
          newPassword,
        });

        resetForm();

        // تغییر رمز همه‌ی توکن‌های قبلی را باطل می‌کند، توکن همین دستگاه
        // را هم؛ بدون ذخیره‌ی توکن تازه، درخواست بعدی کاربر را خارج می‌کرد
        login(session);

        toast.success("رمز عبور تغییر کرد و دستگاه‌های دیگر از حساب خارج شدند");
      } catch (error) {
        toast.error(error.message || "تغییر رمز عبور انجام نشد");
      }
    },
  });

  const fieldProps = (name) => ({
    type: "password",
    name,
    value: formik.values[name],
    onChange: formik.handleChange,
    onBlur: formik.handleBlur,
    error: formik.touched[name] && formik.errors[name],
  });

  return (
    <form
      onSubmit={formik.handleSubmit}
      className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900"
    >
      <h2 className="mb-6 text-xl font-bold">تغییر رمز عبور</h2>

      <div className="space-y-5">
        <Input
          label="رمز عبور فعلی"
          autoComplete="current-password"
          {...fieldProps("currentPassword")}
        />

        <Input
          label="رمز عبور جدید"
          autoComplete="new-password"
          {...fieldProps("newPassword")}
        />

        <Input
          label="تکرار رمز عبور جدید"
          autoComplete="new-password"
          {...fieldProps("confirmPassword")}
        />

        <Button type="submit" disabled={formik.isSubmitting}>
          {formik.isSubmitting ? "در حال تغییر..." : "تغییر رمز عبور"}
        </Button>
      </div>
    </form>
  );
}
