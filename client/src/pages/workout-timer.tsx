import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dumbbell, Target, CheckCircle, Play } from "lucide-react";
import { localStorageUtils } from "@/lib/storage";

interface Exercise {
  name: string;
  sets: number;
  reps: string;
  completed: boolean;
}

interface WorkoutPlan {
  date: string;
  goal: string;
  equipment: string;
  exercises: Exercise[];
  completed: boolean;
}

const workoutTemplates = {
  'weight-loss': {
    bodyweight: [
      { name: "Jumping Jacks", sets: 3, reps: "30 seconds", completed: false },
      { name: "High Knees", sets: 3, reps: "20 seconds", completed: false },
      { name: "Burpees", sets: 3, reps: "8-12", completed: false },
      { name: "Mountain Climbers", sets: 3, reps: "30 seconds", completed: false },
      { name: "Squat Jumps", sets: 3, reps: "15", completed: false }
    ],
    equipment: [
      { name: "Treadmill Running", sets: 1, reps: "20 minutes", completed: false },
      { name: "Kettlebell Swings", sets: 4, reps: "20", completed: false },
      { name: "Dumbbell Thrusters", sets: 3, reps: "12", completed: false },
      { name: "Battle Ropes", sets: 3, reps: "30 seconds", completed: false },
      { name: "Box Jumps", sets: 3, reps: "10", completed: false }
    ]
  },
  'strength': {
    bodyweight: [
      { name: "Push-ups", sets: 4, reps: "8-12", completed: false },
      { name: "Pull-ups", sets: 4, reps: "5-8", completed: false },
      { name: "Pistol Squats", sets: 3, reps: "5 each leg", completed: false },
      { name: "Pike Push-ups", sets: 3, reps: "8", completed: false },
      { name: "Single Leg Glute Bridges", sets: 3, reps: "12 each", completed: false }
    ],
    equipment: [
      { name: "Deadlifts", sets: 4, reps: "6-8", completed: false },
      { name: "Bench Press", sets: 4, reps: "6-8", completed: false },
      { name: "Squats", sets: 4, reps: "8-10", completed: false },
      { name: "Overhead Press", sets: 3, reps: "8", completed: false },
      { name: "Barbell Rows", sets: 4, reps: "8-10", completed: false }
    ]
  },
  'flexibility': {
    bodyweight: [
      { name: "Forward Fold", sets: 1, reps: "Hold 30 seconds", completed: false },
      { name: "Downward Dog", sets: 1, reps: "Hold 45 seconds", completed: false },
      { name: "Pigeon Pose", sets: 1, reps: "30 seconds each side", completed: false },
      { name: "Cat-Cow Stretch", sets: 1, reps: "10 movements", completed: false },
      { name: "Seated Spinal Twist", sets: 1, reps: "30 seconds each side", completed: false }
    ],
    equipment: [
      { name: "Foam Roll Legs", sets: 1, reps: "2 minutes", completed: false },
      { name: "Resistance Band Stretches", sets: 1, reps: "5 stretches", completed: false },
      { name: "Yoga Block Hip Flexor", sets: 1, reps: "30 seconds each", completed: false },
      { name: "Stretching Strap Hamstrings", sets: 1, reps: "30 seconds each", completed: false },
      { name: "Balance Ball Core Stretch", sets: 1, reps: "45 seconds", completed: false }
    ]
  }
};

