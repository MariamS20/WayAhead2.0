import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, Clock, MapPin, Trash2, Bell } from "lucide-react";
import { localStorageUtils } from "@/lib/storage";

interface Meeting {
  id: string;
  title: string;
  date: string;
  time: string;
  duration: string;
  location: string;
  participants: string;
  description: string;
  notified: boolean;
}

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  timestamp: Date;
  type: string;
  read: boolean;
}

export default function Meetings() {
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    date: "",
    time: "",
    duration: "60",
    location: "",
    participants: "",
    description: ""
  });
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    loadMeetings();
    checkUpcomingMeetings();

    // Update current time every minute
    const timeInterval = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000);

    // Check for meeting notifications every minute
    const notificationInterval = setInterval(checkUpcomingMeetings, 60000);

    return () => {
      clearInterval(timeInterval);
      clearInterval(notificationInterval);
    };
  }, []);

  const loadMeetings = () => {
    try {
      const userData = localStorageUtils.getUserData();
      if (userData?.meetings) {
        setMeetings(userData.meetings);
      }
      checkMeetingNotifications();
    } catch (error) {
      console.error('Error loading meetings:', error);
      setMeetings([]);
    }
  };

  const checkMeetingNotifications = () => {
    const userData = localStorageUtils.getUserData();
    if (!userData?.meetings) return;

    const now = new Date();
    const currentDate = now.toISOString().split('T')[0];
    const currentTime = now.toTimeString().slice(0, 5);

    userData.meetings.forEach((meeting: Meeting) => {
      if (meeting.date === currentDate && meeting.time === currentTime && !meeting.notified) {
        showMeetingNotification(meeting);
        meeting.notified = true;
      }
    });

    localStorageUtils.updateUserData({ meetings: userData.meetings });
  };

  const showMeetingNotification = (meeting: Meeting) => {
    const notification = document.createElement('div');
    notification.className = 'fixed top-4 right-4 bg-blue-600 text-white p-4 rounded-lg shadow-lg z-50 max-w-sm';
    notification.innerHTML = `
      <div class="flex items-center gap-2 mb-2">
        <svg class="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
          <path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6zM10 18a3 3 0 01-3-3h6a3 3 0 01-3 3z"/>
        </svg>
        <strong>Meeting Reminder</strong>
      </div>
      <p class="text-sm">${meeting.title}</p>
      <p class="text-xs opacity-75">Now - ${meeting.duration} minutes</p>
    `;

    document.body.appendChild(notification);

    setTimeout(() => {
      document.body.removeChild(notification);
    }, 5000);
  };

  useEffect(() => {
    const interval = setInterval(checkMeetingNotifications, 60000);
    return () => clearInterval(interval);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.title.trim() || !formData.date || !formData.time) {
      alert("Please fill in all required fields");
      return;
    }

    const newMeeting: Meeting = {
      id: Date.now().toString(),
      title: formData.title.trim(),
      date: formData.date,
      time: formData.time,
      duration: formData.duration,
      location: formData.location.trim(),
      participants: formData.participants.trim(),
      description: formData.description.trim(),
      notified: false
    };

    const updatedMeetings = [...meetings, newMeeting];
    setMeetings(updatedMeetings);
    localStorageUtils.updateUserData({ meetings: updatedMeetings });

    setFormData({
      title: "",
      date: "",
      time: "",
      duration: "60",
      location: "",
      participants: "",
      description: ""
    });
    setShowForm(false);
  };

  const deleteMeeting = (id: string) => {
    if (confirm("Are you sure you want to delete this meeting?")) {
      const updatedMeetings = meetings.filter(meeting => meeting.id !== id);
      setMeetings(updatedMeetings);
      localStorageUtils.updateUserData({ meetings: updatedMeetings });
    }
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  const upcomingMeetings = meetings
    .filter(meeting => new Date(meeting.date + 'T' + meeting.time) >= new Date())
    .sort((a, b) => new Date(a.date + 'T' + a.time).getTime() - new Date(b.date + 'T' + b.time).getTime());

  const pastMeetings = meetings
    .filter(meeting => new Date(meeting.date + 'T' + meeting.time) < new Date())
    .sort((a, b) => new Date(b.date + 'T' + b.time).getTime() - new Date(a.date + 'T' + a.time).getTime());

    const checkUpcomingMeetings = () => {
    const now = new Date();
    const upcomingMeetings = meetings.filter(meeting => {
      const meetingTime = new Date(meeting.date + 'T' + meeting.time);
      const timeDiff = meetingTime.getTime() - now.getTime();
      return timeDiff > 0 && timeDiff <= 15 * 60 * 1000; // 15 minutes before
    });

    const currentMeetings = meetings.filter(meeting => {
      const meetingTime = new Date(meeting.date + 'T' + meeting.time);
      const timeDiff = Math.abs(meetingTime.getTime() - now.getTime());
      return timeDiff <= 5 * 60 * 1000; // Meeting is happening now (within 5 minutes)
    });

    // Add upcoming meeting notifications
    upcomingMeetings.forEach(meeting => {
      const existingNotification = notifications.find(n => n.id === `upcoming-${meeting.id}`);
      if (!existingNotification) {
        const newNotification: NotificationItem = {
          id: `upcoming-${meeting.id}`,
          title: "Upcoming Meeting",
          message: `${meeting.title} starts in 15 minutes`,
          timestamp: new Date(),
          type: "meeting",
          read: false
        };
        setNotifications(prev => [newNotification, ...prev]);

        // Save to localStorage for persistence
        const savedNotifications = localStorage.getItem('notifications');
        const existingNotifications = savedNotifications ? JSON.parse(savedNotifications) : [];
        localStorage.setItem('notifications', JSON.stringify([newNotification, ...existingNotifications]));
      }
    });

    // Add current meeting notifications
    currentMeetings.forEach(meeting => {
      const existingNotification = notifications.find(n => n.id === `current-${meeting.id}`);
      if (!existingNotification) {
        const newNotification: NotificationItem = {
          id: `current-${meeting.id}`,
          title: "Meeting Started!",
          message: `${meeting.title} is happening now`,
          timestamp: new Date(),
          type: "meeting",
          read: false
        };
        setNotifications(prev => [newNotification, ...prev]);

        // Show browser notification if permission granted
        if (Notification.permission === 'granted') {
          new Notification('Meeting Started!', {
            body: `${meeting.title} is happening now`,
            icon: '/favicon.ico'
          });
        }
      }
    });
  };

  return (
    <div className="min-h-screen p-4 md:p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">
              Meeting Scheduler
            </h1>
            <p className="text-gray-600 dark:text-gray-300 mt-1">
              Schedule and manage your meetings
            </p>
          </div>
          <Button
            onClick={() => setShowForm(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white"
          >
            <Plus className="h-4 w-4 mr-2" />
            Schedule Meeting
          </Button>
        </div>

        {showForm && (
          <Card className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
            <CardHeader>
              <CardTitle className="text-xl text-gray-900 dark:text-white">
                Schedule New Meeting
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="title">Meeting Title *</Label>
                    <Input
                      id="title"
                      value={formData.title}
                      onChange={(e) => setFormData({...formData, title: e.target.value})}
                      placeholder="Enter meeting title"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="date">Date *</Label>
                    <Input
                      id="date"
                      type="date"
                      value={formData.date}
                      onChange={(e) => setFormData({...formData, date: e.target.value})}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="time">Time *</Label>
                    <Input
                      id="time"
                      type="time"
                      value={formData.time}
                      onChange={(e) => setFormData({...formData, time: e.target.value})}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="duration">Duration (minutes)</Label>
                    <select
                      id="duration"
                      value={formData.duration}
                      onChange={(e) => setFormData({...formData, duration: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700"
                    >
                      <option value="30">30 minutes</option>
                      <option value="60">1 hour</option>
                      <option value="90">1.5 hours</option>
                      <option value="120">2 hours</option>
                    </select>
                  </div>

                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="participants">Participant Names</Label>
                    <Input
                      id="participants"
                      value={formData.participants}
                      onChange={(e) => setFormData({...formData, participants: e.target.value})}
                      placeholder="John Doe, Jane Smith"
                    />
                  </div>

                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="description">Description</Label>
                    <textarea
                      id="description"
                      value={formData.description}
                      onChange={(e) => setFormData({...formData, description: e.target.value})}
                      placeholder="Meeting agenda, notes, etc."
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 resize-none"
                    />
                  </div>
                </div>

                <div className="flex gap-3 pt-4">
                  <Button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white">
                    Schedule Meeting
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowForm(false)}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        <Card className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
          <CardHeader>
            <CardTitle className="text-xl text-gray-900 dark:text-white flex items-center gap-2">
              <Bell className="h-5 w-5" />
              Upcoming Meetings
            </CardTitle>
          </CardHeader>
          <CardContent>
            {upcomingMeetings.length === 0 ? (
              <p className="text-gray-500 dark:text-gray-400 text-center py-8">
                No upcoming meetings scheduled
              </p>
            ) : (
              <div className="space-y-4">
                {upcomingMeetings.map((meeting) => (
                  <div
                    key={meeting.id}
                    className="p-4 border border-gray-200 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700/50"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-semibold text-gray-900 dark:text-white">
                        {meeting.title}
                      </h4>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => deleteMeeting(meeting.id)}
                        className="text-red-500 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                    <div className="space-y-1 text-sm text-gray-600 dark:text-gray-300">
                      <div className="flex items-center gap-2">
                        <Clock className="h-3 w-3" />
                        <span>{formatDate(meeting.date)} at {meeting.time}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium">Duration:</span>
                        <span>{meeting.duration} minutes</span>
                      </div>
                      {meeting.participants && (
                        <div className="flex items-center gap-2">
                          <span className="font-medium">Participants:</span>
                          <span>{meeting.participants}</span>
                        </div>
                      )}
                      {meeting.description && (
                        <p className="mt-2 text-gray-600 dark:text-gray-400">{meeting.description}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
          <CardHeader>
            <CardTitle className="text-xl text-gray-900 dark:text-white flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Past Meetings
            </CardTitle>
          </CardHeader>
          <CardContent>
            {pastMeetings.length === 0 ? (
              <p className="text-gray-500 dark:text-gray-400 text-center py-8">
                No past meetings scheduled
              </p>
            ) : (
              <div className="space-y-4">
                {pastMeetings.map((meeting) => (
                  <div
                    key={meeting.id}
                    className="p-4 border border-gray-200 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700/50"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-semibold text-gray-900 dark:text-white">
                        {meeting.title}
                      </h4>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => deleteMeeting(meeting.id)}
                        className="text-red-500 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                    <div className="space-y-1 text-sm text-gray-600 dark:text-gray-300">
                      <div className="flex items-center gap-2">
                        <Clock className="h-3 w-3" />
                        <span>{formatDate(meeting.date)} at {meeting.time}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium">Duration:</span>
                        <span>{meeting.duration} minutes</span>
                      </div>
                      {meeting.participants && (
                        <div className="flex items-center gap-2">
                          <span className="font-medium">Participants:</span>
                          <span>{meeting.participants}</span>
                        </div>
                      )}
                      {meeting.description && (
                        <p className="mt-2 text-gray-600 dark:text-gray-400">{meeting.description}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}