import Link from "next/link";
import {LogIn, UserPlus} from "lucide-react";
import {Button} from "@/components/ui/button";

const CTA = () => {
  return (
      <section aria-labelledby="landing-cta-heading" className="bg-secondary border-y border-[#E8E2D7]">
        <div
            className="max-w-5xl mx-auto px-6 py-10 lg:py-20 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="max-w-2xl space-y-3">
            <span className="text-sm pb-4 text-primary font-bold uppercase tracking-wider">ready to connect with verified families</span>
            <h2 id="landing-cta-heading" className="font-editorial text-2xl sm:text-3xl font-medium text-black">
              Create your matrimonial advertisement, or sign in to view permitted portraits.
            </h2>
            <p className="text-sm text-[#635A50] leading-relaxed">
              Candidates, parents and authorised guardians can publish a reviewed profile in minutes, while
              keeping full control over photo visibility and contact sharing.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Button asChild size="lg" variant="outline" className="bg-white">
              <Link href="/auth?mode=login">
                <LogIn/>
                Member sign in
              </Link>
            </Button>
            <Button asChild size="lg">
              <Link href="/auth?mode=register">
                <UserPlus/>
                Register your proposal
              </Link>
            </Button>
          </div>
        </div>
      </section>
  )
};

export default CTA;
