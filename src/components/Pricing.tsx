import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Check } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export const Pricing = () => {
  const [isYearly, setIsYearly] = useState(false);

  const plans = [
    {
      name: "Starter",
      monthlyPrice: 99,
      yearlyPrice: 990,
      description: "Perfect for small businesses",
      popular: false,
      features: [
        "500 conversations/month",
        "WhatsApp AI Assistant",
        "Basic analytics dashboard",
        "Email support",
        "1 team member",
        "Basic CRM integration",
      ],
    },
    {
      name: "Growth",
      monthlyPrice: 299,
      yearlyPrice: 2990,
      description: "For growing sales teams",
      popular: true,
      features: [
        "2,000 conversations/month",
        "WhatsApp + Voice AI",
        "Advanced analytics & reports",
        "Priority support",
        "5 team members",
        "Full CRM integration",
        "Custom AI training",
        "API access",
      ],
    },
    {
      name: "Professional",
      monthlyPrice: 599,
      yearlyPrice: 5990,
      description: "For established businesses",
      popular: false,
      features: [
        "5,000 conversations/month",
        "Everything in Growth",
        "Dedicated account manager",
        "Unlimited team members",
        "Advanced API access",
        "Custom integrations",
        "Priority phone support",
        "Onboarding & training",
      ],
    },
    {
      name: "Enterprise",
      monthlyPrice: null,
      yearlyPrice: null,
      description: "For large organizations",
      popular: false,
      features: [
        "Unlimited conversations",
        "Everything in Professional",
        "White-label solution",
        "24/7 premium support",
        "Custom development",
        "SLA guarantee",
        "Dedicated infrastructure",
        "Enterprise security",
      ],
    },
  ];

  const getPrice = (plan: typeof plans[0]) => {
    if (plan.monthlyPrice === null) return "Custom";
    const price = isYearly ? plan.yearlyPrice : plan.monthlyPrice;
    return `$${price}`;
  };

  const getSavings = (plan: typeof plans[0]) => {
    if (plan.monthlyPrice === null) return 0;
    const yearlyTotal = plan.monthlyPrice * 12;
    const savings = yearlyTotal - plan.yearlyPrice;
    return Math.round(savings);
  };

  return (
    <section id="pricing" className="py-20 bg-gradient-to-b from-background to-muted/20">
      <div className="max-w-7xl mx-auto px-6">
        {/* Header */}
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Simple, Transparent Pricing
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8">
            Choose the perfect plan for your business. All plans include 14-day free trial.
          </p>

          {/* Toggle */}
          <div className="inline-flex items-center gap-4 bg-muted p-1 rounded-full">
            <button
              onClick={() => setIsYearly(false)}
              className={`px-6 py-2 rounded-full text-sm font-medium transition-all ${
                !isYearly
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Monthly
            </button>
            <button
              onClick={() => setIsYearly(true)}
              className={`px-6 py-2 rounded-full text-sm font-medium transition-all flex items-center gap-2 ${
                isYearly
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Yearly
              <Badge variant="secondary" className="bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300">
                Save 17%
              </Badge>
            </button>
          </div>
        </div>

        {/* Pricing Cards */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {plans.map((plan, index) => (
            <Card
              key={index}
              className={`relative flex flex-col hover:shadow-xl transition-all duration-300 ${
                plan.popular
                  ? "border-2 border-primary shadow-lg lg:scale-105"
                  : "border hover:border-primary/50"
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 z-10">
                  <Badge className="bg-primary text-primary-foreground px-4 py-1">
                    Most Popular
                  </Badge>
                </div>
              )}

              <CardHeader className="text-center space-y-2 pb-8 pt-6">
                <h3 className="text-xl font-bold">{plan.name}</h3>
                <p className="text-sm text-muted-foreground">{plan.description}</p>
                
                <div className="pt-4">
                  <div className="text-4xl font-bold">{getPrice(plan)}</div>
                  {plan.monthlyPrice && (
                    <div className="text-sm text-muted-foreground mt-1">
                      {isYearly ? "/year" : "/month"}
                    </div>
                  )}
                  {isYearly && plan.monthlyPrice && (
                    <div className="text-xs text-green-600 dark:text-green-400 mt-2 font-medium">
                      Save ${getSavings(plan)}/year
                    </div>
                  )}
                </div>
              </CardHeader>

              <CardContent className="flex-1 space-y-4">
                <ul className="space-y-3">
                  {plan.features.map((feature, idx) => (
                    <li key={idx} className="flex items-start gap-3 text-sm">
                      <Check className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>

              <CardFooter className="pt-6">
                <Button
                  className="w-full"
                  variant={plan.popular ? "default" : "outline"}
                  size="lg"
                >
                  {plan.name === "Enterprise" ? "Contact Sales" : "Start Free Trial"}
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>

        {/* Bottom Info */}
        <div className="text-center mt-12 space-y-4">
          <p className="text-sm text-muted-foreground">
            ✓ 14-day free trial • ✓ No credit card required • ✓ Cancel anytime
          </p>
          <div className="flex items-center justify-center gap-6 text-sm">
            <a href="#faq" className="text-primary hover:underline">
              View FAQ
            </a>
            <span className="text-muted-foreground">•</span>
            <a href="#" className="text-primary hover:underline">
              Compare Plans
            </a>
            <span className="text-muted-foreground">•</span>
            <a href="#" className="text-primary hover:underline">
              Contact Sales
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};