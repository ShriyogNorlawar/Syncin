import React, { useState } from 'react';
import { getDailyData, addMeal, deleteMeal, getSettings, getFavorites, addFavorite } from '../storage/storage';
import type { MealEntry } from '../storage/storage';

const today = () => new Date().toISOString().split('T')[0];
const uid = () => Math.random().toString(36).slice(2);

const QUICK_PRESETS = [
  { name: 'Chicken Breast (150g)', calories: 248, protein: 46, carbs: 0, fats: 5 },
  { name: 'Brown Rice (100g cooked)', calories: 112, protein: 2, carbs: 23, fats: 1 },
  { name: 'Eggs x2 + Whites x3', calories: 190, protein: 26, carbs: 1, fats: 8 },
  { name: 'Oats (80g)', calories: 300, protein: 11, carbs: 54, fats: 6 },
  { name: 'Whey Protein (1 scoop)', calories: 120, protein: 25, carbs: 3, fats: 2 },
  { name: 'Sweet Potato (200g)', calories: 172, protein: 3, carbs: 40, fats: 0 },
  { name: 'Salmon (150g)', calories: 280, protein: 38, carbs: 0, fats: 13 },
  { name: 'Greek Yogurt (200g)', calories: 130, protein: 17, carbs: 7, fats: 3 },
];

const MEAL_TYPES = ['breakfast', 'lunch', 'dinner', 'snack'] as const;
const MEAL_EMOJIS = { breakfast: '🌅', lunch: '☀️', dinner: '🌙', snack: '🍎' };

