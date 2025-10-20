import { useState } from "react";
import { Hero } from "@/components/Hero";
import { Services } from "@/components/Services";
import { ProcessTimeline } from "@/components/ProcessTimeline";
import { FAQ } from "@/components/FAQ";
import { Footer } from "@/components/Footer";
import { AuthModal } from "@/components/AuthModal";
import { ForgotPasswordModal } from "@/components/ForgotPasswordModal";
import { Pricing } from "@/components/Pricing";

const Index = () => {
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "signup">("login");
  const [forgotPasswordModalOpen, setForgotPasswordModalOpen] = useState(false);

  const handleLoginClick = () => {
    setAuthMode("login");
    setAuthModalOpen(true);
  };

  const handleForgotPassword = () => {
    setForgotPasswordModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-background">
      <Hero onDemoClick={() => {}} onLoginClick={handleLoginClick} />
      <Services />
      <ProcessTimeline />
      <Pricing />
      <FAQ />
      <Footer />

      {/* Auth Modal */}
      <AuthModal 
        open={authModalOpen}
        onOpenChange={setAuthModalOpen}
        mode={authMode}
        onModeChange={setAuthMode}
        onForgotPasswordClick={handleForgotPassword}
      />

      {/* Forgot Password Modal */}
      <ForgotPasswordModal
        open={forgotPasswordModalOpen}
        onOpenChange={setForgotPasswordModalOpen}
      />
    </div>
  );
};

export default Index;