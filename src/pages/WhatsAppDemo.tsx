import { useLocation, useNavigate } from "react-router-dom";
import { WhatsAppChat } from "@/components/WhatsAppChat";

const WhatsAppDemo = () => {
  const location = useLocation();
  const navigate = useNavigate();
  
  // / Extract data from location state
  const userName = location.state?.userName || "Guest";
  const companyName = location.state?.companyName || "Your Company";  // NEW


  return (
    <div className="min-h-screen bg-background">
      <div className="container max-w-4xl mx-auto px-6 py-8">
        <WhatsAppChat userName={userName} companyName={companyName} onBack={() => navigate("/trial")} />
      </div>
    </div>
  );
};

export default WhatsAppDemo;
