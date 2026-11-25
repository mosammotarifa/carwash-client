import { ArrowRight, CarFront, Mail, MapPin, Phone } from "lucide-react";
import Link from "next/link";
import { FaFacebook, FaInstagram, FaLinkedinIn, FaYoutube } from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6";

const Footer = () => {
  const quickLinks = [
    { name: "Home", href: "/" },
    { name: "About Us", href: "/about" },
    { name: "Services", href: "/services" },
    { name: "Branches", href: "/branches" },
    { name: "Contact", href: "/contact" },
  ];
  const services = [
    "Exterior Wash",
    "Interior Cleaning",
    "Full Car Detailing",
    "Engine Cleaning",
    "Premium Wash",
  ];
  return (
    <footer className="bg-[#101827] text-white">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div>
            <Link href="/" className="mb-5 inline-flex items-center gap-2">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600">
                <CarFront size={27} />
              </div>

              <div>
                <h2 className="text-2xl font-extrabold">
                  Wash<span className="text-blue-500">Hub</span>
                </h2>
                <p className="text-[9px] font-bold tracking-[3px] text-slate-400">
                  PREMIUM CAR CARE
                </p>
              </div>
            </Link>

            <p className="max-w-xs text-sm leading-7 text-slate-400">
              Premium car care made simple. We provide professional car washing
              and detailing services to keep your vehicle looking its best.
            </p>

            <div className="mt-6 flex gap-3">
              {[
                FaFacebook,
                FaInstagram,
                FaLinkedinIn,
                FaYoutube,
                FaXTwitter,
              ].map((Icon, index) => (
                <a
                  key={index}
                  href="#"
                  aria-label={`Social media ${index + 1}`}
                  className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-800 transition hover:bg-blue-600"
                >
                  <Icon size={19} />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="mb-6 text-lg font-bold">Quick Links</h3>

            <ul className="space-y-4">
              {quickLinks.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="flex items-center gap-2 text-sm text-slate-400 transition hover:translate-x-1 hover:text-blue-400"
                  >
                    <ArrowRight size={14} />
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <div>
            <h3 className="mb-6 text-lg font-bold">Our Services</h3>

            <ul className="space-y-4">
              {services.map((service) => (
                <li
                  key={service}
                  className="flex items-center gap-2 text-sm text-slate-400"
                >
                  <ArrowRight size={14} className="text-blue-500" />
                  {service}
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="mb-6 text-lg font-bold">Contact Us</h3>

            <div className="space-y-5">
              <div className="flex items-start gap-3">
                <MapPin className="mt-1 shrink-0 text-blue-500" size={19} />
                <p className="text-sm leading-6 text-slate-400">
                  Dhaka, Bangladesh
                </p>
              </div>

              <div className="flex items-center gap-3">
                <Phone className="shrink-0 text-blue-500" size={19} />
                <p className="text-sm text-slate-400">+880 1XXX-XXXXXX</p>
              </div>

              <div className="flex items-center gap-3">
                <Mail className="shrink-0 text-blue-500" size={19} />
                <p className="break-all text-sm text-slate-400">
                  support@washhub.com
                </p>
              </div>
            </div>

            <Link
              href="/booking"
              className="mt-7 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold transition hover:bg-blue-700"
            >
              Book Your Wash
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>

        {/* Bottom Footer */}
        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-slate-700 pt-7 text-center sm:flex-row">
          <p className="text-sm text-slate-400">
            © {new Date().getFullYear()} WashHub. All rights reserved.
          </p>

          <div className="flex gap-6 text-sm text-slate-400">
            <Link
              href="/privacy-policy"
              className="transition hover:text-blue-400"
            >
              Privacy Policy
            </Link>

            <Link href="/terms" className="transition hover:text-blue-400">
              Terms & Conditions
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
