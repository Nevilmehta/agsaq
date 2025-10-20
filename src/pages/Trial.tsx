import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Upload, FileText, X, ArrowLeft, Download, Trash2, Loader2, FileCheck } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { auth, api } from "@/lib/api";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface ExistingFile {
  id: number;
  file_type: string;
  original_filename: string;
  file_size: number;
  mime_type: string;
  uploaded_at: string;
  summary?: any;
  summarized_at?: string;
}

const Trial = () => {
  const navigate = useNavigate();
  const [existingFiles, setExistingFiles] = useState<ExistingFile[]>([]);
  const [newlyUploadedFiles, setNewlyUploadedFiles] = useState<ExistingFile[]>([]);
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [fileToDelete, setFileToDelete] = useState<number | null>(null);
  const [hasExistingSubmission, setHasExistingSubmission] = useState(false);
  
  // AI Summarization states
  const [summarizing, setSummarizing] = useState<number | null>(null);
  const [summaryModalOpen, setSummaryModalOpen] = useState(false);
  const [selectedSummary, setSelectedSummary] = useState<any>(null);
  const [selectedFileName, setSelectedFileName] = useState<string>("");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    company: "",
    location: "",
    companyProfile: null as File | null,
    serviceDetails: null as File | null,
    customerProfile: "",
    servicePriority: "",
  });

  // Check if user is logged in and load existing data
  useEffect(() => {
    if (!auth.isAuthenticated()) {
      toast.error("Please login first to access this page");
      navigate("/");
      return;
    }

    loadExistingData();
  }, [navigate]);

  const loadExistingData = async () => {
    setIsLoadingData(true);
    try {
      const response = await api.getLatestTrialSubmission();
      
      console.log('API Response:', response);
      
      if (response.success && response.submission) {
        const sub = response.submission;
        setHasExistingSubmission(true);
        
        setFormData({
          name: sub.name || "",
          email: sub.email || "",
          phone: sub.phone || "",
          company: sub.company || "",
          location: sub.location || "",
          companyProfile: null,
          serviceDetails: null,
          customerProfile: sub.customer_profile || "",
          servicePriority: sub.service_priority || "",
        });
        
        setExistingFiles(response.files || []);
        
        if (response.files && response.files.length > 0) {
          console.log('Loaded files:', response.files);
          toast.success(`Previous data loaded (${response.files.length} files)`);
        } else {
          toast.success("Previous data loaded");
        }
      } else {
        setHasExistingSubmission(false);
        console.log('No existing submission found');
      }
    } catch (error) {
      console.error("Error loading data:", error);
      setHasExistingSubmission(false);
    } finally {
      setIsLoadingData(false);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files);
      
      // Upload each file immediately
      for (const file of newFiles) {
        await uploadFileImmediately(file);
      }
    }
  };

  // NEW: Upload file immediately when selected
  const uploadFileImmediately = async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/trial/upload-temp', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData
      });
      
      const data = await response.json();
      
      if (data.success) {
        // Add to newly uploaded files with AI button
        setNewlyUploadedFiles(prev => [...prev, data.file]);
        toast.success(`${file.name} uploaded!`);
      } else {
        toast.error(`Failed to upload ${file.name}`);
      }
    } catch (error) {
      console.error('Upload error:', error);
      toast.error(`Failed to upload ${file.name}`);
    }
  };

  const removeNewlyUploadedFile = async (fileId: number) => {
    try {
      const response = await api.deleteTrialFile(fileId);
      
      if (response.success) {
        setNewlyUploadedFiles(prev => prev.filter(f => f.id !== fileId));
        toast.success("File removed");
      } else {
        toast.error("Failed to remove file");
      }
    } catch (error) {
      toast.error("Failed to remove file");
    }
  };

  const handleDeleteExistingFile = async (fileId: number) => {
    try {
      const response = await api.deleteTrialFile(fileId);
      
      if (response.success) {
        setExistingFiles(existingFiles.filter(f => f.id !== fileId));
        toast.success("File deleted successfully");
      } else {
        toast.error(response.message || "Failed to delete file");
      }
    } catch (error) {
      toast.error("Failed to delete file");
    } finally {
      setFileToDelete(null);
    }
  };

  const handleViewFile = (fileId: number) => {
    const token = localStorage.getItem('token');
    if (token) {
      window.open(`http://localhost:5000/api/trial/files/${fileId}/view?token=${token}`, '_blank');
    }
  };

  // AI Summarization function
  const handleSummarize = async (fileId: number, fileName: string) => {
    setSummarizing(fileId);
    
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/trial/files/${fileId}/summarize`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();
      
      if (data.success) {
        toast.success('Document summarized successfully!');
        
        // Update the file in both lists
        setExistingFiles(prev => 
          prev.map(f => 
            f.id === fileId 
              ? { ...f, summary: data.summary, summarized_at: new Date().toISOString() }
              : f
          )
        );
        
        setNewlyUploadedFiles(prev => 
          prev.map(f => 
            f.id === fileId 
              ? { ...f, summary: data.summary, summarized_at: new Date().toISOString() }
              : f
          )
        );
        
        // Show summary in modal
        setSelectedSummary(data.summary);
        setSelectedFileName(fileName);
        setSummaryModalOpen(true);
      } else {
        toast.error(data.message || 'Failed to summarize document');
        console.error('Error:', data);
      }
    } catch (error) {
      console.error('Summarize error:', error);
      toast.error('Failed to connect to server');
    } finally {
      setSummarizing(null);
    }
  };

  // Function to view existing summary
  const handleViewSummary = (file: ExistingFile) => {
    setSelectedSummary(file.summary);
    setSelectedFileName(file.original_filename);
    setSummaryModalOpen(true);
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate required fields
    if (!formData.name || !formData.email || !formData.phone) {
      toast.error("Please fill in all required fields");
      return;
    }

    if (!formData.location) {
      toast.error("Please enter your location");
      return;
    }

    // Prepare FormData for file upload
    const submitData = new FormData();
    submitData.append('name', formData.name);
    submitData.append('email', formData.email);
    submitData.append('phone', formData.phone);
    submitData.append('company', formData.company);
    submitData.append('location', formData.location);
    submitData.append('customerProfile', formData.customerProfile);
    submitData.append('servicePriority', formData.servicePriority);
    
    // Append files if uploaded
    if (formData.companyProfile) {
      submitData.append('companyProfile', formData.companyProfile);
    }
    if (formData.serviceDetails) {
      submitData.append('serviceDetails', formData.serviceDetails);
    }

    // Show loading toast
    const loadingToast = toast.loading(
      hasExistingSubmission ? "Updating your information..." : "Submitting your information..."
    );

    try {
      const response = hasExistingSubmission 
        ? await api.updateTrialSubmission(submitData)
        : await api.submitTrial(submitData);

      toast.dismiss(loadingToast);

      if (response.success) {
        toast.success(
          hasExistingSubmission 
            ? "Profile updated successfully! 🎉" 
            : "Profile completed successfully! 🎉"
        );
        
        // Clear newly uploaded files
        setNewlyUploadedFiles([]);
        
        // Reload data to show updated files
        await loadExistingData();
        
        setTimeout(() => {
          navigate("/whatsapp-demo", { state: { userName: formData.name, companyName: formData.company || "Your Company" } });
        }, 1000);
      } else {
        toast.error(response.message || "Failed to submit. Please try again.");
      }
    } catch (error) {
      toast.dismiss(loadingToast);
      toast.error("Could not connect to server. Please make sure backend is running.");
      console.error("Submit error:", error);
    }
  };

  if (isLoadingData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-secondary/20">
      {/* Header */}
      <div className="bg-background border-b sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={() => navigate("/")}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Home
          </Button>
          <div className="flex-1 text-center">
            <h1 className="text-2xl font-bold">
              {hasExistingSubmission ? "Update Your Profile" : "Complete Your Profile"}
            </h1>
            <p className="text-sm text-muted-foreground">
              {hasExistingSubmission 
                ? "Update your business information" 
                : "Tell us about your business to get started"}
            </p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Side - PDF Upload */}
          <div className="space-y-6">
            <div className="bg-background rounded-lg border p-6">
              <div className="mb-4">
                <h2 className="text-xl font-bold mb-2">Upload Documents</h2>
                <p className="text-sm text-muted-foreground">
                  Share product docs, brochures, or FAQs to help our AI understand your business (Optional)
                </p>
              </div>

              <label className="flex flex-col items-center justify-center w-full h-64 border-2 border-dashed border-border rounded-xl cursor-pointer hover:border-primary hover:bg-muted/50 transition-colors">
                <Upload className="w-12 h-12 mb-3 text-muted-foreground" />
                <span className="text-sm font-medium mb-1">Click to upload or drag and drop</span>
                <span className="text-xs text-muted-foreground">PDF, DOC, DOCX (max 10MB each)</span>
                <input
                  type="file"
                  className="hidden"
                  multiple
                  accept=".pdf,.doc,.docx"
                  onChange={handleFileChange}
                />
              </label>

              {/* Newly Uploaded Files (Immediate with AI Button) */}
              {newlyUploadedFiles.length > 0 && (
                <div className="mt-4 space-y-2">
                  <p className="text-sm font-medium text-blue-600">Recently uploaded files:</p>
                  {newlyUploadedFiles.map((file) => (
                    <div key={file.id} className="space-y-2">
                      <div className="flex items-center justify-between p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                        <div className="flex items-center gap-2 flex-1">
                          <FileText className="w-4 h-4 text-blue-600" />
                          <div className="flex-1">
                            <span className="text-sm font-medium truncate block">{file.original_filename}</span>
                            <span className="text-xs text-muted-foreground">
                              {formatFileSize(file.file_size)} • Just uploaded
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {/* Summarize Button - Works immediately! */}
                          {file.mime_type === 'application/pdf' && (
                            <>
                              {file.summary ? (
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleViewSummary(file)}
                                  className="border-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                                >
                                  <FileCheck className="w-4 h-4 mr-1" />
                                  View Summary
                                </Button>
                              ) : (
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleSummarize(file.id, file.original_filename)}
                                  disabled={summarizing === file.id}
                                  className="border-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                                >
                                  {summarizing === file.id ? (
                                    <>
                                      <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                                      Analyzing...
                                    </>
                                  ) : (
                                    <>
                                      <FileCheck className="w-4 h-4 mr-1" />
                                      Summarize
                                    </>
                                  )}
                                </Button>
                              )}
                            </>
                          )}
                          
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            onClick={() => removeNewlyUploadedFile(file.id)}
                            className="text-destructive hover:text-destructive"
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Existing Files from Database */}
              {existingFiles.length > 0 && (
                <div className="mt-4 space-y-2">
                  <p className="text-sm font-medium text-green-600">Previously uploaded files:</p>
                  {existingFiles.map((file) => (
                    <div key={file.id} className="space-y-2">
                      <div className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
                        <div className="flex items-center gap-2 flex-1">
                          <FileText className="w-4 h-4 text-green-600" />
                          <div className="flex-1">
                            <span className="text-sm font-medium truncate block">{file.original_filename}</span>
                            <span className="text-xs text-muted-foreground">
                              {formatFileSize(file.file_size)} • {file.file_type.replace('_', ' ')}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {/* Summarize Button - Only for PDFs */}
                          {file.mime_type === 'application/pdf' && (
                            <>
                              {file.summary ? (
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleViewSummary(file)}
                                  className="border-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                                >
                                  <FileCheck className="w-4 h-4 mr-1" />
                                  View Summary
                                </Button>
                              ) : (
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleSummarize(file.id, file.original_filename)}
                                  disabled={summarizing === file.id}
                                  className="border-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                                >
                                  {summarizing === file.id ? (
                                    <>
                                      <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                                      Analyzing...
                                    </>
                                  ) : (
                                    <>
                                      <FileCheck className="w-4 h-4 mr-1" />
                                      Summarize
                                    </>
                                  )}
                                </Button>
                              )}
                            </>
                          )}
                          
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            onClick={() => handleViewFile(file.id)}
                          >
                            <Download className="w-4 h-4" />
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            onClick={() => setFileToDelete(file.id)}
                            className="text-destructive hover:text-destructive"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-muted/50 rounded-lg p-4">
              <h3 className="font-semibold mb-2 flex items-center gap-2">
                <FileText className="w-4 h-4" />
                Why upload documents?
              </h3>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Better AI understanding of your products/services</li>
                <li>• More accurate customer responses</li>
                <li>• Faster setup and training</li>
                <li>• Personalized conversation flows</li>
              </ul>
            </div>
          </div>

          {/* Right Side - Details Form */}
          <div className="bg-background rounded-lg border p-6">
            <h2 className="text-xl font-bold mb-6">Your Business Details</h2>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="name">Full Name *</Label>
                <Input
                  id="name"
                  placeholder="John Doe"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>

              <div>
                <Label htmlFor="email">Business Email *</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="john@company.com"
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
                <Label htmlFor="company">Company Name</Label>
                <Input
                  id="company"
                  placeholder="Your Company Inc."
                  value={formData.company}
                  onChange={(e) => setFormData({ ...formData, company: e.target.value })}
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
                <Label htmlFor="company-profile">Upload Company Profile (Optional)</Label>
                <Input
                  id="company-profile"
                  type="file"
                  onChange={(e) => setFormData({ ...formData, companyProfile: e.target.files?.[0] || null })}
                  accept=".pdf,.doc,.docx"
                  className="cursor-pointer"
                />
                <p className="text-xs text-muted-foreground mt-1">Brief overview of your company</p>
              </div>

              <div>
                <Label htmlFor="service-details">Upload Service/Product Details (Optional)</Label>
                <Input
                  id="service-details"
                  type="file"
                  onChange={(e) => setFormData({ ...formData, serviceDetails: e.target.files?.[0] || null })}
                  accept=".pdf,.doc,.docx"
                  className="cursor-pointer"
                />
                <p className="text-xs text-muted-foreground mt-1">Details about what you sell</p>
              </div>

              <div>
                <Label htmlFor="customer-profile">Who is your Customer Profile / Ideal Customer?</Label>
                <Textarea
                  id="customer-profile"
                  placeholder="Describe your ideal customer (e.g., B2B SaaS companies, 50-200 employees, looking for automation solutions...)"
                  value={formData.customerProfile}
                  onChange={(e) => setFormData({ ...formData, customerProfile: e.target.value })}
                  rows={3}
                />
              </div>

              <div>
                <Label htmlFor="service-priority">List the services you want to sell in priority</Label>
                <Textarea
                  id="service-priority"
                  placeholder="List in order:&#10;1. WhatsApp Automation&#10;2. Voice AI Agent&#10;3. CRM Integration"
                  value={formData.servicePriority}
                  onChange={(e) => setFormData({ ...formData, servicePriority: e.target.value })}
                  rows={4}
                />
              </div>

              <Button type="submit" className="w-full" size="lg">
                {hasExistingSubmission ? "Update Profile →" : "Continue to Demo →"}
              </Button>

              <p className="text-xs text-center text-muted-foreground">
                All information is kept confidential and secure
              </p>
            </form>
          </div>
        </div>
      </div>

      {/* Summary Modal */}
      <Dialog open={summaryModalOpen} onOpenChange={setSummaryModalOpen}>
        <DialogContent className="max-w-4xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold">
              Document Summary
            </DialogTitle>
            <DialogDescription className="text-sm">
              {selectedFileName}
            </DialogDescription>
          </DialogHeader>
          
          {selectedSummary && (
            <div className="mt-6 space-y-6">
              {selectedSummary.products?.map((product: any, idx: number) => (
                <div key={idx} className="border rounded-lg p-6 bg-slate-50 dark:bg-slate-900">
                  <h3 className="text-lg font-semibold mb-4 pb-2 border-b">
                    {product.product_name || `Product ${idx + 1}`}
                  </h3>
                  
                  <div className="space-y-4">
                    {product.features && product.features.length > 0 && (
                      <div>
                        <h4 className="font-medium text-sm mb-2">Key Features</h4>
                        <ul className="space-y-1.5 ml-4">
                          {product.features.map((feature: string, i: number) => (
                            <li key={i} className="text-sm text-muted-foreground list-disc">
                              {feature}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    
                    {product.pricing && (
                      <div>
                        <h4 className="font-medium text-sm mb-1">Pricing</h4>
                        <p className="text-sm text-muted-foreground">{product.pricing}</p>
                      </div>
                    )}
                    
                    {product.customer_support && (
                      <div>
                        <h4 className="font-medium text-sm mb-1">Customer Support</h4>
                        <p className="text-sm text-muted-foreground">{product.customer_support}</p>
                      </div>
                    )}
                    
                    {product.loyalty && (
                      <div>
                        <h4 className="font-medium text-sm mb-1">Loyalty Program</h4>
                        <p className="text-sm text-muted-foreground">{product.loyalty}</p>
                      </div>
                    )}
                    
                    {product.other_insights && (
                      <div>
                        <h4 className="font-medium text-sm mb-1">Additional Information</h4>
                        <p className="text-sm text-muted-foreground">{product.other_insights}</p>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
          
          <div className="flex justify-end mt-6 pt-4 border-t">
            <Button onClick={() => setSummaryModalOpen(false)}>
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={fileToDelete !== null} onOpenChange={() => setFileToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete File?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this file? This action cannot be undone and the file will be permanently removed from the database.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => fileToDelete && handleDeleteExistingFile(fileToDelete)} className="bg-destructive hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default Trial;