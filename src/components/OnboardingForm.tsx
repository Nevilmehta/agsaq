import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Upload, FileText } from "lucide-react";

interface OnboardingFormProps {
  userName: string;
  onComplete: () => void;
  onBack: () => void;
}

export const OnboardingForm = ({ userName, onComplete, onBack }: OnboardingFormProps) => {
  const [files, setFiles] = useState<File[]>([]);
  const [formData, setFormData] = useState({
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

  const handleCompanyProfileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFormData({ ...formData, companyProfile: e.target.files[0] });
    }
  };

  const handleServiceDetailsUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFormData({ ...formData, serviceDetails: e.target.files[0] });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onComplete();
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6 max-h-[85vh] overflow-y-auto">
      {/* Left side - Document Upload */}
      <div className="space-y-4">
        <div>
          <h3 className="text-xl font-bold mb-2">Upload Documents</h3>
          <p className="text-sm text-muted-foreground mb-4">
            Add any relevant documents to help our AI understand your business better
          </p>
        </div>

        <div className="border-2 border-dashed border-border rounded-lg p-8 text-center hover:border-primary transition-colors">
          <input
            type="file"
            id="file-upload"
            multiple
            onChange={handleFileChange}
            className="hidden"
            accept=".pdf,.doc,.docx,.txt"
          />
          <label htmlFor="file-upload" className="cursor-pointer">
            <Upload className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
            <p className="text-sm font-medium mb-1">Click to upload or drag and drop</p>
            <p className="text-xs text-muted-foreground">PDF, DOC, DOCX, TXT (max 10MB)</p>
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

      {/* Right side - Form Details */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <h3 className="text-xl font-bold mb-2">Business Details</h3>
          <p className="text-sm text-muted-foreground mb-4">
            Tell us more about your business
          </p>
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
            onChange={handleCompanyProfileUpload}
            accept=".pdf,.doc,.docx"
            required
          />
          {formData.companyProfile && (
            <p className="text-xs text-muted-foreground mt-1">
              {formData.companyProfile.name}
            </p>
          )}
        </div>

        <div>
          <Label htmlFor="service-details">Upload Service/Product Details *</Label>
          <Input
            id="service-details"
            type="file"
            onChange={handleServiceDetailsUpload}
            accept=".pdf,.doc,.docx"
            required
          />
          {formData.serviceDetails && (
            <p className="text-xs text-muted-foreground mt-1">
              {formData.serviceDetails.name}
            </p>
          )}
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

        <div className="flex gap-3 pt-4">
          <Button type="button" variant="outline" onClick={onBack} className="flex-1">
            Back
          </Button>
          <Button type="submit" className="flex-1" size="lg">
            Let's Go
          </Button>
        </div>
      </form>
    </div>
  );
};
