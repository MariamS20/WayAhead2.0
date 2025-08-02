import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Bell, Plus, Clock, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useUser } from "@/hooks/use-user";

interface HabitReminder {
  id: string;
  habit: string;
  time: string;
  enabled: boolean;
  createdAt: string;
}

export function HabitReminderSystem() {
  const [reminders, setReminders] = useState<HabitReminder[]>([]);
  const [newHabit, setNewHabit] = useState("");
  const [newTime, setNewTime] = useState("");
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const { toast } = useToast();
  const { user, updateUser } = useUser();

  useEffect(() => {
    // Load existing reminders from user data
    if (user?.habitReminders) {
      try {
        const parsedReminders = JSON.parse(user.habitReminders);
        setReminders(parsedReminders);
      } catch {
        setReminders([]);
      }
    }
  }, [user]);

  useEffect(() => {
    // Check for due reminders every minute
    const interval = setInterval(() => {
      checkDueReminders();
    }, 60000);

    return () => clearInterval(interval);
  }, [reminders]);

  const checkDueReminders = () => {
    const now = new Date();
    const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
    
    reminders.forEach(reminder => {
      if (reminder.enabled && reminder.time === currentTime) {
        // Show notification
        if ('Notification' in window && Notification.permission === 'granted') {
          new Notification(`Time for ${reminder.habit}!`, {
            body: `It's time to work on your ${reminder.habit} habit.`,
            icon: '/favicon.ico'
          });
        }
        
        // Show toast notification
        toast({
          title: `⏰ Time for ${reminder.habit}!`,
          description: `It's time to work on your ${reminder.habit} habit.`,
          duration: 5000,
        });

        // Add to user notifications
        addToNotifications(reminder);
      }
    });
  };

  const addToNotifications = (reminder: HabitReminder) => {
    const notification = {
      id: Date.now().toString(),
      type: 'habit' as const,
      title: `Time for ${reminder.habit}!`,
      message: `It's time to work on your ${reminder.habit} habit.`,
      timestamp: new Date().toISOString(),
      read: false,
    };

    const currentNotifications = user?.notifications ? JSON.parse(user.notifications) : [];
    const updatedNotifications = [notification, ...currentNotifications].slice(0, 50); // Keep last 50

    updateUser({ notifications: JSON.stringify(updatedNotifications) });
  };

  const requestNotificationPermission = async () => {
    if ('Notification' in window) {
      const permission = await Notification.requestPermission();
      if (permission === 'granted') {
        toast({
          title: "Notifications enabled",
          description: "You'll receive habit reminders at the scheduled times.",
        });
      }
    }
  };

  const createReminder = () => {
    if (!newHabit.trim() || !newTime) {
      toast({
        title: "Missing information",
        description: "Please enter both habit name and time.",
        variant: "destructive",
      });
      return;
    }

    const reminder: HabitReminder = {
      id: Date.now().toString(),
      habit: newHabit.trim(),
      time: newTime,
      enabled: true,
      createdAt: new Date().toISOString(),
    };

    const updatedReminders = [...reminders, reminder];
    setReminders(updatedReminders);
    updateUser({ habitReminders: JSON.stringify(updatedReminders) });

    setNewHabit("");
    setNewTime("");
    setShowCreateDialog(false);

    toast({
      title: "Reminder created",
      description: `You'll be reminded about ${reminder.habit} at ${reminder.time}.`,
    });

    // Request notification permission if not already granted
    if ('Notification' in window && Notification.permission === 'default') {
      requestNotificationPermission();
    }
  };

  const toggleReminder = (id: string) => {
    const updatedReminders = reminders.map(reminder =>
      reminder.id === id ? { ...reminder, enabled: !reminder.enabled } : reminder
    );
    setReminders(updatedReminders);
    updateUser({ habitReminders: JSON.stringify(updatedReminders) });
  };

  const deleteReminder = (id: string) => {
    const updatedReminders = reminders.filter(reminder => reminder.id !== id);
    setReminders(updatedReminders);
    updateUser({ habitReminders: JSON.stringify(updatedReminders) });
    
    toast({
      title: "Reminder deleted",
      description: "Habit reminder has been removed.",
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-black dark:text-white">Habit Reminders</h3>
        <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
          <DialogTrigger asChild>
            <Button 
              variant="outline" 
              size="sm"
              className="border-gray-300 dark:border-gray-700 text-black dark:text-white hover:bg-gray-100 dark:hover:bg-gray-800"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Reminder
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-white dark:bg-black border-gray-300 dark:border-gray-700">
            <DialogHeader>
              <DialogTitle className="text-black dark:text-white">Create Habit Reminder</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="habit-name" className="text-black dark:text-white">Habit Name</Label>
                <Input
                  id="habit-name"
                  value={newHabit}
                  onChange={(e) => setNewHabit(e.target.value)}
                  placeholder="e.g., Morning workout, Read for 30 minutes"
                  className="border-gray-300 dark:border-gray-700 bg-white dark:bg-black text-black dark:text-white"
                />
              </div>
              <div>
                <Label htmlFor="reminder-time" className="text-black dark:text-white">Reminder Time</Label>
                <Input
                  id="reminder-time"
                  type="time"
                  value={newTime}
                  onChange={(e) => setNewTime(e.target.value)}
                  className="border-gray-300 dark:border-gray-700 bg-white dark:bg-black text-black dark:text-white"
                />
              </div>
              <div className="flex justify-end space-x-2">
                <Button 
                  variant="outline" 
                  onClick={() => setShowCreateDialog(false)}
                  className="border-gray-300 dark:border-gray-700 text-black dark:text-white hover:bg-gray-100 dark:hover:bg-gray-800"
                >
                  Cancel
                </Button>
                <Button 
                  onClick={createReminder}
                  className="bg-black dark:bg-white text-white dark:text-black hover:bg-gray-800 dark:hover:bg-gray-200"
                >
                  Create
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {reminders.length === 0 ? (
        <Card className="bg-white dark:bg-black border-gray-300 dark:border-gray-700">
          <CardContent className="pt-6">
            <div className="text-center">
              <Clock className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h4 className="text-lg font-medium text-black dark:text-white mb-2">No habit reminders</h4>
              <p className="text-gray-600 dark:text-gray-400 mb-4">Set up reminders to stay consistent with your habits.</p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {reminders.map((reminder) => (
            <Card key={reminder.id} className="bg-white dark:bg-black border-gray-300 dark:border-gray-700">
              <CardContent className="pt-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className={`p-2 rounded-lg ${reminder.enabled ? 'bg-green-100 dark:bg-green-900' : 'bg-gray-100 dark:bg-gray-800'}`}>
                      <Bell className={`h-4 w-4 ${reminder.enabled ? 'text-green-600 dark:text-green-400' : 'text-gray-400'}`} />
                    </div>
                    <div>
                      <h4 className="font-medium text-black dark:text-white">{reminder.habit}</h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Daily at {reminder.time}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => toggleReminder(reminder.id)}
                      className={`border-gray-300 dark:border-gray-700 ${
                        reminder.enabled 
                          ? 'text-green-600 dark:text-green-400 hover:bg-green-50 dark:hover:bg-green-900/20' 
                          : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
                      }`}
                    >
                      {reminder.enabled ? 'Enabled' : 'Disabled'}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => deleteReminder(reminder.id)}
                      className="border-gray-300 dark:border-gray-700 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}