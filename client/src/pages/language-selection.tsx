
import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Globe, Sparkles } from "lucide-react";
import { localStorageUtils } from "@/lib/storage";
import { getTranslation } from "@/lib/translations";

const languages = [
  { code: "english", name: "English", flag: "🇺🇸" },
  { code: "spanish", name: "Español", flag: "🇪🇸" },
  { code: "german", name: "Deutsch", flag: "🇩🇪" },
  { code: "mandarin", name: "中文", flag: "🇨🇳" }
];

export default function LanguageSelection() {
  const [selectedLanguage, setSelectedLanguage] = useState<string>("english");
  const [, setLocation] = useLocation();

  useEffect(() => {
    const existingData = localStorageUtils.getUserData();
    if (existingData?.language && existingData?.name) {
      setLocation("/home");
    } else if (existingData?.language) {
      setSelectedLanguage(existingData.language);
    }
  }, []);

  const handleLanguageSelect = (language: string) => {
    setSelectedLanguage(language);
  };

  const handleContinue = () => {
    const existingData = localStorageUtils.getUserData();
    if (existingData?.name) {
      localStorageUtils.updateUserData({ language: selectedLanguage as any });
      setLocation("/home");
    } else {
      localStorageUtils.updateUserData({ language: selectedLanguage as any });
      setLocation("/welcome");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 relative overflow-hidden">
      {/* Floating elements for visual interest */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-2 h-2 bg-primary/30 rounded-full animate-pulse"></div>
        <div className="absolute top-3/4 right-1/4 w-1 h-1 bg-accent/40 rounded-full animate-pulse" style={{ animationDelay: '1s' }}></div>
        <div className="absolute top-1/2 left-1/6 w-1.5 h-1.5 bg-primary/25 rounded-full animate-pulse" style={{ animationDelay: '2s' }}></div>
        <div className="absolute bottom-1/4 right-1/3 w-1 h-1 bg-accent/35 rounded-full animate-pulse" style={{ animationDelay: '3s' }}></div>
      </div>

      <div className="relative z-10 w-full max-w-2xl">
        <Card className="glass-effect border-0 shadow-2xl">
          <CardContent className="p-8">
            <div className="text-center mb-8">
              <div className="relative mb-6">
                <Globe className="h-20 w-20 text-primary mb-4 mx-auto animate-float" />
                <Sparkles className="h-6 w-6 text-accent absolute -top-2 -right-2 animate-pulse" />
              </div>
              <h1 className="font-orbitron text-5xl font-bold mb-4 bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent">
                WayAhead
              </h1>
              <p className="text-xl text-muted-foreground font-medium">
                Choose your preferred language to begin your journey
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
              {languages.map((lang) => (
                <Button
                  key={lang.code}
                  onClick={() => handleLanguageSelect(lang.code)}
                  variant={selectedLanguage === lang.code ? "default" : "outline"}
                  className={`h-16 text-lg font-medium transition-all duration-300 interactive-button ${
                    selectedLanguage === lang.code
                      ? "bg-gradient-to-r from-primary to-accent hover:from-accent hover:to-primary shadow-lg"
                      : "border-primary/30 hover:border-primary/60 hover:bg-primary/5"
                  }`}
                >
                  <span className="text-2xl mr-3">{lang.flag}</span>
                  {lang.name}
                </Button>
              ))}
            </div>

            <div className="text-center">
              <Button
                onClick={handleContinue}
                className="bg-gradient-to-r from-primary to-accent hover:from-accent hover:to-primary font-orbitron font-bold text-lg shadow-lg hover:shadow-primary/30 transition-all duration-300 px-8 py-3 interactive-button"
              >
                {getTranslation("continue", selectedLanguage)} ✨
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
