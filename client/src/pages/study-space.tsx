import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { BookOpen, Play, Pause, Square, Upload, X, RotateCcw } from "lucide-react";
import { localStorageUtils } from "@/lib/storage";

interface Book {
  id: string;
  name: string;
  file: File | null;
  url: string | null;
}

export default function StudySpace() {
  const [books, setBooks] = useState<Book[]>([]);
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [studyTime, setStudyTime] = useState(25 * 60); // 25 minutes in seconds
  const [isActive, setIsActive] = useState(false);
  const [totalStudyTime, setTotalStudyTime] = useState(0);

  useEffect(() => {
    const userData = localStorageUtils.getUserData();
    if (userData?.books) {
      setBooks(userData.books);
    }
    if (userData?.totalStudyTime) {
      setTotalStudyTime(userData.totalStudyTime);
    }
  }, []);

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;

    if (isActive && studyTime > 0) {
      interval = setInterval(() => {
        setStudyTime(time => {
          if (time <= 1) {
            setIsActive(false);
            const newTotal = totalStudyTime + (25 * 60);
            setTotalStudyTime(newTotal);
            localStorageUtils.updateUserData({ totalStudyTime: newTotal });

            // Update today's streak data
            updateStreakData(newTotal);

            alert("Study session complete! Great job!");
            return 25 * 60;
          }
          return time - 1;
        });
      }, 1000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isActive, studyTime, totalStudyTime]);

  const updateStreakData = (newStudyTime: number) => {
    const today = new Date().toDateString();
    const savedStreak = localStorage.getItem('streakData');
    let streakData = savedStreak ? JSON.parse(savedStreak) : [];

    const todayIndex = streakData.findIndex((day: any) => day.date === today);
    if (todayIndex >= 0) {
      streakData[todayIndex].studyTime = newStudyTime;
    } else {
      streakData.push({
        date: today,
        workoutCompleted: false,
        mood: "Not set",
        habits: [],
        studyTime: newStudyTime
      });
    }

    localStorage.setItem('streakData', JSON.stringify(streakData));
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || file.type !== 'application/pdf') {
      alert('Please select a PDF file');
      return;
    }

    if (books.length >= 5) {
      alert('You can only upload a maximum of 5 books');
      return;
    }

    const url = URL.createObjectURL(file);
    const newBook: Book = {
      id: Date.now().toString(),
      name: file.name.replace('.pdf', ''),
      file: file,
      url: url
    };

    const updatedBooks = [...books, newBook];
    setBooks(updatedBooks);
    localStorageUtils.updateUserData({ books: updatedBooks });
  };

  const removeBook = (id: string) => {
    const updatedBooks = books.filter(book => book.id !== id);
    setBooks(updatedBooks);
    localStorageUtils.updateUserData({ books: updatedBooks });

    if (selectedBook?.id === id) {
      setSelectedBook(null);
    }
  };

  const resetTimer = () => {
    setStudyTime(25 * 60);
    setIsActive(false);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen p-4 md:p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Study Space</h1>
          <p className="text-gray-300">Upload your books and use the Pomodoro timer to stay focused</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Book Library */}
          <Card className="bg-white/10 backdrop-blur-sm border-white/20">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <BookOpen className="h-5 w-5" />
                My Library ({books.length}/5)
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-2">
                <Input
                  type="file"
                  accept=".pdf"
                  onChange={handleFileUpload}
                  disabled={books.length >= 5}
                  className="bg-white/10 border-white/20 text-white file:bg-white/20 file:text-white file:border-0"
                />
                <Button
                  onClick={() => document.querySelector('input[type="file"]')?.click()}
                  disabled={books.length >= 5}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  <Upload className="h-4 w-4" />
                </Button>
              </div>

              <div className="space-y-2 max-h-64 overflow-y-auto">
                {books.map((book) => (
                  <div
                    key={book.id}
                    className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                      selectedBook?.id === book.id
                        ? 'bg-blue-600/20 border-blue-400'
                        : 'bg-white/5 border-white/10 hover:bg-white/10'
                    }`}
                    onClick={() => setSelectedBook(book)}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-white font-medium">{book.name}</span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          removeBook(book.id);
                        }}
                        className="text-red-400 hover:text-red-300"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
                {books.length === 0 && (
                  <p className="text-gray-400 text-center py-4">
                    No books uploaded yet. Upload your first PDF!
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Pomodoro Timer */}
          <Card className="bg-white/10 backdrop-blur-sm border-white/20">
            <CardHeader>
              <CardTitle className="text-white text-center">Pomodoro Timer</CardTitle>
            </CardHeader>
            <CardContent className="text-center space-y-6">
              <div className="text-6xl font-bold text-white">
                {formatTime(studyTime)}
              </div>

              <div className="flex justify-center gap-4">
                <Button
                  onClick={() => setIsActive(!isActive)}
                  className="bg-green-600 hover:bg-green-700"
                >
                  {isActive ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                </Button>
                <Button
                  onClick={resetTimer}
                  className="bg-orange-600 hover:bg-orange-700"
                >
                  <RotateCcw className="h-4 w-4" />
                </Button>
              </div>

              <div className="text-center space-y-2">
                <p className="text-gray-300">Total Study Time Today</p>
                <p className="text-xl font-semibold text-white">
                  {Math.floor(totalStudyTime / 60)} minutes
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* PDF Viewer */}
        {selectedBook?.url && (
          <Card className="bg-white/10 backdrop-blur-sm border-white/20">
            <CardHeader>
              <CardTitle className="text-white">Reading: {selectedBook.name}</CardTitle>
            </CardHeader>
            <CardContent>
              <iframe
                src={selectedBook.url}
                className="w-full h-96 rounded-lg"
                title={selectedBook.name}
              />
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}