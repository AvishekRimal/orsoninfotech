import { Mail, MapPin, Phone } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

const Footer = () => {
  return (
    <footer className="bg-[#0B1C30] text-slate-100 border-t border-slate-800/80 pb-20 md:pb-0">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 lg:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-10">
          {/* Brand & Mission */}
          <div className="space-y-3 sm:space-y-4">
            <Link href="/" className="flex items-center gap-2 group">
              <Image
                src="/logo.png"
                alt="Orson InfoTech Logo"
                width={36}
                height={36}
                className="object-contain w-8 h-8 sm:w-9 sm:h-9"
              />
              <span className="text-lg font-bold text-white">Orson InfoTech</span>
            </Link>
            <p className="text-slate-300/80 text-xs sm:text-sm leading-relaxed max-w-sm">
              Building innovative software solutions that transform businesses and drive digital success.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-bold mb-3 sm:mb-5 text-sm sm:text-base text-white">
              Quick Links
            </h4>
            <ul className="space-y-2 sm:space-y-2.5">
              {[
                { label: "Home", href: "/" },
                { label: "About", href: "/about" },
                { label: "Projects", href: "/projects" },
                { label: "Blog", href: "/blog" },
                { label: "Training", href: "/training" },
                { label: "Contact", href: "/contact" },
                { label: "Admin CMS", href: "/admin" },
              ].map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-slate-300/80 hover:text-white transition-colors text-xs sm:text-sm"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <div>
            <h4 className="font-bold mb-3 sm:mb-5 text-sm sm:text-base text-white">
              Services
            </h4>
            <ul className="space-y-2 sm:space-y-2.5">
              {[
                "Web Development",
                "Mobile Apps",
                "Cloud Solutions",
                "AI & Machine Learning",
                "IT & Skill Training",
                "Cybersecurity",
              ].map((service) => (
                <li key={service}>
                  <Link
                    href={service === "IT & Skill Training" ? "/training" : "/projects"}
                    className="text-slate-300/80 hover:text-white transition-colors text-xs sm:text-sm"
                  >
                    {service}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Details */}
          <div>
            <h4 className="font-bold mb-3 sm:mb-5 text-sm sm:text-base text-white">
              Contact Us
            </h4>
            <ul className="space-y-3 text-xs sm:text-sm">
              <li className="flex items-center gap-2.5 text-slate-300/80">
                <Mail className="w-4 h-4 flex-shrink-0 text-blue-400" />
                <a
                  href="mailto:infotech.orson@gmail.com"
                  className="hover:text-white transition-colors truncate"
                >
                  infotech.orson@gmail.com
                </a>
              </li>
              <li className="flex items-center gap-2.5 text-slate-300/80">
                <Phone className="w-4 h-4 flex-shrink-0 text-blue-400" />
                <a
                  href="tel:9802111635"
                  className="hover:text-white transition-colors"
                >
                  +977 9802111635
                </a>
              </li>
              <li className="flex items-start gap-2.5 text-slate-300/80">
                <MapPin className="w-4 h-4 flex-shrink-0 mt-0.5 text-blue-400" />
                <span>Shantinagar-31, Kathmandu, Nepal</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-slate-800 mt-8 sm:mt-12 pt-6 sm:pt-8 flex flex-col sm:flex-row justify-between items-center gap-3 sm:gap-4">
          <p className="text-slate-400 text-xs sm:text-sm text-center sm:text-left">
            © {new Date().getFullYear()} ORSON INFO TECH. All rights reserved.
          </p>
          <div className="flex gap-4 sm:gap-6">
            <Link
              href="/about"
              className="text-slate-400 hover:text-white text-xs sm:text-sm transition-colors"
            >
              About Us
            </Link>
            <Link
              href="/contact"
              className="text-slate-400 hover:text-white text-xs sm:text-sm transition-colors"
            >
              Contact Support
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
