import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export const FAQ = () => {
  const faqs = [
    {
      question: "How does the AI know what to say to my customers?",
      answer: "We train your AI using your business documents, FAQs, and product information. It learns your tone, offers, and responses. You can review and approve conversations before going live."
    },
    {
      question: "Can the AI handle complex sales conversations?",
      answer: "Yes! Our AI is trained on thousands of sales conversations. It can handle objections, answer technical questions, and know when to escalate to a human. It gets smarter over time by learning from each interaction."
    },
    {
      question: "What happens when the AI can't answer something?",
      answer: "The AI automatically escalates complex queries to your human team via your preferred channel (Slack, email, or CRM). It provides full context and conversation history for seamless handoff."
    },
    {
      question: "How long does setup take?",
      answer: "Most customers are live within 24-48 hours. We handle the technical setup, train your AI on your business data, and test everything before launch. You just need to provide your content and approve the AI responses."
    },
    {
      question: "Do I need technical knowledge to use this?",
      answer: "Not at all! Our platform is designed for sales and marketing teams. You can manage conversations, update responses, and view analytics through a simple dashboard. No coding required."
    },
    {
      question: "What's included in the free trial?",
      answer: "The 14-day trial includes full access to WhatsApp and Voice AI features, 100 conversations, analytics dashboard, and setup support. No credit card required."
    }
  ];

  return (
    <section id="faq" className="py-20">
      <div className="max-w-4xl mx-auto px-6">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Frequently Asked Questions
          </h2>
          <p className="text-lg text-muted-foreground">
            Everything you need to know about our AI sales automation
          </p>
        </div>
        
        <Accordion type="single" collapsible className="space-y-4">
          {faqs.map((faq, index) => (
            <AccordionItem 
              key={index} 
              value={`item-${index}`}
              className="border rounded-lg px-6 hover:border-primary/50 hover:shadow-md transition-all duration-300"
            >
              <AccordionTrigger className="text-left hover:text-primary transition-colors hover:no-underline">
                <span className="font-semibold">{faq.question}</span>
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                {faq.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
};