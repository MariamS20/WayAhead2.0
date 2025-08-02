import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, Target, Calendar, CheckCircle2, Edit, Trash2, Star } from "lucide-react";
import { localStorageUtils } from "@/lib/storage";
import { UserData } from "@/types";

interface VisionItem {
  id: string;
  title: string;
  description: string;
  category: "personal" | "career" | "health" | "financial" | "relationships";
  targetDate: string;
  isCompleted: boolean;
  createdAt: string;
}

interface ActionStep {
  id: string;
  visionId: string;
  text: string;
  timeframe: "daily" | "weekly" | "monthly" | "yearly";
  isCompleted: boolean;
  dueDate?: string;
}

export default function VisionBoard() {
  const [visionItems, setVisionItems] = useState<VisionItem[]>([]);
  const [actionSteps, setActionSteps] = useState<ActionStep[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState<VisionItem | null>(null);
  const [newVision, setNewVision] = useState({
    title: "",
    description: "",
    category: "personal" as const,
    targetDate: ""
  });
  const [newStep, setNewStep] = useState({
    visionId: "",
    text: "",
    timeframe: "daily" as const
  });

  useEffect(() => {
    const userData = localStorageUtils.getUserData();
    setVisionItems(userData?.visionItems || []);
    setActionSteps(userData?.actionSteps || []);
  }, []);

  const saveToStorage = (items: VisionItem[], steps: ActionStep[]) => {
    const userData = localStorageUtils.getUserData() || {};
    localStorageUtils.updateUserData({
      ...userData,
      visionItems: items,
      actionSteps: steps
    });
  };

  const handleAddVision = () => {
    if (!newVision.title.trim()) return;

    const vision: VisionItem = {
      id: Date.now().toString(),
      title: newVision.title.trim(),
      description: newVision.description.trim(),
      category: newVision.category,
      targetDate: newVision.targetDate,
      isCompleted: false,
      createdAt: new Date().toISOString()
    };

    const updatedItems = [...visionItems, vision];
    setVisionItems(updatedItems);
    saveToStorage(updatedItems, actionSteps);

    setNewVision({ title: "", description: "", category: "personal", targetDate: "" });
    setShowForm(false);
  };

  const handleAddStep = (visionId: string) => {
    if (!newStep.text.trim()) return;

    const step: ActionStep = {
      id: Date.now().toString(),
      visionId,
      text: newStep.text.trim(),
      timeframe: newStep.timeframe,
      isCompleted: false,
      dueDate: calculateDueDate(newStep.timeframe)
    };

    const updatedSteps = [...actionSteps, step];
    setActionSteps(updatedSteps);
    saveToStorage(visionItems, updatedSteps);

    setNewStep({ visionId: "", text: "", timeframe: "daily" });
  };

  const calculateDueDate = (timeframe: ActionStep["timeframe"]): string => {
    const now = new Date();
    switch (timeframe) {
      case "daily":
        return new Date(now.getTime() + 24 * 60 * 60 * 1000).toISOString();
      case "weekly":
        return new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString();
      case "monthly":
        return new Date(now.getFullYear(), now.getMonth() + 1, now.getDate()).toISOString();
      case "yearly":
        return new Date(now.getFullYear() + 1, now.getMonth(), now.getDate()).toISOString();
      default:
        return new Date().toISOString();
    }
  };

  const toggleStepComplete = (stepId: string) => {
    const updatedSteps = actionSteps.map(step =>
      step.id === stepId ? { ...step, isCompleted: !step.isCompleted } : step
    );
    setActionSteps(updatedSteps);
    saveToStorage(visionItems, updatedSteps);
  };

  const deleteVision = (id: string) => {
    const updatedItems = visionItems.filter(item => item.id !== id);
    const updatedSteps = actionSteps.filter(step => step.visionId !== id);
    setVisionItems(updatedItems);
    setActionSteps(updatedSteps);
    saveToStorage(updatedItems, updatedSteps);
  };

  const getProgressForVision = (visionId: string) => {
    const steps = actionSteps.filter(step => step.visionId === visionId);
    if (steps.length === 0) return 0;
    const completed = steps.filter(step => step.isCompleted).length;
    return Math.round((completed / steps.length) * 100);
  };

  const categoryColors = {
    personal: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
    career: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
    health: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
    financial: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
    relationships: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200"
  };

  const timeframeColors = {
    daily: "bg-orange-100 text-orange-800 dark:bg-orange-900",
    weekly: "bg-blue-100 text-blue-800 dark:bg-blue-900",
    monthly: "bg-green-100 text-green-800 dark:bg-green-900",
    yearly: "bg-purple-100 text-purple-800 dark:bg-purple-900"
  };

  return (
    <div className="min-h-screen p-4">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold text-white">Vision Board</h1>
          <p className="text-gray-300">Create your dreams and plan the steps to achieve them</p>
        </div>

        {/* Add Vision Button */}
        <div className="flex justify-center">
          <Button
            onClick={() => setShowForm(true)}
            className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add New Vision
          </Button>
        </div>

        {/* Add Vision Form */}
        {showForm && (
          <Card className="bg-white/10 backdrop-blur-sm border-white/20">
            <CardHeader>
              <CardTitle className="text-white">Create New Vision</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Input
                placeholder="Vision title..."
                value={newVision.title}
                onChange={(e) => setNewVision(prev => ({ ...prev, title: e.target.value }))}
                className="bg-white/20 border-white/30 text-white placeholder:text-gray-300"
              />
              <Textarea
                placeholder="Describe your vision in detail..."
                value={newVision.description}
                onChange={(e) => setNewVision(prev => ({ ...prev, description: e.target.value }))}
                className="bg-white/20 border-white/30 text-white placeholder:text-gray-300"
              />
              <div className="grid grid-cols-2 gap-4">
                <select
                  value={newVision.category}
                  onChange={(e) => setNewVision(prev => ({ ...prev, category: e.target.value as any }))}
                  className="p-2 rounded-md bg-white/20 border border-white/30 text-white"
                >
                  <option value="personal">Personal</option>
                  <option value="career">Career</option>
                  <option value="health">Health</option>
                  <option value="financial">Financial</option>
                  <option value="relationships">Relationships</option>
                </select>
                <Input
                  type="date"
                  value={newVision.targetDate}
                  onChange={(e) => setNewVision(prev => ({ ...prev, targetDate: e.target.value }))}
                  className="bg-white/20 border-white/30 text-white"
                />
              </div>
              <div className="flex gap-2">
                <Button onClick={handleAddVision} className="bg-green-600 hover:bg-green-700">
                  Create Vision
                </Button>
                <Button variant="outline" onClick={() => setShowForm(false)}>
                  Cancel
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Vision Items */}
        <div className="grid gap-6">
          {visionItems.map((vision) => {
            const steps = actionSteps.filter(step => step.visionId === vision.id);
            const progress = getProgressForVision(vision.id);

            return (
              <Card key={vision.id} className="bg-white/10 backdrop-blur-sm border-white/20">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Star className="h-5 w-5 text-yellow-400" />
                        <CardTitle className="text-white">{vision.title}</CardTitle>
                        <Badge className={categoryColors[vision.category]}>
                          {vision.category}
                        </Badge>
                      </div>
                      <p className="text-gray-300">{vision.description}</p>
                      {vision.targetDate && (
                        <p className="text-sm text-gray-400">
                          Target: {new Date(vision.targetDate).toLocaleDateString()}
                        </p>
                      )}
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => deleteVision(vision.id)}
                      className="text-red-400 hover:text-red-300"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                  
                  {steps.length > 0 && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-300">Progress</span>
                        <span className="text-white">{progress}%</span>
                      </div>
                      <Progress value={progress} className="h-2" />
                    </div>
                  )}
                </CardHeader>

                <CardContent>
                  <Tabs defaultValue="steps" className="w-full">
                    <TabsList className="grid w-full grid-cols-2">
                      <TabsTrigger value="steps">Action Steps</TabsTrigger>
                      <TabsTrigger value="add">Add Step</TabsTrigger>
                    </TabsList>
                    
                    <TabsContent value="steps" className="space-y-3">
                      {steps.length === 0 ? (
                        <p className="text-gray-400 text-center py-4">
                          No action steps yet. Add some to get started!
                        </p>
                      ) : (
                        <div className="space-y-2">
                          {["daily", "weekly", "monthly", "yearly"].map((timeframe) => {
                            const timeframeSteps = steps.filter(step => step.timeframe === timeframe);
                            if (timeframeSteps.length === 0) return null;

                            return (
                              <div key={timeframe} className="space-y-2">
                                <h4 className="text-sm font-medium text-white capitalize">
                                  {timeframe} Actions
                                </h4>
                                {timeframeSteps.map((step) => (
                                  <div
                                    key={step.id}
                                    className="flex items-center gap-3 p-3 bg-white/5 rounded-lg"
                                  >
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      onClick={() => toggleStepComplete(step.id)}
                                      className="p-0 h-auto"
                                    >
                                      <CheckCircle2
                                        className={`h-5 w-5 ${
                                          step.isCompleted
                                            ? "text-green-400"
                                            : "text-gray-400"
                                        }`}
                                      />
                                    </Button>
                                    <span
                                      className={`flex-1 ${
                                        step.isCompleted
                                          ? "line-through text-gray-500"
                                          : "text-white"
                                      }`}
                                    >
                                      {step.text}
                                    </span>
                                    <Badge className={timeframeColors[step.timeframe]}>
                                      {step.timeframe}
                                    </Badge>
                                  </div>
                                ))}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </TabsContent>
                    
                    <TabsContent value="add" className="space-y-4">
                      <Input
                        placeholder="What step will you take?"
                        value={newStep.visionId === vision.id ? newStep.text : ""}
                        onChange={(e) => setNewStep(prev => ({ 
                          ...prev, 
                          visionId: vision.id, 
                          text: e.target.value 
                        }))}
                        className="bg-white/20 border-white/30 text-white placeholder:text-gray-300"
                      />
                      <select
                        value={newStep.visionId === vision.id ? newStep.timeframe : "daily"}
                        onChange={(e) => setNewStep(prev => ({ 
                          ...prev, 
                          timeframe: e.target.value as any 
                        }))}
                        className="w-full p-2 rounded-md bg-white/20 border border-white/30 text-white"
                      >
                        <option value="daily">Daily Action</option>
                        <option value="weekly">Weekly Goal</option>
                        <option value="monthly">Monthly Milestone</option>
                        <option value="yearly">Yearly Objective</option>
                      </select>
                      <Button
                        onClick={() => handleAddStep(vision.id)}
                        className="w-full bg-blue-600 hover:bg-blue-700"
                      >
                        Add Action Step
                      </Button>
                    </TabsContent>
                  </Tabs>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {visionItems.length === 0 && !showForm && (
          <Card className="bg-white/10 backdrop-blur-sm border-white/20">
            <CardContent className="text-center py-12">
              <Target className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-white mb-2">No Visions Yet</h3>
              <p className="text-gray-300 mb-4">
                Start by creating your first vision. What do you want to achieve?
              </p>
              <Button
                onClick={() => setShowForm(true)}
                className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
              >
                <Plus className="h-4 w-4 mr-2" />
                Create Your First Vision
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}