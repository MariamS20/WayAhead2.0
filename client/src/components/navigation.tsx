import { Link, useLocation } from "wouter";
import { Home, CheckSquare, BookOpen, Smile, Rocket, MoreHorizontal, X, Gamepad2, User, Clock, GraduationCap, MessageCircle, Calendar, Heart, Bell, Mail } from "lucide-react";
import { useState } from "react";
import { ThemeToggle } from "@/components/theme-toggle";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Notifications } from "@/components/notifications";


export function Navigation() {
  const [location] = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const navItems = [
    { path: "/home", label: "Home", icon: Home },
    { path: "/todo", label: "To-Do List", icon: CheckSquare },
    { path: "/habit-tracker", label: "Habits", icon: Rocket },
    { path: "/mood", label: "Mood", icon: Smile },
    { path: "/journal", label: "Journal", icon: BookOpen },
    { path: "/free-reflection", label: "Brain Dump", icon: Heart },
    { path: "/study-space", label: "Study Space", icon: GraduationCap },
    { path: "/workout-timer", label: "Workout", icon: Clock },
    { path: "/religion", label: "Religion", icon: User },
    { path: "/meetings", label: "Meetings", icon: Calendar },
    { path: "/email-automation", label: "Email Automation", icon: Mail },
    { path: "/about-me", label: "About Me", icon: User },
  ];

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const closeMenu = () => {
    setIsMenuOpen(false);
  };

  return (
    <>
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white dark:bg-black border-b border-gray-300 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              {/* Always show Home */}
              <Link href="/home">
                <div className={`flex items-center space-x-1 px-2 py-2 rounded-lg transition-all duration-300 cursor-pointer ${
                  location === "/home" 
                    ? "bg-gray-200 dark:bg-gray-800 text-black dark:text-white" 
                    : "text-gray-600 dark:text-gray-400 hover:text-black dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800"
                }`}>
                  <Home className="h-4 w-4" />
                  <span className="text-xs font-medium hidden md:inline">Home</span>
                </div>
              </Link>

              {/* Notifications */}
              <div className="flex items-center px-1">
                <Notifications />
              </div>

              {/* Theme Toggle */}
              <div className="flex items-center px-1">
                <ThemeToggle />
              </div>

              {/* DLMS Title */}
              <h1 className="text-lg font-bold text-black dark:text-white">WayAhead</h1>

              {/* Menu Button */}
              <button
                onClick={toggleMenu}
                className="flex items-center space-x-1 px-2 py-2 rounded-lg transition-all duration-300 text-gray-600 dark:text-gray-400 hover:text-black dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                {isMenuOpen ? (
                  <X className="h-4 w-4" />
                ) : (
                  <MoreHorizontal className="h-4 w-4" />
                )}
                <span className="text-xs font-medium hidden md:inline">Menu</span>
              </button>
            </div>
          </div>
        </div>

        {/* Dropdown Menu */}
        {isMenuOpen && (
          <div className="absolute top-full right-4 mt-2 w-56 bg-white dark:bg-black border border-gray-300 dark:border-gray-700 rounded-lg shadow-xl overflow-hidden max-h-96 overflow-y-auto">
            <div className="py-1">
              {navItems.slice(1, navItems.length - 1).map((item) => {
                const Icon = item.icon;
                const isActive = location === item.path;
                return (
                  <Link
                    key={item.path}
                    href={item.path}
                    onClick={closeMenu}
                  >
                    <div className={`flex items-center space-x-2 px-3 py-2 transition-all duration-200 cursor-pointer ${
                      isActive
                        ? "bg-gray-200 dark:bg-gray-800 text-black dark:text-white"
                        : "text-gray-600 dark:text-gray-400 hover:text-black dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800"
                    }`}>
                      <Icon className="h-3 w-3 flex-shrink-0" />
                      <span className="text-xs font-medium truncate">{item.label}</span>
                    </div>
                  </Link>
                );
              })}
              {navItems.slice(navItems.length - 1).map((item) => {
                const Icon = item.icon;
                const isActive = location === item.path;
                return (
                  <Link
                    key={item.path}
                    href={item.path}
                    onClick={closeMenu}
                  >
                    <div className={`flex items-center space-x-2 px-3 py-2 transition-all duration-200 cursor-pointer ${
                      isActive
                        ? "bg-gray-200 dark:bg-gray-800 text-black dark:text-white"
                        : "text-gray-600 dark:text-gray-400 hover:text-black dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800"
                    }`}>
                      <Icon className="h-3 w-3 flex-shrink-0" />
                      <span className="text-xs font-medium truncate">{item.label}</span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </nav>

      {/* Click overlay to close menu */}
      {isMenuOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black/20 dark:bg-white/20"
          onClick={closeMenu}
        />
      )}
    </>
  );
}