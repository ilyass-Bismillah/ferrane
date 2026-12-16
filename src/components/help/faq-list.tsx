"use client";

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

export function FaqList({ items }: { items: readonly { q: string; a: string }[] }) {
  return (
    <Accordion type="single" collapsible className="border-y">
      {items.map(({ q, a }) => (
        <AccordionItem key={q} value={q}>
          <AccordionTrigger className="py-5 text-base font-medium sm:text-lg">{q}</AccordionTrigger>
          <AccordionContent className="max-w-prose pb-5 text-base leading-relaxed text-muted-foreground">{a}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
