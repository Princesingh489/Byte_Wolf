import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

const questions = [
  ["How long does a project take?", "Most projects take four to six weeks. A smaller site or extension can take two to three. I’ll share a timeline once we agree on the scope."],
  ["Do you offer revisions?", "Yes. Each project includes multiple rounds of feedback so we can refine the design and test the product together."],
  ["Can we work together remotely?", "Yes. I’m based in India and work with clients worldwide. We can schedule calls around your time zone and share feedback between calls."],
];

export default function FAQ() {
  return (
    <section className="frame block-space two-column faq">
      <h2>FAQ<span>.</span></h2>
      <Accordion type="single" collapsible className="disclosures">
        {questions.map(([q, a]) => <AccordionItem key={q} value={q}>
          <AccordionTrigger>{q}</AccordionTrigger>
          <AccordionContent>{a}</AccordionContent>
        </AccordionItem>)}
      </Accordion>
    </section>
  );
}
