import { useState, useRef, useEffect } from 'react';
import { MessageCircle, Send, X, Maximize2, Minimize2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';

interface Message {
  id: string;
  content: string;
  isUser: boolean;
  timestamp: Date;
}

interface AIChatProps {
  isOpen: boolean;
  onToggle: () => void;
}

export function AIChat({ isOpen, onToggle }: AIChatProps) {
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [dailyPrompts, setDailyPrompts] = useState(10);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const today = new Date().toDateString();
    const savedData = localStorage.getItem('aiChatData');

    if (savedData) {
      const data = JSON.parse(savedData);
      if (data.date === today) {
        setDailyPrompts(data.remainingPrompts);
        setMessages(data.messages || []);
      } else {
        // New day, reset prompts
        setDailyPrompts(10);
        setMessages([]);
        const welcomeMessage: Message = {
          id: Date.now().toString(),
          content: "Hi! How was your day? Do you want to talk about it or learn more about the app? I'm here to listen and help you on your journey.",
          isUser: false,
          timestamp: new Date()
        };
        setMessages([welcomeMessage]);
      }
    } else {
      // First time user
      const welcomeMessage: Message = {
        id: Date.now().toString(),
        content: "Hi! How was your day? Do you want to talk about it or learn more about the app? I'm here to listen and help you on your journey.",
        isUser: false,
        timestamp: new Date()
      };
      setMessages([welcomeMessage]);
    }
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const saveData = () => {
    const today = new Date().toDateString();
    const data = {
      date: today,
      remainingPrompts: dailyPrompts,
      messages: messages
    };
    localStorage.setItem('aiChatData', JSON.stringify(data));
  };

  const handleSend = async () => {
    if (!inputValue.trim() || dailyPrompts <= 0) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      content: inputValue,
      isUser: true,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setDailyPrompts(prev => prev - 1);

    // Simulate AI response with therapeutic approach
    setTimeout(() => {
      const aiResponse = generateTherapeuticResponse(inputValue);
      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: aiResponse,
        isUser: false,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, aiMessage]);
      saveData();
    }, 1000);
  };

  const generateTherapeuticResponse = (input: string): string => {
    const lowerInput = input.toLowerCase();

    if (lowerInput.includes('sad') || lowerInput.includes('down') || lowerInput.includes('depressed')) {
      return "I hear that you're feeling down. That's completely valid, and I want you to know that your feelings matter. Sometimes difficult emotions can teach us important things about ourselves. Would you like to explore what might be contributing to these feelings, or would you prefer to focus on some coping strategies that might help you feel better?";
    }

    if (lowerInput.includes('stress') || lowerInput.includes('anxious') || lowerInput.includes('worried')) {
      return "It sounds like you're experiencing some stress or anxiety. These feelings are very common and you're not alone in this. Have you tried any breathing exercises or mindfulness techniques? Sometimes taking a few minutes to ground yourself can make a real difference. What's been the most stressful part of your day?";
    }

    if (lowerInput.includes('happy') || lowerInput.includes('good') || lowerInput.includes('great')) {
      return "It's wonderful to hear that you're feeling positive! I love seeing when things are going well for you. What's been the highlight of your day? Celebrating these moments, even the small ones, can really help maintain that positive energy.";
    }

    if (lowerInput.includes('app') || lowerInput.includes('feature') || lowerInput.includes('help')) {
      return "I'm glad you're interested in exploring the app! WayAhead has several features designed to support your wellbeing journey. You can track your habits, work out, manage meetings, journal your thoughts, use the study space with pomodoro timers, and even schedule automated emails. Which area of your life would you most like to focus on improving right now?";
    }

    if (lowerInput.includes('email') && (lowerInput.includes('boss') || lowerInput.includes('professor') || lowerInput.includes('intern') || lowerInput.includes('colleague'))) {
      return "I can help you schedule emails! The free email system is ready to use. Here's how: 1) Go to the Email Automation section to add your contacts, 2) The system will automatically generate professional emails, and 3) Schedule them for any time you want. Try saying 'Schedule an email to my boss tomorrow about vacation' and I'll create the perfect professional message!";
    }

    if (lowerInput.includes('schedule') && lowerInput.includes('email')) {
      return "Perfect! I can help you schedule emails using our free automation system. Just tell me: 1) Who you want to email (boss, professor, etc.), 2) What it's about, and 3) When to send it. For example: 'Send my professor an email Friday about the project deadline' and I'll write a professional email and schedule it automatically!";
    }

    // Enhanced email scheduling with specific scenarios
    if (lowerInput.includes('boss') && (lowerInput.includes('time off') || lowerInput.includes('vacation') || lowerInput.includes('leave'))) {
      return "I'll help you write a professional time-off request email to your boss! First, make sure you've added your boss to your contacts in the Email Automation section. Then I can generate a polite, professional email asking for time off. When would you like to send it?";
    }

    if (lowerInput.includes('professor') && (lowerInput.includes('deadline') || lowerInput.includes('project') || lowerInput.includes('assignment'))) {
      return "I can help you write a professional email to your professor about project deadlines or assignments. Add your professor to your contacts in Email Automation, and I'll create a respectful, academic-style email. What specific topic do you need to discuss?";
    }

    if (lowerInput.includes('intern') && (lowerInput.includes('meeting') || lowerInput.includes('task') || lowerInput.includes('training'))) {
      return "I'll help you write a clear, supportive email to an intern about meetings, tasks, or training. This is great for mentoring! Add the intern to your contacts, and I'll generate a professional yet encouraging message. What would you like to communicate?";
    }

    if (lowerInput.includes('tired') || lowerInput.includes('exhausted') || lowerInput.includes('sleep')) {
      return "Feeling tired can really affect everything else in our lives. Good sleep is so important for our mental and physical health. Have you been getting enough rest lately? Sometimes establishing a evening routine or addressing what's keeping us up can make a big difference. What's your sleep schedule like?";
    }

    return "Thank you for sharing that with me. I'm here to listen and support you. It takes courage to open up about how you're feeling. Is there anything specific you'd like to talk through or explore together? Remember, every step forward, no matter how small, is progress worth celebrating.";
  };

  const chatSize = isFullScreen ? 'fixed inset-4 z-50' : 'w-80 h-96';

  if (!isOpen) {
    return (
      <Button
        onClick={onToggle}
        className="fixed bottom-4 right-4 rounded-full w-12 h-12 bg-blue-600 hover:bg-blue-700 z-40"
      >
        <MessageCircle className="h-6 w-6" />
      </Button>
    );
  }

  return (
    <Card className={`fixed bottom-4 right-4 ${chatSize} bg-white dark:bg-gray-800 shadow-xl border`}>
      <div className="flex flex-col h-full">
        {/* Header */}
        <div className="flex items-center justify-between p-3 border-b border-gray-200 dark:border-gray-700">
          <div>
            <h3 className="font-semibold text-gray-900 dark:text-white">AI Assistant</h3>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {dailyPrompts} prompts remaining today
            </p>
          </div>
          <div className="flex gap-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsFullScreen(!isFullScreen)}
              className="h-6 w-6 p-0"
            >
              {isFullScreen ? <Minimize2 className="h-3 w-3" /> : <Maximize2 className="h-3 w-3" />}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                onToggle();
                setIsFullScreen(false);
              }}
              className="h-6 w-6 p-0"
            >
              <X className="h-3 w-3" />
            </Button>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-3 space-y-3">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.isUser ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[80%] p-2 rounded-lg text-sm ${
                  message.isUser
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white'
                }`}
              >
                {message.content}
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="p-3 border-t border-gray-200 dark:border-gray-700">
          {dailyPrompts > 0 ? (
            <div className="flex gap-2">
              <Input
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Type your message..."
                className="flex-1"
              />
              <Button onClick={handleSend} size="sm" className="bg-blue-600 hover:bg-blue-700">
                <Send className="h-4 w-4" />
              </Button>
            </div>
          ) : (
            <p className="text-center text-sm text-gray-500 dark:text-gray-400">
              You've used all your daily prompts. Come back tomorrow!
            </p>
          )}
        </div>
      </div>
    </Card>
  );
}