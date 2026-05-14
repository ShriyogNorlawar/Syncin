export interface ChecklistItemDef {
  id: string;
  label: string;
  category: 'food' | 'supplement' | 'habit';
  emoji: string;
}

export const CHECKLIST_ITEMS: ChecklistItemDef[] = [
  // Food
  { id: 'breakfast', label: 'Eat breakfast within 1hr of waking', category: 'food', emoji: '🍳' },
  { id: 'protein_meals', label: 'Hit protein target for the day', category: 'food', emoji: '🥩' },
  { id: 'veggies', label: 'Eat vegetables (2+ servings)', category: 'food', emoji: '🥦' },
  { id: 'no_junk', label: 'Avoid processed / junk food', category: 'food', emoji: '🚫' },
  { id: 'no_sugar', label: 'No sugary drinks today', category: 'food', emoji: '🥤' },
  // Supplements
  { id: 'creatine', label: 'Creatine (5g)', category: 'supplement', emoji: '💊' },
  { id: 'multivit', label: 'Multivitamin / Omega-3', category: 'supplement', emoji: '🌿' },
  { id: 'pre_workout', label: 'Pre-workout / Coffee before gym', category: 'supplement', emoji: '⚡' },
  { id: 'protein_shake', label: 'Protein shake (if needed)', category: 'supplement', emoji: '🥛' },
  // Habits
  { id: 'gym', label: 'Complete today\'s workout', category: 'habit', emoji: '🏋️' },
  { id: 'steps', label: 'Hit daily step goal', category: 'habit', emoji: '👟' },
  { id: 'sleep_8h', label: '7-8 hours sleep last night', category: 'habit', emoji: '😴' },
  { id: 'meditation', label: '10min meditation / breathwork', category: 'habit', emoji: '🧘' },
  { id: 'no_alcohol', label: 'No alcohol today', category: 'habit', emoji: '🚷' },
];

export const QUOTES = [
  "The body achieves what the mind believes.",
  "Your only competition is who you were yesterday.",
  "Discipline is doing it even when you don't feel like it.",
  "Progress, not perfection.",
  "Every rep is a vote for the person you want to become.",
  "Pain is temporary. Gains are forever.",
  "Show up. Even on the bad days.",
  "Your future self is watching. Don't let them down.",
  "The gym is the one place where you're always in control.",
  "Consistency beats intensity every single time.",
];

export const getTodayQuote = () =>
  QUOTES[new Date().getDay() % QUOTES.length];
