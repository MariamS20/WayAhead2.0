import { useState, useEffect } from "react";
import { Calendar } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { Badge } from "@/components/ui/badge";
import { Clock, Plus, Edit, Trash2, Bell } from "lucide-react";

export interface Meeting {
  id: string;
  title: string;
  date: Date;
  time: string;
  description: string;
  reminder: boolean;
  createdAt: string;
}

interface MeetingSchedulerProps {
  meetings: Meeting[];
  onMeetingsChange: (meetings: Meeting[]) => void;
}

export function MeetingScheduler({ meetings, onMeetingsChange }: MeetingSchedulerProps) {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [isAddingMeeting, setIsAddingMeeting] = useState(false);
  const [editingMeeting, setEditingMeeting] = useState<Meeting | null>(null);
  const [formData, setFormData] = useState({
    title: "",
    time: "",
    description: "",
    reminder: true,
    participantName: ''
  });

  const resetForm = () => {
    setFormData({
      title: "",
      time: "",
      description: "",
      reminder: true,
      participantName: ''
    });
  };

  const addMeeting = () => {
    if (!formData.title || !formData.time || !selectedDate) return;

    const newMeeting: Meeting = {
      id: Date.now().toString(),
      title: formData.title,
      date: selectedDate,
      time: formData.time,
      description: formData.description,
      reminder: formData.reminder,
      createdAt: new Date().toISOString(),
    };

    const updatedMeetings = [...meetings, newMeeting];
    onMeetingsChange(updatedMeetings);
    resetForm();
    setIsAddingMeeting(false);
  };

  const updateMeeting = () => {
    if (!editingMeeting || !formData.title || !formData.time || !selectedDate) return;

    const updatedMeetings = meetings.map(meeting =>
      meeting.id === editingMeeting.id
        ? {
            ...meeting,
            title: formData.title,
            date: selectedDate,
            time: formData.time,
            description: formData.description,
            reminder: formData.reminder,
          }
        : meeting
    );

    onMeetingsChange(updatedMeetings);
    resetForm();
    setEditingMeeting(null);
  };

  const deleteMeeting = (id: string) => {
    const updatedMeetings = meetings.filter(meeting => meeting.id !== id);
    onMeetingsChange(updatedMeetings);
  };

  const startEdit = (meeting: Meeting) => {
    setEditingMeeting(meeting);
    setSelectedDate(meeting.date);
    setFormData({
      title: meeting.title,
      time: meeting.time,
      description: meeting.description,
      reminder: meeting.reminder,
      participantName: meeting.participantName
    });
  };

  const getMeetingsForDate = (date: Date) => {
    return meetings.filter(meeting =>
      meeting.date.toDateString() === date.toDateString()
    );
  };

  const upcomingMeetings = meetings
    .filter(meeting => meeting.date >= new Date())
    .sort((a, b) => a.date.getTime() - b.date.getTime())
    .slice(0, 3);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-semibold text-white flex items-center gap-2">
          <Calendar className="h-5 w-5 text-primary" />
          Meeting Scheduler
        </h3>
        <Dialog open={isAddingMeeting} onOpenChange={setIsAddingMeeting}>
          <DialogTrigger asChild>
            <Button className="bg-primary hover:bg-primary/80">
              <Plus className="h-4 w-4 mr-2" />
              Schedule Meeting
            </Button>
          </DialogTrigger>
          <DialogContent className="glass-effect border-0">
            <DialogHeader>
              <DialogTitle className="text-white">Schedule New Meeting</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <Input
                placeholder="Meeting title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="bg-white/10 border-white/20 text-white placeholder:text-gray-400"
              />
              <div className="grid grid-cols-2 gap-4">
                <Input
                  type="time"
                  value={formData.time}
                  onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                  className="bg-white/10 border-white/20 text-white"
                />
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="reminder"
                    checked={formData.reminder}
                    onChange={(e) => setFormData({ ...formData, reminder: e.target.checked })}
                    className="rounded"
                  />
                  <label htmlFor="reminder" className="text-sm text-white">Set reminder</label>
                </div>
              </div>
              <CalendarComponent
                mode="single"
                selected={selectedDate}
                onSelect={setSelectedDate}
                className="rounded-md border border-white/20"
              />
              <Textarea
                placeholder="Meeting description (optional)"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="bg-white/10 border-white/20 text-white placeholder:text-gray-400"
              />
                            <Input
                  placeholder="Participant Name"
                  value={formData.participantName}
                  onChange={(e) => setFormData({ ...formData, participantName: e.target.value })}
                  className="bg-white/10 border-white/20 text-white placeholder:text-gray-400"
                />
              <Button onClick={addMeeting} className="w-full bg-primary hover:bg-primary/80">
                Schedule Meeting
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Calendar View */}
        <Card className="glass-effect border-0">
          <CardHeader>
            <CardTitle className="text-white text-lg">Calendar</CardTitle>
          </CardHeader>
          <CardContent>
            <CalendarComponent
              mode="single"
              selected={selectedDate}
              onSelect={setSelectedDate}
              className="rounded-md border border-white/20"
            />
            {selectedDate && (
              <div className="mt-4">
                <h4 className="text-white font-medium mb-2">
                  Meetings for {selectedDate.toLocaleDateString()}
                </h4>
                <div className="space-y-2">
                  {getMeetingsForDate(selectedDate).map((meeting) => (
                    <div key={meeting.id} className="bg-white/10 p-3 rounded-lg">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-white font-medium">{meeting.title}</p>
                          <div className="flex items-center gap-2 text-sm text-gray-300">
                            <Clock className="h-3 w-3" />
                            {meeting.time}
                            {meeting.reminder && <Bell className="h-3 w-3" />}
                          </div>
                        </div>
                        <div className="flex gap-1">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => startEdit(meeting)}
                            className="h-6 w-6 p-0"
                          >
                            <Edit className="h-3 w-3" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => deleteMeeting(meeting.id)}
                            className="h-6 w-6 p-0 text-red-400 hover:text-red-300"
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                      {meeting.description && (
                        <p className="text-sm text-gray-400 mt-1">{meeting.description}</p>
                      )}
                    </div>
                  ))}
                  {getMeetingsForDate(selectedDate).length === 0 && (
                    <p className="text-gray-400 text-sm">No meetings scheduled for this date</p>
                  )}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Upcoming Meetings */}
        <Card className="glass-effect border-0">
          <CardHeader>
            <CardTitle className="text-white text-lg">Upcoming Meetings</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {upcomingMeetings.map((meeting) => (
                <div key={meeting.id} className="bg-white/10 p-4 rounded-lg">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h4 className="text-white font-medium">{meeting.title}</h4>
                      <div className="flex items-center gap-4 text-sm text-gray-300 mt-1">
                        <span>{meeting.date.toLocaleDateString()}</span>
                        <div className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {meeting.time}
                        </div>
                        {meeting.reminder && (
                          <Badge variant="outline" className="text-xs">
                            <Bell className="h-2 w-2 mr-1" />
                            Reminder
                          </Badge>
                        )}
                      </div>
                      {meeting.description && (
                        <p className="text-sm text-gray-400 mt-2">{meeting.description}</p>
                      )}
                    </div>
                    <div className="flex gap-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => startEdit(meeting)}
                        className="h-6 w-6 p-0"
                      >
                        <Edit className="h-3 w-3" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => deleteMeeting(meeting.id)}
                        className="h-6 w-6 p-0 text-red-400 hover:text-red-300"
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
              {upcomingMeetings.length === 0 && (
                <p className="text-gray-400 text-center py-4">No upcoming meetings</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Edit Meeting Dialog */}
      <Dialog open={!!editingMeeting} onOpenChange={(open) => !open && setEditingMeeting(null)}>
        <DialogContent className="glass-effect border-0">
          <DialogHeader>
            <DialogTitle className="text-white">Edit Meeting</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <Input
              placeholder="Meeting title"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="bg-white/10 border-white/20 text-white placeholder:text-gray-400"
            />
            <div className="grid grid-cols-2 gap-4">
              <Input
                type="time"
                value={formData.time}
                onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                className="bg-white/10 border-white/20 text-white"
              />
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="edit-reminder"
                  checked={formData.reminder}
                  onChange={(e) => setFormData({ ...formData, reminder: e.target.checked })}
                  className="rounded"
                />
                <label htmlFor="edit-reminder" className="text-sm text-white">Set reminder</label>
              </div>
            </div>
            <CalendarComponent
              mode="single"
              selected={selectedDate}
              onSelect={setSelectedDate}
              className="rounded-md border border-white/20"
            />
            <Textarea
              placeholder="Meeting description (optional)"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="bg-white/10 border-white/20 text-white placeholder:text-gray-400"
            />
                          <Input
              placeholder="Participant Name"
              value={formData.participantName}
              onChange={(e) => setFormData({ ...formData, participantName: e.target.value })}
              className="bg-white/10 border-white/20 text-white placeholder:text-gray-400"
            />
            <Button onClick={updateMeeting} className="w-full bg-primary hover:bg-primary/80">
              Update Meeting
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}