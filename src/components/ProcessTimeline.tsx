import { FileText, Database, MessageSquare, BarChart3 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export const ProcessTimeline = () => {
  const steps = [
    {
      number: 1,
      title: "Upload leads",
      description: "Drop a CSV/Excel file. We parse names, numbers and dedupe automatically.",
      icon: FileText,
      color: "from-blue-500 to-cyan-500",
      iconBg: "bg-blue-500",
      demo: {
        title: "Leads.csv",
        subtitle: "2,340 rows • 3 duplicates removed",
      },
    },
    {
      number: 2,
      title: "Add product documents",
      description: "Upload brochures/FAQs so the bot can answer accurately from day one.",
      icon: Database,
      color: "from-purple-500 to-pink-500",
      iconBg: "bg-purple-600",
      demo: {
        title: "Product docs",
        subtitle: "Brochure, FAQs, pricing sheet",
      },
    },
    {
      number: 3,
      title: "WhatsApp outreach & AI voice calls",
      description: "Personalized messages with brochures, smart follow-ups, and AI voice calls that explain the product and hand off hot leads to your team.",
      icon: MessageSquare,
      color: "from-green-500 to-emerald-500",
      iconBg: "bg-green-600",
      demo: {
        title: "Campaign live + AI calls",
        subtitle: "98% delivery • 92% open rate • Natural voice calls",
      },
    },
    {
      number: 4,
      title: "View Reports",
      description: "Track campaign performance, conversation insights, and conversion metrics in real-time dashboards.",
      icon: BarChart3,
      color: "from-orange-500 to-yellow-500",
      iconBg: "bg-orange-600",
      demo: {
        title: "Analytics Dashboard",
        subtitle: "156 responses • 42 hot leads • 28% conversion rate",
      },
    },
  ];

  return (
    <section id="process" className="py-20 bg-gradient-to-b from-background to-muted/30">
      <div className="max-w-6xl mx-auto px-6">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <p className="uppercase tracking-widest text-xs text-primary font-semibold mb-3">PROCESS</p>
          <h2 className="text-3xl md:text-4xl font-bold mb-4">How it works</h2>
          <p className="text-muted-foreground text-lg">
            A quick, no-code setup that gets you from CSV to closed deals.
          </p>
        </div>

        {/* Timeline */}
        <div className="relative">
          {/* Vertical line - desktop only */}
          <div className="absolute left-8 md:left-1/2 top-0 bottom-0 w-0.5 bg-gradient-to-b from-primary via-purple-500 via-green-500 to-orange-500 opacity-20 hidden sm:block" />

          {/* Steps */}
          <div className="space-y-12">
            {steps.map((step, index) => (
              <div
                key={step.number}
                className="relative"
              >
                {/* Step Number Circle */}
                <div className="absolute left-0 sm:left-8 md:left-1/2 -translate-x-0 md:-translate-x-1/2 z-10">
                  <div className={`w-16 h-16 rounded-full bg-gradient-to-br ${step.color} flex items-center justify-center shadow-lg`}>
                    <span className="text-white text-xl font-bold">{step.number}</span>
                  </div>
                </div>

                {/* Content */}
                <div className={`grid md:grid-cols-2 gap-8 items-center ${
                  index % 2 === 0 ? '' : 'md:grid-flow-dense'
                }`}>
                  {/* Text Content */}
                  <div className={`pl-20 sm:pl-24 md:pl-0 ${
                    index % 2 === 0 ? 'md:pr-16 md:text-right' : 'md:pl-16 md:col-start-2'
                  }`}>
                    <div className="mb-3">
                      <span className="text-xs font-bold tracking-wider text-muted-foreground uppercase">
                        Step {step.number}
                      </span>
                    </div>
                    <h3 className="text-2xl font-bold mb-3">{step.title}</h3>
                    <p className="text-muted-foreground leading-relaxed">
                      {step.description}
                    </p>
                  </div>

                  {/* Demo Card */}
                  <div className={`pl-20 sm:pl-24 md:pl-0 ${
                    index % 2 === 0 ? 'md:pl-16' : 'md:pr-16 md:col-start-1 md:row-start-1'
                  }`}>
                    <Card className="hover:shadow-xl transition-all duration-300 border-2 hover:border-primary/50">
                      <CardContent className="p-6">
                        <div className="flex items-center gap-4">
                          <div className={`w-14 h-14 rounded-xl ${step.iconBg} flex items-center justify-center flex-shrink-0`}>
                            <step.icon className="w-7 h-7 text-white" />
                          </div>
                          <div className="flex-1">
                            <p className="font-semibold text-base mb-1">{step.demo.title}</p>
                            <p className="text-sm text-muted-foreground leading-relaxed">
                              {step.demo.subtitle}
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};