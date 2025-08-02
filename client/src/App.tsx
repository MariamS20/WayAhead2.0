import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/theme-provider";
import { SpaceBackground } from "@/components/space-background";
import { ProgressHeader } from "@/components/progress-header";
import { Navigation } from "@/components/navigation";
import { AIChat } from "@/components/ai-chat";
import { useLocation } from "wouter";
import { useState } from "react";
import Home from "@/pages/home";
import LanguageSelection from "@/pages/language-selection";
import Welcome from "@/pages/welcome";
import HabitTracker from "@/pages/habit-tracker";
import Reflection from "@/pages/reflection";
import Religion from "@/pages/religion";
import WorkoutTimer from "@/pages/workout-timer";
import Feedback from "@/pages/feedback";
import Todo from "@/pages/todo";
import Journal from "@/pages/journal";
import Mood from "@/pages/mood";
import BreakTime from "@/pages/break-time";
import AboutMe from "@/pages/about-me";
import NotFound from "@/pages/not-found";
import StudySpacePage from "@/pages/study-space";
import FreeReflection from "@/pages/free-reflection";
import VisionBoard from "@/pages/vision-board";
import Survey from "@/pages/survey";
import Meetings from "@/pages/meetings";
import EmailAutomation from "@/pages/email-automation";

function Router() {
  const [location] = useLocation();
  const [isChatOpen, setIsChatOpen] = useState(false);

  // Determine current page number for progress indicator
  const getCurrentPage = () => {
    switch (location) {
      case "/language-selection":
        return 1;
      case "/welcome":
        return 2;
      case "/habit-tracker":
        return 3;
      case "/reflection":
        return 4;
      case "/religion":
        return 5;
      case "/workout-timer":
        return 6;
      case "/feedback":
        return 7;
      default:
        return 0; // For main app pages (home, todo, journal, mood)
    }
  };

  const showProgressHeader = () => {
    const habitPages = ["/welcome", "/habit-tracker", "/reflection", "/religion", "/workout-timer", "/feedback"];
    return habitPages.includes(location);
  };

  const showNavigation = location !== "/welcome" && location !== "/language-selection";

  return (
    <div className="min-h-screen relative">
      <SpaceBackground />
      {showProgressHeader() && <ProgressHeader currentPage={getCurrentPage()} />}
      {showNavigation && <Navigation />}
      <main className={`${showProgressHeader() ? "pt-16" : showNavigation ? "pt-16" : "pt-0"}`}>
        <Switch>
          <Route path="/" component={LanguageSelection} />
          <Route path="/language-selection" component={LanguageSelection} />
          <Route path="/welcome" component={Welcome} />
          <Route path="/habit-tracker" component={HabitTracker} />
          <Route path="/reflection" component={Reflection} />
          <Route path="/religion" component={Religion} />
          <Route path="/workout-timer" component={WorkoutTimer} />
          <Route path="/feedback" component={Feedback} />
          <Route path="/home" component={Home} />
          <Route path="/todo" component={Todo} />
          <Route path="/journal" component={Journal} />
          <Route path="/mood" component={Mood} />
          <Route path="/break-time" component={BreakTime} />
          <Route path="/about-me" component={AboutMe} />
          <Route path="/study-space" component={StudySpacePage} />
          <Route path="/free-reflection" component={FreeReflection} />
          <Route path="/vision-board" component={VisionBoard} />
          <Route path="/survey" component={Survey} />
          <Route path="/meetings" component={Meetings} />
          <Route path="/email-automation" component={EmailAutomation} />
          <Route component={NotFound} />
        </Switch>
      </main>
      <AIChat isOpen={isChatOpen} onToggle={() => setIsChatOpen(!isChatOpen)} />
    </div>
  );
}

function App() {
  return (
    <ThemeProvider defaultTheme="dark">
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Router />
          <Toaster />
        </TooltipProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}

export default App;