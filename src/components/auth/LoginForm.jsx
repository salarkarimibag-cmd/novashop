"use client";
import Link from "next/link";
import { useFormik } from "formik";
import loginSchema from "@/validations/loginSchema";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import toEnglishDigits from "@/lib/toEnglishDigits";
export default function LoginForm({ onSubmit }) {
  const formik = useFormik({
    initialValues: { phone: "", password: "" },
    validationSchema: loginSchema,
    onSubmit,
  });

  const handlePhoneChange = (e) => {
    formik.setFieldValue("phone", toEnglishDigits(e.target.value));
  };
  return (
    <form onSubmit={formik.handleSubmit} className="space-y-5">
      {" "}
      <Input
        label="شماره موبایل"
        name="phone"
        value={formik.values.phone}
        onChange={handlePhoneChange}
        onBlur={formik.handleBlur}
        error={formik.touched.phone && formik.errors.phone}
      />{" "}
      <Input
        type="password"
        label="رمز عبور"
        name="password"
        value={formik.values.password}
        onChange={formik.handleChange}
        onBlur={formik.handleBlur}
        error={formik.touched.password && formik.errors.password}
      />{" "}
      <Link
        href="/forgot-password"
        className="block w-fit text-sm text-gray-500 hover:underline dark:text-gray-400"
      >
        رمز عبور را فراموش کرده‌اید؟
      </Link>{" "}
      <Button type="submit" disabled={formik.isSubmitting} className="w-full">
        {" "}
        {formik.isSubmitting ? "در حال ورود..." : "ورود"}{" "}
      </Button>{" "}
    </form>
  );
}
