import { useState } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Upload, FileText } from "lucide-react";
import { WhatsAppChat } from "./WhatsAppChat";
import { toast } from "sonner";

interface TrialFlowModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const TrialFlowModal = ({ open, onOpenChange }: TrialFlowModalProps) => {
  const [step, setStep] = useState<"choice" | "login" | "signup" | "chat">("choice");
  const [files, setFiles] = useState<File[]>([]);
  const [loginData, setLoginData] = useState({ username: "", password: "" });
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    company: "",
    password: "",
    confirmPassword: "",
    location: "",
    companyProfile: null as File | null,
    serviceDetails: null as File | null,
    customerProfile: "",
    servicePriority: "",
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFiles(Array.from(e.target.files));
    }
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (loginData.username === "admin" && loginData.password === "12345") {
      toast.success("Login successful!");
      setStep("chat");
    } else {
      toast.error("Invalid credentials");
    }
  };

  const handleSignup = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      toast.error("Passwords don't match");
      return;
    }
    // TODO: Add backend validation and save to DB
    toast.success("Account created successfully!");
    setStep("chat");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-6xl max-h-[90vh] p-0 overflow-y-auto">
        {step === "choice" ? (
          <div className="p-8 text-center">
            <h2 className="text-3xl font-bold mb-4">Start Your Free Trial</h2>
            <p className="text-muted-foreground mb-8">
              Choose an option to get started
            </p>
            <div className="flex gap-4 justify-center">
              <Button onClick={() => setStep("login")} variant="outline" size="lg" className="min-w-[150px]">
                Login
              </Button>
              <Button onClick={() => setStep("signup")} size="lg" className="min-w-[150px]">
                Sign Up
              </Button>
            </div>
          </div>
        ) : step === "login" ? (
          <div className="p-8">
            <h2 className="text-2xl font-bold mb-6">Login to Your Account</h2>
            <form onSubmit={handleLogin} className="space-y-4 max-w-md mx-auto">
              <div>
                <Label htmlFor="username">Username *</Label>
                <Input
                  id="username"
                  value={loginData.username}
                  onChange={(e) => setLoginData({ ...loginData, username: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="password">Password *</Label>
                <Input
                  id="password"
                  type="password"
                  value={loginData.password}
                  onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                  required
                />
              </div>
              <Button type="submit" className="w-full" size="lg">
                Login
              </Button>
              <p className="text-sm text-center text-muted-foreground">
                Don't have an account?{" "}
                <button type="button" onClick={() => setStep("signup")} className="text-primary hover:underline">
                  Sign Up
                </button>
              </p>
            </form>
          </div>
        ) : step === "signup" ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6">
            <div className="space-y-4">
              <div>
                <h3 className="text-xl font-bold mb-2">Upload Documents (Optional)</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Share product docs, brochures, or FAQs
                </p>
              </div>
              <div className="border-2 border-dashed border-border rounded-lg p-8 text-center hover:border-primary transition-colors">
                <input
                  type="file"
                  id="file-upload"
                  multiple
                  onChange={handleFileChange}
                  className="hidden"
                  accept=".pdf,.doc,.docx"
                />
                <label htmlFor="file-upload" className="cursor-pointer">
                  <Upload className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                  <p className="text-sm font-medium mb-1">Click to upload or drag and drop</p>
                  <p className="text-xs text-muted-foreground">PDF, DOC, DOCX (max 10MB)</p>
                </label>
              </div>
              {files.length > 0 && (
                <div className="space-y-2">
                  <p className="text-sm font-medium">Uploaded files:</p>
                  {files.map((file, index) => (
                    <div key={index} className="flex items-center gap-2 p-2 bg-muted rounded">
                      <FileText className="w-4 h-4" />
                      <span className="text-sm truncate">{file.name}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <form onSubmit={handleSignup} className="space-y-4">
              <div>
                <Label htmlFor="name">Name *</Label>
                <Input
                  id="name"
                  placeholder="Your name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="email">Email *</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="you@company.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="phone">WhatsApp Number *</Label>
                <Input
                  id="phone"
                  type="tel"
                  placeholder="+1 234 567 8900"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="company">Company</Label>
                <Input
                  id="company"
                  placeholder="Your company name"
                  value={formData.company}
                  onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="password">Password *</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="Create a password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="confirmPassword">Confirm Password *</Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  placeholder="Confirm your password"
                  value={formData.confirmPassword}
                  onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="location">Location *</Label>
                <Input
                  id="location"
                  placeholder="City, Country"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="company-profile">Upload Company Profile *</Label>
                <Input
                  id="company-profile"
                  type="file"
                  onChange={(e) => setFormData({ ...formData, companyProfile: e.target.files?.[0] || null })}
                  accept=".pdf,.doc,.docx"
                  required
                />
              </div>
              <div>
                <Label htmlFor="service-details">Upload Service/Product Details *</Label>
                <Input
                  id="service-details"
                  type="file"
                  onChange={(e) => setFormData({ ...formData, serviceDetails: e.target.files?.[0] || null })}
                  accept=".pdf,.doc,.docx"
                  required
                />
              </div>
              <div>
                <Label htmlFor="customer-profile">Who is your Customer Profile / Ideal Customer? *</Label>
                <Textarea
                  id="customer-profile"
                  placeholder="Describe your ideal customer..."
                  value={formData.customerProfile}
                  onChange={(e) => setFormData({ ...formData, customerProfile: e.target.value })}
                  required
                  rows={3}
                />
              </div>
              <div>
                <Label htmlFor="service-priority">List the services you want to sell in priority *</Label>
                <Textarea
                  id="service-priority"
                  placeholder="1. Service A&#10;2. Service B&#10;3. Service C"
                  value={formData.servicePriority}
                  onChange={(e) => setFormData({ ...formData, servicePriority: e.target.value })}
                  required
                  rows={4}
                />
              </div>
              <Button type="submit" className="w-full" size="lg">
                Let's Go
              </Button>
              <p className="text-sm text-center text-muted-foreground">
                Already have an account?{" "}
                <button type="button" onClick={() => setStep("login")} className="text-primary hover:underline">
                  Login
                </button>
              </p>
            </form>
          </div>
        ) : (
          <WhatsAppChat userName={formData.name} onBack={() => setStep("choice")} />
        )}
      </DialogContent>
    </Dialog>
  );
};
