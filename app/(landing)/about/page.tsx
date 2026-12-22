import type {Metadata} from "next";
import Link from "next/link";
import {ArrowRight, CheckCircle2, Lock, ShieldCheck} from "lucide-react";
import {COMMUNITIES, COMMUNITY_ORDER} from "@/lib/landing/communities";
import {buildDirectoryHref} from "@/lib/landing/directory-params";
import {PageHero} from "@/components/landing/page-hero";

import {Footer} from "@/components/layout/footer";
import CTA from "@/components/landing/call-to-action";

export const metadata: Metadata = {
  title: "About | Jeevana Matrimony",
  description:
      "Jeevana is a Sri Lankan matrimony platform where every profile is reviewed by our team and guests see only limited, private details.",
};

const TRUST_STEPS = [
  {
    title: "Reviewed before publication",
    description:
        "Every new profile is reviewed by our team before it becomes visible to other members.",
  },
  {
    title: "NIC verification",
    description:
        "Members submit their National Identity Card. Our staff compare it with the registration details, and verified profiles carry a Verified seal.",
  },
  {
    title: "Private document handling",
    description:
        "ID scans are stored privately, opened only by authorised staff through short-lived links, and never shown on an advertisement.",
  },
  {
    title: "Member-controlled photos",
    description:
        "Members choose whether other signed-in members can see their portrait. Guests never see photographs.",
  },
];

const HIDDEN_FROM_GUESTS = [
  "Full names are reduced to initials on every public page.",
  "Member photographs are never shown to guests, even when a member shares them with signed-in members.",
  "Phone numbers, email addresses, street addresses and ID documents are never published on public cards.",
];

const MEMBER_CONTROLS = [
  "Members decide whether signed-in members can see their portrait.",
  "Parents and guardians can ask our team to prepare a profile on their behalf, with the candidate's consent.",
  "Every profile is reviewed before it goes live, so advertisements stay accurate and respectful.",
];

const SECTION_CLASS = "py-10 px-6 lg:py-20";

export default function AboutPage() {
  return (
      <>
        <main className="w-full">
          <PageHero
              kicker="About Jeevana"
              title="A Sri Lankan matrimony platform built on family dignity and careful verification."
              description="Jeevana replaces noisy classifieds and unverified social feeds with a calm, human-reviewed space where families connect with confidence."
              imageSrc="/images/hero-bg.png"
              imageAlt="Sri Lankan family celebration"
          />

          <section className={`${SECTION_CLASS} bg-background`}>
            <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              <div className="lg:col-span-5 space-y-4">
                <span className="text-sm pb-4 text-primary font-bold uppercase tracking-wider">our purpose</span>
                <h2 className="font-editorial text-2xl sm:text-3xl font-medium text-black [text-wrap:balance]">
                  Respecting tradition across every Sri Lankan household.
                </h2>
                <p className="text-sm text-[#4A423A] leading-relaxed">
                  Marriage decisions in Sri Lanka involve parents, elders and extended families as much
                  as the couple. Jeevana is designed so that both generations feel comfortable using it.
                </p>
                <p className="text-sm text-[#4A423A] leading-relaxed">
                  Instead of public phone numbers and open browsing, every advertisement is reviewed by
                  our team and shown to guests in a privacy-protected form. We serve families of the
                  Buddhist, Hindu, Christian and Muslim communities with equal care.
                </p>
              </div>

              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {COMMUNITY_ORDER.map((id) => {
                  const community = COMMUNITIES[id];
                  return (
                      <Link
                          key={id}
                          href={buildDirectoryHref({community: id})}
                          className="group bg-white rounded-lg border border-[#E8E2D7] hover:border-primary p-5 transition-colors flex flex-col justify-between gap-4"
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="font-editorial text-xl font-medium text-black group-hover:text-primary transition-colors">
                              {community.label}
                            </h3>
                            <ArrowRight
                                className="w-4 h-4 text-primary shrink-0 transition-transform duration-150 group-hover:translate-x-0.5"/>
                          </div>
                          <p className="text-xs text-[#635A50] leading-relaxed">
                            {community.tradition}
                          </p>
                        </div>
                        <span className="pt-3 border-t border-[#F2ECE3] text-[11px] font-medium text-primary">
                                            Browse {community.label} profiles
                                        </span>
                      </Link>
                  );
                })}
              </div>
            </div>
          </section>

          <section className={`${SECTION_CLASS} bg-white border-y border-[#E8E2D7]`}>
            <div className="max-w-5xl mx-auto space-y-8">
              <div className="max-w-2xl space-y-2">
                <span className="text-sm pb-4 text-primary font-bold uppercase tracking-wider">how we build trust</span>
                <h2 className="font-editorial text-2xl sm:text-3xl font-medium text-black [text-wrap:balance]">
                  How every profile earns its place.
                </h2>
              </div>

              <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {TRUST_STEPS.map((step, index) => (
                    <li
                        key={step.title}
                        className="bg-[#FAF8F5] rounded-lg border border-[#E8E2D7] p-5 space-y-2.5"
                    >
                      <div className="font-editorial text-xl font-semibold text-primary tabular-nums">
                        {`0${index + 1}.`}
                      </div>
                      <h3 className="text-sm font-semibold text-black">{step.title}</h3>
                      <p className="text-xs text-[#635A50] leading-relaxed">{step.description}</p>
                    </li>
                ))}
              </ol>
            </div>
          </section>

          <section className={`${SECTION_CLASS} bg-background`}>
            <div className="max-w-5xl mx-auto space-y-8">
              <div className="max-w-2xl space-y-2">
                <span className="text-sm pb-4 text-primary font-bold capitalize">privacy & family dignity</span>
                <h2 className="font-editorial text-2xl sm:text-3xl font-medium text-black [text-wrap:balance]">
                  What guests see, and what members control.
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white rounded-lg border border-[#E8E2D7] p-6 space-y-4">
                  <h3 className="flex items-center gap-2 text-sm font-semibold text-black">
                    <Lock className="w-4 h-4 text-primary"/>
                    Hidden from public visitors
                  </h3>
                  <ul className="space-y-3 text-xs text-[#4A423A]">
                    {HIDDEN_FROM_GUESTS.map((item) => (
                        <li key={item} className="flex items-start gap-2.5">
                          <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5"/>
                          <span>{item}</span>
                        </li>
                    ))}
                  </ul>
                </div>

                <div className="bg-white rounded-lg border border-[#E8E2D7] p-6 space-y-4">
                  <h3 className="flex items-center gap-2 text-sm font-semibold text-black">
                    <ShieldCheck className="w-4 h-4 text-[#15803D]"/>
                    Controlled by members and guardians
                  </h3>
                  <ul className="space-y-3 text-xs text-[#4A423A]">
                    {MEMBER_CONTROLS.map((item) => (
                        <li key={item} className="flex items-start gap-2.5">
                          <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0 mt-0.5"/>
                          <span>{item}</span>
                        </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </section>

          <CTA/>
        </main>
      </>
  );
}