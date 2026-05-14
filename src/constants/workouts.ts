export interface Exercise {
  id: string;
  name: string;
  sets: number;
  reps: string;
  muscleGroup: string;
  caloriesBurned: number;
  restTime: number;
  formTip?: string;
}

export interface WorkoutDay {
  id: string;
  name: string;
  shortName: string;
  focus: string;
  emoji: string;
  totalCalories: number;
  exercises: Exercise[];
}

export const WORKOUT_PLAN: WorkoutDay[] = [
  {
    id: 'mon', name: 'Monday', shortName: 'Mon', focus: 'Chest + Triceps', emoji: '💪', totalCalories: 303,
    exercises: [
      { id: 'mon_1', name: 'Incline Dumbbell Press', sets: 4, reps: '8-10', muscleGroup: 'Upper Chest', caloriesBurned: 50, restTime: 90, formTip: 'Arch your back slightly, retract shoulder blades' },
      { id: 'mon_2', name: 'Flat Bench Press', sets: 4, reps: '8-10', muscleGroup: 'Chest', caloriesBurned: 55, restTime: 90, formTip: 'Touch bar to lower chest, drive through heels' },
      { id: 'mon_3', name: 'Incline Machine Press', sets: 3, reps: '10-12', muscleGroup: 'Upper Chest', caloriesBurned: 40, restTime: 90, formTip: 'Control the weight, full range of motion' },
      { id: 'mon_4', name: 'Cable Fly', sets: 3, reps: '12-15', muscleGroup: 'Chest', caloriesBurned: 35, restTime: 60, formTip: 'Squeeze chest at bottom, slow negatives' },
      { id: 'mon_5', name: 'Pushups', sets: 3, reps: '12-15', muscleGroup: 'Chest', caloriesBurned: 30, restTime: 60, formTip: 'Keep core tight, full range of motion' },
      { id: 'mon_6', name: 'Rope Pushdown', sets: 3, reps: '12-15', muscleGroup: 'Triceps', caloriesBurned: 30, restTime: 60, formTip: 'Keep elbows fixed, full extension at bottom' },
      { id: 'mon_7', name: 'Overhead Dumbbell Extension', sets: 3, reps: '10-12', muscleGroup: 'Triceps', caloriesBurned: 28, restTime: 60, formTip: 'Keep elbows close, lower behind head' },
      { id: 'mon_8', name: 'Bench Dips', sets: 3, reps: '10-12', muscleGroup: 'Triceps/Chest', caloriesBurned: 35, restTime: 60, formTip: 'Lean forward slightly, dip until triceps stretched' },
    ]
  },
  {
    id: 'tue', name: 'Tuesday', shortName: 'Tue', focus: 'Back + Biceps', emoji: '🏋️', totalCalories: 323,
    exercises: [
      { id: 'tue_1', name: 'Lat Pulldown', sets: 4, reps: '8-10', muscleGroup: 'Lats', caloriesBurned: 55, restTime: 90, formTip: 'Drive elbows down, imagine bending the bar' },
      { id: 'tue_2', name: 'Barbell Row', sets: 4, reps: '8-10', muscleGroup: 'Mid Back', caloriesBurned: 60, restTime: 90, formTip: 'Hinge at hips, pull bar to navel' },
      { id: 'tue_3', name: 'Seated Cable Row', sets: 3, reps: '12-15', muscleGroup: 'Back Width', caloriesBurned: 40, restTime: 60, formTip: 'Chest up, retract shoulder blades fully' },
      { id: 'tue_4', name: 'One-arm Dumbbell Row', sets: 3, reps: '10-12', muscleGroup: 'Lats/Mid Back', caloriesBurned: 45, restTime: 60, formTip: 'Support with one hand, pull elbow back' },
      { id: 'tue_5', name: 'Straight Arm Pulldown', sets: 3, reps: '12-15', muscleGroup: 'Lats', caloriesBurned: 35, restTime: 60, formTip: 'Keep arms straight, squeeze lats at bottom' },
      { id: 'tue_6', name: 'Barbell Curl', sets: 3, reps: '10-12', muscleGroup: 'Biceps', caloriesBurned: 30, restTime: 60, formTip: 'Minimize elbow swing, squeeze at top' },
      { id: 'tue_7', name: 'Incline Dumbbell Curl', sets: 3, reps: '10-12', muscleGroup: 'Biceps', caloriesBurned: 28, restTime: 60, formTip: 'Lean back on bench, curl with full range' },
      { id: 'tue_8', name: 'Hammer Curl', sets: 3, reps: '12-15', muscleGroup: 'Biceps/Brachialis', caloriesBurned: 30, restTime: 60, formTip: 'Neutral grip, slow and controlled' },
    ]
  },
  {
    id: 'wed', name: 'Wednesday', shortName: 'Wed', focus: 'Legs + Core', emoji: '🦵', totalCalories: 440,
    exercises: [
      { id: 'wed_1', name: 'Squats', sets: 4, reps: '8-10', muscleGroup: 'Quads/Glutes', caloriesBurned: 80, restTime: 120, formTip: 'Break parallel, chest up, knees out' },
      { id: 'wed_2', name: 'Leg Press', sets: 4, reps: '10-12', muscleGroup: 'Quads', caloriesBurned: 60, restTime: 90, formTip: 'Feet shoulder-width, full range of motion' },
      { id: 'wed_3', name: 'Romanian Deadlift', sets: 4, reps: '10-12', muscleGroup: 'Hamstrings/Glutes', caloriesBurned: 70, restTime: 90, formTip: 'Hinge at hips, soft knee bend, bar close to legs' },
      { id: 'wed_4', name: 'Walking Lunges', sets: 3, reps: '12 each', muscleGroup: 'Glutes/Quads', caloriesBurned: 50, restTime: 60, formTip: 'Knee almost touches floor, keep torso upright' },
      { id: 'wed_5', name: 'Leg Curl', sets: 3, reps: '12-15', muscleGroup: 'Hamstrings', caloriesBurned: 35, restTime: 60, formTip: 'Full squeeze at top, slow negatives' },
      { id: 'wed_6', name: 'Leg Extension', sets: 3, reps: '12-15', muscleGroup: 'Quads', caloriesBurned: 30, restTime: 60, formTip: 'Control the weight, squeeze at top' },
      { id: 'wed_7', name: 'Standing Calf Raises', sets: 4, reps: '15-20', muscleGroup: 'Calves', caloriesBurned: 25, restTime: 45, formTip: 'Full stretch at bottom, peak contraction at top' },
      { id: 'wed_8', name: 'Plank', sets: 3, reps: '45 sec', muscleGroup: 'Core', caloriesBurned: 20, restTime: 45, formTip: 'Neutral spine, squeeze glutes and abs' },
      { id: 'wed_9', name: 'Hanging Knee Raises', sets: 3, reps: '12-15', muscleGroup: 'Abs', caloriesBurned: 30, restTime: 60, formTip: 'Lift knees to chest, control descent' },
      { id: 'wed_10', name: 'Cable Crunch', sets: 3, reps: '15-20', muscleGroup: 'Abs', caloriesBurned: 25, restTime: 45, formTip: 'Round spine, crunch with abs not hips' },
    ]
  },
  {
    id: 'thu', name: 'Thursday', shortName: 'Thu', focus: 'Shoulders + Abs', emoji: '🎯', totalCalories: 250,
    exercises: [
      { id: 'thu_1', name: 'Overhead Press', sets: 4, reps: '8-10', muscleGroup: 'Shoulders', caloriesBurned: 55, restTime: 90, formTip: 'Brace core, press straight up, slight lean back' },
      { id: 'thu_2', name: 'Lateral Raises', sets: 4, reps: '12-15', muscleGroup: 'Side Delts', caloriesBurned: 35, restTime: 60, formTip: 'Lead with elbows, slight forward lean' },
      { id: 'thu_3', name: 'Face Pulls', sets: 3, reps: '15-20', muscleGroup: 'Rear Delts', caloriesBurned: 25, restTime: 60, formTip: 'Pull to face level, externally rotate at end' },
      { id: 'thu_4', name: 'Cable Crunches', sets: 3, reps: '15-20', muscleGroup: 'Abs', caloriesBurned: 20, restTime: 45, formTip: 'Round spine, crunch with abs not hips' },
      { id: 'thu_5', name: 'Plank Hold', sets: 3, reps: '45 sec', muscleGroup: 'Core', caloriesBurned: 15, restTime: 45, formTip: 'Neutral spine, squeeze glutes and abs' },
    ]
  },
  {
    id: 'fri', name: 'Friday', shortName: 'Fri', focus: 'Full Body Power', emoji: '⚡', totalCalories: 350,
    exercises: [
      { id: 'fri_1', name: 'Deadlift', sets: 4, reps: '5-6', muscleGroup: 'Full Body', caloriesBurned: 90, restTime: 180, formTip: 'Neutral spine, drive floor away, hips and shoulders rise together' },
      { id: 'fri_2', name: 'Dips (weighted)', sets: 3, reps: '8-10', muscleGroup: 'Chest/Triceps', caloriesBurned: 50, restTime: 90, formTip: 'Lean forward for chest, upright for triceps' },
      { id: 'fri_3', name: 'Dumbbell Rows', sets: 3, reps: '10-12', muscleGroup: 'Back', caloriesBurned: 45, restTime: 60, formTip: 'Support on bench, full stretch, pull elbow back' },
      { id: 'fri_4', name: 'Bulgarian Split Squat', sets: 3, reps: '10 each', muscleGroup: 'Glutes/Quads', caloriesBurned: 55, restTime: 90, formTip: 'Lean forward slightly, knee tracks over toes' },
      { id: 'fri_5', name: 'Farmer Carries', sets: 3, reps: '40m', muscleGroup: 'Grip/Core', caloriesBurned: 30, restTime: 60, formTip: 'Chest up, shoulders down, walk fast' },
    ]
  },
  {
    id: 'sat', name: 'Saturday', shortName: 'Sat', focus: 'Cardio + HIIT', emoji: '🔥', totalCalories: 400,
    exercises: [
      { id: 'sat_1', name: 'Treadmill Incline Walk', sets: 1, reps: '20 min', muscleGroup: 'Cardio', caloriesBurned: 150, restTime: 0, formTip: 'Incline 8-12%, speed 5-6 km/h, hold nothing' },
      { id: 'sat_2', name: 'Jump Rope', sets: 5, reps: '2 min', muscleGroup: 'Cardio/Calf', caloriesBurned: 80, restTime: 60, formTip: 'Land on balls of feet, stay relaxed' },
      { id: 'sat_3', name: 'Burpees', sets: 4, reps: '15', muscleGroup: 'Full Body', caloriesBurned: 70, restTime: 60, formTip: 'Fast pace, jump high at top' },
      { id: 'sat_4', name: 'Mountain Climbers', sets: 3, reps: '30 sec', muscleGroup: 'Core/Cardio', caloriesBurned: 40, restTime: 30, formTip: 'Keep hips level, drive knees fast' },
      { id: 'sat_5', name: 'Box Jumps', sets: 3, reps: '10', muscleGroup: 'Power', caloriesBurned: 35, restTime: 60, formTip: 'Land softly, full hip extension at top' },
    ]
  },
  {
    id: 'sun', name: 'Sunday', shortName: 'Sun', focus: 'Active Recovery', emoji: '🧘', totalCalories: 120,
    exercises: [
      { id: 'sun_1', name: 'Yoga / Stretching', sets: 1, reps: '30 min', muscleGroup: 'Flexibility', caloriesBurned: 60, restTime: 0, formTip: 'Focus on hip flexors, chest, and hamstrings' },
      { id: 'sun_2', name: 'Foam Rolling', sets: 1, reps: '15 min', muscleGroup: 'Recovery', caloriesBurned: 25, restTime: 0, formTip: 'Spend 30-60s on each muscle group, avoid joints' },
      { id: 'sun_3', name: 'Light Walk / Swim', sets: 1, reps: '30 min', muscleGroup: 'Cardio', caloriesBurned: 60, restTime: 0, formTip: 'Keep heart rate low, goal is blood flow' },
    ]
  },
];

export const getDayWorkout = (dayId: string) =>
  WORKOUT_PLAN.find(d => d.id === dayId) || WORKOUT_PLAN[0];

export const getTodayWorkout = (): WorkoutDay => {
  const days = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
  return getDayWorkout(days[new Date().getDay()]);
};
