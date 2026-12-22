import {Accordion, AccordionContent, AccordionItem, AccordionTrigger} from "@/components/ui/accordion";
import {FAQS} from "@/lib/constants";

export const FAQ = () =>{
    return (
        <div className="max-w-3xl mx-auto space-y-6">
            <div className="space-y-1.5 text-center">
                <span
                    className="text-primary text-sm font-bold uppercase tracking-wider">frequently asked questions</span>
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
    )
}