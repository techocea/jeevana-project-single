interface SiteConfig {
    name: string;
    description: string;
    supportHours: string;
    contact: {
        email: string;
        phone: string;
        /** Digits with country code, no plus or spaces */
        whatsapp: string;
        address: string;
    };
}

export const SITE_CONFIG: SiteConfig = {
    name: "Jeevana",
    description:
        "A curated matrimony platform for Sri Lankan families. Every proposal is reviewed by our team before it goes live.",
    supportHours: "Monday – Saturday · 9:00 AM – 5:30 PM (GMT+5:30)",
    contact: {
        email: "contact@jeevana.lk",
        phone: "+94 75 026 8888",
        whatsapp: "+94 75 026 8888",
        address: "Colombo, Sri Lanka",
    },
};