import React, { useState, useEffect, useRef } from 'react';
import { WORKOUT_PLAN, getDayWorkout } from '../constants/workouts';
import { getDailyData, updateWorkoutSet } from '../storage/storage';

const today = () => new Date().toISOString().split('T')[0];
const DAY_IDS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

export default function GymScreen() {
  const todayDayIdx = [0,1,2,3,4,5,6].indexOf(new Date().getDay()) === -1 
    ? 0 : (() => { const d = new Date().getDay(); return d === 0 ? 6 : d - 1; })();
  const [selectedDay, setSelectedDay] = useState(DAY_IDS[todayDayIdx]);
  const [data, setData] = useState(getDailyData());
  const [expanded, setExpanded] = useState<string | null>(null);
  const [timer, setTimer] = useState<{ active: boolean; seconds: number; total: number } | null>(null);
  const timerRef = useRef<number | null>(null);

  const workout = getDayWorkout(selectedDay);
  const reload = () => setData(getDailyData());

  const toggleSet = (exerciseId: string, setIdx: number) => {
    const key = `${exerciseId}_${setIdx}`;
    const done = !data.workout[key];
    updateWorkoutSet(exerciseId, setIdx, done);
    reload();
    // auto-start rest timer when set done
    if (done) {
      const ex = workout.exercises.find(e => e.id === exerciseId);
      if (ex && ex.restTime > 0) startTimer(ex.restTime);
    }
  };

  const startTimer = (seconds: number) => {
    if (timerRef.current) clearInterval(timerRef.current);
    setTimer({ active: true, seconds, total: seconds });
    timerRef.current = window.setInterval(() => {
      setTimer(t => {
        if (!t || t.seconds <= 1) {
          clearInterval(timerRef.current!);
          return null;
        }
        return { ...t, seconds: t.seconds - 1 };
      });
    }, 1000);
  };

  const stopTimer = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    setTimer(null);
  };

  useEffect(() => () => { if (timerRef.current) clearInterval(timerRef.current); }, []);

  const totalSets = workout.exercises.reduce((s, e) => s + e.sets, 0);
  const doneSets = workout.exercises.reduce((s, e) => {
    let c = 0;
    for (let i = 0; i < e.sets; i++) if (data.workout[`${e.id}_${i}`]) c++;
    return s + c;
  }, 0);
  const pct = totalSets > 0 ? Math.round((doneSets / totalSets) * 100) : 0;

  const DAY_COLORS: Record<string, string> = {
    mon: 'var(--primary)', tue: 'var(--accent)', wed: 'var(--success)',
    thu: 'var(--warning)', fri: 'var(--danger)', sat: '#FF6B9D', sun: 'var(--text2)'
  };

  return (
    <div className="screen">
      <div className="screen-header">
        <div className="screen-title">🏋️ Gym</div>
        <div className="screen-sub">{workout.focus}</div>
      </div>

      {/* Day selector */}
      <div className="pill-tabs">
        {WORKOUT_PLAN.map(day => (
          <button key={day.id} className={`pill-tab ${selectedDay === day.id ? 'active' : ''}`}
            onClick={() => setSelectedDay(day.id)}
            style={selectedDay === day.id ? { background: DAY_COLORS[day.id], borderColor: DAY_COLORS[day.id] } : {}}>
            {day.shortName}
          </button>
        ))}
      </div>

      {/* Progress banner */}
      <div className="card" style={{ borderColor: DAY_COLORS[selectedDay] + '44', marginBottom: 12 }}>
        <div className="row-between" style={{ marginBottom: 8 }}>
          <div>
            <span style={{ fontSize: 22, marginRight: 8 }}>{workout.emoji}</span>
            <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700 }}>{workout.focus}</span>
          </div>
          <div style={{ fontSize: 22, fontFamily: 'var(--font-display)', fontWeight: 800, color: DAY_COLORS[selectedDay] }}>
            {pct}%
          </div>
        </div>
        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${pct}%`, background: DAY_COLORS[selectedDay] }} />
        </div>
        <div style={{ fontSize: 12, color: 'var(--text2)', marginTop: 6 }}>
          {doneSets}/{totalSets} sets · ~{workout.totalCalories} kcal
        </div>
      </div>

      {/* Rest timer */}
      {timer && (
        <div className="card" style={{ background: 'var(--primary-dim)', borderColor: 'var(--primary)', textAlign: 'center', marginBottom: 12 }}>
          <div style={{ fontSize: 11, color: 'var(--primary)', fontWeight: 700, letterSpacing: 1, textTransform: 'uppercase', marginBottom: 4 }}>Rest Timer</div>
          <div style={{ fontSize: 48, fontFamily: 'var(--font-display)', fontWeight: 800, color: 'var(--primary)' }}>
            {String(Math.floor(timer.seconds / 60)).padStart(2, '0')}:{String(timer.seconds % 60).padStart(2, '0')}
          </div>
          <div className="progress-bar" style={{ margin: '8px 0' }}>
            <div className="progress-fill" style={{ width: `${(1 - timer.seconds / timer.total) * 100}%`, background: 'var(--primary)' }} />
          </div>
          <button className="btn btn-ghost btn-sm" onClick={stopTimer}>Skip Rest</button>
        </div>
      )}

      {/* Exercises */}
      {workout.exercises.map(ex => {
        const isExp = expanded === ex.id;
        const setsDone = Array.from({ length: ex.sets }, (_, i) => !!data.workout[`${ex.id}_${i}`]);
        const allDone = setsDone.every(Boolean);
        return (
          <div key={ex.id} className="exercise-card">
            <div className="exercise-header" onClick={() => setExpanded(isExp ? null : ex.id)}>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: 15, marginBottom: 2, color: allDone ? 'var(--success)' : 'var(--text)' }}>
                  {allDone ? '✅ ' : ''}{ex.name}
                </div>
                <div style={{ fontSize: 12, color: 'var(--text3)' }}>
                  {ex.sets} sets × {ex.reps} · {ex.muscleGroup}
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ fontSize: 12, color: 'var(--text3)' }}>{setsDone.filter(Boolean).length}/{ex.sets}</div>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--text3)" strokeWidth="2"
                  style={{ transform: isExp ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }}>
                  <path d="M6 9l6 6 6-6"/>
                </svg>
              </div>
            </div>
            {isExp && (
              <div style={{ padding: '0 14px 14px' }}>
                {ex.formTip && (
                  <div style={{ fontSize: 12, color: 'var(--text2)', background: 'var(--bg3)', borderRadius: 8, padding: '8px 10px', marginBottom: 12 }}>
                    💡 {ex.formTip}
                  </div>
                )}
                <div style={{ fontSize: 12, color: 'var(--text3)', marginBottom: 8 }}>
                  Tap each set when completed · Rest: {ex.restTime}s
                </div>
                <div className="exercise-sets">
                  {Array.from({ length: ex.sets }, (_, i) => (
                    <button key={i} className={`set-btn ${setsDone[i] ? 'done' : ''}`}
                      onClick={() => toggleSet(ex.id, i)}>
                      {i + 1}
                    </button>
                  ))}
                </div>
                <div style={{ fontSize: 12, color: 'var(--text3)', marginTop: 4 }}>
                  ~{ex.caloriesBurned} kcal
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
