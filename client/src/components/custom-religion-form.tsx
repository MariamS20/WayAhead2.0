import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, X } from "lucide-react";

interface CustomReligionFormProps {
  customReligion: string;
  setCustomReligion: (value: string) => void;
  customPractices: string[];
  setCustomPractices: (practices: string[]) => void;
  newPractice: string;
  setNewPractice: (value: string) => void;
  onSave: () => void;
  onCancel: () => void;
}

export function CustomReligionForm({
  customReligion,
  setCustomReligion,
  customPractices,
  setCustomPractices,
  newPractice,
  setNewPractice,
  onSave,
  onCancel
}: CustomReligionFormProps) {
  const addPractice = () => {
    if (newPractice.trim() && !customPractices.includes(newPractice.trim())) {
      setCustomPractices([...customPractices, newPractice.trim()]);
      setNewPractice("");
    }
  };

  const removePractice = (practice: string) => {
    setCustomPractices(customPractices.filter(p => p !== practice));
  };

  return (
    <Card className="bg-white dark:bg-black border-gray-300 dark:border-gray-700">
      <CardHeader>
        <CardTitle className="text-black dark:text-white">Custom Religion Setup</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <Label htmlFor="religion-name" className="text-black dark:text-white">Religion Name</Label>
          <Input
            id="religion-name"
            value={customReligion}
            onChange={(e) => setCustomReligion(e.target.value)}
            placeholder="Enter your religion or belief system"
            className="border-gray-300 dark:border-gray-600 bg-white/90 dark:bg-gray-700/90 text-gray-800 dark:text-gray-200"
          />
        </div>

        <div>
          <Label className="text-black dark:text-white">Religious Practices</Label>
          <div className="flex space-x-2 mt-2">
            <Input
              value={newPractice}
              onChange={(e) => setNewPractice(e.target.value)}
              placeholder="Add a practice (e.g., Morning prayer, Meditation)"
              className="border-gray-300 dark:border-gray-600 bg-white/90 dark:bg-gray-700/90 text-gray-800 dark:text-gray-200"
              onKeyPress={(e) => e.key === 'Enter' && addPractice()}
            />
            <Button
              onClick={addPractice}
              size="sm"
              className="bg-indigo-600 dark:bg-indigo-500 text-white hover:bg-indigo-700 dark:hover:bg-indigo-600"
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>

          {customPractices.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {customPractices.map((practice, index) => (
                <Badge
                  key={index}
                  variant="outline"
                  className="border-gray-300 dark:border-gray-700 text-black dark:text-white bg-white dark:bg-black"
                >
                  {practice}
                  <Button
                    variant="ghost"
                    size="sm"
                    className="ml-1 h-auto p-0"
                    onClick={() => removePractice(practice)}
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </Badge>
              ))}
            </div>
          )}
        </div>

        <div className="flex space-x-3">
          <Button
            onClick={onSave}
            disabled={!customReligion.trim() || customPractices.length === 0}
            className="bg-indigo-600 dark:bg-indigo-500 text-white hover:bg-indigo-700 dark:hover:bg-indigo-600"
          >
            Save & Continue
          </Button>
          <Button
            variant="outline"
            onClick={onCancel}
            className="border-gray-300 dark:border-gray-700 text-black dark:text-white hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            Cancel
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}