// بک‌اند کاربر را به دو شکل برمی‌گرداند: ورود و ثبت‌نام { id, name, phone, role }
// می‌دهند، ولی پروفایل (GET/PUT /api/auth/profile) کل سند Mongo را با _id.
// AuthProvider بعد از هر رفرش پروفایل را جایگزین کاربر می‌کند؛ بدون این
// تابع، user.id بعد از رفرش undefined می‌شد و هر مقایسه‌ای با آن (مثل
// تشخیص «خود شما» در مدیریت کاربران) بی‌صدا خراب می‌شد. همه‌ی راه‌هایی
// که کاربرِ نشست را می‌نویسند از این تابع رد می‌شوند تا شکل همیشه یکی باشد.
export default function toSessionUser(user) {
  if (!user) return null;

  const id = user.id ?? user._id;

  return {
    id: id ? String(id) : null,
    name: user.name,
    phone: user.phone,
    role: user.role,
  };
}
