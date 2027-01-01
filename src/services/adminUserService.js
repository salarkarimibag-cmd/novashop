import apiClient from "@/lib/apiClient";

// مثل adminProductService: نیازمند احراز هویت و نقش ادمین است، پس از
// apiClient استفاده می‌کند نه fetch خام. بک‌اند این مسیر را بعد از
// authMiddleware با adminMiddleware می‌بندد.
const adminUserService = {
  list({ page = 1, limit = 20 } = {}) {
    const params = new URLSearchParams({ page, limit });

    return apiClient(`/api/auth/users?${params.toString()}`);
  },

  updateStatus(id, isActive) {
    return apiClient(`/api/auth/users/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ isActive }),
    });
  },

  updateRole(id, role) {
    return apiClient(`/api/auth/users/${id}/role`, {
      method: "PATCH",
      body: JSON.stringify({ role }),
    });
  },

  async createTemporaryPassword(id) {
    const { temporaryPassword } = await apiClient(
      `/api/auth/users/${id}/temporary-password`,
      { method: "POST" },
    );

    // سرور این رمز را دیگر نشان نمی‌دهد؛ بدون آن، کار انجام‌شده حساب نمی‌شود
    if (!temporaryPassword) {
      throw new Error("پاسخ سرور شامل رمز موقت نبود");
    }

    return temporaryPassword;
  },
};

export default adminUserService;
