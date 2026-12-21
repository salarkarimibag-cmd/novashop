import { FaInstagram, FaTelegram, FaLinkedin, FaGithub } from "react-icons/fa";

// صفحه‌های اینستاگرام، تلگرام و لینکدین نوا‌شاپ هنوز ساخته نشده‌اند، پس
// آیکونشان فعلاً لینک نیست و کم‌رنگ با برچسب «به‌زودی» نشان داده می‌شود.
// وقتی صفحه‌ی واقعی ساخته شد، آدرسش را در href بنویس تا مثل گیت‌هاب لینک شود.
const socials = [
  { name: "اینستاگرام", Icon: FaInstagram, hover: "hover:text-pink-500" },
  { name: "تلگرام", Icon: FaTelegram, hover: "hover:text-sky-400" },
  { name: "لینکدین", Icon: FaLinkedin, hover: "hover:text-blue-500" },
  {
    name: "گیت‌هاب",
    Icon: FaGithub,
    hover: "hover:text-gray-300",
    href: "https://github.com/salarkarimibag-cmd",
  },
];

export default function SocialLinks() {
  return (
    <ul className="flex justify-center gap-5 text-3xl">
      {socials.map(({ name, Icon, hover, href }) => (
        <li key={name}>
          {href ? (
            <a href={href} target="_blank" rel="noopener noreferrer" aria-label={name}>
              <Icon className={`transition ${hover}`} aria-hidden="true" />
            </a>
          ) : (
            <span
              role="img"
              aria-label={`${name} (به‌زودی)`}
              title="به‌زودی"
              className="block opacity-40"
            >
              <Icon aria-hidden="true" />
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}
