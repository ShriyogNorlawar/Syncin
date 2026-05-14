import React, { useState, useMemo } from 'react';
import { getDailyData, getDailyScore, getSettings } from '../storage/storage';
import { CHECKLIST_ITEMS } from '../constants/checklist';

const dateStr = (daysAgo: number) => {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().split('T')[0];
};

function ScoreRing({ score }: { score: number }) {
  const size = 140, stroke = 12;
  const r = (size - stroke * 2) / 2;
  const circ = 2 * Math.PI * r;
  const pct = Math.min(1, score / 100);
  const offset = circ * (1 - pct);
  const color = score >= 80 ? 'var(--success)' : score >= 50 ? 'var(--warning)' : 'var(--danger)';
  return (
    <div style={{ position: 'relative', display: 'inline-flex' }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="var(--bg3)" strokeWidth={stroke} />
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color}
          strokeWidth={stroke} strokeDasharray={circ} strokeDashoffset={offset}
          strokeLinecap="round" style={{ transition: 'stroke-dashoffset 0.5s ease' }} />
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ fontSize: 36, fontFamily: 'var(--font-display)', fontWeight: 800, color }}>{score}</div>
        <div style={{ fontSize: 11, color: 'var(--text3)', letterSpacing: 1, textTransform: 'uppercase' }}>/100</div>
      </div>
    </div>
  );
}

