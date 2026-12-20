import apiClient from "@/lib/apiClient";

const orderService = {
  createOrder: async (data) => {
    return await apiClient("/api/orders", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  getOrders: async () => {
    return await apiClient("/api/orders", {
      method: "GET",
    });
  },

  getOrderById: async (id) => {
    return await apiClient(`/api/orders/${id}`, {
      method: "GET",
    });
  },

  // بک‌اند وضعیت را اتمیک عوض می‌کند و موجودی کالاها را برمی‌گرداند
  cancelOrder: async (id) => {
    return await apiClient(`/api/orders/${id}/cancel`, {
      method: "PATCH",
    });
  },
};

export default orderService;
