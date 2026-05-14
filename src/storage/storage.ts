// ─── Types ───────────────────────────────────────────────────────────────────

export interface UserSettings {
  name: string;
  age: number;
  heightCm: number;
  weightKg: number;
  goalWeightKg: number;
  bodyFatPct: number;
  calorieTarget: number;
  proteinTarget: number;
  waterTargetMl: number;
  stepsTarget: number;
}

export interface ChecklistItem {
  id: string;
  done: boolean;
}

export interface WorkoutSet {
  exerciseId: string;
  setIndex: number;
  done: boolean;
}

export interface MealEntry {
  id: string;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  time: string;
}

export interface WeightEntry {
  date: string;
  weight: number;
  waist?: number;
  bodyFat?: number;
  notes?: string;
}

export interface ProgressPhoto {
  id: string;
  date: string;
  type: 'front' | 'side' | 'back';
  dataUrl: string; // base64 image
}

export interface DailyData {
  checklist: Record<string, boolean>;
  workout: Record<string, boolean>; // key: exerciseId_setIndex
  meals: MealEntry[];
  waterMl: number;
  steps: number;
}

// ─── Keys ────────────────────────────────────────────────────────────────────

const key = (k: string) => `ft_${k}`;
const dateKey = (prefix: string, date: string) => `ft_${prefix}_${date}`;
const today = () => new Date().toISOString().split('T')[0];

// ─── Generic helpers ─────────────────────────────────────────────────────────

function load<T>(k: string, fallback: T): T {
  try {
    const v = localStorage.getItem(k);
    return v ? JSON.parse(v) : fallback;
  } catch { return fallback; }
}

function save(k: string, v: unknown) {
  try { localStorage.setItem(k, JSON.stringify(v)); } catch {}
}

// ─── Settings ────────────────────────────────────────────────────────────────

const DEFAULT_SETTINGS: UserSettings = {
  name: 'Athlete',
  age: 25,
  heightCm: 175,
  weightKg: 80,
  goalWeightKg: 72,
  bodyFatPct: 18,
  calorieTarget: 2200,
  proteinTarget: 160,
  waterTargetMl: 3000,
  stepsTarget: 10000,
};

export const getSettings = (): UserSettings =>
  load(key('settings'), DEFAULT_SETTINGS);

export const saveSettings = (s: UserSettings) =>
  save(key('settings'), s);

// ─── Daily data ───────────────────────────────────────────────────────────────

const emptyDay = (): DailyData => ({
  checklist: {},
  workout: {},
  meals: [],
  waterMl: 0,
  steps: 0,
});

export const getDailyData = (date = today()): DailyData =>
  load(dateKey('day', date), emptyDay());

export const saveDailyData = (data: DailyData, date = today()) =>
  save(dateKey('day', date), data);

export const updateChecklist = (id: string, done: boolean, date = today()) => {
  const d = getDailyData(date);
  d.checklist[id] = done;
  saveDailyData(d, date);
};

export const updateWorkoutSet = (exerciseId: string, setIndex: number, done: boolean, date = today()) => {
  const d = getDailyData(date);
  d.workout[`${exerciseId}_${setIndex}`] = done;
  saveDailyData(d, date);
};

export const addMeal = (meal: MealEntry, date = today()) => {
  const d = getDailyData(date);
  d.meals.push(meal);
  saveDailyData(d, date);
};

export const deleteMeal = (mealId: string, date = today()) => {
  const d = getDailyData(date);
  d.meals = d.meals.filter(m => m.id !== mealId);
  saveDailyData(d, date);
};

export const setWater = (ml: number, date = today()) => {
  const d = getDailyData(date);
  d.waterMl = Math.max(0, ml);
  saveDailyData(d, date);
};

export const setSteps = (steps: number, date = today()) => {
  const d = getDailyData(date);
  d.steps = steps;
  saveDailyData(d, date);
};

// ─── Weight log ───────────────────────────────────────────────────────────────

export const getWeightLog = (): WeightEntry[] =>
  load(key('weight_log'), []);

