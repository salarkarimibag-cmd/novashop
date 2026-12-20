// /products/[id] صفحه‌ی یک محصول است، نه یک دسته؛ لینک دسته باید به
// لیست محصولات با فیلتر category برود (همان الگوی heroData و CategoryCard).
// مقدار category باید دقیقاً همان رشته‌ی ذخیره‌شده در دیتابیس باشد
// (مثلاً «لپ تاپ» با فاصله‌ی معمولی و «گیم» برای کنسول‌ها)، وگرنه
// فیلتر هیچ محصولی پیدا نمی‌کند.
const categoryHref = (category) => `/products?category=${encodeURIComponent(category)}`;

const navLinks = [
  {
    id: 1,
    title: "موبایل",
    href: categoryHref("موبایل"),
  },
  {
    id: 2,
    title: "لپ‌تاپ",
    href: categoryHref("لپ تاپ"),
  },
  {
    id: 3,
    title: "هدفون",
    href: categoryHref("هدفون"),
  },
  {
    id: 4,
    title: "کنسول بازی",
    href: categoryHref("گیم"),
  },
  {
    id: 5,
    title: "پوشاک",
    href: categoryHref("پوشاک"),
  },
  {
    id: 6,
    title: "علاقه‌مندی‌ها",
    href: "/account/wishlist",
  },
];

export default navLinks;
