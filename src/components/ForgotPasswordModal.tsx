import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, Mail, CheckCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";

interface ForgotPasswordModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const ForgotPasswordModal = ({ open, onOpenChange }: ForgotPasswordModalProps) => {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email) {
      toast({
        title: "Error",
        description: "Please enter your email address",
        variant: "destructive"
      });
      return;
    }

    setIsLoading(true);

    try {
      const response = await api.forgotPassword(email);

      if (response.success) {
        setEmailSent(true);
        toast({
          title: "Email Sent! 📧",
          description: "Check your inbox for password reset instructions.",
        });
      } else {
        toast({
          title: "Error",
          description: response.message || "Failed to send reset email",
          variant: "destructive"
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Could not send reset email. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setEmail("");
    setEmailSent(false);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-primary to-accent mx-auto mb-4 flex items-center justify-center">
            {emailSent ? (
              <CheckCircle className="w-6 h-6 text-white" />
            ) : (
              <Mail className="w-6 h-6 text-white" />
            )}
          </div>
          <DialogTitle className="text-2xl text-center">
            {emailSent ? "Check Your Email" : "Forgot Password?"}
          </DialogTitle>
          <DialogDescription className="text-center">
            {emailSent 
              ? "We've sent password reset instructions to your email address."
              : "No worries! Enter your email and we'll send you reset instructions."
            }
          </DialogDescription>
        </DialogHeader>

        {!emailSent ? (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="forgot-email">Email Address</Label>
              <Input
                id="forgot-email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={isLoading}
                autoComplete="email"
                autoFocus
              />
            </div>

            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Sending...
                </>
              ) : (
                <>
                  <Mail className="w-4 h-4 mr-2" />
                  Send Reset Link
                </>
              )}
            </Button>

            <p className="text-center text-sm text-muted-foreground">
              Remember your password?{" "}
              <button
                type="button"
                className="text-primary hover:underline font-medium"
                onClick={handleClose}
              >
                Back to login
              </button>
            </p>
          </form>
        ) : (
          <div className="space-y-4">
            <div className="bg-secondary/50 p-4 rounded-lg text-center">
              <p className="text-sm">
                We sent an email to <strong>{email}</strong>
              </p>
              <p className="text-xs text-muted-foreground mt-2">
                Click the link in the email to reset your password.
              </p>
            </div>

            <div className="text-xs text-muted-foreground space-y-1">
              <p>• Check your spam folder if you don't see it</p>
              <p>• The link expires in 1 hour</p>
              <p>• Make sure to check the correct email inbox</p>
            </div>

            <Button onClick={handleClose} className="w-full" variant="outline">
              Close
            </Button>

            <p className="text-center text-sm text-muted-foreground">
              Didn't receive the email?{" "}
              <button
                type="button"
                className="text-primary hover:underline font-medium"
                onClick={() => {
                  setEmailSent(false);
                  setEmail("");
                }}
              >
                Try again
              </button>
            </p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};