
import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { UserRound, Rocket, Sparkles } from "lucide-react";
import { localStorageUtils } from "@/lib/storage";

export default function Welcome() {
  const [name, setName] = useState("");
  const [, setLocation] = useLocation();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      alert("Please enter your name to continue your mission!");
      return;
    }

    localStorageUtils.saveUserData({ name: name.trim(), struggle: "discipline", habit: "" });
    setLocation("/home");
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 relative overflow-hidden">
      {/* Floating elements for visual interest */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-2 h-2 bg-primary/30 rounded-full animate-pulse"></div>
        <div className="absolute top-3/4 right-1/4 w-1 h-1 bg-accent/40 rounded-full animate-pulse" style={{ animationDelay: '1s' }}></div>
        <div className="absolute top-1/2 left-1/6 w-1.5 h-1.5 bg-primary/25 rounded-full animate-pulse" style={{ animationDelay: '2s' }}></div>
        <div className="absolute bottom-1/4 right-1/3 w-1 h-1 bg-accent/35 rounded-full animate-pulse" style={{ animationDelay: '3s' }}></div>
        <div className="absolute top-1/6 right-1/6 w-1 h-1 bg-primary/20 rounded-full animate-pulse" style={{ animationDelay: '4s' }}></div>
      </div>

      <div className="relative z-10 w-full max-w-4xl">
        <div className="text-center space-y-8">
          {/* Hero Section */}
          <div className="mb-12">
            <div className="relative mb-6">
              <h2 className="font-orbitron text-6xl font-bold mb-4 bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent animate-float">
                Welcome to WayAhead
              </h2>
              <Sparkles className="h-8 w-8 text-accent absolute -top-4 -right-8 animate-pulse hidden md:block" />
              <Rocket className="h-6 w-6 text-primary absolute -bottom-2 -left-8 animate-pulse hidden md:block" />
            </div>
            <p className="text-xl text-muted-foreground font-light">
              Your journey to stellar habits and personal growth begins here
            </p>
          </div>

          {/* Form Card */}
          <Card className="glass-effect max-w-lg mx-auto border-0 shadow-2xl">
            <CardContent className="pt-6">
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="text-center">
                  <div className="relative mb-4">
                    <UserRound className="h-16 w-16 text-primary mb-4 mx-auto animate-float" />
                    <div className="absolute inset-0 bg-primary/10 rounded-full blur-xl"></div>
                  </div>
                  <h3 className="font-orbitron text-2xl font-bold mb-2 text-foreground">
                    Mission Commander
                  </h3>
                  <p className="text-muted-foreground">
                    What should we call you on this transformative journey?
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="relative">
                    <Input
                      type="text"
                      placeholder="Enter your name..."
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="cosmic-input text-foreground placeholder-muted-foreground font-medium h-12 text-lg border-2 border-primary/30 focus:border-primary focus:ring-2 focus:ring-primary/20"
                    />
                  </div>
                  <Button
                    type="submit"
                    className="w-full bg-gradient-to-r from-primary to-accent hover:from-accent hover:to-primary font-orbitron font-bold text-lg shadow-lg hover:shadow-primary/30 transition-all duration-300 h-12 interactive-button"
                  >
                    Launch Mission 🚀
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
