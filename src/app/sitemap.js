import { SITE_URL } from "@/constants/site";
import { getProducts } from "@/services/productService";

const STATIC_ROUTES = [
  { path: "", changeFrequency: "daily", priority: 1 },
  { path: "/products", changeFrequency: "daily", priority: 0.9 },
  { path: "/about", changeFrequency: "monthly", priority: 0.5 },
  { path: "/contact", changeFrequency: "monthly", priority: 0.5 },
];

// بک‌اند بیشتر از ۶۰ محصول در هر درخواست برنمی‌گرداند (MAX_LIMIT در
// product.service.js)؛ قبلاً limit=1000 فرستاده می‌شد و بی‌صدا فقط ۶۰
// محصول اول در sitemap می‌آمد. حالا صفحه‌به‌صفحه همه دریافت می‌شوند.
const PAGE_SIZE = 60;

// سقف ایمنی تا یک پاسخ خراب (مثلاً pages بسیار بزرگ) هزاران درخواست
// نسازد؛ ۱۰۰ صفحه یعنی ۶۰۰۰ محصول، که با سقف ۵۰٬۰۰۰ آدرسِ هر sitemap
// گوگل هم فاصله‌ی زیادی دارد
const MAX_PAGES = 100;

async function getAllProducts() {
  const first = await getProducts({ page: 1, limit: PAGE_SIZE });
  const totalPages = Math.min(first.pages || 1, MAX_PAGES);

  const restPages = Array.from({ length: totalPages - 1 }, (_, index) => index + 2);

  // خطای یک صفحه فقط همان صفحه را حذف می‌کند، نه بقیه‌ی محصولات را
  const rest = await Promise.all(
    restPages.map((page) =>
      getProducts({ page, limit: PAGE_SIZE })
        .then((result) => result.products)
        .catch(() => []),
    ),
  );

  return [...first.products, ...rest.flat()];
}

export default async function sitemap() {
  const staticEntries = STATIC_ROUTES.map(({ path, changeFrequency, priority }) => ({
    url: `${SITE_URL}${path}`,
    changeFrequency,
    priority,
  }));

  // فهرست محصولات فرعی است؛ خطای دریافتش نباید کل sitemap را از کار بیندازد
  const products = await getAllProducts().catch(() => []);

  const productEntries = products.map((product) => ({
    url: `${SITE_URL}/products/${product._id}`,
    lastModified: product.updatedAt,
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  return [...staticEntries, ...productEntries];
}
