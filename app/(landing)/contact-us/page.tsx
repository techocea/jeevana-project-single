import type {Metadata} from "next";
import Link from "next/link";
import {Phone, ShieldCheck} from "lucide-react";
import {Accordion, AccordionContent, AccordionItem, AccordionTrigger} from "@/components/ui/accordion";
import {Button} from "@/components/ui/button";
import {PageHero} from "@/components/landing/page-hero";
import ContactForm from "@/components/forms/contact-form";
import {SITE_CONFIG} from "@/lib/landing/site-config";
import {FAQS} from "@/lib/constants";

export const metadata: Metadata = {
  title: "Contact | Jeevana Matrimony",
  description:
      "Contact the Jeevana team about assisted profile creation, verification, billing, or a privacy and safety concern.",
};

const ContactPage = () => {
  const {contact} = SITE_CONFIG;

  return (
      <>
        <main className="w-full">
          <PageHero
              kicker="Contact"
              title="Talk to our verification and family support team."
              description="Whether you are a parent asking us to prepare a profile, a member checking verification, or you need help with billing, send us a message and we will reply."
          />

          <section className="py-10 px-6 lg:py-16 bg-background">
            <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-7 bg-white rounded-lg border border-[#E8E2D7] p-6 sm:p-8">
                <ContactForm/>
              </div>

              <aside className="lg:col-span-5 space-y-5">
                {/*{channels.length > 0 && (*/}
                {/*    <div className="bg-white rounded-lg border border-[#E8E2D7] p-6 space-y-4">*/}
                {/*      <h2 className="font-editorial text-xl font-medium text-black">Reach us directly</h2>*/}
                {/*      <ul className="space-y-4 text-sm">*/}
                {/*        {channels.map(({icon: Icon, label, value, href}) => (*/}
                {/*            <li key={label} className="flex items-start gap-3">*/}
                {/*              <Icon className="w-4 h-4 text-primary shrink-0 mt-0.5"/>*/}
                {/*              <div>*/}
                {/*                <div className="text-xs font-semibold text-black">{label}</div>*/}
                {/*                {href ? (*/}
                {/*                    <a*/}
                {/*                        href={href}*/}
                {/*                        className="text-[#4A423A] hover:text-primary break-words"*/}
                {/*                        {...(href.startsWith("https://") ? {*/}
                {/*                          target: "_blank",*/}
                {/*                          rel: "noopener noreferrer",*/}
                {/*                        } : {})}*/}
                {/*                    >*/}
                {/*                      {value}*/}
                {/*                    </a>*/}
                {/*                ) : (*/}
                {/*                    <p className="text-[#4A423A]">{value}</p>*/}
                {/*                )}*/}
                {/*              </div>*/}
                {/*            </li>*/}
                {/*        ))}*/}
                {/*      </ul>*/}
                {/*    </div>*/}
                {/*)}*/}

                <div className="bg-[#EFE6D8]/70 rounded-lg border border-[#E8E2D7] p-6 space-y-3">
                  <h2 className="flex items-center gap-2 text-sm font-semibold text-black">
                    <ShieldCheck className="w-4 h-4 text-primary"/>
                    Assisted profile creation
                  </h2>
                  <p className="text-xs text-[#4A423A] leading-relaxed">
                    Prefer help preparing a family advertisement? Request a call back, or register
                    online yourself.
                  </p>
                  <div className="flex flex-wrap gap-2.5 pt-1">
                    <Button variant="outline" size="sm" className="bg-white flex items-center gap-2.5">
                      <Phone size={16} className="mt-0.5 shrink-0 text-primary"/>
                      <a href={`tel:${contact.phone.replace(/\s/g, "")}`}>
                       Contact Support
                      </a>
                    </Button>
                    <Button asChild size="sm">
                      <Link href="/auth?mode=register">Register online</Link>
                    </Button>
                  </div>
                </div>

                <p className="text-xs text-[#635A50] leading-relaxed px-1">
                  Jeevana staff will never ask for your password or a one-time code.
                </p>
              </aside>
            </div>
          </section>

          <section className="py-10 px-6 lg:py-16 bg-white border-t border-[#E8E2D7]">
            <div className="max-w-3xl mx-auto space-y-6">
              <div className="space-y-1.5 text-center">
                <span className="text-primary text-sm font-bold capitalize">frequently asked questions</span>
                <h2 className="font-editorial text-2xl sm:text-3xl font-medium text-black">
                  Common questions on privacy, verification and support.
                </h2>
              </div>

              <Accordion type="single" collapsible>
                {FAQS.map((item, index) => (
                    <AccordionItem key={item.question} value={`faq-${index}`}>
                      <AccordionTrigger>{item.question}</AccordionTrigger>
                      <AccordionContent className="px-4 h-auto">
                        <p className="text-sm">{item.answer}</p>
                      </AccordionContent>
                    </AccordionItem>
                ))}
              </Accordion>
            </div>
          </section>
        </main>
      </>
  );
};

export default ContactPage;
