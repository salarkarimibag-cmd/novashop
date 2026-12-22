import formatPrice from "@/lib/formatPrice";

// هزینه‌ی ارسالی که سرور برای سبد حساب کرده:
// null یعنی هنوز از سرور نیامده (نه رایگان)، صفر یعنی رایگان.
export default function formatShippingCost(shippingCost) {
  if (shippingCost === null || shippingCost === undefined) {
    return "—";
  }

  return shippingCost === 0 ? "رایگان" : formatPrice(shippingCost);
}
