import apiClient from "@/lib/apiClient";
import toSessionUser from "@/lib/toSessionUser";

// این بک‌اند بعضی پاسخ‌ها را داخل data می‌پیچد و بعضی را مستقیم می‌دهد؛
// نرمال‌سازی همین‌جا انجام می‌شود تا بقیه‌ی برنامه یک شکل ثابت ببیند
function unwrap(response) {
  return response?.data ?? response;
}

// ورود، ثبت‌نام و تغییر رمز پاسخ یکسانی دارند ({ token, user })، پس هر
// سه از همین تابع نشست می‌سازند
function toSession(response) {
  const payload = unwrap(response);

  const session = {
    user: toSessionUser(payload?.user),
    token: payload?.token ?? null,
  };

  // بدون توکن، ورود انجام نشده — پیام موفقیت نباید نمایش داده شود
  if (!session.token) {
    throw new Error("پاسخ سرور شامل توکن نبود");
  }

  return session;
}

const authService = {
  async login(credentials) {
    return toSession(
      await apiClient("/api/auth/login", {
        method: "POST",
        body: JSON.stringify(credentials),
      }),
    );
  },

  // بک‌اند بعد از ثبت‌نام همان توکنِ ورود را برمی‌گرداند؛ با برگرداندن
  // نشست، کاربر لازم نیست بلافاصله دوباره رمزش را برای ورود تایپ کند
  async register(data) {
    return toSession(
      await apiClient("/api/auth/register", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    );
  },

  // توکن‌های قبلی با تغییر رمز باطل می‌شوند؛ نشست تازه باید جایشان را بگیرد
  async changePassword(data) {
    return toSession(
      await apiClient("/api/auth/password", {
        method: "PUT",
        body: JSON.stringify(data),
      }),
    );
  },

  async me() {
    const payload = unwrap(
      await apiClient("/api/auth/profile", {
        // بررسی پس‌زمینه است؛ نباید کاربر را به صفحه‌ی ورود بفرستد
        redirectOnUnauthorized: false,
      }),
    );

    // پروفایل _id برمی‌گرداند نه id؛ بدون نرمال‌سازی، بعد از هر رفرش
    // user.id گم می‌شد
    return toSessionUser(payload?.user ?? payload);
  },

  async logout() {
    return true;
  },
};

export default authService;