export const addWeightEntry = (e: WeightEntry) => {
  const log = getWeightLog();
  const idx = log.findIndex(x => x.date === e.date);
  if (idx >= 0) log[idx] = e; else log.push(e);
  log.sort((a, b) => a.date.localeCompare(b.date));
  save(key('weight_log'), log);
};

// ─── Progress photos ─────────────────────────────────────────────────────────

export const getPhotos = (): ProgressPhoto[] =>
  load(key('photos'), []);

export const addPhoto = (p: ProgressPhoto) => {
  const photos = getPhotos();
  photos.push(p);
  save(key('photos'), photos);
};

export const deletePhoto = (id: string) => {
  save(key('photos'), getPhotos().filter(p => p.id !== id));
};

// ─── Streak ───────────────────────────────────────────────────────────────────

export const getStreak = (): number => {
  let streak = 0;
  const d = new Date();
  for (let i = 0; i < 365; i++) {
    const dateStr = d.toISOString().split('T')[0];
    const data = getDailyData(dateStr);
    const score = calcScore(data);
    if (score < 30 && i > 0) break;
    if (score >= 30) streak++;
    d.setDate(d.getDate() - 1);
  }
  return streak;
};

// ─── Score ────────────────────────────────────────────────────────────────────

export const calcScore = (data: DailyData): number => {
  const settings = getSettings();
  const checkedCount = Object.values(data.checklist).filter(Boolean).length;
  const checklistScore = Math.min(40, Math.round((checkedCount / 14) * 40));

  const workoutDone = Object.values(data.workout).filter(Boolean).length;
  const workoutTotal = 20;
  const workoutScore = Math.min(25, Math.round((workoutDone / workoutTotal) * 25));

  const stepsScore = Math.min(15, Math.round((data.steps / settings.stepsTarget) * 15));
  const waterScore = Math.min(10, Math.round((data.waterMl / settings.waterTargetMl) * 10));

  const totalCals = data.meals.reduce((s, m) => s + m.calories, 0);
  const calDiff = Math.abs(totalCals - settings.calorieTarget);
  const calScore = totalCals === 0 ? 0 : Math.min(10, Math.max(0, 10 - Math.round(calDiff / 100)));

  return checklistScore + workoutScore + stepsScore + waterScore + calScore;
};

export const getDailyScore = (date = today()): number =>
  calcScore(getDailyData(date));

// ─── Import / Export ─────────────────────────────────────────────────────────

export interface AppExport {
  version: number;
  exportDate: string;
  settings: UserSettings;
  weightLog: WeightEntry[];
  photos: ProgressPhoto[];
  days: Record<string, DailyData>;
}

export const exportData = (): AppExport => {
  // gather all daily data keys
  const days: Record<string, DailyData> = {};
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i)!;
    if (k.startsWith('ft_day_')) {
      const date = k.replace('ft_day_', '');
      days[date] = getDailyData(date);
    }
  }
  return {
    version: 1,
    exportDate: new Date().toISOString(),
    settings: getSettings(),
    weightLog: getWeightLog(),
    photos: getPhotos(),
    days,
  };
};

export const importData = (data: AppExport) => {
  saveSettings(data.settings);
  save(key('weight_log'), data.weightLog);
  save(key('photos'), data.photos);
  for (const [date, dayData] of Object.entries(data.days)) {
    save(dateKey('day', date), dayData);
  }
};

export const clearAllData = () => {
  const keysToRemove = [];
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i)!;
    if (k.startsWith('ft_')) keysToRemove.push(k);
  }
  keysToRemove.forEach(k => localStorage.removeItem(k));
};

// ─── Favorites ────────────────────────────────────────────────────────────────

export interface FavoriteMeal {
  id: string;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
}

export const getFavorites = (): FavoriteMeal[] =>
  load(key('favorites'), []);

export const addFavorite = (m: FavoriteMeal) => {
  const favs = getFavorites();
  if (!favs.find(f => f.id === m.id)) {
    favs.push(m);
    save(key('favorites'), favs);
  }
};

export const removeFavorite = (id: string) =>
  save(key('favorites'), getFavorites().filter(f => f.id !== id));
