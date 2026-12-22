import apiClient from "@/lib/apiClient";

// سفارش‌های همه‌ی کاربران، فقط ادمین. جدا از orderService است که
// همیشه فقط سفارش‌های خود کاربر را می‌خواند و لغو می‌کند.
const adminOrderService = {
  list({ page = 1, limit = 20, status = "" } = {}) {
    const params = new URLSearchParams({ page, limit });

    if (status) {
      params.set("status", status);
    }

    return apiClient(`/api/orders/admin?${params.toString()}`);
  },

  updateStatus(id, status) {
    return apiClient(`/api/orders/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
  },

  // موجودی کالاها را هم به انبار برمی‌گرداند
  cancel(id) {
    return apiClient(`/api/orders/${id}/admin-cancel`, {
      method: "PATCH",
    });
  },
};

export default adminOrderService;
