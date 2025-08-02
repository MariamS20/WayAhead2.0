import { useState, useEffect } from "react";
import { Bell, X, CheckCircle, Calendar, Dumbbell, Book, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { localStorageUtils } from "@/lib/storage";

interface Notification {
  id: string;
  type: "workout" | "task" | "meeting" | "habit" | "reflection";
  title: string;
  message: string;
  time: string;
  priority: "low" | "medium" | "high";
  isRead: boolean;
}

export function Notifications() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    generateSmartNotifications();
    const interval = setInterval(generateSmartNotifications, 60000);
    return () => clearInterval(interval);
  }, []);

  const generateSmartNotifications = () => {
    try {
      const userData = localStorageUtils.getUserData();
      if (!userData) return;

      const now = new Date();
      const newNotifications: Notification[] = [];

      // Workout reminders
      if (userData.workoutDays && userData.workoutDays.length > 0) {
        try {
          const lastWorkout = userData.workoutDays[userData.workoutDays.length - 1];
          const lastWorkoutDate = new Date(lastWorkout);
          
          if (!isNaN(lastWorkoutDate.getTime())) {
            const daysSinceWorkout = Math.floor((now.getTime() - lastWorkoutDate.getTime()) / (1000 * 60 * 60 * 24));

            if (daysSinceWorkout >= 1) {
              newNotifications.push({
                id: `workout-${now.getTime()}`,
                type: "workout",
                title: "Workout Reminder",
                message: `It's been ${daysSinceWorkout} day(s) since your last workout. Time to get moving!`,
                time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                priority: daysSinceWorkout >= 3 ? "high" : "medium",
                isRead: false
              });
            }
          }
        } catch (error) {
          console.error('Error processing workout data:', error);
        }
      }

      // Task reminders
      if (userData.todos && userData.todos.length > 0) {
        const incompleteTasks = userData.todos.filter(todo => !todo.completed);
        if (incompleteTasks.length > 0) {
          newNotifications.push({
            id: `tasks-${now.getTime()}`,
            type: "task",
            title: "Pending Tasks",
            message: `You have ${incompleteTasks.length} incomplete task(s) to finish.`,
            time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            priority: incompleteTasks.length > 5 ? "high" : "low",
            isRead: false
          });
        }
      }

      // Meeting reminders
      if (userData.meetings && userData.meetings.length > 0) {
        userData.meetings.forEach(meeting => {
          try {
            const meetingDate = new Date(meeting.date);
            if (isNaN(meetingDate.getTime())) return;
            
            const [hours, minutes] = meeting.time.split(':').map(Number);
            const meetingTime = new Date(meetingDate);
            meetingTime.setHours(hours, minutes, 0, 0);
            
            const timeDiff = meetingTime.getTime() - now.getTime();
            const minutesUntil = Math.floor(timeDiff / (1000 * 60));

            if (minutesUntil > 0 && minutesUntil <= 30) {
              newNotifications.push({
                id: `meeting-${meeting.id}-${now.getTime()}`,
                type: "meeting",
                title: "Upcoming Meeting",
                message: `"${meeting.title}" starts in ${minutesUntil} minute(s)`,
                time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                priority: minutesUntil <= 10 ? "high" : "medium",
                isRead: false
              });
            }
          } catch (error) {
            console.error('Error processing meeting:', error);
          }
        });
      }
   // Habit reminders
      if (userData.religiousStreak !== undefined) {
        const lastActivity = userData.lastReligiousActivity;
        const today = now.toDateString();

        if (lastActivity !== today && now.getHours() >= 18) {
          newNotifications.push({
            id: `habit-${now.getTime()}`,
            type: "habit",
            title: "Daily Practice Reminder",
            message: "Don't forget to complete your daily spiritual practices to maintain your streak!",
            time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            priority: "medium",
            isRead: false
          });
        }
      }

      // Reflection reminders
      if (userData.reflectionEntries) {
        const lastReflection = userData.reflectionEntries[userData.reflectionEntries.length - 1];
        if (!lastReflection || new Date(lastReflection.date).toDateString() !== today) {
          if (now.getHours() >= 20) {
            newNotifications.push({
              id: `reflection-${now.getTime()}`,
              type: "reflection",
              title: "Time for Reflection",
              message: "Take a moment to reflect on your day and record your thoughts.",
              time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              priority: "low",
              isRead: false
            });
          }
        }
      }

      // Remove duplicates and update state
      const existingIds = notifications.map(n => n.id);
      const filteredNew = newNotifications.filter(n => !existingIds.includes(n.id));

      if (filteredNew.length > 0) {
        setNotifications(prev => [...prev, ...filteredNew].slice(-10));
      }
    } catch (error) {
      console.error('Error generating notifications:', error);
    }
  };

  const markAsRead = (id: string) => {
    setNotifications(prev => 
      prev.map(notification => 
        notification.id === id ? { ...notification, isRead: true } : notification
      )
    );
  };

  const dismissNotification = (id: string) => {
    setNotifications(prev => prev.filter(notification => notification.id !== id));
  };

  const getIcon = (type: string) => {
    switch (type) {
      case "workout": return <Dumbbell className="h-4 w-4" />;
      case "task": return <CheckCircle className="h-4 w-4" />;
      case "meeting": return <Calendar className="h-4 w-4" />;
      case "habit": return <Heart className="h-4 w-4" />;
      case "reflection": return <Book className="h-4 w-4" />;
      default: return <Bell className="h-4 w-4" />;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high": return "bg-red-500";
      case "medium": return "bg-yellow-500";
      case "low": return "bg-blue-500";
      default: return "bg-gray-500";
    }
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <div className="relative">
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setIsOpen(!isOpen)}
        className="relative"
      >
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && (
          <Badge 
            variant="destructive" 
            className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs"
          >
            {unreadCount > 9 ? '9+' : unreadCount}
          </Badge>
        )}
      </Button>

      {isOpen && (
        <div className="fixed right-4 top-16 w-80 z-[100] max-w-[calc(100vw-2rem)]">
          <Card className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-xl max-h-96 overflow-hidden">
            <CardContent className="p-0">
              <div className="p-4 border-b border-gray-200 dark:border-gray-700">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-gray-900 dark:text-white">Notifications</h3>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setIsOpen(false)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <div className="max-h-64 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="p-4 text-center text-gray-500 dark:text-gray-400">
                    No notifications yet
                  </div>
                ) : (
                  notifications.map((notification) => (
                    <div
                      key={notification.id}
                      className={`p-4 border-b border-gray-100 dark:border-gray-700 last:border-b-0 ${
                        !notification.isRead ? 'bg-blue-50 dark:bg-blue-900/20' : ''
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className={`p-1 rounded-full text-white ${getPriorityColor(notification.priority)}`}>
                          {getIcon(notification.type)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <p className="font-medium text-sm text-gray-900 dark:text-white truncate">
                              {notification.title}
                            </p>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => dismissNotification(notification.id)}
                              className="ml-2 h-6 w-6 p-0"
                            >
                              <X className="h-3 w-3" />
                            </Button>
                          </div>
                          <p className="text-xs text-gray-600 dark:text-gray-300 mt-1">
                            {notification.message}
                          </p>
                          <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                            {notification.time}
                          </p>
                          {!notification.isRead && (
                            <Button
                              variant="link"
                              size="sm"
                              onClick={() => markAsRead(notification.id)}
                              className="h-auto p-0 text-xs"
                            >
                              Mark as read
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}

export const useSmartNotifications = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  
  useEffect(() => {
    // This hook can be used by other components to access notifications
    const userData = localStorageUtils.getUserData();
    if (userData?.notifications) {
      setNotifications(userData.notifications);
    }
  }, []);

  return { notifications };
};