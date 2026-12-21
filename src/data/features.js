import { Truck, ShieldCheck, Banknote, Headset } from "lucide-react";

import { FREE_SHIPPING_LABEL } from "@/constants/shipping";

const features = [
  {
    id: 1,
    title: "ارسال رایگان",
    description: `برای خریدهای بالای ${FREE_SHIPPING_LABEL}`,
    icon: Truck,
  },
  {
    id: 2,
    title: "ضمانت اصالت",
    description: "تضمین اصل بودن تمامی کالاها",
    icon: ShieldCheck,
  },
  {
    id: 3,
    // درگاه بانکی وصل نیست و بک‌اند پرداخت آنلاین را رد می‌کند؛ فقط
    // چیزی نوشته می‌شود که سایت واقعاً ارائه می‌دهد
    title: "پرداخت در محل",
    description: "هزینه‌ی سفارش را هنگام تحویل کالا پرداخت می‌کنید.",
    icon: Banknote,
  },
  {
    id: 4,
    title: "پشتیبانی ۲۴ ساعته",
    description: "همیشه پاسخگوی شما هستیم",
    icon: Headset,
  },
];

export default features;
