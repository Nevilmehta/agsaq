import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Phone, Mic, Clock } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useNavigate } from "react-router-dom";

export const VoiceAISection = () => {
  const [showCallDialog, setShowCallDialog] = useState(false);
  const navigate = useNavigate();

  const handleTryVoiceAI = () => {
    setShowCallDialog(true);
    setTimeout(() => {
      setShowCallDialog(false);
      navigate("/transcription");
    }, 3000);
  };

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-br from-primary/10 to-accent/10 rounded-lg p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center">
            <Phone className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h3 className="text-xl font-bold">AI Voice Sales Agent</h3>
            <p className="text-sm text-muted-foreground">Experience human-like conversations</p>
          </div>
        </div>

        <Card className="mb-4">
          <CardHeader>
            <CardTitle className="text-base">What to expect:</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-start gap-3">
              <Mic className="w-5 h-5 text-primary mt-0.5" />
              <div>
                <p className="text-sm font-medium">Natural Conversation</p>
                <p className="text-xs text-muted-foreground">
                  Our AI understands context and responds naturally
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Clock className="w-5 h-5 text-primary mt-0.5" />
              <div>
                <p className="text-sm font-medium">Real-time Responses</p>
                <p className="text-xs text-muted-foreground">
                  Instant answers to your questions about our services
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="w-5 h-5 text-primary mt-0.5" />
              <div>
                <p className="text-sm font-medium">Smart Call Routing</p>
                <p className="text-xs text-muted-foreground">
                  Hot leads automatically connect to human agents
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Button onClick={handleTryVoiceAI} className="w-full" size="lg">
          <Phone className="w-4 h-4 mr-2" />
          Try Voice AI Sales Agent
        </Button>

        <p className="text-xs text-center text-muted-foreground mt-3">
          The AI will call you to demonstrate our voice capabilities
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Why Voice AI?</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-muted-foreground">
          <p>• Scale your sales team without hiring</p>
          <p>• Handle multiple calls simultaneously</p>
          <p>• 24/7 availability for global customers</p>
          <p>• Consistent messaging and follow-ups</p>
          <p>• Detailed call transcripts and analytics</p>
        </CardContent>
      </Card>

      <Dialog open={showCallDialog} onOpenChange={setShowCallDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Phone className="w-5 h-5 text-primary animate-pulse" />
              Voice AI Sales Agent
            </DialogTitle>
            <DialogDescription className="text-center py-6">
              <p className="text-lg font-medium mb-2">
                Voice AI sales agent will call you shortly
              </p>
              <p className="text-sm text-muted-foreground">
                Redirecting to call transcription...
              </p>
            </DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    </div>
  );
};
