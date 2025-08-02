
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle, Circle, Star, Trophy } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface HabitCalendarProps {
  habits: string[];
  habitCompletions: { [habitIndex: string]: string[] };
  onToggleHabit: (habitIndex: number, date: string) => void;
  credits: number;
}

export function HabitCalendar({ habits, habitCompletions, onToggleHabit, credits }: HabitCalendarProps) {
  const [selectedWeek, setSelectedWeek] = useState(0);

  const getWeekDates = (weekOffset: number) => {
    const today = new Date();
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay() + (weekOffset * 7));
    
    const week = [];
    for (let i = 0; i < 7; i++) {
      const date = new Date(startOfWeek);
      date.setDate(startOfWeek.getDate() + i);
      week.push(date);
    }
    return week;
  };

  const formatDate = (date: Date) => {
    return date.toISOString().split('T')[0];
  };

  const isHabitCompleted = (habitIndex: number, date: string) => {
    return habitCompletions[habitIndex.toString()]?.includes(date) || false;
  };

  const getStreakForHabit = (habitIndex: number) => {
    const completions = habitCompletions[habitIndex.toString()] || [];
    let streak = 0;
    const today = new Date();
    
    for (let i = 0; i < 30; i++) {
      const checkDate = new Date(today);
      checkDate.setDate(today.getDate() - i);
      const dateStr = formatDate(checkDate);
      
      if (completions.includes(dateStr)) {
        streak++;
      } else {
        break;
      }
    }
    return streak;
  };

  const weekDates = getWeekDates(selectedWeek);
  const weekNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <Card className="glass-effect border-purple-500/30">
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle className="text-primary flex items-center gap-2">
            <Trophy className="h-5 w-5" />
            Habit Tracker
          </CardTitle>
          <Badge variant="outline" className="bg-gradient-to-r from-yellow-500 to-orange-500 text-white border-0">
            <Star className="h-4 w-4 mr-1" />
            {credits} Credits
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Week Navigation */}
        <div className="flex justify-between items-center">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setSelectedWeek(selectedWeek - 1)}
            disabled={selectedWeek <= -4}
          >
            ← Previous
          </Button>
          <span className="text-sm text-gray-300">
            {selectedWeek === 0 ? "This Week" : 
             selectedWeek === -1 ? "Last Week" :
             `${Math.abs(selectedWeek)} weeks ago`}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setSelectedWeek(selectedWeek + 1)}
            disabled={selectedWeek >= 0}
          >
            Next →
          </Button>
        </div>

        {/* Days Header */}
        <div className="grid grid-cols-8 gap-2 text-center text-sm text-gray-400">
          <div></div>
          {weekNames.map(day => (
            <div key={day} className="py-2">{day}</div>
          ))}
        </div>

        {/* Habits Grid */}
        {habits.map((habit, habitIndex) => (
          <div key={habitIndex} className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-white truncate flex-1">{habit}</span>
              <Badge variant="outline" className="text-xs">
                {getStreakForHabit(habitIndex)} day streak
              </Badge>
            </div>
            <div className="grid grid-cols-8 gap-2">
              <div className="text-xs text-gray-400 py-2">#{habitIndex + 1}</div>
              {weekDates.map((date, dayIndex) => {
                const dateStr = formatDate(date);
                const isCompleted = isHabitCompleted(habitIndex, dateStr);
                const isToday = formatDate(new Date()) === dateStr;
                const isFuture = date > new Date();
                
                return (
                  <Button
                    key={dayIndex}
                    variant="ghost"
                    size="sm"
                    className={`h-8 w-8 p-0 ${
                      isCompleted ? "bg-green-600 hover:bg-green-700" :
                      isToday ? "ring-2 ring-primary" :
                      isFuture ? "opacity-50 cursor-not-allowed" : ""
                    }`}
                    onClick={() => !isFuture && onToggleHabit(habitIndex, dateStr)}
                    disabled={isFuture}
                  >
                    {isCompleted ? (
                      <CheckCircle className="h-4 w-4 text-white" />
                    ) : (
                      <Circle className="h-4 w-4 text-gray-400" />
                    )}
                  </Button>
                );
              })}
            </div>
          </div>
        ))}

        {/* Credits Info */}
        <div className="bg-gradient-to-r from-purple-900/20 to-primary/20 rounded-lg p-4 border border-purple-500/30">
          <h4 className="font-bold text-white mb-2">Credit System</h4>
          <div className="text-sm text-gray-300 space-y-1">
            <div>• 7-day streak = 1 month free premium</div>
            <div>• 14-day streak = 2 months free premium</div>
            <div>• 30-day streak = 6 months free premium</div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
