import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, Target, Flame, Star, Zap, Trophy } from "lucide-react";
import { motion } from "framer-motion";

interface InteractiveStatsProps {
  stats: {
    todos: number;
    journal: number;
    gratitude: number;
    moods: number;
    streak: number;
  };
  userData: any;
}

export function InteractiveStats({ stats, userData }: InteractiveStatsProps) {
  const [selectedStat, setSelectedStat] = useState<string | null>(null);

  const statCards = [
    {
      id: "streak",
      title: "Current Streak",
      value: stats.streak,
      icon: Flame,
      color: "text-orange-500",
      bgColor: "bg-orange-50 dark:bg-orange-950",
      description: `${stats.streak} days of consistent habit tracking!`,
      target: 30,
      unit: "days"
    },
    {
      id: "todos",
      title: "Tasks Completed",
      value: stats.todos,
      icon: Target,
      color: "text-blue-500",
      bgColor: "bg-blue-50 dark:bg-blue-950",
      description: "Keep crushing your daily goals!",
      target: 50,
      unit: "tasks"
    },
    {
      id: "journal",
      title: "Journal Entries",
      value: stats.journal,
      icon: Star,
      color: "text-purple-500",
      bgColor: "bg-purple-50 dark:bg-purple-950",
      description: "Self-reflection leads to growth.",
      target: 30,
      unit: "entries"
    },
    {
      id: "workouts",
      title: "Workouts Done",
      value: userData?.completedWorkouts || 0,
      icon: Zap,
      color: "text-green-500",
      bgColor: "bg-green-50 dark:bg-green-950",
      description: "Your fitness journey is strong!",
      target: 20,
      unit: "workouts"
    }
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {statCards.map((stat) => {
        const Icon = stat.icon;
        const progress = Math.min((stat.value / stat.target) * 100, 100);
        const isSelected = selectedStat === stat.id;

        return (
          <motion.div
            key={stat.id}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="cursor-pointer"
            onClick={() => setSelectedStat(isSelected ? null : stat.id)}
          >
            <Card className={`h-full transition-all duration-200 ${
              isSelected ? 'ring-2 ring-blue-500 shadow-lg' : 'hover:shadow-md'
            } ${stat.bgColor}`}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <Icon className={`h-5 w-5 ${stat.color}`} />
                  {stat.value >= stat.target && (
                    <Badge variant="secondary" className="text-xs">
                      <Trophy className="h-3 w-3 mr-1" />
                      Goal!
                    </Badge>
                  )}
                </div>
                
                <div className="space-y-2">
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-bold">{stat.value}</span>
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      {stat.unit}
                    </span>
                  </div>
                  
                  <h3 className="font-medium text-sm">{stat.title}</h3>
                  
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs text-gray-600 dark:text-gray-400">
                      <span>Progress</span>
                      <span>{Math.round(progress)}%</span>
                    </div>
                    <Progress value={progress} className="h-2" />
                  </div>

                  {isSelected && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="pt-2 text-xs text-gray-600 dark:text-gray-400 border-t"
                    >
                      {stat.description}
                      <div className="mt-1">
                        Target: {stat.target} {stat.unit}
                      </div>
                    </motion.div>
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        );
      })}
    </div>
  );
}