
import { useState, useEffect } from 'react';

interface BackgroundOption {
  id: string;
  name: string;
  bodyClass: string;
}

const backgroundOptions: BackgroundOption[] = [
  {
    id: 'default',
    name: 'Default Space',
    bodyClass: 'bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900'
  },
  {
    id: 'rocket',
    name: 'Rocket Launch',
    bodyClass: 'bg-gradient-to-br from-gray-900 via-blue-900 to-black'
  },
  {
    id: 'ocean',
    name: 'Ocean Deep',
    bodyClass: 'bg-gradient-to-br from-blue-900 via-teal-800 to-cyan-900'
  }
];

export function SpaceBackground() {
  const [selectedBg, setSelectedBg] = useState('default');
  const [rockets, setRockets] = useState<Array<{ id: number; left: number; delay: number }>>([]);
  const [bubbles, setBubbles] = useState<Array<{ id: number; left: number; delay: number }>>([]);

  useEffect(() => {
    const saved = localStorage.getItem('selectedBackground');
    if (saved && backgroundOptions.find(bg => bg.id === saved)) {
      setSelectedBg(saved);
    }
  }, []);

  useEffect(() => {
    const body = document.body;
    
    // Remove all background-related classes
    const classesToRemove = [
      'bg-gradient-to-br', 'from-indigo-900', 'via-purple-900', 'to-pink-900',
      'from-gray-900', 'via-blue-900', 'to-black',
      'from-blue-900', 'via-teal-800', 'to-cyan-900'
    ];
    
    classesToRemove.forEach(cls => {
      body.classList.remove(cls);
    });

    // Apply selected background classes
    const selected = backgroundOptions.find(bg => bg.id === selectedBg);
    if (selected) {
      const classes = selected.bodyClass.split(' ');
      classes.forEach(cls => {
        if (cls.trim()) {
          body.classList.add(cls.trim());
        }
      });
    }

    // Generate add-ons based on background type
    if (selectedBg === 'rocket') {
      const newRockets = Array.from({ length: 3 }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        delay: Math.random() * 5
      }));
      setRockets(newRockets);
      setBubbles([]);
    } else if (selectedBg === 'ocean') {
      const newBubbles = Array.from({ length: 8 }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        delay: Math.random() * 3
      }));
      setBubbles(newBubbles);
      setRockets([]);
    } else {
      setRockets([]);
      setBubbles([]);
    }

    localStorage.setItem('selectedBackground', selectedBg);
  }, [selectedBg]);

  return (
    <div className="fixed inset-0 -z-10">
      {/* Background Selector */}
      <div className="absolute top-4 right-4 z-50">
        <select
          value={selectedBg}
          onChange={(e) => setSelectedBg(e.target.value)}
          className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-lg px-3 py-2 text-white text-sm"
        >
          {backgroundOptions.map(option => (
            <option key={option.id} value={option.id} className="text-black">
              {option.name}
            </option>
          ))}
        </select>
      </div>

      {/* Rocket Animation */}
      {rockets.map(rocket => (
        <div
          key={rocket.id}
          className="absolute animate-rocket-launch"
          style={{
            left: `${rocket.left}%`,
            animationDelay: `${rocket.delay}s`
          }}
        >
          🚀
        </div>
      ))}

      {/* Ocean Bubbles */}
      {bubbles.map(bubble => (
        <div
          key={bubble.id}
          className="absolute animate-bubble-float"
          style={{
            left: `${bubble.left}%`,
            animationDelay: `${bubble.delay}s`
          }}
        >
          <div className="w-2 h-2 bg-blue-200/30 rounded-full"></div>
        </div>
      ))}

      {/* Stars */}
      <div className="absolute inset-0">
        {Array.from({ length: 50 }).map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 bg-white rounded-full animate-pulse"
            style={{
              top: `${Math.random() * 100}%`,
              left: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 3}s`
            }}
          />
        ))}
      </div>
    </div>
  );
}
