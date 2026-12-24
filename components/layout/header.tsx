"use client";

import Link from "next/link";
import Image from "next/image";
import { Button } from "../ui/button";
import { NAVLINKS } from "@/lib/constants";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { MenuIcon, X } from "lucide-react";
import {LanguageSwitcher} from "./language-switcher";
import {useTranslations} from "next-intl";

const FLOATING_PATHS = ["/", "/about", "/contact", "/contact-us"];

const NAV_LABEL_KEYS: Record<string, string> = {
    communities: "communities",
    about: "about",
    pricing: "pricing",
    contact: "contact",
};

const Header = () => {
    const t = useTranslations("Header");
    const pathname = usePathname();
    const [isScrolled, setIsScrolled] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);

    const shouldFloatAtTop = FLOATING_PATHS.includes(pathname);

    useEffect(() => {
        if (!shouldFloatAtTop) {
            setIsScrolled(true);
            return;
        }

        const handleScroll = () => {
            setIsScrolled(window.scrollY > 50);
        };

        handleScroll();
        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, [shouldFloatAtTop]);

    const isFloating = shouldFloatAtTop && !isScrolled;

    const getLabel = (name: string) => {
        const key = NAV_LABEL_KEYS[name.trim().toLowerCase()];
        return key ? t(`nav.${key}`) : name;
    };

    return (
        <header
            className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 ease-in-out ${
                isFloating ? "pt-3 px-3 md:pt-6 md:px-0" : "pt-0 px-0"
            }`}
        >
            <div
                className={`relative mx-auto transition-all duration-500 ease-in-out ${
                    isFloating
                        ? "w-full md:w-[92%] md:max-w-5xl bg-white/90 backdrop-blur-md rounded-full border border-[#E8E2D7] shadow-sm py-1.5 px-4 md:py-2 md:px-6"
                        : "w-full bg-white border-b border-[#E8E2D7] py-1.5 px-4 md:py-2 md:px-6"
                }`}
            >
                <nav className="flex items-center justify-between w-full">
                    <Link href="/" className="shrink-0 flex items-center">
                        <Image
                            src="/images/logo.png"
                            alt="Jeevana Matrimony"
                            width={140}
                            height={48}
                            priority
                            className="h-8 w-auto sm:h-9 md:h-11 object-contain"
                        />
                    </Link>

                    <div className="hidden md:flex items-center gap-6">
                        {NAVLINKS.map((link) => (
                            <Link
                                key={link.name}
                                href={link.href}
                                className="font-sans text-sm font-normal text-[#4A423A] hover:text-primary transition-colors"
                            >
                                {getLabel(link.name)}
                            </Link>
                        ))}
                    </div>


                    <div className="hidden md:flex items-center gap-3">
                        <LanguageSwitcher/>
                        <Button asChild className="rounded-full px-6">
                            <Link href="/auth?mode=login">{t("portal")}</Link>
                        </Button>
                    </div>

                    <div className="md:hidden flex items-center gap-2">
                        <LanguageSwitcher/>
                        <Button
                            type="button"
                            size="icon"
                            onClick={() => setMobileOpen((prev) => !prev)}
                            className="h-9 w-9 rounded-full border-[#D6CDBC] bg-white text-black hover:bg-[#F2ECE3]"
                            aria-expanded={mobileOpen}
                            aria-label={t("toggleNavigation")}
                        >
                            {mobileOpen ? <X className="h-4 w-4"/> : <MenuIcon className="h-4 w-4"/>}
                        </Button>
                    </div>
                </nav>

                {mobileOpen && (
                    <div className="md:hidden absolute left-0 right-0 top-full mt-2 rounded-2xl bg-white/95 backdrop-blur-md border border-[#E8E2D7] p-4 shadow-xl">
                        <div className="flex flex-col gap-1.5">
                            {NAVLINKS.map((link) => (
                                <Link
                                    key={link.name}
                                    href={link.href}
                                    className="rounded-xl px-4 py-2.5 text-sm text-[#2C2621] text-center transition hover:bg-[#F2ECE3] hover:text-primary"
                                    onClick={() => setMobileOpen(false)}
                                >
                                    {getLabel(link.name)}
                                </Link>
                            ))}
                            <Button asChild className="w-full rounded-full py-5 text-sm mt-2">
                                <Link href="/auth?mode=login" onClick={() => setMobileOpen(false)}>
                                    {t("portal")}
                                </Link>
                            </Button>
                        </div>
                    </div>
                )}
            </div>
        </header>
    );
};

export default Header;
