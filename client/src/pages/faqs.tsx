import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { FAQ_ITEMS } from "@/lib/constants";

export default function FAQs() {
  return (
    <main className="min-h-screen" data-testid="page-faqs">
      <div className="mx-auto max-w-3xl px-6 py-16 md:py-24">
        <h1
          className="text-3xl font-semibold tracking-tight text-foreground md:text-4xl"
          data-testid="text-faqs-title"
        >
          FAQs
        </h1>
        <p className="mt-3 text-base text-muted-foreground" data-testid="text-faqs-intro">
          Everything you need to know about Oceans.
        </p>

        <Accordion type="single" collapsible className="mt-10 w-full">
          {FAQ_ITEMS.map((item, idx) => (
            <AccordionItem key={idx} value={`faq-${idx}`} data-testid={`accordion-faq-${idx}`}>
              <AccordionTrigger className="text-left text-base font-medium text-foreground">
                {item.question}
              </AccordionTrigger>
              <AccordionContent className="text-sm leading-relaxed text-muted-foreground">
                {item.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </main>
  );
}
