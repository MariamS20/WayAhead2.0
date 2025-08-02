import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Smile, Frown, Heart, Star } from "lucide-react";
import { localStorageUtils } from "@/lib/storage";
import { MoodEntry } from "@/types";

export default function Mood() {
  const [selectedMood, setSelectedMood] = useState<"happy" | "sad" | "">("");
  const [moodEntries, setMoodEntries] = useState<MoodEntry[]>([]);
  const [showMessage, setShowMessage] = useState(false);
  const [showPlan, setShowPlan] = useState(false);
  const [generatedPlan, setGeneratedPlan] = useState<string[]>([]);

  useEffect(() => {
    const userData = localStorageUtils.getUserData();
    if (userData?.moodEntries) {
      setMoodEntries(userData.moodEntries);
    }
  }, []);

  const handleMoodSelection = (mood: "happy" | "sad") => {
    setSelectedMood(mood);
    setShowMessage(true);

    const entry: MoodEntry = {
      id: Date.now().toString(),
      date: new Date().toLocaleDateString(),
      mood,
      createdAt: new Date().toISOString(),
    };

    const updatedEntries = [entry, ...moodEntries];
    setMoodEntries(updatedEntries);
    localStorageUtils.updateUserData({ moodEntries: updatedEntries });

    // Update streak data
    updateStreakData(mood);
  };

  const updateStreakData = (mood: string) => {
    const today = new Date().toDateString();
    const savedStreak = localStorage.getItem('streakData');
    let streakData = savedStreak ? JSON.parse(savedStreak) : [];

    const todayIndex = streakData.findIndex((day: any) => day.date === today);
    if (todayIndex >= 0) {
      streakData[todayIndex].mood = mood;
    } else {
      streakData.push({
        date: today,
        workoutCompleted: false,
        mood: mood,
        habits: [],
        studyTime: 0
      });
    }

    localStorage.setItem('streakData', JSON.stringify(streakData));
  };

  const resetMood = () => {
    setSelectedMood("");
    setShowMessage(false);
    setShowPlan(false);
    setGeneratedPlan([]);
  };

  const getMoodMessage = () => {
    if (selectedMood === "happy") {
      return "Keep smiling, great things are coming your way!";
    } else if (selectedMood === "sad") {
      return "It's okay, bad days are a part of life.";
    }
    return "";
  };

  const generateMomentumPlan = () => {
    let plan: string[] = [];
    
    if (selectedMood === "happy") {
      plan = [
        "🎯 Set a new personal goal for this week",
        "💪 Do a 15-minute workout to channel your energy",
        "📝 Journal about what made you happy today",
        "🤝 Share your positivity - reach out to a friend",
        "🧠 Learn something new for 20 minutes",
        "🎨 Try a creative activity or hobby",
        "🌟 Plan something exciting for tomorrow"
      ];
    } else if (selectedMood === "sad") {
      plan = [
        "🌸 Take 5 deep breaths and practice mindfulness",
        "🚶‍♀️ Go for a gentle 10-minute walk outside",
        "💧 Drink a glass of water and have a healthy snack",
        "📖 Read a few pages of an uplifting book",
        "🎵 Listen to your favorite calming music",
        "🛁 Take care of yourself - shower, brush teeth, tidy up",
        "📱 Call someone you trust and talk about your feelings",
        "✍️ Write down 3 things you're grateful for today"
      ];
    }
    
    setGeneratedPlan(plan);
    setShowPlan(true);
  };

  const getMoodStats = () => {
    const recentEntries = moodEntries.slice(0, 7);
    const happyCount = recentEntries.filter(entry => entry.mood === "happy").length;
    const sadCount = recentEntries.filter(entry => entry.mood === "sad").length;
    return { happyCount, sadCount, total: recentEntries.length };
  };

  const stats = getMoodStats();

  return (
    <div className="min-h-screen px-4 py-8 relative">
      <div className="relative z-10 max-w-2xl mx-auto">
        <Card className="glass-effect border-0">
          <CardContent className="p-8">
            <div className="text-center mb-8">
              <Smile className="h-16 w-16 text-primary mb-4 mx-auto animate-float" />
              <h2 className="font-orbitron text-3xl font-bold mb-4 text-primary">
                Mood Tracker
              </h2>
              <p className="text-xl text-gray-300">
                How are you feeling today?
              </p>
            </div>

            {!showMessage ? (
              <div className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <button
                    onClick={() => handleMoodSelection("happy")}
                    className="p-8 rounded-xl border-2 border-gray-600 hover:border-green-400 transition-all duration-300 bg-white/5 hover:bg-green-400/10 group"
                  >
                    <Smile className="h-16 w-16 text-green-400 mb-4 mx-auto group-hover:scale-110 transition-transform duration-300" />
                    <div className="font-orbitron text-2xl font-bold text-white mb-2">Happy</div>
                    <div className="text-gray-300">Feeling good and positive</div>
                  </button>

                  <button
                    onClick={() => handleMoodSelection("sad")}
                    className="p-8 rounded-xl border-2 border-gray-600 hover:border-blue-400 transition-all duration-300 bg-white/5 hover:bg-blue-400/10 group"
                  >
                    <Frown className="h-16 w-16 text-blue-400 mb-4 mx-auto group-hover:scale-110 transition-transform duration-300" />
                    <div className="font-orbitron text-2xl font-bold text-white mb-2">Sad</div>
                    <div className="text-gray-300">Feeling down or upset</div>
                  </button>
                </div>
              </div>
            ) : (
              <div className="text-center space-y-6">
                {!showPlan ? (
                  <>
                    <div className={`p-6 rounded-xl ${selectedMood === "happy" ? "bg-green-400/10 border-2 border-green-400" : "bg-blue-400/10 border-2 border-blue-400"}`}>
                      {selectedMood === "happy" ? (
                        <div className="space-y-4">
                          <Star className="h-12 w-12 text-yellow-400 mx-auto animate-pulse" />
                          <div className="font-orbitron text-xl font-bold text-green-400">
                            {getMoodMessage()}
                          </div>
                          <div className="text-gray-300">
                            Your positive energy is inspiring! Keep spreading those good vibes.
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          <Heart className="h-12 w-12 text-pink-400 mx-auto animate-pulse" />
                          <div className="font-orbitron text-xl font-bold text-blue-400">
                            {getMoodMessage()}
                          </div>
                          <div className="text-gray-300">
                            Remember, you're stronger than you know. Tomorrow is a new day.
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="flex gap-3 justify-center">
                      <Button
                        onClick={generateMomentumPlan}
                        className={`${selectedMood === "happy" 
                          ? "bg-gradient-to-r from-green-500 to-yellow-500 hover:from-yellow-500 hover:to-green-500" 
                          : "bg-gradient-to-r from-blue-500 to-purple-500 hover:from-purple-500 hover:to-blue-500"
                        } shadow-lg`}
                      >
                        Generate Momentum Plan
                      </Button>
                      <Button
                        onClick={resetMood}
                        variant="outline"
                        className="border-gray-600 hover:border-gray-400"
                      >
                        Track Another Day
                      </Button>
                    </div>
                  </>
                ) : (
                  <div className="space-y-6">
                    <div className={`p-6 rounded-xl ${selectedMood === "happy" ? "bg-green-400/10 border-2 border-green-400" : "bg-blue-400/10 border-2 border-blue-400"}`}>
                      <div className="space-y-4">
                        <div className="font-orbitron text-xl font-bold text-white mb-4">
                          Your Personalized Momentum Plan
                        </div>
                        <div className="text-left space-y-3">
                          {generatedPlan.map((step, index) => (
                            <div key={index} className="flex items-start gap-3 p-3 bg-white/5 rounded-lg border border-white/10">
                              <div className={`text-sm font-bold ${selectedMood === "happy" ? "text-green-400" : "text-blue-400"} mt-1`}>
                                {index + 1}
                              </div>
                              <div className="text-gray-300 text-sm flex-1">{step}</div>
                            </div>
                          ))}
                        </div>
                        <div className="text-center mt-6">
                          <div className={`text-sm ${selectedMood === "happy" ? "text-green-300" : "text-blue-300"}`}>
                            {selectedMood === "happy" 
                              ? "Use your positive energy to build even more momentum!" 
                              : "Small steps lead to big changes. You've got this! 💪"
                            }
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-3 justify-center">
                      <Button
                        onClick={() => setShowPlan(false)}
                        variant="outline"
                        className="border-gray-600 hover:border-gray-400"
                      >
                        Back
                      </Button>
                      <Button
                        onClick={resetMood}
                        className="bg-gradient-to-r from-primary to-pink-500 hover:from-pink-500 hover:to-primary shadow-lg"
                      >
                        Track Another Day
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Mood Statistics */}
            {stats.total > 0 && (
              <div className="mt-8 p-6 bg-white/5 rounded-xl border border-white/10">
                <h3 className="font-orbitron text-lg font-bold text-white mb-4 text-center">
                  Your Mood Journey (Last 7 Days)
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-orbitron font-bold text-green-400">
                      {stats.happyCount}
                    </div>
                    <div className="text-sm text-gray-400">Happy Days</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-orbitron font-bold text-blue-400">
                      {stats.sadCount}
                    </div>
                    <div className="text-sm text-gray-400">Sad Days</div>
                  </div>
                </div>
              </div>
            )}

            {/* Recent Entries */}
            {moodEntries.length > 0 && (
              <div className="mt-6 space-y-2">
                <h4 className="font-orbitron text-md font-bold text-gray-300 text-center">
                  Recent Moods
                </h4>
                <div className="flex flex-wrap gap-2 justify-center">
                  {moodEntries.slice(0, 10).map((entry) => (
                    <div
                      key={entry.id}
                      className={`px-3 py-1 rounded-full text-xs ${
                        entry.mood === "happy"
                          ? "bg-green-400/20 text-green-400"
                          : "bg-blue-400/20 text-blue-400"
                      }`}
                    >
                      {entry.mood === "happy" ? "😊" : "😢"} {entry.date}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}