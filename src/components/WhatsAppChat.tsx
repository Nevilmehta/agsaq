import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowLeft, Send, Phone, Video, MoreVertical, Loader2, Trash2 } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { VoiceAISection } from "./VoiceAISection";
import { toast } from "sonner";
import { initWhatsAppChat, sendWhatsAppMessage, clearWhatsAppChat } from "@/lib/api";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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

interface Message {
  id: number;
  message_text: string;
  sender_type: "user" | "bot";
  sender_name?: string;
  sent_at: string;
}

interface WhatsAppChatProps {
  userName: string;
  companyName?: string;
  onBack: () => void;
}

export const WhatsAppChat = ({ userName, companyName, onBack }: WhatsAppChatProps) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [chatId, setChatId] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [showClearDialog, setShowClearDialog] = useState(false);
  const [isClearing, setIsClearing] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const hasInitialized = useRef(false);

  // Initialize chat on component mount
  useEffect(() => {
    initializeChat();
  }, []);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const initializeChat = async () => {
    setIsLoading(true);
    try {
      const response = await initWhatsAppChat();
      
      if (response.success) {
        setChatId(response.chat.id);
        setMessages(response.messages || []);
        console.log('✅ Chat initialized:', response.chat.id);

        // Automatically send "Hello" from user side if chat is new
        if (!hasInitialized.current && (!response.messages || response.messages.length === 0)) {
          hasInitialized.current = true;
          setTimeout(() => {
            sendInitialHello(response.chat.id);
          }, 500);
        }
      } else {
        toast.error("Failed to initialize chat");
      }
    } catch (error) {
      console.error("Error initializing chat:", error);
      toast.error("Could not connect to chat service");
    } finally {
      setIsLoading(false);
    }
  };

  const sendInitialHello = async (chatId: number) => {
    try {
      const response = await sendWhatsAppMessage(chatId, "Hello", 'user', userName);
      
      if (response.success) {
        if (response.chatMessage) {
          setMessages(prev => [...prev, response.chatMessage]);
        }
        
        if (response.botResponse) {
          setMessages(prev => [...prev, response.botResponse]);
        }
      }
    } catch (error) {
      console.error("Error sending initial hello:", error);
    }
  };

  const handleSend = async () => {
    if (!inputValue.trim() || !chatId || isSending) return;

    const userMessage = inputValue.trim();
    setInputValue("");
    setIsSending(true);

    const tempUserMessage = {
      id: Date.now(),
      message_text: userMessage,
      sender_type: 'user' as const,
      sender_name: userName,
      sent_at: new Date().toISOString()
    };

    setMessages(prev => [...prev, tempUserMessage]);

    console.log('🚀 Sending message:', userMessage);

    try {
      const response = await sendWhatsAppMessage(chatId, userMessage, 'user', userName);
      
      console.log('📥 Response:', response);
      
      if (response.success) {
        if (response.chatMessage) {
          setMessages(prev => 
            prev.map(msg => 
              msg.id === tempUserMessage.id ? response.chatMessage : msg
            )
          );
        }
        
        if (response.botResponse) {
          console.log('🤖 Adding AI bot response to UI:', response.botResponse);
          setMessages(prev => [...prev, response.botResponse]);
        }
        
        setIsSending(false);
      } else {
        setMessages(prev => prev.filter(msg => msg.id !== tempUserMessage.id));
        toast.error(response.message || "Failed to send message");
        setInputValue(userMessage);
        setIsSending(false);
      }
    } catch (error) {
      console.error("❌ Error sending message:", error);
      setMessages(prev => prev.filter(msg => msg.id !== tempUserMessage.id));
      toast.error("Could not send message");
      setInputValue(userMessage);
      setIsSending(false);
    }
  };

  // Clear chat function - clears BOTH UI and database
  const handleClearChat = async () => {
    if (!chatId) {
      toast.error("No active chat to clear");
      return;
    }

    setIsClearing(true);
    
    try {
      console.log('🗑️ Clearing chat:', chatId);
      
      const response = await clearWhatsAppChat(chatId);
      
      if (response.success) {
        // Clear messages from UI
        setMessages([]);
        
        // Close dialog
        setShowClearDialog(false);
        
        // Show success message
        toast.success(`Chat cleared successfully! ${response.deletedCount} messages deleted.`);
        
        console.log(`✅ Cleared ${response.deletedCount} messages from chat ${chatId}`);
        
        // Reset initialization flag so "Hello" can be sent again
        hasInitialized.current = false;
        
        // Optionally send a new "Hello" message after clearing
        setTimeout(() => {
          sendInitialHello(chatId);
        }, 500);
      } else {
        toast.error(response.message || "Failed to clear chat");
      }
    } catch (error: any) {
      console.error("❌ Error clearing chat:", error);
      toast.error(error.message || "Could not clear chat");
    } finally {
      setIsClearing(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[600px]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-12 p-6">
      {/* Left side - WhatsApp Chat */}
      {/* ✅ FIXED: Added proper height constraints and overflow handling */}
      <div className="flex flex-col h-[600px] bg-[#e5ddd5] dark:bg-[#0b141a] rounded-lg overflow-hidden shadow-lg border border-gray-200 dark:border-gray-700">
        {/* Header */}
        <div className="bg-[#075e54] dark:bg-[#202c33] text-white p-4 flex items-center gap-3 flex-shrink-0">
          <button onClick={onBack} className="hover:opacity-80">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <Avatar className="w-10 h-10">
            <AvatarFallback className="bg-emerald-600 text-white">SA</AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <h3 className="font-semibold">Sam AI</h3>
            <p className="text-xs opacity-80">Online • AI Sales Assistant</p>
          </div>
          <div className="flex items-center gap-4">
            <button className="hover:opacity-80">
              <Video className="w-5 h-5" />
            </button>
            <button className="hover:opacity-80">
              <Phone className="w-5 h-5" />
            </button>
            
            {/* Three Dots Menu with Clear Chat */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="hover:opacity-80" disabled={isClearing}>
                  <MoreVertical className="w-5 h-5" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem 
                  onClick={() => setShowClearDialog(true)}
                  disabled={isClearing || messages.length === 0}
                  className="text-red-600 dark:text-red-400 focus:text-red-600 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Clear Chat
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Messages - ✅ FIXED: Proper overflow and height */}
        <div
          ref={scrollRef}
          className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#e5ddd5] dark:bg-[#0b141a] min-h-0"
          style={{
            backgroundImage: "url('data:image/svg+xml,%3Csvg width=\"100\" height=\"100\" xmlns=\"http://www.w3.org/2000/svg\"%3E%3Cpath d=\"M0 0h100v100H0z\" fill=\"%23e5ddd5\"/%3E%3Cpath d=\"M50 0v100M0 50h100\" stroke=\"%23d1ccc0\" stroke-width=\"0.5\" fill=\"none\"/%3E%3C/svg%3E')",
          }}
        >
          {messages.length === 0 ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-center text-gray-500 dark:text-gray-400">
                <p className="text-sm">No messages yet</p>
                <p className="text-xs mt-1">Start a conversation with Sam AI</p>
              </div>
            </div>
          ) : (
            messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.sender_type === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[75%] rounded-lg px-4 py-2 shadow-sm break-words ${
                    message.sender_type === "user"
                      ? "bg-[#dcf8c6] dark:bg-[#005c4b] text-gray-900 dark:text-white"
                      : "bg-white dark:bg-[#202c33] text-gray-900 dark:text-white"
                  }`}
                >
                  <p className="text-sm whitespace-pre-wrap">{message.message_text}</p>
                  <span className="text-xs text-gray-500 dark:text-gray-400 mt-1 block">
                    {new Date(message.sent_at).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>
              </div>
            ))
          )}
          {isSending && (
            <div className="flex justify-start">
              <div className="bg-white dark:bg-[#202c33] rounded-lg px-4 py-2 shadow-sm">
                <div className="flex gap-1">
                  <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                  <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                  <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Input - ✅ FIXED: Added flex-shrink-0 to prevent compression */}
        <div className="bg-[#f0f0f0] dark:bg-[#202c33] p-3 flex items-center gap-2 flex-shrink-0">
          <Input
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={(e) => e.key === "Enter" && handleSend()}
            placeholder="Type a message"
            disabled={isSending || isClearing}
            className="flex-1 bg-white dark:bg-[#2a3942] border-none rounded-full text-gray-900 dark:text-white placeholder:text-gray-500 dark:placeholder:text-gray-400"
          />
          <Button
            onClick={handleSend}
            size="icon"
            disabled={isSending || isClearing || !inputValue.trim()}
            className="rounded-full bg-[#075e54] hover:bg-[#064e47] dark:bg-[#00a884] dark:hover:bg-[#008069]"
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Right side - Voice AI Section */}
      <div>
        <div className="mb-4">
          <h2 className="text-2xl font-bold mb-2">Experience Our AI Voice Agent</h2>
          <p className="text-sm text-muted-foreground">
            See how our AI handles real sales conversations with natural, human-like interactions. 
            Click below to receive a demo call from our Voice AI Sales Agent.
          </p>
        </div>
        
        <VoiceAISection />

        <div className="mt-6 p-4 bg-muted rounded-lg">
          <p className="text-xs text-muted-foreground">
            <strong>Note:</strong> This demo showcases both our WhatsApp messaging (left) and Voice AI capabilities (right). 
            All your conversations are securely stored in our database for AI training and future reference.
            The AI chatbot is powered by Google Gemini and learns from your uploaded documents.
          </p>
        </div>
      </div>

      {/* Clear Chat Confirmation Dialog */}
      <AlertDialog open={showClearDialog} onOpenChange={setShowClearDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Clear Chat History?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete all {messages.length} messages from this chat. 
              This action cannot be undone. Are you sure you want to continue?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isClearing}>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleClearChat}
              disabled={isClearing}
              className="bg-red-600 hover:bg-red-700"
            >
              {isClearing ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Clearing...
                </>
              ) : (
                'Clear Chat'
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};