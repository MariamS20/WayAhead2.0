
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dumbbell, Target, Clock, Zap, CheckCircle, Circle } from "lucide-react";
import { WorkoutDay, Exercise } from "@/types";

interface WorkoutPlannerProps {
  goal: "weight_loss" | "strength" | null;
  equipment: boolean | null;
  workoutPlan: WorkoutDay[];
  workoutCompletions: { [dayIndex: string]: boolean };
  onSelectGoal: (goal: "weight_loss" | "strength") => void;
  onSelectEquipment: (hasEquipment: boolean) => void;
  onToggleWorkoutDay: (dayIndex: number) => void;
  onGeneratePlan: () => void;
}

export function WorkoutPlanner({
  goal,
  equipment,
  workoutPlan,
  workoutCompletions,
  onSelectGoal,
  onSelectEquipment,
  onToggleWorkoutDay,
  onGeneratePlan
}: WorkoutPlannerProps) {
  const [currentWeek, setCurrentWeek] = useState(0);

  const currentWeekPlan = workoutPlan.slice(currentWeek * 7, (currentWeek + 1) * 7);

  if (!goal) {
    return (
      <Card className="glass-effect border-purple-500/30">
        <CardHeader>
          <CardTitle className="text-primary flex items-center gap-2">
            <Target className="h-5 w-5" />
            Workout Goal
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-gray-300">What's your primary fitness goal?</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Button
              onClick={() => onSelectGoal("weight_loss")}
              className="h-24 flex flex-col items-center justify-center bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600"
            >
              <Zap className="h-6 w-6 mb-2" />
              <span className="font-bold">Weight Loss</span>
              <span className="text-xs opacity-80">Burn calories & get lean</span>
            </Button>
            <Button
              onClick={() => onSelectGoal("strength")}
              className="h-24 flex flex-col items-center justify-center bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600"
            >
              <Dumbbell className="h-6 w-6 mb-2" />
              <span className="font-bold">Strength</span>
              <span className="text-xs opacity-80">Build muscle & power</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (equipment === null) {
    return (
      <Card className="glass-effect border-purple-500/30">
        <CardHeader>
          <CardTitle className="text-primary flex items-center gap-2">
            <Dumbbell className="h-5 w-5" />
            Equipment Available?
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-gray-300">Do you have access to gym equipment or weights?</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Button
              onClick={() => onSelectEquipment(true)}
              className="h-20 flex flex-col items-center justify-center bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600"
            >
              <span className="font-bold">With Equipment</span>
              <span className="text-xs opacity-80">Gym or home equipment</span>
            </Button>
            <Button
              onClick={() => onSelectEquipment(false)}
              className="h-20 flex flex-col items-center justify-center bg-gradient-to-r from-orange-500 to-yellow-500 hover:from-orange-600 hover:to-yellow-600"
            >
              <span className="font-bold">Bodyweight Only</span>
              <span className="text-xs opacity-80">No equipment needed</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (workoutPlan.length === 0) {
    return (
      <Card className="glass-effect border-purple-500/30">
        <CardHeader>
          <CardTitle className="text-primary flex items-center gap-2">
            <Target className="h-5 w-5" />
            Ready to Generate Your Plan!
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="bg-gradient-to-r from-purple-900/20 to-primary/20 rounded-lg p-4 border border-purple-500/30">
            <h4 className="font-bold text-white mb-2">Your Selections:</h4>
            <div className="space-y-2 text-gray-300">
              <div>Goal: <Badge variant="outline">{goal === "weight_loss" ? "Weight Loss" : "Strength"}</Badge></div>
              <div>Equipment: <Badge variant="outline">{equipment ? "With Equipment" : "Bodyweight Only"}</Badge></div>
            </div>
          </div>
          <Button
            onClick={onGeneratePlan}
            className="w-full bg-gradient-to-r from-primary to-purple-500 hover:from-purple-500 hover:to-primary"
          >
            Generate 2-Week Workout Plan
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="glass-effect border-purple-500/30">
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle className="text-primary flex items-center gap-2">
            <Dumbbell className="h-5 w-5" />
            Your Workout Plan
          </CardTitle>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentWeek(0)}
              className={currentWeek === 0 ? "bg-primary" : ""}
            >
              Week 1
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentWeek(1)}
              className={currentWeek === 1 ? "bg-primary" : ""}
            >
              Week 2
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {currentWeekPlan.map((workoutDay, index) => {
          const dayIndex = currentWeek * 7 + index;
          const isCompleted = workoutCompletions[dayIndex.toString()] || false;
          
          return (
            <div key={index} className="border border-purple-500/30 rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-bold text-white flex items-center gap-2">
                  {workoutDay.day}
                </h4>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onToggleWorkoutDay(dayIndex)}
                  className={isCompleted ? "text-green-400" : "text-gray-400"}
                >
                  {isCompleted ? (
                    <CheckCircle className="h-5 w-5" />
                  ) : (
                    <Circle className="h-5 w-5" />
                  )}
                </Button>
              </div>
              
              <div className="space-y-2">
                {workoutDay.exercises.map((exercise, exerciseIndex) => (
                  <div key={exerciseIndex} className="bg-purple-900/20 rounded p-3">
                    <div className="font-medium text-white">{exercise.name}</div>
                    <div className="text-sm text-gray-300 flex gap-4">
                      {exercise.sets && <span>{exercise.sets} sets</span>}
                      {exercise.reps && <span>{exercise.reps}</span>}
                      {exercise.duration && (
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {exercise.duration}min
                        </span>
                      )}
                      {exercise.rest && <span>Rest: {exercise.rest}s</span>}
                    </div>
                    {exercise.description && (
                      <div className="text-xs text-gray-400 mt-1">{exercise.description}</div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
        

      </CardContent>
    </Card>
  );
}
