import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Star, CheckCircle } from "lucide-react";
import { localStorageUtils } from "@/lib/storage";
import { getTranslation } from "@/lib/translations";

export default function Reflection() {
  const [habits, setHabits] = useState<string[]>([]);
  const [language, setLanguage] = useState("english");
  const [, setLocation] = useLocation();

  useEffect(() => {
    const userData = localStorageUtils.getUserData();
    if (userData?.habits) {
      setHabits(userData.habits);
      setLanguage(userData.language || "english");
    } else {
      setLocation("/welcome");
    }
  }, [setLocation]);

  const handleContinue = () => {
    setLocation("/religion");
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 relative">
      <div className="relative z-10 w-full max-w-2xl">
        <Card className="glass-effect border-0">
          <CardContent className="p-8">
            <div className="text-center mb-8">
              <Star className="h-16 w-16 text-primary mb-4 mx-auto animate-float" />
              <h2 className="font-orbitron text-3xl font-bold mb-4 text-primary">
                Mission Reflection
              </h2>
              <p className="text-xl text-gray-300 mb-6">
                Great! You've selected your habits to work on. Let's continue your journey.
              </p>
            </div>

            <div className="space-y-6">
              <div className="text-left">
                <h3 className="font-orbitron text-xl font-bold mb-4 text-white flex items-center">
                  <CheckCircle className="text-green-400 mr-2" />
                  Your Selected {getTranslation("habits", language)}
                </h3>
                <div className="space-y-3">
                  {habits.map((habit, index) => (
                    <div key={index} className="bg-gradient-to-r from-purple-900/20 to-primary/20 rounded-lg p-4 border border-purple-500/30">
                      <div className="flex items-center gap-3">
                        <div className="w-6 h-6 bg-primary rounded-full flex items-center justify-center text-white font-bold text-sm">
                          {index + 1}
                        </div>
                        <span className="text-white font-medium">{habit}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-gradient-to-r from-primary/10 to-purple-500/10 rounded-lg p-6 border border-primary/30">
                <h4 className="font-orbitron text-lg font-bold text-primary mb-2">
                  Ready for Your Journey
                </h4>
                <p className="text-gray-300 text-sm">
                  You've selected {habits.length} habit{habits.length > 1 ? 's' : ''} to work on. 
                  Next, we'll explore your spiritual practices and then move on to your fitness goals.
                </p>
              </div>
            </div>

            <div className="text-center mt-8">
              <Button
                onClick={handleContinue}
                className="bg-gradient-to-r from-primary to-purple-500 hover:from-purple-500 hover:to-primary rocket-btn font-orbitron font-bold text-lg shadow-lg hover:shadow-primary/50 transition-all duration-300 px-8 py-3"
              >
                {getTranslation("continue", language)}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}