
import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Clock, Star, Plus } from "lucide-react";
import { localStorageUtils } from "@/lib/storage";
import { translations, religiousPractices } from "@/lib/translations";
import { CustomReligionForm } from "@/components/custom-religion-form";

export default function Religion() {
  const [, setLocation] = useLocation();
  const [userReligion, setUserReligion] = useState<string>("");
  const [completedToday, setCompletedToday] = useState<string[]>([]);
  const [streak, setStreak] = useState(0);
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [customPractices, setCustomPractices] = useState<string[]>([]);
  const [customPractice, setCustomPractice] = useState("");

  const userData = localStorageUtils.getUserData();
  const language = userData?.language || "english";
  const t = translations;

  useEffect(() => {
    if (!userData) return;
    
    const savedReligion = userData.religion;
    const savedStreak = userData.religiousStreak || 0;
    const savedPractices = userData.customPractices || [];
    const today = new Date().toDateString();
    const lastActivity = userData.lastReligiousActivity;
    const savedCompleted = userData.completedReligiousPractices || [];

    if (savedReligion) {
      setUserReligion(savedReligion);
    }
    setStreak(savedStreak);
    setCustomPractices(savedPractices);

    // Reset completed practices if it's a new day
    if (lastActivity === today) {
      setCompletedToday(savedCompleted);
    } else {
      setCompletedToday([]);
    }
  }, []);

  const handleReligionSelect = (religion: string) => {
    setUserReligion(religion);
    localStorageUtils.updateUserData({ religion });
    
    if (religion === "other") {
      setShowCustomForm(true);
    }
  };

  const addCustomPractice = () => {
    if (customPractice.trim()) {
      const newPractices = [...customPractices, customPractice.trim()];
      setCustomPractices(newPractices);
      localStorageUtils.updateUserData({ 
        customPractices: newPractices,
        religion: "other" 
      });
      setCustomPractice("");
    }
  };

  const removeCustomPractice = (practice: string) => {
    const newPractices = customPractices.filter(p => p !== practice);
    setCustomPractices(newPractices);
    localStorageUtils.updateUserData({ customPractices: newPractices });
  };

  const handlePracticeComplete = (practiceName: string) => {
    const today = new Date().toDateString();
    const newCompleted = [...completedToday, practiceName];
    setCompletedToday(newCompleted);
    
    // Update streak if first practice of the day
    let newStreak = streak;
    if (completedToday.length === 0) {
      newStreak = streak + 1;
      setStreak(newStreak);
    }
    
    localStorageUtils.updateUserData({
      lastReligiousActivity: today,
      religiousStreak: newStreak,
      completedReligiousPractices: newCompleted
    });
  };

  const handleContinue = () => {
    setLocation("/workout-timer");
  };

  const practices = userReligion === "other" 
    ? customPractices.map(name => ({ 
        name, 
        description: "Custom practice", 
        frequency: "daily" as const, 
        duration: 15 
      }))
    : (userReligion && religiousPractices[userReligion] ? religiousPractices[userReligion] : []);

  const todayProgress = practices.length > 0 ? (completedToday.length / practices.length) * 100 : 0;

  if (!userReligion) {
    return (
      <div className="min-h-screen p-6 flex items-center justify-center">
        <Card className="w-full max-w-2xl bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-gray-200/50 dark:border-gray-700/50">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl font-bold text-gray-800 dark:text-white mb-2">
              {t.religiousQuestion[language] || "What is your religious or spiritual practice?"}
            </CardTitle>
            <p className="text-gray-600 dark:text-gray-300">
              {t.religiousSubtitle[language] || "Select your practice to get personalized spiritual reminders"}
            </p>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              {["islam", "christianity", "buddhism", "hinduism", "judaism", "none"].map((religion) => (
                <Button
                  key={religion}
                  onClick={() => handleReligionSelect(religion)}
                  variant="outline"
                  className="h-20 flex flex-col items-center justify-center gap-2 bg-white/60 dark:bg-gray-700/60 hover:bg-blue-50 dark:hover:bg-gray-600/80 border-gray-200 dark:border-gray-600 text-gray-800 dark:text-gray-200 transition-all duration-200"
                >
                  <span className="font-semibold capitalize">{religion}</span>
                </Button>
              ))}
              <Button
                onClick={() => handleReligionSelect("other")}
                variant="outline"
                className="h-20 flex flex-col items-center justify-center gap-2 bg-white/60 dark:bg-gray-700/60 hover:bg-blue-50 dark:hover:bg-gray-600/80 border-gray-200 dark:border-gray-600 text-gray-800 dark:text-gray-200 transition-all duration-200"
              >
                <Plus className="h-5 w-5" />
                <span className="font-semibold">Other</span>
              </Button>
            </div>
          </CardContent>
        </Card>
        
        {showCustomForm && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg max-w-md w-full mx-4">
              <h3 className="text-lg font-semibold mb-4 text-gray-800 dark:text-white">Add Custom Practice</h3>
              <div className="space-y-4">
                <input
                  type="text"
                  value={customPractice}
                  onChange={(e) => setCustomPractice(e.target.value)}
                  placeholder="Enter practice name"
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-800 dark:text-white"
                />
                <div className="flex gap-2">
                  <Button onClick={() => {
                    if (customPractice.trim()) {
                      const newPractices = [...customPractices, customPractice.trim()];
                      setCustomPractices(newPractices);
                      localStorageUtils.updateUserData({ 
                        customPractices: newPractices,
                        religion: "other" 
                      });
                      setCustomPractice("");
                      setShowCustomForm(false);
                    }
                  }}>
                    Add
                  </Button>
                  <Button variant="outline" onClick={() => setShowCustomForm(false)}>
                    Cancel
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-gray-200/50 dark:border-gray-700/50">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-2xl font-bold text-gray-800 dark:text-white">
                  {t.religiousProgress[language] || "Religious Progress"}
                </CardTitle>
                <p className="text-gray-600 dark:text-gray-300 mt-1">
                  Track your spiritual journey
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Star className="h-5 w-5 text-yellow-500" />
                <span className="font-bold text-lg text-gray-800 dark:text-white">{streak}</span>
                <span className="text-sm text-gray-600 dark:text-gray-300">{t.days[language] || "days"}</span>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-gray-600 dark:text-gray-300">Today's Progress</span>
                  <span className="font-medium text-gray-800 dark:text-white">
                    {completedToday.length}/{practices.length}
                  </span>
                </div>
                <Progress value={todayProgress} className="h-2" />
              </div>
            </div>
          </CardContent>
        </Card>

        {practices.length > 0 && (
          <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-gray-200/50 dark:border-gray-700/50">
            <CardHeader>
              <CardTitle className="text-xl font-bold text-gray-800 dark:text-white">
                {userReligion === "other" ? "Your Practices" : `${userReligion.charAt(0).toUpperCase() + userReligion.slice(1)} Practices`}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {practices.map((practice) => (
                  <Card key={practice.name} className="bg-white/60 dark:bg-gray-700/60 backdrop-blur-sm border border-gray-200/50 dark:border-gray-600/50 shadow-md">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between mb-3">
                        <h4 className="font-semibold text-lg text-gray-800 dark:text-white">{practice.name}</h4>
                        <Badge variant={practice.frequency === "daily" ? "default" : "secondary"}>
                          {practice.frequency}
                        </Badge>
                      </div>
                      
                      <p className="text-gray-600 dark:text-gray-300 text-sm mb-4">{practice.description}</p>
                      
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                          <Clock className="h-4 w-4" />
                          {practice.duration} min
                        </div>
                        
                        <Button
                          onClick={() => handlePracticeComplete(practice.name)}
                          disabled={completedToday.includes(practice.name)}
                          size="sm"
                          className={completedToday.includes(practice.name) 
                            ? "bg-green-500 hover:bg-green-600 text-white" 
                            : "bg-blue-500 hover:bg-blue-600 text-white"
                          }
                        >
                          {completedToday.includes(practice.name) ? "Completed" : "Complete"}
                        </Button>
                      </div>

                      {userReligion === "other" && (
                        <Button
                          onClick={() => removeCustomPractice(practice.name)}
                          variant="ghost"
                          size="sm"
                          className="w-full mt-2 text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20"
                        >
                          Remove Practice
                        </Button>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>

              {userReligion === "other" && (
                <div className="mt-6 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                  <h4 className="font-semibold text-gray-800 dark:text-white mb-3">Add New Practice</h4>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={customPractice}
                      onChange={(e) => setCustomPractice(e.target.value)}
                      placeholder="Enter practice name"
                      className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-gray-800 dark:text-white"
                      onKeyPress={(e) => e.key === 'Enter' && addCustomPractice()}
                    />
                    <Button onClick={addCustomPractice} disabled={!customPractice.trim()}>
                      Add
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        <div className="flex justify-center">
          <Button
            onClick={handleContinue}
            size="lg"
            className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3"
          >
            {t.continue[language] || "Continue"}
          </Button>
        </div>
      </div>
    </div>
  );
}
