import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useEffect, useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { api, auth } from "@/lib/api";
import { User, LogOut } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";

interface HeaderProps {
  onLoginClick: () => void;
  onSignupClick: () => void;
}

interface UserData {
  id: number;
  email: string;
  name?: string;
}

export const Header = ({ onLoginClick, onSignupClick }: HeaderProps) => {
  const [user, setUser] = useState<UserData | null>(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const userData = auth.getUser();
    if (userData) {
      setUser(userData);
    }
  }, []);

  useEffect(() => {
    if (location.pathname === '/' && location.hash) {
      setTimeout(() => {
        const element = document.querySelector(location.hash);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 100);
    }
  }, [location]);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    
    try {
      await api.logout();
      setUser(null);
      toast({
        title: "Logged out",
        description: "You have been logged out successfully. See you soon! 👋",
      });
      setTimeout(() => window.location.reload(), 500);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to logout. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsLoggingOut(false);
    }
  };

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, targetId: string) => {
    e.preventDefault();
    
    if (location.pathname === '/') {
      const element = document.querySelector(targetId);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    } else {
      navigate(`/${targetId}`);
    }
  };

  const handleLogoClick = () => {
    navigate("/");
  };

  return (
    <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3 cursor-pointer hover:opacity-80 transition-opacity" onClick={handleLogoClick}>
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-primary to-accent" />
          <span className="font-bold text-lg">AGSAQ</span>
          <Badge variant="secondary" className="hidden sm:inline-flex">
            WhatsApp + Voice
          </Badge>
        </div>
        
        <nav className="hidden md:flex items-center gap-6 text-sm">
          <a 
            href="#services" 
            onClick={(e) => handleNavClick(e, '#services')}
            className="relative hover:text-primary transition-colors font-medium group"
          >
            Services
            <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary transition-all duration-300 group-hover:w-full"></span>
          </a>
          <a 
            href="#process" 
            onClick={(e) => handleNavClick(e, '#process')}
            className="relative hover:text-primary transition-colors font-medium group"
          >
            Process
            <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary transition-all duration-300 group-hover:w-full"></span>
          </a>
          <a 
            href="#pricing" 
            onClick={(e) => handleNavClick(e, '#pricing')}
            className="relative hover:text-primary transition-colors font-medium group"
          >
            Pricing
            <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary transition-all duration-300 group-hover:w-full"></span>
          </a>
          <a 
            href="#faq" 
            onClick={(e) => handleNavClick(e, '#faq')}
            className="relative hover:text-primary transition-colors font-medium group"
          >
            FAQ
            <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary transition-all duration-300 group-hover:w-full"></span>
          </a>
        </nav>
        
        <div className="flex items-center gap-3">
          <ThemeToggle />
          
          {user ? (
            <div className="flex items-center gap-3">
              <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-secondary/50">
                <User className="w-4 h-4" />
                <span className="text-sm truncate max-w-[150px]">
                  {user.name || user.email}
                </span>
              </div>
              
              <Button 
                variant="outline" 
                onClick={handleLogout}
                disabled={isLoggingOut}
                size="sm"
              >
                <LogOut className="w-4 h-4 mr-2" />
                {isLoggingOut ? "Logging out..." : "Log out"}
              </Button>
            </div>
          ) : (
            <>
              <Button variant="outline" onClick={onLoginClick} size="sm">
                Log in
              </Button>
              <Button onClick={onSignupClick} size="sm">
                Get Started
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
};