
import { LanguageContent } from "@/types";

export const translations: LanguageContent = {
  welcome: {
    english: "Welcome to DLMS",
    spanish: "Bienvenido a DLMS",
    german: "Willkommen bei DLMS",
    mandarin: "欢迎来到 DLMS"
  },
  selectLanguage: {
    english: "Select Your Language",
    spanish: "Selecciona tu idioma",
    german: "Wähle deine Sprache",
    mandarin: "选择您的语言"
  },
  continue: {
    english: "Continue",
    spanish: "Continuar",
    german: "Weiter",
    mandarin: "继续"
  },
  habits: {
    english: "Habits",
    spanish: "Hábitos",
    german: "Gewohnheiten",
    mandarin: "习惯"
  },
  workout: {
    english: "Workout",
    spanish: "Ejercicio",
    german: "Training",
    mandarin: "锻炼"
  },
  religion: {
    english: "Religious Practices",
    spanish: "Prácticas Religiosas",
    german: "Religiöse Praktiken",
    mandarin: "宗教实践"
  },
  timer: {
    english: "Timer",
    spanish: "Cronómetro",
    german: "Timer",
    mandarin: "计时器"
  },
  start: {
    english: "Start",
    spanish: "Iniciar",
    german: "Start",
    mandarin: "开始"
  },
  pause: {
    english: "Pause",
    spanish: "Pausar",
    german: "Pause",
    mandarin: "暂停"
  },
  reset: {
    english: "Reset",
    spanish: "Reiniciar",
    german: "Zurücksetzen",
    mandarin: "重置"
  },
  complete: {
    english: "Complete",
    spanish: "Completar",
    german: "Vollständig",
    mandarin: "完成"
  },
  streak: {
    english: "Streak",
    spanish: "Racha",
    german: "Serie",
    mandarin: "连续"
  },
  days: {
    english: "days",
    spanish: "días",
    german: "Tage",
    mandarin: "天"
  },
  religiousQuestion: {
    english: "What is your religious or spiritual practice?",
    spanish: "¿Cuál es tu práctica religiosa o espiritual?",
    german: "Was ist deine religiöse oder spirituelle Praxis?",
    mandarin: "你的宗教或精神实践是什么？"
  },
  religiousSubtitle: {
    english: "Select your practice to get personalized spiritual reminders",
    spanish: "Selecciona tu práctica para recibir recordatorios espirituales personalizados",
    german: "Wähle deine Praxis für personalisierte spirituelle Erinnerungen",
    mandarin: "选择您的实践以获得个性化的精神提醒"
  },
  religiousProgress: {
    english: "Religious Progress",
    spanish: "Progreso Religioso",
    german: "Religiöser Fortschritt",
    mandarin: "宗教进步"
  }
};

export const religiousPractices: Record<string, Array<{name: string; description: string; frequency: string; duration: number}>> = {
  islam: [
    { name: "Salat (Prayer)", description: "Five daily prayers", frequency: "daily", duration: 15 },
    { name: "Quran Reading", description: "Read and reflect on Quran", frequency: "daily", duration: 30 },
    { name: "Dhikr (Remembrance)", description: "Remembrance of Allah", frequency: "daily", duration: 20 },
    { name: "Jummah Prayer", description: "Friday congregational prayer", frequency: "weekly", duration: 60 }
  ],
  christianity: [
    { name: "Daily Prayer", description: "Morning and evening prayers", frequency: "daily", duration: 20 },
    { name: "Bible Study", description: "Read and study scripture", frequency: "daily", duration: 30 },
    { name: "Sunday Service", description: "Attend church service", frequency: "weekly", duration: 90 },
    { name: "Meditation", description: "Quiet time with God", frequency: "daily", duration: 15 }
  ],
  buddhism: [
    { name: "Meditation", description: "Mindfulness meditation", frequency: "daily", duration: 30 },
    { name: "Dharma Study", description: "Study Buddhist teachings", frequency: "daily", duration: 25 },
    { name: "Chanting", description: "Recite mantras and sutras", frequency: "daily", duration: 20 },
    { name: "Temple Visit", description: "Visit local temple", frequency: "weekly", duration: 60 }
  ],
  hinduism: [
    { name: "Puja (Worship)", description: "Daily worship ritual", frequency: "daily", duration: 30 },
    { name: "Yoga Practice", description: "Physical and spiritual practice", frequency: "daily", duration: 45 },
    { name: "Mantra Chanting", description: "Recite sacred mantras", frequency: "daily", duration: 20 },
    { name: "Scripture Reading", description: "Read Bhagavad Gita or Vedas", frequency: "daily", duration: 25 }
  ],
  judaism: [
    { name: "Shacharit (Morning Prayer)", description: "Morning prayer service", frequency: "daily", duration: 30 },
    { name: "Torah Study", description: "Study Jewish texts", frequency: "daily", duration: 30 },
    { name: "Shabbat Observance", description: "Weekly Sabbath observance", frequency: "weekly", duration: 1440 },
    { name: "Mincha (Afternoon Prayer)", description: "Afternoon prayer", frequency: "daily", duration: 15 }
  ]
};

export function getTranslation(key: keyof LanguageContent, language: string): string {
  return translations[key]?.[language as keyof typeof translations[typeof key]] || translations[key]?.english || key;
}
