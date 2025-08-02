import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Heart, MessageSquare, Calendar, Save, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useUser } from "@/hooks/use-user";
import { format } from "date-fns";

interface ReflectionEntry {
  id: string;
  title: string;
  content: string;
  emotion: string;
  date: string;
  tags: string[];
}

export default function FreeReflection() {
  const [currentEntry, setCurrentEntry] = useState({
    title: "",
    content: "",
    emotion: "",
    tags: "",
  });
  const [editingId, setEditingId] = useState<string | null>(null);
  const { toast } = useToast();
  const { user, updateUser } = useUser();

  const saveMutation = useMutation({
    mutationFn: async (entry: Omit<ReflectionEntry, 'id' | 'date'>) => {
      const reflectionEntry = {
        ...entry,
        id: editingId || Date.now().toString(),
        date: new Date().toISOString(),
        tags: entry.tags.split(',').map(tag => tag.trim()).filter(tag => tag.length > 0),
      };

      const existingEntries = user?.reflectionEntries || [];
      const updatedEntries = editingId
        ? existingEntries.map((e: string) => {
            const parsed = JSON.parse(e);
            return parsed.id === editingId ? JSON.stringify(reflectionEntry) : e;
          })
        : [...existingEntries, JSON.stringify(reflectionEntry)];

      return updateUser({ reflectionEntries: updatedEntries });
    },
    onSuccess: () => {
      setCurrentEntry({ title: "", content: "", emotion: "", tags: "" });
      setEditingId(null);
      toast({
        title: "Reflection saved",
        description: "Your thoughts have been captured safely.",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to save reflection",
        variant: "destructive",
      });
    },
  });

  const deleteEntry = (id: string) => {
    const existingEntries = user?.reflectionEntries || [];
    const updatedEntries = existingEntries.filter((e: string) => {
      const parsed = JSON.parse(e);
      return parsed.id !== id;
    });

    updateUser({ reflectionEntries: updatedEntries });
    toast({
      title: "Reflection deleted",
      description: "The entry has been removed.",
    });
  };

  const editEntry = (entry: ReflectionEntry) => {
    setCurrentEntry({
      title: entry.title,
      content: entry.content,
      emotion: entry.emotion,
      tags: entry.tags.join(', '),
    });
    setEditingId(entry.id);
  };

  const reflectionEntries = user?.reflectionEntries?.map((entry: string) => JSON.parse(entry)) || [];

  return (
    <div className="container mx-auto p-4 space-y-6">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
          Free Reflection Space
        </h1>
        <p className="text-muted-foreground">
          Express your thoughts, emotions, and daily reflections without restrictions
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Entry Form */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageSquare className="h-5 w-5" />
              {editingId ? "Edit Reflection" : "New Reflection"}
            </CardTitle>
            <CardDescription>
              Pour your heart out. This is your safe space.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                placeholder="What's on your mind?"
                value={currentEntry.title}
                onChange={(e) => setCurrentEntry(prev => ({ ...prev, title: e.target.value }))}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="emotion">Current Emotion</Label>
              <Input
                id="emotion"
                placeholder="How are you feeling?"
                value={currentEntry.emotion}
                onChange={(e) => setCurrentEntry(prev => ({ ...prev, emotion: e.target.value }))}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="tags">Tags (comma-separated)</Label>
              <Input
                id="tags"
                placeholder="personal, growth, challenges, success"
                value={currentEntry.tags}
                onChange={(e) => setCurrentEntry(prev => ({ ...prev, tags: e.target.value }))}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="content">Your Reflection</Label>
              <Textarea
                id="content"
                placeholder="Write freely about your thoughts, feelings, experiences, or anything that comes to mind..."
                value={currentEntry.content}
                onChange={(e) => setCurrentEntry(prev => ({ ...prev, content: e.target.value }))}
                rows={8}
                className="resize-none"
              />
            </div>

            <div className="flex gap-2">
              <Button
                onClick={() => saveMutation.mutate(currentEntry)}
                disabled={!currentEntry.title || !currentEntry.content || saveMutation.isPending}
                className="flex-1"
              >
                <Save className="h-4 w-4 mr-2" />
                {editingId ? "Update" : "Save"} Reflection
              </Button>
              {editingId && (
                <Button
                  variant="outline"
                  onClick={() => {
                    setCurrentEntry({ title: "", content: "", emotion: "", tags: "" });
                    setEditingId(null);
                  }}
                >
                  Cancel
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Reflection History */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Your Reflections
            </CardTitle>
            <CardDescription>
              {reflectionEntries.length === 0 
                ? "No reflections yet. Start writing your first one!" 
                : `${reflectionEntries.length} reflection${reflectionEntries.length !== 1 ? 's' : ''} captured`}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[600px] pr-4">
              {reflectionEntries.length === 0 ? (
                <div className="text-center py-8">
                  <Heart className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <p className="text-muted-foreground">
                    Your reflection journey starts here. Share your first thought!
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {reflectionEntries.map((entry: ReflectionEntry) => (
                    <Card key={entry.id} className="p-4">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex-1">
                          <h3 className="font-semibold">{entry.title}</h3>
                          <p className="text-sm text-muted-foreground">
                            {format(new Date(entry.date), 'PPP')} • {entry.emotion}
                          </p>
                        </div>
                        <div className="flex gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => editEntry(entry)}
                          >
                            Edit
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => deleteEntry(entry.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                      
                      <p className="text-sm mb-3 whitespace-pre-wrap">{entry.content}</p>
                      
                      {entry.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {entry.tags.map((tag, index) => (
                            <Badge key={index} variant="secondary" className="text-xs">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </Card>
                  ))}
                </div>
              )}
            </ScrollArea>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}