export default function WorkoutTimer() {
  const [todaysWorkout, setTodaysWorkout] = useState<WorkoutPlan | null>(null);
  const [showGoalSelection, setShowGoalSelection] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState('');
  const [selectedEquipment, setSelectedEquipment] = useState('');

  useEffect(() => {
    checkTodaysWorkout();
  }, []);

  const checkTodaysWorkout = () => {
    const today = new Date().toDateString();
    const userData = localStorageUtils.getUserData();

    if (userData?.todaysWorkout && userData.todaysWorkout.date === today) {
      setTodaysWorkout(userData.todaysWorkout);
    } else {
      setShowGoalSelection(true);
    }
  };

  const generateWorkout = () => {
    if (!selectedGoal || !selectedEquipment) return;

    const today = new Date().toDateString();
    const template = workoutTemplates[selectedGoal as keyof typeof workoutTemplates];
    const exercises = template[selectedEquipment as keyof typeof template];

    const newWorkout: WorkoutPlan = {
      date: today,
      goal: selectedGoal,
      equipment: selectedEquipment,
      exercises: [...exercises],
      completed: false
    };

    setTodaysWorkout(newWorkout);
    localStorageUtils.updateUserData({ todaysWorkout: newWorkout });
    setShowGoalSelection(false);
  };

  const toggleExerciseComplete = (index: number) => {
    if (!todaysWorkout) return;

    const updatedWorkout = {
      ...todaysWorkout,
      exercises: todaysWorkout.exercises.map((exercise, i) =>
        i === index ? { ...exercise, completed: !exercise.completed } : exercise
      )
    };

    const allCompleted = updatedWorkout.exercises.every(ex => ex.completed);
    if (allCompleted) {
      updatedWorkout.completed = true;
      updateStreakData(true);
      alert("Congratulations! You've completed today's workout! 🎉");
    }

    setTodaysWorkout(updatedWorkout);
    localStorageUtils.updateUserData({ todaysWorkout: updatedWorkout });
  };

  const updateStreakData = (workoutCompleted: boolean) => {
    const today = new Date().toDateString();
    const savedStreak = localStorage.getItem('streakData');
    let streakData = savedStreak ? JSON.parse(savedStreak) : [];

    const todayIndex = streakData.findIndex((day: any) => day.date === today);
    if (todayIndex >= 0) {
      streakData[todayIndex].workoutCompleted = workoutCompleted;
    } else {
      streakData.push({
        date: today,
        workoutCompleted: workoutCompleted,
        mood: "Not set",
        habits: [],
        studyTime: 0
      });
    }

    localStorage.setItem('streakData', JSON.stringify(streakData));
  };

  if (showGoalSelection) {
    return (
      <div className="min-h-screen p-4 md:p-6 flex items-center justify-center">
        <Card className="w-full max-w-md bg-white/10 backdrop-blur-sm border-white/20">
          <CardHeader>
            <CardTitle className="text-white text-center">Today's Workout Goal</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <h3 className="text-white font-medium mb-3">What's your goal today?</h3>
              <div className="space-y-2">
                {Object.keys(workoutTemplates).map((goal) => (
                  <Button
                    key={goal}
                    variant={selectedGoal === goal ? "default" : "outline"}
                    className="w-full justify-start"
                    onClick={() => setSelectedGoal(goal)}
                  >
                    <Target className="h-4 w-4 mr-2" />
                    {goal.replace('-', ' ').toUpperCase()}
                  </Button>
                ))}
              </div>
            </div>

            {selectedGoal && (
              <div>
                <h3 className="text-white font-medium mb-3">Equipment available?</h3>
                <div className="space-y-2">
                  <Button
                    variant={selectedEquipment === 'bodyweight' ? "default" : "outline"}
                    className="w-full justify-start"
                    onClick={() => setSelectedEquipment('bodyweight')}
                  >
                    Bodyweight Only
                  </Button>
                  <Button
                    variant={selectedEquipment === 'equipment' ? "default" : "outline"}
                    className="w-full justify-start"
                    onClick={() => setSelectedEquipment('equipment')}
                  >
                    Gym Equipment Available
                  </Button>
                </div>
              </div>
            )}

            {selectedGoal && selectedEquipment && (
              <Button
                onClick={generateWorkout}
                className="w-full bg-green-600 hover:bg-green-700"
              >
                <Play className="h-4 w-4 mr-2" />
                Generate Today's Workout
              </Button>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!todaysWorkout) return null;

  return (
    <div className="min-h-screen p-4 md:p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-white mb-2">Today's Workout</h1>
          <p className="text-gray-300">
            Goal: {todaysWorkout.goal.replace('-', ' ').toUpperCase()} | 
            Equipment: {todaysWorkout.equipment.replace('-', ' ')}
          </p>
        </div>

        <Card className="bg-white/10 backdrop-blur-sm border-white/20">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <Dumbbell className="h-5 w-5" />
              Exercises ({todaysWorkout.exercises.filter(ex => ex.completed).length}/{todaysWorkout.exercises.length} completed)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {todaysWorkout.exercises.map((exercise, index) => (
                <div
                  key={index}
                  className={`p-4 rounded-lg border transition-colors ${
                    exercise.completed
                      ? 'bg-green-600/20 border-green-400'
                      : 'bg-white/5 border-white/10'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-white font-medium">{exercise.name}</h3>
                      <p className="text-gray-300 text-sm">
                        {exercise.sets} sets × {exercise.reps}
                      </p>
                    </div>
                    <Button
                      onClick={() => toggleExerciseComplete(index)}
                      variant={exercise.completed ? "default" : "outline"}
                      className={
                        exercise.completed
                          ? "bg-green-600 hover:bg-green-700"
                          : "border-white/20 hover:bg-white/10"
                      }
                    >
                      <CheckCircle className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>

            {todaysWorkout.completed && (
              <div className="text-center space-y-4">
                <h2 className="text-2xl font-bold text-white mb-4">Workout Complete!</h2>
                <p className="text-gray-300 mb-6">Great job! You've completed your workout.</p>

                <div className="flex gap-4 justify-center">
                  <Button
                    onClick={() => window.location.href = '/home'}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 text-lg"
                  >
                    Continue
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}