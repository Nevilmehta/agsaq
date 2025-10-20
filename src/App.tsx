import { useState } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "next-themes";
import { Header } from "@/components/Header";
import { AuthModal } from "@/components/AuthModal";
import { ForgotPasswordModal } from "@/components/ForgotPasswordModal";
import Index from "./pages/Index";
import Trial from "./pages/Trial";
import WhatsAppDemo from "./pages/WhatsAppDemo";
import Transcription from "./pages/Transcription";
import ResetPassword from "./pages/ResetPassword";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => {
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "signup">("signup");
  const [forgotPasswordModalOpen, setForgotPasswordModalOpen] = useState(false);

  const handleLogin = () => {
    setAuthMode("login");
    setAuthModalOpen(true);
  };

  const handleSignup = () => {
    setAuthMode("signup");
    setAuthModalOpen(true);
  };

  const handleForgotPassword = () => {
    setForgotPasswordModalOpen(true);
  };

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Header onLoginClick={handleLogin} onSignupClick={handleSignup} />
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/trial" element={<Trial />} />
              <Route path="/whatsapp-demo" element={<WhatsAppDemo />} />
              <Route path="/transcription" element={<Transcription />} />
              <Route path="/reset-password" element={<ResetPassword />} />
              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              <Route path="*" element={<NotFound />} />
            </Routes>
            <AuthModal 
              open={authModalOpen} 
              onOpenChange={setAuthModalOpen} 
              mode={authMode} 
              onModeChange={setAuthMode}
              onForgotPasswordClick={handleForgotPassword}
            />
            <ForgotPasswordModal
              open={forgotPasswordModalOpen}
              onOpenChange={setForgotPasswordModalOpen}
            />
          </BrowserRouter>
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
};

export default App;