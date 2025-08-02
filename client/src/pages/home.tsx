import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar, Target, BookOpen, Dumbbell, CheckCircle, X } from "lucide-react";
import { localStorageUtils } from "@/lib/storage";

interface StreakData {
  date: string;
  workoutCompleted: boolean;
  mood: string;
  habits: string[];
  studyTime: number;
}

export default function Home() {
  const [userData, setUserData] = useState<any>(null);
  const [streakData, setStreakData] = useState<StreakData[]>([]);
  const [showContinueStep, setShowContinueStep] = useState(false);
  const [currentStep, setCurrentStep] = useState("");

  useEffect(() => {
    const data = localStorageUtils.getUserData();
    setUserData(data);
    loadStreakData();
  }, []);

  const loadStreakData = () => {
    const saved = localStorage.getItem('streakData');
    if (saved) {
      setStreakData(JSON.parse(saved));
    }
  };

  const quickActions = [
    {
      title: "Calendar",
      description: "View and manage your schedule",
      icon: Calendar,
      path: "/meetings",
      color: "from-blue-500 to-blue-600",
      stat: "Today's meetings"
    }
  ];

  const handleQuickAction = (path: string, title: string) => {
    setCurrentStep(title);
    setShowContinueStep(true);
  };

  const continueToNext = () => {
    window.location.href = currentStep === "Calendar" ? "/meetings" : "/";
    setShowContinueStep(false);
  };

  const getTodaysStreak = () => {
    const today = new Date().toDateString();
    return streakData.find(day => day.date === today) || {
      date: today,
      workoutCompleted: false,
      mood: "Not set",
      habits: [],
      studyTime: 0
    };
  };

  const getStreakCount = () => {
    let count = 0;
    const today = new Date();

    for (let i = 0; i < streakData.length; i++) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dayData = streakData.find(d => d.date === date.toDateString());

      if (dayData && dayData.workoutCompleted && dayData.mood !== "Not set" && dayData.habits.length > 0) {
        count++;
      } else {
        break;
      }
    }

    return count;
  };

  const todaysData = getTodaysStreak();
  const streakCount = getStreakCount();

  return (
    <div className="min-h-screen p-4 md:p-6">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="text-center space-y-4">
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-2">
            Welcome to WayAhead
          </h1>
          <p className="text-lg md:text-xl text-gray-300 max-w-2xl mx-auto">
            Your personal development companion for habits, wellness, and growth
          </p>
        </div>

        {showContinueStep && (
          <Card className="bg-white/10 backdrop-blur-sm border-white/20">
            <CardContent className="p-6 text-center">
              <h3 className="text-xl font-semibold text-white mb-4">
                Ready to continue to {currentStep}?
              </h3>
              <div className="flex justify-center gap-4">
                <Button onClick={continueToNext} className="bg-green-600 hover:bg-green-700">
                  Yes, Continue
                </Button>
                <Button 
                  onClick={() => setShowContinueStep(false)} 
                  variant="outline"
                  className="border-white/20 text-white hover:bg-white/10"
                >
                  Not Now
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Streak Counter */}
        <Card className="bg-white/10 backdrop-blur-sm border-white/20">
          <CardContent className="p-6">
            <div className="text-center mb-6">
              <h2 className="text-2xl font-bold text-white mb-2">Daily Streak</h2>
              <div className="text-4xl font-bold text-gray-300 mb-4">{streakCount} days</div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                <span className="text-white font-medium">Today ({new Date().toLocaleDateString()}):</span>
                <div className="flex items-center gap-2">
                  {todaysData.workoutCompleted ? (
                    <CheckCircle className="h-5 w-5 text-green-400" />
                  ) : (
                    <X className="h-5 w-5 text-red-400" />
                  )}
                  <span className="text-white">
                    {todaysData.workoutCompleted ? "Workout Completed" : "Workout Not Completed"}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                <span className="text-white font-medium">Mood:</span>
                <span className="text-white">{todaysData.mood}</span>
              </div>

              <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                <span className="text-white font-medium">Habits:</span>
                <span className="text-white">
                  {todaysData.habits.length > 0 ? todaysData.habits.join(", ") : "None tracked"}
                </span>
              </div>

              <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                <span className="text-white font-medium">Studied for:</span>
                <span className="text-white">{Math.floor(todaysData.studyTime / 60)} minutes</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 gap-6">
          {quickActions.map((action, index) => (
            <Card
              key={index}
              className="group hover:scale-105 transition-all duration-300 bg-gradient-to-br from-gray-900/50 to-gray-800/30 border-gray-700/50 backdrop-blur-sm cursor-pointer"
              onClick={() => handleQuickAction(action.path, action.title)}
            >
              <CardContent className="p-6 text-center">
                <div className={`bg-gradient-to-r ${action.color} p-3 rounded-full w-fit mx-auto mb-4`}>
                  <action.icon className="h-8 w-8 text-white" />
                </div>
                <h3 className="text-xl font-semibold text-white mb-2">{action.title}</h3>
                <p className="text-gray-300 mb-2">{action.description}</p>
                <div className="text-sm text-primary font-medium">{action.stat}</div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Developers Credit */}
        <div className="text-center mt-12 pt-8 border-t border-white/20">
          <p className="text-white/70 text-sm">
            App developers: <span className="font-semibold text-white">Mariam Shoaib</span> and <span className="font-semibold text-white">Duyen Le</span>
          </p>
        </div>
      </div>
    </div>
  );
}