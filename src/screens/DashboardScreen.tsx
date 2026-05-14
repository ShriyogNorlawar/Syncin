import React, { useState, useEffect, useCallback } from 'react';
import { getDailyData, getSettings, setWater, setSteps, updateChecklist, getStreak, getDailyScore } from '../storage/storage';
import { CHECKLIST_ITEMS, getTodayQuote } from '../constants/checklist';
import { getWeightLog } from '../storage/storage';

const today = () => new Date().toISOString().split('T')[0];

function RingProgress({ value, max, color, size = 80, stroke = 7 }: {
  value: number; max: number; color: string; size?: number; stroke?: number;
}) {
  const r = (size - stroke * 2) / 2;
  const circ = 2 * Math.PI * r;
  const pct = Math.min(1, value / Math.max(1, max));
  const offset = circ * (1 - pct);
  return (
    <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="var(--bg3)" strokeWidth={stroke} />
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color}
        strokeWidth={stroke} strokeDasharray={circ} strokeDashoffset={offset}
        strokeLinecap="round" style={{ transition: 'stroke-dashoffset 0.5s ease' }} />
    </svg>
  );
}

export default function DashboardScreen() {
  const [data, setData] = useState(getDailyData());
  const [settings] = useState(getSettings());
  const [streak] = useState(getStreak());
  const quote = getTodayQuote();
  const score = getDailyScore();

  const reload = useCallback(() => setData(getDailyData()), []);

  const handleCheck = (id: string) => {
    const newVal = !data.checklist[id];
    updateChecklist(id, newVal);
    reload();
  };

  const handleWater = (ml: number) => {
    setWater(data.waterMl + ml);
    reload();
  };

  const handleSteps = (steps: number) => {
    setSteps(data.steps + steps);
    reload();
  };

  const weightLog = getWeightLog();
  const latestWeight = weightLog.length ? weightLog[weightLog.length - 1].weight : settings.weightKg;
  const totalCals = data.meals?.reduce((s, m) => s + m.calories, 0) ?? 0;
  const totalProtein = data.meals?.reduce((s, m) => s + m.protein, 0) ?? 0;

  const categories = [
    { id: 'food', label: '🍳 Nutrition', color: 'var(--accent)' },
    { id: 'supplement', label: '💊 Supplements', color: 'var(--primary)' },
    { id: 'habit', label: '✅ Habits', color: 'var(--success)' },
  ] as const;

  const checkedTotal = Object.values(data.checklist).filter(Boolean).length;

  return (
    <div className="screen">
      {/* Header */}
      <div className="screen-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <div className="screen-title">Good {getGreeting()}, {settings.name.split(' ')[0]} 👋</div>
          <div className="screen-sub">{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</div>
        </div>
        {streak > 0 && (
          <div className="streak-badge">🔥 {streak}d</div>
        )}
      </div>

      {/* Score ring + stats */}
      <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <div style={{ position: 'relative', flexShrink: 0 }}>
          <RingProgress value={score} max={100} color="var(--primary)" size={88} stroke={8} />
          <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <span style={{ fontSize: 20, fontWeight: 800, fontFamily: 'var(--font-display)' }}>{score}</span>
            <span style={{ fontSize: 9, color: 'var(--text3)', letterSpacing: 1, textTransform: 'uppercase' }}>score</span>
          </div>
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 15, fontWeight: 700, marginBottom: 6 }}>
            Today's Score
          </div>
          <div className="progress-bar" style={{ marginBottom: 8 }}>
            <div className="progress-fill" style={{ width: `${score}%`, background: 'var(--primary)' }} />
          </div>
          <div style={{ fontSize: 12, color: 'var(--text2)' }}>
            {checkedTotal}/14 tasks · {Math.round(data.waterMl / 1000 * 10) / 10}L water
          </div>
        </div>
      </div>

      {/* Stats grid */}
      <div className="stat-grid">
        <div className="stat-card">
          <div className="stat-label">Weight</div>
          <div className="stat-value">{latestWeight}<span className="stat-unit">kg</span></div>
          <div style={{ fontSize: 11, color: 'var(--success)', marginTop: 2 }}>
            Goal: {settings.goalWeightKg}kg
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Calories</div>
          <div className="stat-value">{totalCals}<span className="stat-unit">kcal</span></div>
          <div className="progress-bar" style={{ marginTop: 6 }}>
            <div className="progress-fill" style={{ width: `${Math.min(100, (totalCals / settings.calorieTarget) * 100)}%`, background: 'var(--accent)' }} />
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Protein</div>
          <div className="stat-value">{totalProtein}<span className="stat-unit">g</span></div>
          <div className="progress-bar" style={{ marginTop: 6 }}>
            <div className="progress-fill" style={{ width: `${Math.min(100, (totalProtein / settings.proteinTarget) * 100)}%`, background: 'var(--success)' }} />
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Steps</div>
          <div className="stat-value">{data.steps.toLocaleString()}</div>
          <div className="progress-bar" style={{ marginTop: 6 }}>
            <div className="progress-fill" style={{ width: `${Math.min(100, (data.steps / settings.stepsTarget) * 100)}%`, background: 'var(--warning)' }} />
          </div>
        </div>
      </div>

      {/* Water tracker */}
      <div className="card">
        <div className="row-between" style={{ marginBottom: 10 }}>
          <div>
            <div className="card-title" style={{ marginBottom: 2 }}>💧 Water Intake</div>
            <div style={{ fontSize: 22, fontWeight: 700, fontFamily: 'var(--font-display)' }}>
              {(data.waterMl / 1000).toFixed(1)}<span style={{ fontSize: 14, color: 'var(--text2)', fontWeight: 400 }}>L</span>
              <span style={{ fontSize: 13, color: 'var(--text3)', marginLeft: 4 }}>/ {settings.waterTargetMl / 1000}L</span>
            </div>
          </div>
          <RingProgress value={data.waterMl} max={settings.waterTargetMl} color="var(--primary)" size={52} stroke={5} />
        </div>
        <div className="water-btns">
          {[250, 500, 750, 1000].map(ml => (
            <button key={ml} className="water-btn" onClick={() => handleWater(ml)}>+{ml}ml</button>
          ))}
        </div>
        {data.waterMl > 0 && (
          <button className="btn btn-ghost btn-sm" style={{ marginTop: 8 }} onClick={() => { setWater(Math.max(0, data.waterMl - 250)); reload(); }}>
            −250ml
          </button>
        )}
      </div>

      {/* Steps tracker */}
      <div className="card">
        <div className="row-between" style={{ marginBottom: 10 }}>
          <div>
            <div className="card-title" style={{ marginBottom: 2 }}>👟 Daily Steps</div>
            <div style={{ fontSize: 22, fontWeight: 700, fontFamily: 'var(--font-display)' }}>
              {data.steps.toLocaleString()}<span style={{ fontSize: 14, color: 'var(--text2)', fontWeight: 400 }}></span>
              <span style={{ fontSize: 13, color: 'var(--text3)', marginLeft: 4 }}>/ {settings.stepsTarget.toLocaleString()}</span>
            </div>
          </div>
          <RingProgress value={data.steps} max={settings.stepsTarget} color="var(--warning)" size={52} stroke={5} />
        </div>
        <div className="water-btns">
          {[1000, 2000, 5000, 10000].map(steps => (
            <button key={steps} className="water-btn" onClick={() => handleSteps(steps)}>+{steps.toLocaleString()}</button>
          ))}
        </div>
        {data.steps > 0 && (
          <button className="btn btn-ghost btn-sm" style={{ marginTop: 8 }} onClick={() => { setSteps(Math.max(0, data.steps - 1000)); reload(); }}>
            −1000
          </button>
        )}
      </div>

      {/* Quote */}
      <div className="card" style={{ background: 'linear-gradient(135deg, rgba(124,111,247,0.1), rgba(255,107,53,0.08))', borderColor: 'var(--primary-dim)' }}>
        <div style={{ fontSize: 11, color: 'var(--primary)', fontWeight: 700, letterSpacing: 1, textTransform: 'uppercase', marginBottom: 8 }}>💬 Daily Motivation</div>
        <div style={{ fontSize: 15, fontStyle: 'italic', lineHeight: 1.6 }}>"{quote}"</div>
      </div>

      {/* Checklist */}
      <div className="card">
        <div className="row-between" style={{ marginBottom: 12 }}>
          <div className="card-title" style={{ marginBottom: 0 }}>Daily Checklist</div>
          <div className="badge" style={{ background: 'var(--primary-dim)', color: 'var(--primary)' }}>
            {checkedTotal}/14
          </div>
        </div>
        {categories.map(cat => {
          const items = CHECKLIST_ITEMS.filter(i => i.category === cat.id);
          return (
            <div key={cat.id}>
              <div className="section-label">{cat.label}</div>
              {items.map(item => {
                const done = !!data.checklist[item.id];
                return (
                  <div key={item.id} className="check-item" onClick={() => handleCheck(item.id)}>
                    <div className={`checkbox ${done ? 'checked' : ''}`}>
                      {done && <svg width="12" height="9" viewBox="0 0 12 9" fill="none"><path d="M1 4L4.5 7.5L11 1" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>}
                    </div>
                    <span style={{ flex: 1, fontSize: 14, color: done ? 'var(--text3)' : 'var(--text)', textDecoration: done ? 'line-through' : 'none', transition: 'all 0.2s' }}>
                      {item.emoji} {item.label}
                    </span>
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'morning';
  if (h < 17) return 'afternoon';
  return 'evening';
}
