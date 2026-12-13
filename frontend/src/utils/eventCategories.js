import {
  Cpu,
  Music,
  Trophy,
  BriefcaseBusiness,
  Palette,
  GraduationCap,
  Utensils,
  HeartPulse,
  CalendarDays,
} from "lucide-react";

const categoryStyles = {
  technology: {
    icon: Cpu,
    background: "bg-indigo-100",
    foreground: "text-indigo-600",
    badge: "bg-indigo-50 text-indigo-700",
  },

  music: {
    icon: Music,
    background: "bg-pink-100",
    foreground: "text-pink-600",
    badge: "bg-pink-50 text-pink-700",
  },

  sports: {
    icon: Trophy,
    background: "bg-emerald-100",
    foreground: "text-emerald-600",
    badge: "bg-emerald-50 text-emerald-700",
  },

  business: {
    icon: BriefcaseBusiness,
    background: "bg-blue-100",
    foreground: "text-blue-600",
    badge: "bg-blue-50 text-blue-700",
  },

  art: {
    icon: Palette,
    background: "bg-purple-100",
    foreground: "text-purple-600",
    badge: "bg-purple-50 text-purple-700",
  },

  education: {
    icon: GraduationCap,
    background: "bg-amber-100",
    foreground: "text-amber-600",
    badge: "bg-amber-50 text-amber-700",
  },

  food: {
    icon: Utensils,
    background: "bg-orange-100",
    foreground: "text-orange-600",
    badge: "bg-orange-50 text-orange-700",
  },

  health: {
    icon: HeartPulse,
    background: "bg-rose-100",
    foreground: "text-rose-600",
    badge: "bg-rose-50 text-rose-700",
  },
};

const defaultStyle = {
  icon: CalendarDays,
  background: "bg-slate-100",
  foreground: "text-slate-600",
  badge: "bg-slate-50 text-slate-700",
};

export function getCategoryStyle(category) {
  const key = category?.trim().toLowerCase();

  return categoryStyles[key] || defaultStyle;
}