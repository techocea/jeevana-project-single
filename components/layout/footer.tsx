import Link from "next/link";
import {Mail, MapPin, MessageCircle, Phone} from "lucide-react";
import {COMMUNITIES, COMMUNITY_ORDER} from "@/lib/landing/communities";
import {buildDirectoryHref} from "@/lib/landing/directory-params";
import {SITE_CONFIG} from "@/lib/landing/site-config";

const QUICK_LINKS = [
  {label: "Pricing", href: "/pricing"},
  {label: "About us", href: "/about"},
  {label: "Contact", href: "/contact"},
  {label: "Member sign in", href: "/auth?mode=login"},
  {label: "Register your proposal", href: "/auth?mode=register"},
];

const LEGAL_LINKS = [
  {label: "Privacy policy", href: "/privacy-policy"},
  {label: "Terms of service", href: "/terms"},
  {label: "Refund policy", href: "/refund-policy"},
];

const HEADING_CLASS = "text-xs font-semibold uppercase tracking-widest text-[#635A50] mb-4";
const LINK_CLASS = "text-sm text-[#4A423A] hover:text-primary transition-colors";

export const Footer = () => {
  const {name, description, contact} = SITE_CONFIG;
  const hasContact = Object.values(contact).some(Boolean);

  return (
      <footer className="bg-white text-[#1E1B18] border-t border-[#E8E2D7]">
        <div className="max-w-7xl mx-auto px-6 py-12 lg:py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
            <div className="space-y-4">
              <Link href="/" className="font-editorial text-2xl font-semibold">
                {name}
              </Link>
              <p className="text-sm text-[#635A50] leading-relaxed max-w-xs">{description}</p>
            </div>

            <nav aria-label="Communities">
              <h2 className={HEADING_CLASS}>Communities</h2>
              <ul className="space-y-2.5">
                {COMMUNITY_ORDER.map((id) => (
                    <li key={id}>
                      <Link href={buildDirectoryHref({community: id})} className={LINK_CLASS}>
                        {COMMUNITIES[id].label}
                      </Link>
                    </li>
                ))}
              </ul>
            </nav>

            <nav aria-label="Quick links">
              <h2 className={HEADING_CLASS}>Members</h2>
              <ul className="space-y-2.5">
                {QUICK_LINKS.map((link) => (
                    <li key={link.href}>
                      <Link href={link.href} className={LINK_CLASS}>
                        {link.label}
                      </Link>
                    </li>
                ))}
              </ul>
            </nav>

            {hasContact && (
                <div>
                  <h2 className={HEADING_CLASS}>Contact</h2>
                  <ul className="space-y-3 text-sm text-[#4A423A]">
                    {contact.email && (
                        <li className="flex items-start gap-2.5">
                          <Mail size={16} className="mt-0.5 shrink-0 text-primary"/>
                          <a href={`mailto:${contact.email}`} className="hover:text-primary">
                            {contact.email}
                          </a>
                        </li>
                    )}
                    {contact.phone && (
                        <li className="flex items-start gap-2.5">
                          <Phone size={16} className="mt-0.5 shrink-0 text-primary"/>
                          <a href={`tel:${contact.phone.replace(/\s/g, "")}`} className="hover:text-primary">
                            {contact.phone}
                          </a>
                        </li>
                    )}
                    {contact.whatsapp && (
                        <li className="flex items-start gap-2.5">
                          <MessageCircle size={16} className="mt-0.5 shrink-0 text-primary"/>
                          <a
                              href={`https://wa.me/${contact.whatsapp}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="hover:text-primary"
                          >
                            Chat on WhatsApp
                          </a>
                        </li>
                    )}
                    {contact.address && (
                        <li className="flex items-start gap-2.5">
                          <MapPin size={16} className="mt-0.5 shrink-0 text-primary"/>
                          <span>{contact.address}</span>
                        </li>
                    )}
                  </ul>
                </div>
            )}
          </div>

          <p className="mt-10 border-t border-[#E8E2D7] pt-6 text-xs text-[#7A7065] leading-relaxed">
            Stay safe: {name} staff will never ask for your password or one-time codes. Never send money to
            someone you have only met online.
          </p>

          <div className="mt-6 flex flex-col-reverse items-start justify-between gap-4 sm:flex-row sm:items-center">
            <p className="text-xs text-[#7A7065]">
              © {new Date().getFullYear()} {name} Matrimony. All rights reserved.
            </p>
            <nav aria-label="Legal">
              <ul className="flex flex-wrap gap-x-5 gap-y-2">
                {LEGAL_LINKS.map((link) => (
                    <li key={link.href}>
                      <Link href={link.href} className="text-xs text-[#7A7065] hover:text-primary">
                        {link.label}
                      </Link>
                    </li>
                ))}
              </ul>
            </nav>
          </div>
        </div>
      </footer>
  );
};