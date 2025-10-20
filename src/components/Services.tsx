import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { MessageSquare, Phone, Users, Zap, BarChart, Clock } from "lucide-react";

export const Services = () => {
  const services = [
    {
      icon: MessageSquare,
      title: "WhatsApp AI Assistant",
      description: "Automated conversations that feel human. Qualify leads, answer FAQs, and book meetings 24/7.",
      color: "from-blue-500 to-cyan-500"
    },
    {
      icon: Phone,
      title: "Voice AI Sales Calls",
      description: "AI-powered phone calls that sound natural. Handle objections, provide info, and close deals.",
      color: "from-purple-500 to-pink-500"
    },
    // {
    //   icon: Users,
    //   title: "Smart Lead Qualification",
    //   description: "Automatically score and route leads based on conversation data. Focus on hot prospects.",
    //   color: "from-orange-500 to-red-500"
    // },
    {
      icon: Zap,
      title: "Instant Follow-ups",
      description: "Never miss a follow-up. Automated sequences across WhatsApp, voice, and email.",
      color: "from-green-500 to-emerald-500"
    },
    {
      icon: BarChart,
      title: "Real-time Analytics",
      description: "Track performance, conversion rates, and ROI. Get insights to optimize your sales process.",
      color: "from-indigo-500 to-blue-500"
    },
    {
      icon: Clock,
      title: "24/7 Availability",
      description: "Your AI team never sleeps. Respond to leads instantly, any time of day or night.",
      color: "from-yellow-500 to-orange-500"
    }
  ];

  return (
    <section id="services" className="py-20 bg-muted/30">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Powerful Features to Boost Your Sales
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Everything you need to automate conversations, qualify leads, and close more deals.
          </p>
        </div>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map((service, index) => (
            <Card 
              key={index} 
              className="group hover:shadow-xl hover:scale-105 transition-all duration-300 cursor-pointer border-2 hover:border-primary/50"
            >
              <CardHeader>
                <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${service.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}>
                  <service.icon className="w-6 h-6 text-white" />
                </div>
                <CardTitle className="group-hover:text-primary transition-colors">
                  {service.title}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-base">
                  {service.description}
                </CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};