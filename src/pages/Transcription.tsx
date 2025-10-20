import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Phone, User, Bot, Clock } from "lucide-react";
import { useNavigate } from "react-router-dom";

const Transcription = () => {
  const navigate = useNavigate();
  const [callStatus] = useState<"connecting" | "active" | "ended">("active");

  const transcriptMessages = [
    {
      speaker: "ai",
      time: "00:00",
      text: "Hello! This is the AI Sales Agent from your demo. How are you doing today?",
    },
    {
      speaker: "user",
      time: "00:05",
      text: "Hi! I'm doing well, thanks for asking.",
    },
    {
      speaker: "ai",
      time: "00:08",
      text: "Great! I'm calling to tell you about our AI-powered sales automation platform. We help businesses like yours automate lead outreach through WhatsApp and voice calls. Are you currently using any automation tools for your sales process?",
    },
    {
      speaker: "user",
      time: "00:22",
      text: "We're mostly doing manual outreach right now. It's quite time-consuming.",
    },
    {
      speaker: "ai",
      time: "00:28",
      text: "I completely understand. That's exactly the problem we solve. Our platform can handle thousands of personalized WhatsApp messages and voice calls automatically, while maintaining natural conversations just like this one. Would you like me to explain how it works?",
    },
    {
      speaker: "user",
      time: "00:42",
      text: "Yes, please. That sounds interesting.",
    },
    {
      speaker: "ai",
      time: "00:45",
      text: "Perfect! You simply upload your lead list as a CSV file, add your product documents, and our AI takes care of the rest. It sends personalized messages, follows up intelligently, and even makes voice calls like this one. The best part? Hot leads are automatically routed to your human team for closing. Would you like to schedule a detailed demo with one of our specialists?",
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <div className="container max-w-4xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="mb-6">
          <Button variant="outline" onClick={() => navigate("/whatsapp-demo")}>
            ← Back to Demo
          </Button>
        </div>

        {/* Call Status Card */}
        <Card className="mb-6">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Phone className={`w-5 h-5 ${callStatus === "active" ? "text-success animate-pulse" : "text-muted-foreground"}`} />
                Voice Call Transcription
              </CardTitle>
              <div className="flex items-center gap-2 text-sm">
                <Clock className="w-4 h-4" />
                <span className="font-mono">00:58</span>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              <div className={`px-3 py-1 rounded-full text-sm font-medium ${
                callStatus === "active" 
                  ? "bg-success/20 text-success" 
                  : "bg-muted text-muted-foreground"
              }`}>
                {callStatus === "active" ? "● Call in Progress" : "Call Ended"}
              </div>
              <p className="text-sm text-muted-foreground">
                AI Sales Agent demonstrating conversation capabilities
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Transcript */}
        <Card>
          <CardHeader>
            <CardTitle>Live Transcript</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {transcriptMessages.map((message, index) => (
                <div
                  key={index}
                  className={`flex gap-3 ${message.speaker === "user" ? "flex-row-reverse" : ""}`}
                >
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                    message.speaker === "ai" 
                      ? "bg-primary/20 text-primary" 
                      : "bg-accent/20 text-accent"
                  }`}>
                    {message.speaker === "ai" ? (
                      <Bot className="w-5 h-5" />
                    ) : (
                      <User className="w-5 h-5" />
                    )}
                  </div>
                  <div className={`flex-1 ${message.speaker === "user" ? "text-right" : ""}`}>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-medium">
                        {message.speaker === "ai" ? "AI Agent" : "You"}
                      </span>
                      <span className="text-xs text-muted-foreground font-mono">
                        {message.time}
                      </span>
                    </div>
                    <div className={`inline-block p-3 rounded-lg ${
                      message.speaker === "ai" 
                        ? "bg-muted" 
                        : "bg-primary/10"
                    }`}>
                      <p className="text-sm">{message.text}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 p-4 bg-muted rounded-lg">
              <p className="text-sm text-muted-foreground text-center">
                This is a demo transcription showing how our AI Voice Agent handles real conversations. 
                The actual call would continue with personalized questions based on your business needs.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Action Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Call Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Duration:</span>
                <span className="font-medium">0:58</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Lead Interest:</span>
                <span className="font-medium text-success">High</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Next Action:</span>
                <span className="font-medium">Schedule detailed demo</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Key Topics Discussed</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                <span className="px-3 py-1 bg-primary/20 text-primary text-xs rounded-full">
                  Sales Automation
                </span>
                <span className="px-3 py-1 bg-primary/20 text-primary text-xs rounded-full">
                  WhatsApp Messaging
                </span>
                <span className="px-3 py-1 bg-primary/20 text-primary text-xs rounded-full">
                  Voice AI
                </span>
                <span className="px-3 py-1 bg-primary/20 text-primary text-xs rounded-full">
                  Lead Routing
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Transcription;
