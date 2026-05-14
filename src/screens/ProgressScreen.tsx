import React, { useState, useRef } from 'react';
import { getWeightLog, addWeightEntry, getSettings, getPhotos, addPhoto, deletePhoto } from '../storage/storage';
import type { WeightEntry, ProgressPhoto } from '../storage/storage';

const today = () => new Date().toISOString().split('T')[0];
const uid = () => Math.random().toString(36).slice(2);

function MiniBarChart({ entries }: { entries: WeightEntry[] }) {
  if (entries.length === 0) return <div style={{ textAlign: 'center', padding: '20px 0', color: 'var(--text3)' }}>No data yet</div>;
  const last14 = entries.slice(-14);
  const vals = last14.map(e => e.weight);
  const mn = Math.min(...vals) - 2;
  const mx = Math.max(...vals) + 2;
  const range = mx - mn || 1;
  const W = 300, H = 100;
  const barW = W / last14.length - 3;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ overflow: 'visible' }}>
      {last14.map((e, i) => {
        const h = ((e.weight - mn) / range) * (H - 20);
        const x = i * (W / last14.length) + 1;
        const y = H - h - 10;
        return (
          <g key={e.date}>
            <rect x={x} y={y} width={barW} height={h} rx={3} fill="var(--primary)" opacity="0.7" />
            {i === last14.length - 1 && (
              <text x={x + barW / 2} y={y - 4} textAnchor="middle" fontSize="10" fill="var(--primary)" fontWeight="bold">
                {e.weight}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

export default function ProgressScreen() {
  const [tab, setTab] = useState<'stats' | 'photos'>('stats');
  const [showModal, setShowModal] = useState(false);
  const settings = getSettings();
  const [weightLog, setWeightLog] = useState(getWeightLog());
  const [photos, setPhotos] = useState(getPhotos());
  const [form, setForm] = useState({ weight: '', waist: '', bodyFat: '', notes: '' });
  const fileRef = useRef<HTMLInputElement>(null);
  const [photoType, setPhotoType] = useState<'front' | 'side' | 'back'>('front');

  const reloadWeight = () => setWeightLog(getWeightLog());
  const reloadPhotos = () => setPhotos(getPhotos());

  const handleAddWeight = () => {
    if (!form.weight) return;
    addWeightEntry({
      date: today(),
      weight: +form.weight,
      waist: form.waist ? +form.waist : undefined,
      bodyFat: form.bodyFat ? +form.bodyFat : undefined,
      notes: form.notes,
    });
    reloadWeight();
    setShowModal(false);
    setForm({ weight: '', waist: '', bodyFat: '', notes: '' });
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      const dataUrl = ev.target?.result as string;
      addPhoto({ id: uid(), date: today(), type: photoType, dataUrl });
      reloadPhotos();
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const latestWeight = weightLog.length ? weightLog[weightLog.length - 1].weight : settings.weightKg;
  const startWeight = weightLog.length ? weightLog[0].weight : settings.weightKg;
  const weightDiff = latestWeight - startWeight;
  const goalProgress = ((startWeight - latestWeight) / (startWeight - settings.goalWeightKg)) * 100;

  const PHOTO_TYPES: Array<{ id: 'front' | 'side' | 'back'; label: string; emoji: string }> = [
    { id: 'front', label: 'Front', emoji: '🧍' },
    { id: 'side', label: 'Side', emoji: '🧍' },
    { id: 'back', label: 'Back', emoji: '🧍' },
  ];

  return (
    <div className="screen">
      <div className="screen-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <div className="screen-title">📈 Progress</div>
          <div className="screen-sub">Your transformation journey</div>
        </div>
        {tab === 'stats' && (
          <button className="btn btn-primary btn-sm" onClick={() => setShowModal(true)}>+ Log</button>
        )}
      </div>

      <div className="pill-tabs">
        <button className={`pill-tab ${tab === 'stats' ? 'active' : ''}`} onClick={() => setTab('stats')}>📊 Stats</button>
        <button className={`pill-tab ${tab === 'photos' ? 'active' : ''}`} onClick={() => setTab('photos')}>📸 Photos</button>
      </div>

      {tab === 'stats' && (
        <>
          {/* Transformation card */}
          <div className="card">
            <div className="card-title">Transformation</div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 10, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: 0.8 }}>Start</div>
                <div style={{ fontSize: 24, fontFamily: 'var(--font-display)', fontWeight: 800 }}>{startWeight}<span style={{ fontSize: 12 }}>kg</span></div>
              </div>
              <div style={{ flex: 1, padding: '0 12px' }}>
                <div style={{ textAlign: 'center', marginBottom: 4 }}>
                  <span style={{ fontSize: 14, fontWeight: 700, color: weightDiff < 0 ? 'var(--success)' : weightDiff > 0 ? 'var(--danger)' : 'var(--text2)' }}>
                    {weightDiff < 0 ? '▼' : weightDiff > 0 ? '▲' : '='} {Math.abs(weightDiff).toFixed(1)}kg
                  </span>
                </div>
                <div className="progress-bar" style={{ height: 8 }}>
                  <div className="progress-fill" style={{ width: `${Math.max(0, Math.min(100, goalProgress))}%`, background: 'var(--success)' }} />
                </div>
                <div style={{ textAlign: 'center', fontSize: 11, color: 'var(--text3)', marginTop: 4 }}>
                  {Math.max(0, Math.round(goalProgress))}% to goal
                </div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 10, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: 0.8 }}>Goal</div>
                <div style={{ fontSize: 24, fontFamily: 'var(--font-display)', fontWeight: 800, color: 'var(--success)' }}>{settings.goalWeightKg}<span style={{ fontSize: 12 }}>kg</span></div>
              </div>
            </div>
          </div>

          {/* Current stats */}
          <div className="stat-grid">
            <div className="stat-card">
              <div className="stat-label">Current</div>
              <div className="stat-value">{latestWeight}<span className="stat-unit">kg</span></div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Remaining</div>
              <div className="stat-value" style={{ color: 'var(--success)' }}>
                {Math.max(0, latestWeight - settings.goalWeightKg).toFixed(1)}<span className="stat-unit">kg</span>
              </div>
            </div>
          </div>

          {/* Weight chart */}
          <div className="card">
            <div className="card-title">Weight (Last 14 Days)</div>
            <MiniBarChart entries={weightLog} />
            {weightLog.length === 0 && (
              <div style={{ textAlign: 'center', marginTop: 12 }}>
                <button className="btn btn-primary btn-sm" onClick={() => setShowModal(true)}>Log your weight</button>
              </div>
            )}
          </div>

          {/* Log history */}
          {weightLog.length > 0 && (
            <div className="card">
              <div className="card-title">Log History</div>
              {weightLog.slice(-10).reverse().map(e => (
                <div key={e.date} className="row-between" style={{ padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 600 }}>{e.weight} kg</div>
                    <div style={{ fontSize: 11, color: 'var(--text3)' }}>{e.date}{e.waist ? ` · Waist: ${e.waist}cm` : ''}{e.bodyFat ? ` · BF: ${e.bodyFat}%` : ''}</div>
                  </div>
                  {e.notes && <div style={{ fontSize: 12, color: 'var(--text2)', maxWidth: '50%', textAlign: 'right' }}>{e.notes}</div>}
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {tab === 'photos' && (
        <>
          {/* Add photo */}
          <div className="card">
            <div className="card-title">Add Progress Photo</div>
            <div className="pill-tabs">
              {PHOTO_TYPES.map(t => (
                <button key={t.id} className={`pill-tab ${photoType === t.id ? 'active' : ''}`} onClick={() => setPhotoType(t.id)}>
                  {t.emoji} {t.label}
                </button>
              ))}
            </div>
            <input ref={fileRef} type="file" accept="image/*" capture="environment" style={{ display: 'none' }} onChange={handlePhotoUpload} />
            <button className="btn btn-primary btn-block" onClick={() => fileRef.current?.click()}>
              📷 Take / Upload Photo ({photoType})
            </button>
          </div>

          {/* Photo grid */}
          {photos.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: '32px 0' }}>
              <div style={{ fontSize: 48, marginBottom: 12 }}>📸</div>
              <div style={{ color: 'var(--text2)' }}>No photos yet.<br/>Start documenting your transformation!</div>
            </div>
          ) : (
            <div className="card">
              <div className="card-title">Your Photos ({photos.length})</div>
              <div className="photo-grid">
                {photos.slice().reverse().map(photo => (
                  <div key={photo.id} className="photo-thumb">
                    <img src={photo.dataUrl} alt={photo.type} />
                    <div className="photo-label">{photo.type} · {photo.date}</div>
                    <button
                      onClick={() => { deletePhoto(photo.id); reloadPhotos(); }}
                      style={{ position: 'absolute', top: 4, right: 4, background: 'rgba(0,0,0,0.6)', border: 'none', borderRadius: '50%', width: 22, height: 22, color: 'white', cursor: 'pointer', fontSize: 12, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {/* Log Weight Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) setShowModal(false); }}>
          <div className="modal">
            <div className="modal-handle" />
            <div className="modal-title">Log Today's Stats</div>
            <div className="form-group">
              <label className="form-label">Weight (kg) *</label>
              <input className="input" type="number" step="0.1" placeholder="75.5" value={form.weight} onChange={e => setForm(f => ({ ...f, weight: e.target.value }))} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div className="form-group">
                <label className="form-label">Waist (cm)</label>
                <input className="input" type="number" placeholder="82" value={form.waist} onChange={e => setForm(f => ({ ...f, waist: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="form-label">Body Fat %</label>
                <input className="input" type="number" placeholder="18" value={form.bodyFat} onChange={e => setForm(f => ({ ...f, bodyFat: e.target.value }))} />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Notes</label>
              <input className="input" placeholder="How are you feeling?" value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} />
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button className="btn btn-ghost btn-block" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary btn-block" onClick={handleAddWeight}>Save</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
