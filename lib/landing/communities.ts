export type CommunityId = "buddhism" | "hinduism" | "christianity" | "islam";

export interface CommunityConfig {
    id: CommunityId;
    label: string;
    tradition: string;
    /** Values stored in profiles.religion, matched case-insensitively */
    religions: string[];
    heroKicker: string;
    heroHeadline: string;
    heroDescription: string;
    directoryHeading: string;
    directorySubheading: string;
    /** e.g. "/images/communities/buddhism.jpg"; null shows the gradient */
    bannerImage: string | null;
    gradientFrom: string;
    gradientTo: string;
}

export const COMMUNITIES: Record<CommunityId, CommunityConfig> = {
    buddhism: {
        id: "buddhism",
        label: "Sinhala Matrimony",
        tradition: "Poruwa heritage & verified family proposals",
        religions: ["Buddhism"],
        heroKicker: "Sinhala Matrimonial Registry · Sri Lanka & Diaspora",
        heroHeadline: "Meaningful Buddhist matches, guided by family and values",
        heroDescription:
            "Browse proposals from Buddhist families across Sri Lanka. Every profile is reviewed by our team before it goes live.",
        directoryHeading: "Buddhist community profiles",
        directorySubheading:
            "Screened proposals with limited details. Sign in to unlock photos and introductions.",
        bannerImage:  "/images/hero_sinhala.jpg",
        gradientFrom: "#3B2A0F",
        gradientTo: "#1E1B18",
    },
    hinduism: {
        id: "hinduism",
        label: "Tamil Matrimony",
        tradition: "Sacred traditions & respected lineages",
        religions: ["Hinduism"],
        heroKicker: "Tamil Matrimonial Registry · Sri Lanka & Global",
        heroHeadline: "Hindu proposals that honour tradition and family",
        heroDescription:
            "Browse proposals from Hindu families across Sri Lanka. Every profile is reviewed by our team before it goes live.",
        directoryHeading: "Tamil community profiles",
        directorySubheading:
            "Screened proposals with limited details. Sign in to unlock photos and introductions.",
        bannerImage: "/images/hero_tamil.jpg",
        gradientFrom: "#4A1F12",
        gradientTo: "#1E1B18",
    },
    christianity: {
        id: "christianity",
        label: "Christian Matrimony",
        tradition: "Catholic & Protestant parish families",
        religions: ["Christianity"],
        heroKicker: "Christian Matrimonial Registry · Catholic & Protestant",
        heroHeadline: "Christian proposals from families who share your faith",
        heroDescription:
            "Browse proposals from Catholic and Protestant families across Sri Lanka. Every profile is reviewed by our team before it goes live.",
        directoryHeading: "Christian community profiles",
        directorySubheading:
            "Screened proposals with limited details. Sign in to unlock photos and introductions.",
        bannerImage:  "/images/hero_christian.jpg",
        gradientFrom: "#14283F",
        gradientTo: "#1E1B18",
    },
    islam: {
        id: "islam",
        label: "Muslim Matrimony",
        tradition: "Modest, guardian-guided Nikah introductions",
        religions: ["Islam"],
        heroKicker: "Muslim Matrimonial Registry · Private & Guardian-Guided",
        heroHeadline: "Muslim proposals rooted in faith and family",
        heroDescription:
            "Browse proposals from Muslim families across Sri Lanka. Every profile is reviewed by our team before it goes live.",
        directoryHeading: "Muslim community profiles",
        directorySubheading:
            "Screened proposals with limited details. Sign in to unlock photos and introductions.",
        bannerImage:  "/images/hero_muslim.jpg",
        gradientFrom: "#12362B",
        gradientTo: "#1E1B18",
    },
};

export const COMMUNITY_ORDER: CommunityId[] = ["buddhism", "hinduism", "christianity", "islam"];
export const DEFAULT_COMMUNITY_ID: CommunityId = "buddhism";

export function parseCommunityId(value: string | undefined): CommunityId {
    return COMMUNITY_ORDER.find((id) => id === value?.toLowerCase()) ?? DEFAULT_COMMUNITY_ID;
}