
import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Satellite, Zap, RotateCcw, Target, Plus, X } from "lucide-react";
import { HabitCalendar } from "@/components/ui/habit-calendar";
// import { HabitReminderSystem } from "@/components/habit-reminder-system"; // Temporarily disabled
import { localStorageUtils } from "@/lib/storage";
import { getTranslation } from "@/lib/translations";

export default function HabitTracker() {
  const [userName, setUserName] = useState("");
  const [selectedStruggle, setSelectedStruggle] = useState<"discipline" | "consistency" | "">("");
  const [habits, setHabits] = useState<string[]>([]);
  const [newHabit, setNewHabit] = useState("");
  const [habitCompletions, setHabitCompletions] = useState<{ [habitIndex: string]: string[] }>({});
  const [credits, setCredits] = useState(0);
  const [language, setLanguage] = useState("english");
  const [showCalendar, setShowCalendar] = useState(false);
  const [, setLocation] = useLocation();

  useEffect(() => {
    const userData = localStorageUtils.getUserData();
    if (userData?.name) {
      setUserName(userData.name);
      setLanguage(userData.language || "english");
      if (userData.habits) {
        setHabits(userData.habits);
        setShowCalendar(true);
      }
      setHabitCompletions(userData.habitCompletions || {});
      setCredits(userData.credits || 0);
      
      // Check for streak bonuses
      checkStreakBonuses(userData.habitCompletions || {}, userData.credits || 0);
    } else {
      setLocation("/welcome");
    }
  }, [setLocation]);

  const checkStreakBonuses = (completions: { [habitIndex: string]: string[] }, currentCredits: number) => {
    let newCredits = currentCredits;
    const today = new Date();
    
    Object.keys(completions).forEach(habitIndex => {
      const habitCompletions = completions[habitIndex] || [];
      let streak = 0;
      
      // Calculate current streak
      for (let i = 0; i < 30; i++) {
        const checkDate = new Date(today);
        checkDate.setDate(today.getDate() - i);
        const dateStr = checkDate.toISOString().split('T')[0];
        
        if (habitCompletions.includes(dateStr)) {
          streak++;
        } else {
          break;
        }
      }
      
      // Award credits based on streak milestones
      if (streak === 7 || streak === 14 || streak === 30) {
        const creditReward = streak === 7 ? 1 : streak === 14 ? 2 : 6;
        newCredits += creditReward;
      }
    });
    
    if (newCredits !== currentCredits) {
      setCredits(newCredits);
      localStorageUtils.updateUserData({ credits: newCredits });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedStruggle) {
      alert("Please select what you're struggling with!");
      return;
    }
    
    if (habits.length === 0) {
      alert("Please add at least one habit!");
      return;
    }

    localStorageUtils.updateUserData({
      struggle: selectedStruggle,
      habits: habits,
      habitCompletions: habitCompletions,
      credits: credits,
    });

    setShowCalendar(true);
  };

  const addHabit = () => {
    if (newHabit.trim() && habits.length < 5) {
      setHabits([...habits, newHabit.trim()]);
      setNewHabit("");
    }
  };

  const removeHabit = (index: number) => {
    setHabits(habits.filter((_, i) => i !== index));
    // Remove habit completions for this habit
    const newCompletions = { ...habitCompletions };
    delete newCompletions[index.toString()];
    // Reindex remaining habits
    const reindexedCompletions: { [key: string]: string[] } = {};
    Object.keys(newCompletions).forEach(key => {
      const habitIndex = parseInt(key);
      if (habitIndex > index) {
        reindexedCompletions[(habitIndex - 1).toString()] = newCompletions[key];
      } else {
        reindexedCompletions[key] = newCompletions[key];
      }
    });
    setHabitCompletions(reindexedCompletions);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addHabit();
    }
  };

  const selectStruggle = (struggle: "discipline" | "consistency") => {
    setSelectedStruggle(struggle);
  };

  const handleToggleHabit = (habitIndex: number, date: string) => {
    const key = habitIndex.toString();
    const currentCompletions = habitCompletions[key] || [];
    
    let newCompletions;
    if (currentCompletions.includes(date)) {
      newCompletions = currentCompletions.filter(d => d !== date);
    } else {
      newCompletions = [...currentCompletions, date];
    }
    
    const updatedCompletions = {
      ...habitCompletions,
      [key]: newCompletions
    };
    
    setHabitCompletions(updatedCompletions);
    localStorageUtils.updateUserData({
      habitCompletions: updatedCompletions
    });
    
    // Update streak data
    updateStreakDataFromHabits(updatedCompletions);
    
    // Check for new streak bonuses
    checkStreakBonuses(updatedCompletions, credits);
  };

  const updateStreakDataFromHabits = (completions: { [habitIndex: string]: string[] }) => {
    const today = new Date().toDateString();
    const savedStreak = localStorage.getItem('streakData');
    let streakData = savedStreak ? JSON.parse(savedStreak) : [];

    const todayIndex = streakData.findIndex((day: any) => day.date === today);
    const todayHabits = Object.keys(completions).filter(key => 
      completions[key].includes(new Date().toISOString().split('T')[0])
    ).map(key => habits[parseInt(key)]);

    if (todayIndex >= 0) {
      streakData[todayIndex].habits = todayHabits;
    } else {
      streakData.push({
        date: today,
        workoutCompleted: false,
        mood: "Not set",
        habits: todayHabits,
        studyTime: 0
      });
    }

    localStorage.setItem('streakData', JSON.stringify(streakData));
  };

  const handleContinue = () => {
    localStorageUtils.updateUserData({
      habits: habits,
      habitCompletions: habitCompletions,
      credits: credits,
    });
    setLocation("/reflection");
  };

  if (showCalendar && habits.length > 0) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 relative">
        <div className="relative z-10 w-full max-w-4xl">
          <Card className="glass-effect border-0">
            <CardContent className="p-8">
              <div className="text-center mb-8">
                <h2 className="font-orbitron text-3xl font-bold mb-4 text-primary">
                  Track Your Progress, {userName}!
                </h2>
                <p className="text-xl text-gray-300">
                  Mark your daily habits and earn credits for consistency.
                </p>
              </div>

              <div className="space-y-6">
                <HabitCalendar
                  habits={habits}
                  habitCompletions={habitCompletions}
                  onToggleHabit={handleToggleHabit}
                  credits={credits}
                />

                {/* <HabitReminderSystem /> */}

                <div className="text-center">
                  <Button
                    onClick={handleContinue}
                    className="bg-black dark:bg-white text-white dark:text-black hover:bg-gray-800 dark:hover:bg-gray-200 font-bold text-lg transition-all duration-300 px-8 py-3"
                  >
                    Continue Journey
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 relative">
      <div className="relative z-10 w-full max-w-2xl">
        <Card className="glass-effect border-0">
          <CardContent className="p-8">
            <div className="text-center mb-8">
              <h2 className="font-orbitron text-3xl font-bold mb-4 text-primary">
                Welcome, {userName}!
              </h2>
              <p className="text-xl text-gray-300">
                Happy to have you here! Let's chart your course to success.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-8">
              {/* Struggle Assessment */}
              <div className="text-left">
                <h3 className="font-orbitron text-xl font-bold mb-4 text-white flex items-center">
                  <Satellite className="text-primary mr-2" />
                  What are you struggling with?
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() => selectStruggle("discipline")}
                    className={`p-4 rounded-lg border-2 transition-all duration-300 text-left ${
                      selectedStruggle === "discipline"
                        ? "border-primary bg-primary/10"
                        : "border-gray-600 hover:border-primary"
                    }`}
                  >
                    <Zap className="text-red-400 text-2xl mb-2" />
                    <div className="font-bold text-white">Discipline</div>
                    <div className="text-sm text-gray-400">
                      Staying focused and committed
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => selectStruggle("consistency")}
                    className={`p-4 rounded-lg border-2 transition-all duration-300 text-left ${
                      selectedStruggle === "consistency"
                        ? "border-primary bg-primary/10"
                        : "border-gray-600 hover:border-primary"
                    }`}
                  >
                    <RotateCcw className="text-purple-400 text-2xl mb-2" />
                    <div className="font-bold text-white">Consistency</div>
                    <div className="text-sm text-gray-400">
                      Maintaining regular habits
                    </div>
                  </button>
                </div>
              </div>

              {/* Habit Input */}
              <div className="text-left">
                <h3 className="font-orbitron text-xl font-bold mb-4 text-white flex items-center">
                  <Target className="text-primary mr-2" />
                  {getTranslation("habits", language)} (Max 5)
                </h3>
                
                {habits.length > 0 && (
                  <div className="mb-4 space-y-2">
                    {habits.map((habit, index) => (
                      <div key={index} className="flex items-center justify-between bg-purple-900/20 rounded-lg p-3">
                        <span className="text-white">{habit}</span>
                        <Button
                          type="button"
                          onClick={() => removeHabit(index)}
                          size="sm"
                          variant="ghost"
                          className="text-red-400 hover:text-red-300"
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
                
                {habits.length < 5 && (
                  <div className="flex gap-2">
                    <Input
                      type="text"
                      placeholder="e.g., Read for 30 minutes daily, Exercise 3 times a week..."
                      value={newHabit}
                      onChange={(e) => setNewHabit(e.target.value)}
                      onKeyPress={handleKeyPress}
                      className="cosmic-input text-white placeholder-gray-400"
                    />
                    <Button
                      type="button"
                      onClick={addHabit}
                      className="bg-primary hover:bg-primary/80 px-4"
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                )}
                
                <div className="text-right mt-2">
                  <Badge variant="outline" className="text-gray-400">
                    {habits.length}/5 habits
                  </Badge>
                </div>
              </div>

              <div className="text-center">
                <Button
                  type="submit"
                  className="bg-gradient-to-r from-primary to-purple-500 hover:from-purple-500 hover:to-primary rocket-btn font-orbitron font-bold text-lg shadow-lg hover:shadow-primary/50 transition-all duration-300 px-8 py-3"
                >
                  Set Course
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
