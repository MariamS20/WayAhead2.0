
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { useLocation } from "wouter";
import { localStorageUtils } from "@/lib/storage";
import { ArrowLeft, ArrowRight, CheckCircle, Users, Target, Clock, Brain, Heart, Dumbbell } from "lucide-react";

interface SurveyData {
  step: number;
  personalInfo: {
    name: string;
    age: string;
    occupation: string;
    goals: string[];
  };
  lifestyle: {
    wakeTime: string;
    sleepTime: string;
    freeTime: string;
    stressLevel: string;
    energy: string;
  };
  habits: {
    currentHabits: string[];
    wantedHabits: string[];
    struggle: string;
    motivation: string;
  };
  preferences: {
    reminderFrequency: string;
    preferredActivities: string[];
    timeCommitment: string;
    priorities: string[];
  };
  routine: {
    generated: boolean;
    morningRoutine: string[];
    eveningRoutine: string[];
    weeklyGoals: string[];
  };
}

export default function Survey() {
  const [, setLocation] = useLocation();
  const [surveyData, setSurveyData] = useState<SurveyData>({
    step: 1,
    personalInfo: { name: "", age: "", occupation: "", goals: [] },
    lifestyle: { wakeTime: "", sleepTime: "", freeTime: "", stressLevel: "", energy: "" },
    habits: { currentHabits: [], wantedHabits: [], struggle: "", motivation: "" },
    preferences: { reminderFrequency: "", preferredActivities: [], timeCommitment: "", priorities: [] },
    routine: { generated: false, morningRoutine: [], eveningRoutine: [], weeklyGoals: [] }
  });

  const updateSurveyData = (section: keyof SurveyData, data: any) => {
    setSurveyData(prev => ({
      ...prev,
      [section]: { ...(prev[section] || {}), ...data }
    }));
  };

  const nextStep = () => {
    if (surveyData.step < 5) {
      setSurveyData(prev => ({ ...prev, step: prev.step + 1 }));
    }
  };

  const prevStep = () => {
    if (surveyData.step > 1) {
      setSurveyData(prev => ({ ...prev, step: prev.step - 1 }));
    }
  };

  const generateRoutine = () => {
    const { lifestyle, habits, preferences } = surveyData;
    
    // Generate morning routine based on preferences
    const morningRoutine = [];
    if (preferences.preferredActivities.includes("exercise")) {
      morningRoutine.push("15-minute morning workout");
    }
    if (preferences.preferredActivities.includes("meditation")) {
      morningRoutine.push("10-minute meditation");
    }
    morningRoutine.push("Review daily goals");
    if (habits.wantedHabits.includes("journaling")) {
      morningRoutine.push("Morning journaling (5 minutes)");
    }

    // Generate evening routine
    const eveningRoutine = [];
    if (habits.wantedHabits.includes("reading")) {
      eveningRoutine.push("30-minute reading session");
    }
    eveningRoutine.push("Reflect on the day");
    if (preferences.preferredActivities.includes("gratitude")) {
      eveningRoutine.push("Write 3 things you're grateful for");
    }
    eveningRoutine.push("Plan tomorrow's priorities");

    // Generate weekly goals
    const weeklyGoals = [];
    if (habits.wantedHabits.includes("exercise")) {
      weeklyGoals.push("Complete 4 workout sessions");
    }
    if (habits.wantedHabits.includes("learning")) {
      weeklyGoals.push("Study for 5 hours this week");
    }
    weeklyGoals.push("Maintain daily habit streak");
    weeklyGoals.push("Complete all weekly to-do items");

    const routine = {
      workoutPlan: [],
      habits: habits.wantedHabits,
      studySchedule: lifestyle.goals || "No specific study schedule",
      goals: weeklyGoals,
      generated: true,
      morningRoutine,
      eveningRoutine,
      weeklyGoals
    };

    updateSurveyData("routine", routine);
  };

  const completeSurvey = () => {
    const userData = localStorageUtils.getUserData() || {};
    const updatedData = {
      ...userData,
      surveyCompleted: true,
      surveyData: surveyData,
      name: surveyData.personalInfo?.name || userData.name,
      customRoutine: surveyData.routine
    };
    
    localStorageUtils.updateUserData(updatedData);
    setLocation("/home");
  };

  const handleArrayToggle = (section: keyof SurveyData, field: string, value: string) => {
    const currentData = surveyData[section] as any;
    const currentArray = currentData[field] || [];
    const newArray = currentArray.includes(value)
      ? currentArray.filter((item: string) => item !== value)
      : [...currentArray, value];
    
    updateSurveyData(section, { [field]: newArray });
  };

  const renderStep = () => {
    switch (surveyData.step) {
      case 1:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <Users className="h-16 w-16 text-blue-500 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                Tell us about yourself
              </h2>
              <p className="text-gray-600 dark:text-gray-300">
                Help us understand your background and goals
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <Label htmlFor="name">Name *</Label>
                <Input
                  id="name"
                  value={surveyData.personalInfo.name}
                  onChange={(e) => updateSurveyData("personalInfo", { name: e.target.value })}
                  placeholder="Your name"
                />
              </div>

              <div>
                <Label htmlFor="age">Age</Label>
                <Input
                  id="age"
                  value={surveyData.personalInfo.age}
                  onChange={(e) => updateSurveyData("personalInfo", { age: e.target.value })}
                  placeholder="Your age"
                />
              </div>

              <div>
                <Label htmlFor="occupation">Occupation/Role</Label>
                <Input
                  id="occupation"
                  value={surveyData.personalInfo.occupation}
                  onChange={(e) => updateSurveyData("personalInfo", { occupation: e.target.value })}
                  placeholder="Student, Professional, etc."
                />
              </div>

              <div>
                <Label>What are your main goals? (Select all that apply)</Label>
                <div className="grid grid-cols-2 gap-2 mt-2">
                  {[
                    "Better productivity", "Improved health", "Learn new skills", 
                    "Better sleep", "Stress management", "Spiritual growth"
                  ].map((goal) => (
                    <label key={goal} className="flex items-center space-x-2">
                      <Checkbox
                        checked={surveyData.personalInfo.goals.includes(goal)}
                        onCheckedChange={() => handleArrayToggle("personalInfo", "goals", goal)}
                      />
                      <span className="text-sm">{goal}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <Clock className="h-16 w-16 text-green-500 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                Your Daily Lifestyle
              </h2>
              <p className="text-gray-600 dark:text-gray-300">
                Understanding your schedule helps us create better routines
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <Label htmlFor="wakeTime">What time do you usually wake up?</Label>
                <Input
                  id="wakeTime"
                  type="time"
                  value={surveyData.lifestyle.wakeTime}
                  onChange={(e) => updateSurveyData("lifestyle", { wakeTime: e.target.value })}
                />
              </div>

              <div>
                <Label htmlFor="sleepTime">What time do you usually go to sleep?</Label>
                <Input
                  id="sleepTime"
                  type="time"
                  value={surveyData.lifestyle.sleepTime}
                  onChange={(e) => updateSurveyData("lifestyle", { sleepTime: e.target.value })}
                />
              </div>

              <div>
                <Label>How much free time do you have daily?</Label>
                <RadioGroup
                  value={surveyData.lifestyle.freeTime}
                  onValueChange={(value) => updateSurveyData("lifestyle", { freeTime: value })}
                >
                  {["Less than 1 hour", "1-2 hours", "2-4 hours", "More than 4 hours"].map((option) => (
                    <div key={option} className="flex items-center space-x-2">
                      <RadioGroupItem value={option} id={option} />
                      <Label htmlFor={option}>{option}</Label>
                    </div>
                  ))}
                </RadioGroup>
              </div>

              <div>
                <Label>How would you rate your current stress level?</Label>
                <RadioGroup
                  value={surveyData.lifestyle.stressLevel}
                  onValueChange={(value) => updateSurveyData("lifestyle", { stressLevel: value })}
                >
                  {["Low", "Moderate", "High", "Very High"].map((option) => (
                    <div key={option} className="flex items-center space-x-2">
                      <RadioGroupItem value={option} id={option} />
                      <Label htmlFor={option}>{option}</Label>
                    </div>
                  ))}
                </RadioGroup>
              </div>

              <div>
                <Label>When do you feel most energetic?</Label>
                <RadioGroup
                  value={surveyData.lifestyle.energy}
                  onValueChange={(value) => updateSurveyData("lifestyle", { energy: value })}
                >
                  {["Early morning", "Late morning", "Afternoon", "Evening"].map((option) => (
                    <div key={option} className="flex items-center space-x-2">
                      <RadioGroupItem value={option} id={option} />
                      <Label htmlFor={option}>{option}</Label>
                    </div>
                  ))}
                </RadioGroup>
              </div>
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <Target className="h-16 w-16 text-purple-500 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                Habits & Goals
              </h2>
              <p className="text-gray-600 dark:text-gray-300">
                Let's identify what you want to build and improve
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <Label>What positive habits do you currently have?</Label>
                <div className="grid grid-cols-2 gap-2 mt-2">
                  {[
                    "Regular exercise", "Daily reading", "Meditation", "Journaling",
                    "Healthy eating", "Good sleep schedule", "Time management", "Learning"
                  ].map((habit) => (
                    <label key={habit} className="flex items-center space-x-2">
                      <Checkbox
                        checked={surveyData.habits.currentHabits.includes(habit)}
                        onCheckedChange={() => handleArrayToggle("habits", "currentHabits", habit)}
                      />
                      <span className="text-sm">{habit}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <Label>What habits would you like to develop?</Label>
                <div className="grid grid-cols-2 gap-2 mt-2">
                  {[
                    "Exercise regularly", "Read daily", "Meditate", "Journal",
                    "Eat healthier", "Sleep better", "Learn new skills", "Practice gratitude"
                  ].map((habit) => (
                    <label key={habit} className="flex items-center space-x-2">
                      <Checkbox
                        checked={surveyData.habits.wantedHabits.includes(habit)}
                        onCheckedChange={() => handleArrayToggle("habits", "wantedHabits", habit)}
                      />
                      <span className="text-sm">{habit}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <Label htmlFor="struggle">What's your biggest challenge with building habits?</Label>
                <Textarea
                  id="struggle"
                  value={surveyData.habits.struggle}
                  onChange={(e) => updateSurveyData("habits", { struggle: e.target.value })}
                  placeholder="e.g., lack of time, motivation, consistency..."
                />
              </div>

              <div>
                <Label htmlFor="motivation">What motivates you most?</Label>
                <Textarea
                  id="motivation"
                  value={surveyData.habits.motivation}
                  onChange={(e) => updateSurveyData("habits", { motivation: e.target.value })}
                  placeholder="e.g., personal growth, health, career goals..."
                />
              </div>
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <Brain className="h-16 w-16 text-orange-500 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                Your Preferences
              </h2>
              <p className="text-gray-600 dark:text-gray-300">
                Help us customize your experience
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <Label>How often would you like reminders?</Label>
                <RadioGroup
                  value={surveyData.preferences.reminderFrequency}
                  onValueChange={(value) => updateSurveyData("preferences", { reminderFrequency: value })}
                >
                  {["Multiple times daily", "Once daily", "Few times a week", "Minimal reminders"].map((option) => (
                    <div key={option} className="flex items-center space-x-2">
                      <RadioGroupItem value={option} id={option} />
                      <Label htmlFor={option}>{option}</Label>
                    </div>
                  ))}
                </RadioGroup>
              </div>

              <div>
                <Label>What activities do you prefer?</Label>
                <div className="grid grid-cols-2 gap-2 mt-2">
                  {[
                    "Physical exercise", "Mental challenges", "Creative activities", "Social interaction",
                    "Meditation", "Reading", "Learning", "Gratitude practice"
                  ].map((activity) => (
                    <label key={activity} className="flex items-center space-x-2">
                      <Checkbox
                        checked={surveyData.preferences.preferredActivities.includes(activity)}
                        onCheckedChange={() => handleArrayToggle("preferences", "preferredActivities", activity)}
                      />
                      <span className="text-sm">{activity}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <Label>How much time can you commit to personal development daily?</Label>
                <RadioGroup
                  value={surveyData.preferences.timeCommitment}
                  onValueChange={(value) => updateSurveyData("preferences", { timeCommitment: value })}
                >
                  {["5-15 minutes", "15-30 minutes", "30-60 minutes", "More than 1 hour"].map((option) => (
                    <div key={option} className="flex items-center space-x-2">
                      <RadioGroupItem value={option} id={option} />
                      <Label htmlFor={option}>{option}</Label>
                    </div>
                  ))}
                </RadioGroup>
              </div>

              <div>
                <Label>What are your top priorities? (Select up to 3)</Label>
                <div className="grid grid-cols-2 gap-2 mt-2">
                  {[
                    "Health & Fitness", "Productivity", "Learning", "Relationships",
                    "Career Growth", "Mental Wellbeing", "Creativity", "Spirituality"
                  ].map((priority) => (
                    <label key={priority} className="flex items-center space-x-2">
                      <Checkbox
                        checked={surveyData.preferences.priorities.includes(priority)}
                        onCheckedChange={() => handleArrayToggle("preferences", "priorities", priority)}
                        disabled={surveyData.preferences.priorities.length >= 3 && !surveyData.preferences.priorities.includes(priority)}
                      />
                      <span className="text-sm">{priority}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );

      case 5:
        if (!surveyData.routine.generated) {
          generateRoutine();
        }
        
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                Your Personalized Routine
              </h2>
              <p className="text-gray-600 dark:text-gray-300">
                Based on your responses, we've created a custom routine for you
              </p>
            </div>

            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Heart className="h-5 w-5 text-pink-500" />
                    Morning Routine
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {surveyData.routine.morningRoutine.map((item, index) => (
                      <li key={index} className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-pink-500 rounded-full"></div>
                        {item}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Dumbbell className="h-5 w-5 text-blue-500" />
                    Evening Routine
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {surveyData.routine.eveningRoutine.map((item, index) => (
                      <li key={index} className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                        {item}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Target className="h-5 w-5 text-green-500" />
                    Weekly Goals
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {surveyData.routine.weeklyGoals.map((goal, index) => (
                      <li key={index} className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                        {goal}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen p-4 md:p-6">
      <div className="max-w-2xl mx-auto">
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <Button
              variant="ghost"
              onClick={() => setLocation("/home")}
              className="flex items-center gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Home
            </Button>
            <div className="text-sm text-gray-500">
              Step {surveyData.step} of 5
            </div>
          </div>
          
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${(surveyData.step / 5) * 100}%` }}
            ></div>
          </div>
        </div>

        <Card className="bg-white dark:bg-gray-800">
          <CardContent className="p-8">
            {renderStep()}

            <div className="flex justify-between mt-8">
              <Button
                variant="outline"
                onClick={prevStep}
                disabled={surveyData.step === 1}
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Previous
              </Button>

              {surveyData.step === 5 ? (
                <Button onClick={completeSurvey} className="bg-green-600 hover:bg-green-700">
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Complete Survey
                </Button>
              ) : (
                <Button onClick={nextStep}>
                  Next
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