export default function NutritionScreen() {
  const [data, setData] = useState(getDailyData());
  const settings = getSettings();
  const [showModal, setShowModal] = useState(false);
  const [mealType, setMealType] = useState<typeof MEAL_TYPES[number]>('breakfast');
  const [form, setForm] = useState({ name: '', calories: '', protein: '', carbs: '', fats: '' });
  const [tab, setTab] = useState<typeof MEAL_TYPES[number] | 'all'>('all');

  const reload = () => setData(getDailyData());

  const totals = {
    calories: data.meals.reduce((s, m) => s + m.calories, 0),
    protein: data.meals.reduce((s, m) => s + m.protein, 0),
    carbs: data.meals.reduce((s, m) => s + m.carbs, 0),
    fats: data.meals.reduce((s, m) => s + m.fats, 0),
  };

  const handleAdd = () => {
    if (!form.name || !form.calories) return;
    const meal: MealEntry = {
      id: uid(),
      name: form.name,
      calories: +form.calories || 0,
      protein: +form.protein || 0,
      carbs: +form.carbs || 0,
      fats: +form.fats || 0,
      mealType,
      time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
    };
    addMeal(meal);
    addFavorite({ id: `fav_${meal.name.replace(/\s/g,'_')}`, name: meal.name, calories: meal.calories, protein: meal.protein, carbs: meal.carbs, fats: meal.fats });
    reload();
    setShowModal(false);
    setForm({ name: '', calories: '', protein: '', carbs: '', fats: '' });
  };

  const handlePreset = (p: typeof QUICK_PRESETS[number]) => {
    setForm({ name: p.name, calories: String(p.calories), protein: String(p.protein), carbs: String(p.carbs), fats: String(p.fats) });
  };

  const handleDelete = (id: string) => {
    deleteMeal(id);
    reload();
  };

  const openModal = (type: typeof MEAL_TYPES[number]) => {
    setMealType(type);
    setShowModal(true);
  };

  const visibleMeals = tab === 'all' ? data.meals : data.meals.filter(m => m.mealType === tab);

  const macros = [
    { name: 'Protein', value: totals.protein, target: settings.proteinTarget, color: 'var(--success)', unit: 'g' },
    { name: 'Carbs', value: totals.carbs, target: Math.round(settings.calorieTarget * 0.4 / 4), color: 'var(--warning)', unit: 'g' },
    { name: 'Fats', value: totals.fats, target: Math.round(settings.calorieTarget * 0.25 / 9), color: 'var(--accent)', unit: 'g' },
  ];

  return (
    <div className="screen">
      <div className="screen-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <div className="screen-title">🥗 Nutrition</div>
          <div className="screen-sub">Track your meals</div>
        </div>
        <button className="btn btn-primary btn-sm" onClick={() => openModal('breakfast')}>+ Add Meal</button>
      </div>

      {/* Calorie summary */}
      <div className="card" style={{ background: 'linear-gradient(135deg, rgba(255,107,53,0.1), rgba(124,111,247,0.08))', borderColor: 'var(--accent-dim)' }}>
        <div className="row-between" style={{ marginBottom: 12 }}>
          <div>
            <div style={{ fontSize: 36, fontFamily: 'var(--font-display)', fontWeight: 800 }}>
              {totals.calories}
              <span style={{ fontSize: 16, color: 'var(--text2)', fontWeight: 400 }}>kcal</span>
            </div>
            <div style={{ fontSize: 13, color: 'var(--text2)' }}>of {settings.calorieTarget} target</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 13, color: settings.calorieTarget - totals.calories >= 0 ? 'var(--success)' : 'var(--danger)', fontWeight: 700 }}>
              {settings.calorieTarget - totals.calories >= 0 ? '▼' : '▲'} {Math.abs(settings.calorieTarget - totals.calories)} remaining
            </div>
          </div>
        </div>
        <div className="progress-bar" style={{ height: 8 }}>
          <div className="progress-fill" style={{ width: `${Math.min(100, (totals.calories / settings.calorieTarget) * 100)}%`, background: 'var(--accent)' }} />
        </div>
      </div>

      {/* Macros */}
      <div className="card">
        <div className="card-title">Macros</div>
        {macros.map(m => (
          <div key={m.name} className="macro-row">
            <div className="macro-header">
              <span className="macro-name">{m.name}</span>
              <span className="macro-val" style={{ color: m.color }}>{m.value}<span style={{ color: 'var(--text3)', fontWeight: 400 }}>/{m.target}{m.unit}</span></span>
            </div>
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${Math.min(100, (m.value / m.target) * 100)}%`, background: m.color }} />
            </div>
          </div>
        ))}
      </div>

      {/* Meal list */}
      <div className="card">
        <div className="row-between" style={{ marginBottom: 12 }}>
          <div className="card-title" style={{ marginBottom: 0 }}>Meals</div>
        </div>
        <div className="pill-tabs" style={{ marginBottom: 12 }}>
          {(['all', ...MEAL_TYPES] as const).map(t => (
            <button key={t} className={`pill-tab ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
              {t === 'all' ? 'All' : `${MEAL_EMOJIS[t]} ${t.charAt(0).toUpperCase()}${t.slice(1)}`}
            </button>
          ))}
        </div>
        {visibleMeals.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '24px 0', color: 'var(--text3)' }}>
            <div style={{ fontSize: 32, marginBottom: 8 }}>🍽️</div>
            <div>No meals logged yet</div>
            {MEAL_TYPES.map(t => (
              <button key={t} className="btn btn-ghost btn-sm" style={{ margin: '4px' }} onClick={() => openModal(t)}>
                {MEAL_EMOJIS[t]} Add {t}
              </button>
            ))}
          </div>
        ) : (
          visibleMeals.map(meal => (
            <div key={meal.id} className="meal-item">
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: 14 }}>{MEAL_EMOJIS[meal.mealType]} {meal.name}</div>
                <div style={{ fontSize: 12, color: 'var(--text3)' }}>
                  {meal.calories}kcal · P:{meal.protein}g C:{meal.carbs}g F:{meal.fats}g · {meal.time}
                </div>
              </div>
              <button className="btn-icon" onClick={() => handleDelete(meal.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text3)', padding: 4 }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/></svg>
              </button>
            </div>
          ))
        )}
      </div>

      {/* Add Meal Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) setShowModal(false); }}>
          <div className="modal">
            <div className="modal-handle" />
            <div className="modal-title">Add Meal</div>

            {/* Meal type */}
            <div className="form-group">
              <label className="form-label">Meal Type</label>
              <div className="pill-tabs">
                {MEAL_TYPES.map(t => (
                  <button key={t} className={`pill-tab ${mealType === t ? 'active' : ''}`} onClick={() => setMealType(t)}>
                    {MEAL_EMOJIS[t]} {t.charAt(0).toUpperCase() + t.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            {/* Quick presets */}
            <div className="form-group">
              <label className="form-label">Quick Add</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {QUICK_PRESETS.map(p => (
                  <button key={p.name} className="btn btn-ghost btn-sm" onClick={() => handlePreset(p)} style={{ fontSize: 11 }}>
                    {p.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Manual input */}
            <div className="form-group">
              <label className="form-label">Name</label>
              <input className="input" placeholder="e.g. Chicken & Rice" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div className="form-group">
                <label className="form-label">Calories</label>
                <input className="input" type="number" placeholder="300" value={form.calories} onChange={e => setForm(f => ({ ...f, calories: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="form-label">Protein (g)</label>
                <input className="input" type="number" placeholder="30" value={form.protein} onChange={e => setForm(f => ({ ...f, protein: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="form-label">Carbs (g)</label>
                <input className="input" type="number" placeholder="25" value={form.carbs} onChange={e => setForm(f => ({ ...f, carbs: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="form-label">Fats (g)</label>
                <input className="input" type="number" placeholder="8" value={form.fats} onChange={e => setForm(f => ({ ...f, fats: e.target.value }))} />
              </div>
            </div>

            <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
              <button className="btn btn-ghost btn-block" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary btn-block" onClick={handleAdd}>Add Meal</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