export default function ReportsScreen() {
  const [tab, setTab] = useState<'today' | 'week' | 'month' | 'year'>('today');
  const [expandedCard, setExpandedCard] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedMonth, setSelectedMonth] = useState<{ year: number; month: number } | null>(null);
  const settings = getSettings();

  // Pre-compute scores for last 35 days
  const dayData = useMemo(() => {
    return Array.from({ length: 35 }, (_, i) => {
      const date = dateStr(34 - i);
      const data = getDailyData(date);
      const score = getDailyScore(date);
      const cals = data.meals?.reduce((s, m) => s + m.calories, 0) ?? 0;
      const checkedCount = Object.values(data.checklist || {}).filter(Boolean).length;
      const workoutDone = Object.values(data.workout || {}).filter(Boolean).length;
      return { date, score, cals, checkedCount, workoutDone, waterMl: data.waterMl ?? 0, steps: data.steps ?? 0 };
    });
  }, []);

  const getMonthData = (year: number, month: number) => {
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    return Array.from({ length: daysInMonth }, (_, i) => {
      const date = `${year}-${String(month + 1).padStart(2, '0')}-${String(i + 1).padStart(2, '0')}`;
      const data = getDailyData(date);
      const score = getDailyScore(date);
      const cals = data.meals?.reduce((s, m) => s + m.calories, 0) ?? 0;
      const checkedCount = Object.values(data.checklist || {}).filter(Boolean).length;
      const workoutDone = Object.values(data.workout || {}).filter(Boolean).length;
      return { date, score, cals, checkedCount, workoutDone, waterMl: data.waterMl ?? 0, steps: data.steps ?? 0 };
    });
  };

  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  const last30 = dayData.slice(-30);
  const currentMonthData = last30;

  const todayScore = dayData[dayData.length - 1].score;
  const todayData = getDailyData();
  const todayCals = todayData.meals?.reduce((s, m) => s + m.calories, 0) ?? 0;

  const last7 = dayData.slice(-7);

  const weekAvgScore = Math.round(last7.reduce((s, d) => s + d.score, 0) / 7);
  const monthAvgScore = Math.round(last30.reduce((s, d) => s + d.score, 0) / 30);
  const workoutDays = last7.filter(d => d.workoutDone > 0).length;

  const calMax = Math.max(...last7.map(d => d.cals), settings.calorieTarget, 1);

  const heatColor = (score: number) => {
    if (score === 0) return 'var(--bg3)';
    if (score < 30) return '#4a1942';
    if (score < 50) return '#7a2f72';
    if (score < 70) return '#9b44a0';
    if (score < 85) return '#7C6FF7';
    return 'var(--success)';
  };

  const DAYS_SHORT = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

  const DayReportModal = ({ date, onClose }: { date: string; onClose: () => void }) => {
    const dayData = getDailyData(date);
    const score = getDailyScore(date);
    const cals = dayData.meals?.reduce((s, m) => s + m.calories, 0) ?? 0;
    const dayName = new Date(date).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });

    return (
      <div className="modal-overlay" onClick={onClose}>
        <div className="modal-content" onClick={e => e.stopPropagation()}>
          <div className="screen-header" style={{ marginBottom: 16 }}>
            <div className="screen-title">{dayName}</div>
            <button className="btn btn-ghost btn-sm" onClick={onClose}>✕</button>
          </div>
          <div className="card" style={{ textAlign: 'center', padding: '16px' }}>
            <ScoreRing score={score} />
            <div style={{ marginTop: 12, color: 'var(--text2)', fontSize: 13 }}>
              {score >= 85 ? '🏆 Outstanding!' : score >= 70 ? '💪 Great!' : score >= 50 ? '👍 Keep going' : score > 0 ? '🎯 Room to grow' : '⚡ Get started'}
            </div>
          </div>
          <div className="stat-grid">
            {[
              { label: 'Checklist', value: Object.values(dayData.checklist || {}).filter(Boolean).length, total: 14, unit: 'items', color: 'var(--primary)' },
              { label: 'Calories', value: cals, total: settings.calorieTarget, unit: 'kcal', color: 'var(--accent)' },
              { label: 'Water', value: Math.round(dayData.waterMl / 100) / 10, total: settings.waterTargetMl / 1000, unit: 'L', color: '#4fc3f7' },
              { label: 'Steps', value: dayData.steps, total: settings.stepsTarget, unit: '', color: 'var(--warning)' },
            ].map(s => (
              <div key={s.label} className="stat-card">
                <div className="stat-label">{s.label}</div>
                <div className="stat-value" style={{ color: s.color }}>{s.value}<span className="stat-unit">{s.unit}</span></div>
                <div className="progress-bar" style={{ marginTop: 6 }}>
                  <div className="progress-fill" style={{ width: `${Math.min(100, (Number(s.value) / s.total) * 100)}%`, background: s.color }} />
                </div>
              </div>
            ))}
          </div>
          <div className="card" style={{ marginTop: 12 }}>
            <div className="card-title" style={{ marginBottom: 8 }}>Checklist</div>
            <div style={{ marginBottom: 6 }}>
              <div style={{ fontSize: 12, color: 'var(--success)', marginBottom: 4 }}>✓ Completed</div>
              {CHECKLIST_ITEMS.filter(item => dayData.checklist?.[item.id]).map(item => (
                <div key={item.id} style={{ fontSize: 12, color: 'var(--text2)', padding: '2px 0', paddingLeft: 8 }}>
                  {item.emoji} {item.label}
                </div>
              ))}
              {CHECKLIST_ITEMS.filter(item => dayData.checklist?.[item.id]).length === 0 && (
                <div style={{ fontSize: 11, color: 'var(--text3)', paddingLeft: 8 }}>No items completed</div>
              )}
            </div>
            {CHECKLIST_ITEMS.filter(item => !dayData.checklist?.[item.id]).length > 0 && (
              <div>
                <div style={{ fontSize: 12, color: 'var(--danger)', marginBottom: 4 }}>✗ Missed</div>
                {CHECKLIST_ITEMS.filter(item => !dayData.checklist?.[item.id]).map(item => (
                  <div key={item.id} style={{ fontSize: 12, color: 'var(--text3)', padding: '2px 0', paddingLeft: 8, textDecoration: 'line-through' }}>
                    {item.emoji} {item.label}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="screen">
      <div className="screen-header">
        <div className="screen-title">📊 Reports</div>
        <div className="screen-sub">Track your consistency</div>
      </div>

      <div className="pill-tabs">
        {(['today', 'week', 'month', 'year'] as const).map(t => (
          <button key={t} className={`pill-tab ${tab === t ? 'active' : ''}`} onClick={() => { setTab(t); setSelectedMonth(null); }}>
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {tab === 'today' && (
        <>
          <div className="card" style={{ textAlign: 'center', padding: '24px 16px' }}>
            <div style={{ fontSize: 13, color: 'var(--text2)', marginBottom: 16, textTransform: 'uppercase', letterSpacing: 1 }}>
              Today's Performance
            </div>
            <ScoreRing score={todayScore} />
            <div style={{ marginTop: 16, color: 'var(--text2)', fontSize: 14 }}>
              {todayScore >= 85 ? '🏆 Outstanding day!' : todayScore >= 70 ? '💪 Great effort!' : todayScore >= 50 ? '👍 Keep pushing' : todayScore > 0 ? '🎯 Room to grow' : '⚡ Let\'s get started!'}
            </div>
          </div>

          <div className="stat-grid">
            {[
              { label: 'Checklist', value: Object.values(todayData.checklist || {}).filter(Boolean).length, total: 14, unit: 'items', color: 'var(--primary)', key: 'checklist' },
              { label: 'Calories', value: todayCals, total: settings.calorieTarget, unit: 'kcal', color: 'var(--accent)', key: 'calories' },
              { label: 'Water', value: Math.round(todayData.waterMl / 100) / 10, total: settings.waterTargetMl / 1000, unit: 'L', color: '#4fc3f7', key: 'water' },
              { label: 'Steps', value: todayData.steps, total: settings.stepsTarget, unit: '', color: 'var(--warning)', key: 'steps' },
            ].map(s => (
              <div key={s.key} className="stat-card" onClick={() => s.key === 'checklist' && setExpandedCard(expandedCard === 'checklist' ? null : 'checklist')} style={{ cursor: s.key === 'checklist' ? 'pointer' : 'default' }}>
                <div className="stat-label">{s.label} {s.key === 'checklist' && (expandedCard === 'checklist' ? '▲' : '▼')}</div>
                <div className="stat-value" style={{ color: s.color }}>{s.value}<span className="stat-unit">{s.unit}</span></div>
                <div className="progress-bar" style={{ marginTop: 6 }}>
                  <div className="progress-fill" style={{ width: `${Math.min(100, (Number(s.value) / s.total) * 100)}%`, background: s.color }} />
                </div>
              </div>
            ))}
          </div>

          {expandedCard === 'checklist' && (
            <div className="card" style={{ marginTop: 12 }}>
              <div className="card-title" style={{ marginBottom: 12 }}>Checklist Details</div>
              <div style={{ marginBottom: 8 }}>
                <div style={{ fontSize: 13, color: 'var(--success)', marginBottom: 6 }}>✓ Completed ({Object.values(todayData.checklist || {}).filter(Boolean).length})</div>
                {CHECKLIST_ITEMS.filter(item => todayData.checklist?.[item.id]).map(item => (
                  <div key={item.id} style={{ fontSize: 13, color: 'var(--text2)', padding: '4px 0', paddingLeft: 12 }}>
                    {item.emoji} {item.label}
                  </div>
                ))}
              </div>
              <div>
                <div style={{ fontSize: 13, color: 'var(--danger)', marginBottom: 6 }}>✗ Missed ({CHECKLIST_ITEMS.length - Object.values(todayData.checklist || {}).filter(Boolean).length})</div>
                {CHECKLIST_ITEMS.filter(item => !todayData.checklist?.[item.id]).map(item => (
                  <div key={item.id} style={{ fontSize: 13, color: 'var(--text3)', padding: '4px 0', paddingLeft: 12, textDecoration: 'line-through' }}>
                    {item.emoji} {item.label}
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {tab === 'week' && (
        <>
          <div className="stat-grid">
            <div className="stat-card">
              <div className="stat-label">Avg Score</div>
              <div className="stat-value" style={{ color: 'var(--primary)' }}>{weekAvgScore}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Workout Days</div>
              <div className="stat-value">{workoutDays}<span className="stat-unit">/7</span></div>
            </div>
          </div>

          <div className="card">
            <div className="card-title">Calories This Week</div>
            <div style={{ marginBottom: 8 }}>
              <div className="bar-chart">
                {last7.map((d, i) => {
                  const dd = new Date(d.date);
                  const h = d.cals > 0 ? Math.max(8, (d.cals / calMax) * 90) : 0;
                  const targetH = (settings.calorieTarget / calMax) * 90;
                  return (
                    <div key={d.date} className="bar-col">
                      <div style={{ position: 'relative', flex: 1, display: 'flex', alignItems: 'flex-end' }}>
                        <div className="bar" style={{ height: h, background: d.cals > settings.calorieTarget * 1.1 ? 'var(--danger)' : 'var(--primary)', opacity: 0.8 }} />
                      </div>
                      <div className="bar-lbl">{DAYS_SHORT[dd.getDay() === 0 ? 6 : dd.getDay() - 1]}</div>
                      <div style={{ fontSize: 9, color: 'var(--text3)', marginTop: 2 }}>{dd.getDate()}</div>
                    </div>
                  );
                })}
              </div>
            </div>
            <div style={{ fontSize: 11, color: 'var(--text3)' }}>Target: {settings.calorieTarget} kcal/day</div>
          </div>

          <div className="card">
            <div className="card-title">Daily Scores (Last 7 Days)</div>
            <div className="bar-chart" style={{ height: 80 }}>
              {last7.map(d => {
                const dd = new Date(d.date);
                const h = (d.score / 100) * 70;
                return (
                  <div key={d.date} className="bar-col" onClick={() => setSelectedDate(d.date)} style={{ cursor: 'pointer' }}>
                    <div style={{ flex: 1, display: 'flex', alignItems: 'flex-end' }}>
                      <div className="bar" style={{ height: Math.max(4, h), background: heatColor(d.score) }} />
                    </div>
                    <div className="bar-lbl">{DAYS_SHORT[dd.getDay() === 0 ? 6 : dd.getDay() - 1]}</div>
                    <div style={{ fontSize: 9, color: 'var(--text3)', marginTop: 2 }}>{dd.getDate()}</div>
                  </div>
                );
              })}
            </div>
            <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 8, textAlign: 'center' }}>Tap a day to view details</div>
          </div>
        </>
      )}

      {tab === 'month' && (
        <>
          <div className="stat-grid">
            <div className="stat-card">
              <div className="stat-label">Avg Score</div>
              <div className="stat-value" style={{ color: 'var(--primary)' }}>{monthAvgScore}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Active Days</div>
              <div className="stat-value">{last30.filter(d => d.score >= 30).length}<span className="stat-unit">/30</span></div>
            </div>
          </div>

          <div className="card">
            <div className="card-title">{new Date(currentYear, currentMonth).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</div>
            <div style={{ display: 'flex', gap: 2, marginBottom: 8 }}>
              {DAYS_SHORT.map(d => (
                <div key={d} style={{ flex: 1, fontSize: 9, color: 'var(--text3)', textAlign: 'center', textTransform: 'uppercase' }}>{d}</div>
              ))}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 4 }}>
              {last30.map(d => (
                <div key={d.date} title={`${d.date}: ${d.score}/100`}
                  onClick={() => setSelectedDate(d.date)}
                  style={{ aspectRatio: '1', borderRadius: 4, background: heatColor(d.score), transition: 'background 0.3s', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 600, color: d.score >= 70 ? 'white' : 'var(--text2)' }}>
                  {new Date(d.date).getDate()}
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
              {[
                { color: 'var(--bg3)', label: '0' },
                { color: '#4a1942', label: '<30' },
                { color: 'var(--primary)', label: '70+' },
                { color: 'var(--success)', label: '85+' },
              ].map(l => (
                <div key={l.label} style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: 'var(--text3)' }}>
                  <div style={{ width: 12, height: 12, borderRadius: 3, background: l.color }} />
                  {l.label}
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {tab === 'year' && !selectedMonth && (
        <>
          <div className="stat-grid">
            <div className="stat-card">
              <div className="stat-label">This Year Avg</div>
              <div className="stat-value" style={{ color: 'var(--primary)' }}>{Math.round(dayData.reduce((s, d) => s + d.score, 0) / dayData.length)}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Active Days</div>
              <div className="stat-value">{dayData.filter(d => d.score >= 30).length}<span className="stat-unit">/365</span></div>
            </div>
          </div>

          <div className="card">
            <div className="card-title">Months</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
              {[
                { name: 'January', month: 0 }, { name: 'February', month: 1 }, { name: 'March', month: 2 }, { name: 'April', month: 3 },
                { name: 'May', month: 4 }, { name: 'June', month: 5 }, { name: 'July', month: 6 }, { name: 'August', month: 7 },
                { name: 'September', month: 8 }, { name: 'October', month: 9 }, { name: 'November', month: 10 }, { name: 'December', month: 11 },
              ].map(m => {
                const monthData = getMonthData(currentYear, m.month);
                const avgScore = Math.round(monthData.reduce((s, d) => s + d.score, 0) / monthData.length) || 0;
                return (
                  <div key={m.name} className="stat-card" onClick={() => setSelectedMonth({ year: currentYear, month: m.month })} style={{ cursor: 'pointer', padding: 12 }}>
                    <div className="stat-label" style={{ fontSize: 11 }}>{m.name.slice(0, 3)}</div>
                    <div className="stat-value" style={{ fontSize: 18, color: heatColor(avgScore) }}>{avgScore}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}

      {tab === 'year' && selectedMonth && (
        <>
          <div className="screen-header" style={{ marginBottom: 12 }}>
            <button className="btn btn-ghost btn-sm" onClick={() => setSelectedMonth(null)}>← Back</button>
            <div className="screen-title" style={{ marginLeft: 8 }}>
              {new Date(selectedMonth.year, selectedMonth.month).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </div>
          </div>
          {(() => {
            const monthData = getMonthData(selectedMonth.year, selectedMonth.month);
            const avgScore = Math.round(monthData.reduce((s, d) => s + d.score, 0) / monthData.length);
            const activeDays = monthData.filter(d => d.score >= 30).length;
            return (
              <>
                <div className="stat-grid">
                  <div className="stat-card">
                    <div className="stat-label">Avg Score</div>
                    <div className="stat-value" style={{ color: 'var(--primary)' }}>{avgScore}</div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-label">Active Days</div>
                    <div className="stat-value">{activeDays}<span className="stat-unit">/{monthData.length}</span></div>
                  </div>
                </div>
                <div className="card">
                  <div className="card-title">Daily Activity</div>
                  <div style={{ display: 'flex', gap: 2, marginBottom: 8 }}>
                    {DAYS_SHORT.map(d => (
                      <div key={d} style={{ flex: 1, fontSize: 9, color: 'var(--text3)', textAlign: 'center', textTransform: 'uppercase' }}>{d}</div>
                    ))}
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 4 }}>
                    {monthData.map(d => (
                      <div key={d.date} title={`${d.date}: ${d.score}/100`}
                        onClick={() => setSelectedDate(d.date)}
                        style={{ aspectRatio: '1', borderRadius: 4, background: heatColor(d.score), transition: 'background 0.3s', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 600, color: d.score >= 70 ? 'white' : 'var(--text2)' }}>
                        {new Date(d.date).getDate()}
                      </div>
                    ))}
                  </div>
                </div>
              </>
            );
          })()}
        </>
      )}

      {selectedDate && <DayReportModal date={selectedDate} onClose={() => setSelectedDate(null)} />}
    </div>
  );
}
