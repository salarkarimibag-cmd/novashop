"use client";

import { useRouter } from "next/navigation";

import Button from "@/components/ui/Button";
import clearSession from "@/lib/session";
import {
  ProfileInfo,
  ProfileForm,
  ChangePasswordForm,
} from "@/components/account/profile";

export default function ProfilePage() {
  const router = useRouter();

  const handleLogout = () => {
    clearSession();

    router.replace("/login");
  };

  return (
    <main className="container mx-auto px-4 py-10">
      <h1 className="mb-8 text-3xl font-bold">پروفایل کاربری</h1>

      <div className="grid gap-8 lg:grid-cols-3">
        <ProfileInfo />

        <div className="space-y-6 lg:col-span-2">
          <ProfileForm />

          <ChangePasswordForm />

          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
            <Button onClick={handleLogout} className="w-full">
              خروج از حساب
            </Button>
          </div>
        </div>
      </div>
    </main>
  );
}
