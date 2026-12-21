const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export async function getProducts(filters = {}, { signal } = {}) {
  const params = new URLSearchParams();

  if (filters.search) {
    params.set("search", filters.search);
  }

  if (filters.brand?.length) {
    params.set("brand", filters.brand.join(","));
  }

  if (filters.category?.length) {
    params.set("category", filters.category.join(","));
  }

  if (filters.minPrice !== undefined) {
    params.set("minPrice", filters.minPrice);
  }

  if (filters.maxPrice !== undefined) {
    params.set("maxPrice", filters.maxPrice);
  }

  if (filters.sort) {
    params.set("sort", filters.sort);
  }

  if (filters.page !== undefined) {
    params.set("page", filters.page);
  }

  if (filters.limit !== undefined) {
    params.set("limit", filters.limit);
  }

  const response = await fetch(`${API_URL}/api/products?${params.toString()}`, {
    cache: "no-store",
    signal,
  });

  if (!response.ok) {
    throw new Error("خطا در دریافت محصولات");
  }

  const result = await response.json();

  return {
    products: result.products || result.data || [],
    // فقط توسط صفحه‌ی لیست ادمین استفاده می‌شوند (برای Pagination)؛
    // صدا‌زننده‌های دیگر همچنان فقط products را destructure می‌کنند،
    // پس اضافه‌کردن این سه فیلد رفتار جایی را عوض نمی‌کند.
    total: result.total,
    page: result.page,
    pages: result.pages,
  };
}

export async function getProductById(id) {
  const response = await fetch(`${API_URL}/api/products/${id}`, {
    cache: "no-store",
  });

  // نبودِ محصول با از کار افتادن سرور یکی نیست. بک‌اند برای شناسه‌ای
  // که شکل ObjectId ندارد (مثلاً /products/abc) قبل از جست‌وجو ۴۰۰
  // برمی‌گرداند و برای شناسه‌ی معتبرِ ناموجود ۴۰۴؛ از دید کاربر هر دو
  // یعنی «این محصول وجود ندارد». بدون ۴۰۰ این‌جا، آدرس اشتباه به
  // error.js («مشکلی پیش آمد») می‌رسید و صفحه با وضعیت ۲۰۰ برمی‌گشت
  if (response.status === 400 || response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error("خطا در دریافت محصول");
  }

  const result = await response.json();

  return result.product || result.data;
}

export async function getFeaturedProducts() {
  const response = await fetch(`${API_URL}/api/products/featured`, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("خطا در دریافت محصولات ویژه");
  }

  const data = await response.json();

  return data.products;
}

export async function getNewestProducts() {
  const response = await fetch(`${API_URL}/api/products/newest`, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("خطا در دریافت جدیدترین محصولات");
  }

  const data = await response.json();

  return data.products;
}

export async function getDiscountProducts() {
  const response = await fetch(`${API_URL}/api/products/discounts`, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("خطا در دریافت پیشنهادهای ویژه");
  }

  const data = await response.json();

  return data.products;
}


