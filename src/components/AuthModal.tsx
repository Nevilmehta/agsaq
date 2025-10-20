import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Chrome, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { api, auth } from "@/lib/api";

interface AuthModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: "login" | "signup";
  onModeChange: (mode: "login" | "signup") => void;
  onForgotPasswordClick: () => void;
}

export const AuthModal = ({ open, onOpenChange, mode, onModeChange, onForgotPasswordClick }: AuthModalProps) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [name, setName] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const resetForm = () => {
    setEmail("");
    setPassword("");
    setConfirmPassword("");
    setName("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation
    if (mode === "signup" && password !== confirmPassword) {
      toast({
        title: "Error",
        description: "Passwords do not match",
        variant: "destructive"
      });
      return;
    }

    if (password.length < 6) {
      toast({
        title: "Error",
        description: "Password must be at least 6 characters",
        variant: "destructive"
      });
      return;
    }

    setIsLoading(true);

    try {
      let response;
      
      if (mode === "signup") {
        response = await api.signup(email, password, name);
      } else {
        response = await api.login(email, password);
      }

      if (response.success && response.token && response.user) {
        // Store authentication data
        auth.setAuth(response.token, response.user);

        toast({
          title: "Success!",
          description: mode === "signup" 
            ? "Account created successfully! Welcome aboard! 🎉" 
            : "Welcome back! You're now logged in. 👋",
        });

        // Reset form
        resetForm();
        
        // Close modal
        onOpenChange(false);

        // Reload to update UI
        setTimeout(() => window.location.reload(), 500);
      } else {
        toast({
          title: "Error",
          description: response.message || "Something went wrong. Please try again.",
          variant: "destructive"
        });
      }
    } catch (error: any) {
      toast({
        title: "Connection Error",
        description: "Could not connect to server. Make sure the backend is running on http://localhost:5000",
        variant: "destructive"
      });
      console.error("Auth error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = () => {
    toast({ 
      title: "Coming Soon", 
      description: "Google OAuth integration will be available soon! 🚀" 
    });
  };

  const handleForgotPassword = () => {
    onOpenChange(false); // Close login modal
    onForgotPasswordClick(); // Open forgot password modal
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-primary to-accent mx-auto mb-4" />
          <DialogTitle className="text-2xl text-center">
            {mode === "signup" ? "Start Building. Create free account" : "Welcome back"}
          </DialogTitle>
          <p className="text-center text-sm text-muted-foreground mt-2">
            {mode === "signup" 
              ? "Join us and start your journey today" 
              : "Sign in to continue to your account"}
          </p>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <Button
            type="button"
            variant="outline"
            className="w-full"
            onClick={handleGoogleSignIn}
            disabled={isLoading}
          >
            <Chrome className="w-4 h-4 mr-2" />
            Continue with Google
          </Button>
          
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-2 text-muted-foreground">Or</span>
            </div>
          </div>

          <div className="space-y-3">
            {mode === "signup" && (
              <div>
                <Label htmlFor="name">Name (Optional)</Label>
                <Input
                  id="name"
                  type="text"
                  placeholder="John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={isLoading}
                />
              </div>
            )}

            <div>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={isLoading}
                autoComplete="email"
              />
            </div>
            
            <div>
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={isLoading}
                autoComplete={mode === "signup" ? "new-password" : "current-password"}
              />
              {mode === "signup" && (
                <p className="text-xs text-muted-foreground mt-1">
                  Must be at least 6 characters
                </p>
              )}
            </div>

            {mode === "signup" && (
              <div>
                <Label htmlFor="confirmPassword">Confirm Password</Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  disabled={isLoading}
                  autoComplete="new-password"
                />
              </div>
            )}
          </div>

          {mode === "login" && (
            <div className="text-right">
              <button
                type="button"
                className="text-sm text-primary hover:underline"
                onClick={handleForgotPassword}
                disabled={isLoading}
              >
                Forgot password?
              </button>
            </div>
          )}

          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Please wait...
              </>
            ) : (
              mode === "signup" ? "Create Account" : "Log in"
            )}
          </Button>

          <p className="text-center text-sm text-muted-foreground">
            {mode === "signup" ? "Already have an account? " : "Don't have an account? "}
            <button
              type="button"
              className="text-primary hover:underline font-medium"
              onClick={() => {
                resetForm();
                onModeChange(mode === "signup" ? "login" : "signup");
              }}
              disabled={isLoading}
            >
              {mode === "signup" ? "Log in" : "Sign up"}
            </button>
          </p>

          {mode === "signup" && (
            <p className="text-xs text-center text-muted-foreground">
              By signing up, you agree to our Terms of Service and Privacy Policy
            </p>
          )}
        </form>
      </DialogContent>
    </Dialog>
  );
};