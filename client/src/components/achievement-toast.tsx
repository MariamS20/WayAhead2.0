import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Trophy, Star, Target, Zap } from "lucide-react";
import { triggerCelebration } from "@/components/ui/confetti";

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: "trophy" | "star" | "target" | "zap";
  type: "habit" | "workout" | "streak" | "milestone";
}

interface AchievementToastProps {
  achievement: Achievement | null;
  onDismiss: () => void;
}

const icons = {
  trophy: Trophy,
  star: Star,
  target: Target,
  zap: Zap
};

export function AchievementToast({ achievement, onDismiss }: AchievementToastProps) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (achievement) {
      setIsVisible(true);
      triggerCelebration();
      
      // Auto dismiss after 5 seconds
      const timer = setTimeout(() => {
        setIsVisible(false);
        setTimeout(onDismiss, 300); // Wait for animation
      }, 5000);

      return () => clearTimeout(timer);
    }
  }, [achievement, onDismiss]);

  if (!achievement) return null;

  const Icon = icons[achievement.icon];

  return (
    <div className={`fixed top-20 left-1/2 transform -translate-x-1/2 z-50 transition-all duration-300 ${
      isVisible ? "translate-y-0 opacity-100" : "-translate-y-full opacity-0"
    }`}>
      <Card className="p-4 bg-gradient-to-r from-yellow-400 to-orange-500 text-white shadow-xl border-0 max-w-sm">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-white/20 rounded-full">
            <Icon className="h-6 w-6" />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-lg">Achievement Unlocked!</h3>
              <Badge variant="secondary" className="bg-white/20 text-white border-white/30">
                {achievement.type}
              </Badge>
            </div>
            <p className="font-semibold">{achievement.title}</p>
            <p className="text-sm opacity-90">{achievement.description}</p>
          </div>
        </div>
      </Card>
    </div>
  );
}

// Achievement system logic
export const checkForAchievements = (userData: any): Achievement | null => {
  const habits = userData.habits || [];
  const completedWorkouts = userData.completedWorkouts || 0;
  const journalEntries = userData.journalEntries || [];
  
  // Check for streaks
  const habitStreak = calculateHabitStreak(userData);
  if (habitStreak === 7 && !userData.achievements?.includes("week_streak")) {
    return {
      id: "week_streak",
      title: "Week Warrior",
      description: "Completed habits for 7 days straight!",
      icon: "trophy",
      type: "streak"
    };
  }

  // Check for workout milestones
  if (completedWorkouts === 10 && !userData.achievements?.includes("workout_10")) {
    return {
      id: "workout_10",
      title: "Fitness Explorer",
      description: "Completed 10 workouts!",
      icon: "zap",
      type: "workout"
    };
  }

  // Check for journal consistency
  if (journalEntries.length >= 5 && !userData.achievements?.includes("journaler")) {
    return {
      id: "journaler",
      title: "Thoughtful Writer",
      description: "Made 5 journal entries!",
      icon: "star",
      type: "milestone"
    };
  }

  return null;
};

const calculateHabitStreak = (userData: any): number => {
  // Simple streak calculation - in real app this would be more sophisticated
  return userData.habitStreak || 0;
};

export const updateAchievements = (userData: any, newAchievement: Achievement) => {
  const achievements = userData.achievements || [];
  return {
    ...userData,
    achievements: [...achievements, newAchievement.id]
  };
};