"use client";

import Link from "next/link";
import Image from "next/image";
import { Button } from "../ui/button";
import { NAVLINKS } from "@/lib/constants";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { MenuIcon, X } from "lucide-react";

const Header = () => {
    const pathname = usePathname();
    const isHomePage = pathname === "/";
    const isContactPage = pathname === "/contact-us";
    const isAboutPage = pathname === "/about";
    const [isScrolled, setIsScrolled] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);

    const shouldFloatAtTop = isHomePage || isContactPage || isAboutPage;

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

    return (
        <header
            className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 ease-in-out ${
                isFloating ? "pt-3 px-3 md:pt-6 md:px-0" : "pt-0 px-0"
            }`}
        >
            <div
                className={`relative mx-auto transition-all duration-500 ease-in-out ${
                    isFloating
                        ? "w-full md:w-[92%] md:max-w-5xl bg-black/60 backdrop-blur-md rounded-full border border-white/10 py-1.5 px-4 md:py-2 md:px-6"
                        : "w-full bg-black border-b border-white/5 py-1.5 px-4 md:py-2 md:px-6"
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
                                className="font-sans text-sm font-normal text-white/90 hover:text-white transition-colors"
                            >
                                {link.name}
                            </Link>
                        ))}
                    </div>

                    <div className="hidden md:flex items-center gap-4">
                        <Link href="/auth?mode=login">
                            <Button className="rounded-full px-6">Register Portal</Button>
                        </Link>
                    </div>

                    <div className="md:hidden flex items-center">
                        <Button
                            type="button"
                            size="icon"
                            onClick={() => setMobileOpen((prev) => !prev)}
                            className="h-9 w-9 rounded-full border border-white/15 bg-white/10 text-white hover:bg-white/20"
                            aria-expanded={mobileOpen}
                            aria-label="Toggle navigation"
                        >
                            {mobileOpen ? (
                                <X className="h-4 w-4 text-white" />
                            ) : (
                                <MenuIcon className="h-4 w-4 text-white" />
                            )}
                        </Button>
                    </div>
                </nav>

                {mobileOpen && (
                    <div className="md:hidden absolute left-0 right-0 top-full mt-2 rounded-2xl bg-black/95 backdrop-blur-md border border-white/10 p-4 shadow-xl">
                        <div className="flex flex-col gap-1.5">
                            {NAVLINKS.map((link) => (
                                <Link
                                    key={link.name}
                                    href={link.href}
                                    className="rounded-xl px-4 py-2.5 text-sm text-white/90 text-center transition hover:bg-white/10 hover:text-white"
                                    onClick={() => setMobileOpen(false)}
                                >
                                    {link.name}
                                </Link>
                            ))}
                            <Link
                                href="/auth?mode=login"
                                className="w-full pt-2"
                                onClick={() => setMobileOpen(false)}
                            >
                                <Button className="w-full rounded-full py-5 text-sm">
                                    Register Portal
                                </Button>
                            </Link>
                        </div>
                    </div>
                )}
            </div>
        </header>
    );
};

export default Header;
