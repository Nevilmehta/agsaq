import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { LiveChatPreview } from "./LiveChatPreview";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { auth } from "@/lib/api";
import { useNavigate } from "react-router-dom";

interface HeroProps {
  onDemoClick: () => void;
  onLoginClick: () => void;
}

export const Hero = ({ onDemoClick, onLoginClick }: HeroProps) => {
  const { toast } = useToast();
  const navigate = useNavigate();

  const handleStartTrial = () => {
    // Check if user is logged in
    if (auth.isAuthenticated()) {
      // User is logged in, navigate to trial page
      navigate("/trial");
    } else {
      // User not logged in, show notification and open login modal
      toast({
        title: "Login Required",
        description: "Please login to start your free trial",
      });
      onLoginClick();
    }
  };

  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0 -z-10">
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-[900px] h-[900px] rounded-full bg-gradient-to-br from-primary/20 to-accent/10 blur-3xl" />
      </div>
      <div className="max-w-7xl mx-auto px-6 pt-16 pb-12 md:pt-24 md:pb-20">
        <div className="grid lg:grid-cols-2 gap-10 items-center">
          <div>
            <Badge variant="secondary" className="mb-4">
              <Sparkles className="w-4 h-4 mr-2" />
              New: AI Voice follow-up with call summaries
            </Badge>
            <h1 className="text-4xl md:text-5xl font-extrabold leading-tight">
              Convert WhatsApp pings & missed calls into{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">
                revenue
              </span>
              .
            </h1>
            <p className="mt-4 text-lg text-muted-foreground max-w-xl">
              Human-like conversations on chat & phone, automatic follow-ups, and instant CRM updates—so your team
              closes more, faster.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Button size="lg" onClick={handleStartTrial}>
                Start Free Trial
              </Button>
            </div>
          </div>

          <LiveChatPreview />
        </div>
      </div>
    </section>
  );
};