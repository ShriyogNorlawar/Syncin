import React, { useState, useRef } from 'react';
import { getSettings, saveSettings, clearAllData, exportData, importData } from '../storage/storage';
import type { UserSettings, AppExport } from '../storage/storage';

function Toast({ msg, onDone }: { msg: string; onDone: () => void }) {
  React.useEffect(() => {
    const t = setTimeout(onDone, 2500);
    return () => clearTimeout(t);
  }, [onDone]);
  return <div className="toast">✓ {msg}</div>;
}

export default function SettingsScreen() {
  const [settings, setSettings] = useState(getSettings());
  const [toast, setToast] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);
  const importRef = useRef<HTMLInputElement>(null);

  const update = (k: keyof UserSettings, v: string | number) => {
    const next = { ...settings, [k]: typeof settings[k] === 'number' ? +v : v };
    setSettings(next);
    saveSettings(next);
  };

  const handleExport = () => {
    const data = exportData();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fitness-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setToast('Data exported!');
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      try {
        const data = JSON.parse(ev.target?.result as string) as AppExport;
        importData(data);
        setSettings(getSettings());
        setToast('Data imported successfully!');
      } catch {
        setToast('Error: Invalid file');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleReset = () => {
    clearAllData();
    setSettings(getSettings());
    setConfirmReset(false);
    setToast('All data cleared');
  };

  const fields: Array<{ key: keyof UserSettings; label: string; sub?: string; type?: string; step?: string }> = [
    { key: 'name', label: 'Name', type: 'text' },
    { key: 'age', label: 'Age', type: 'number', sub: 'years' },
    { key: 'heightCm', label: 'Height', type: 'number', sub: 'cm' },
    { key: 'weightKg', label: 'Starting Weight', type: 'number', sub: 'kg', step: '0.1' },
    { key: 'goalWeightKg', label: 'Goal Weight', type: 'number', sub: 'kg', step: '0.1' },
    { key: 'bodyFatPct', label: 'Body Fat %', type: 'number', sub: '%', step: '0.1' },
    { key: 'calorieTarget', label: 'Daily Calorie Target', type: 'number', sub: 'kcal' },
    { key: 'proteinTarget', label: 'Daily Protein Target', type: 'number', sub: 'g' },
    { key: 'waterTargetMl', label: 'Daily Water Target', type: 'number', sub: 'ml' },
    { key: 'stepsTarget', label: 'Daily Steps Goal', type: 'number' },
  ];

  return (
    <div className="screen">
      {toast && <Toast msg={toast} onDone={() => setToast('')} />}

      <div className="screen-header">
        <div className="screen-title">⚙️ Settings</div>
        <div className="screen-sub">Your profile & preferences</div>
      </div>

      {/* Profile */}
      <div className="card">
        <div className="card-title">Profile & Goals</div>
        {fields.map(f => (
          <div key={f.key} className="settings-row">
            <div>
              <div className="settings-row-label">{f.label}</div>
              {f.sub && <div className="settings-row-sub">{f.sub}</div>}
            </div>
            <input
              className="input"
              type={f.type || 'text'}
              step={f.step}
              value={String(settings[f.key])}
              onChange={e => update(f.key, e.target.value)}
              style={{ width: 100, textAlign: 'right' }}
            />
          </div>
        ))}
      </div>

      {/* Data management */}
      <div className="card">
        <div className="card-title">💾 Data Backup</div>
        <p style={{ fontSize: 13, color: 'var(--text2)', marginBottom: 14, lineHeight: 1.6 }}>
          Your data is saved locally on this device. Export it regularly as a backup, and use Import to restore it on a new device or browser.
        </p>

        <button className="btn btn-primary btn-block" style={{ marginBottom: 10 }} onClick={handleExport}>
          ⬇️ Export All Data (JSON)
        </button>

        <input ref={importRef} type="file" accept=".json" style={{ display: 'none' }} onChange={handleImport} />
        <button className="btn btn-ghost btn-block" onClick={() => importRef.current?.click()}>
          ⬆️ Import Data from File
        </button>

        <div className="divider" />
        <div style={{ fontSize: 12, color: 'var(--text3)', marginBottom: 10 }}>
          💡 <strong>Tip:</strong> Export your data before clearing your browser history or switching phones. Import it back to restore everything.
        </div>
      </div>

      {/* App info */}
      <div className="card">
        <div className="card-title">About</div>
        <div className="settings-row">
          <div className="settings-row-label">App Version</div>
          <div style={{ color: 'var(--text2)', fontSize: 14 }}>1.0.0</div>
        </div>
        <div className="settings-row">
          <div className="settings-row-label">Storage</div>
          <div style={{ color: 'var(--text2)', fontSize: 14 }}>Local Device</div>
        </div>
        <div className="settings-row">
          <div className="settings-row-label">Privacy</div>
          <div style={{ color: 'var(--success)', fontSize: 14 }}>100% Offline</div>
        </div>
      </div>

      {/* Install PWA hint */}
      <div className="card" style={{ background: 'var(--primary-dim)', borderColor: 'var(--primary)' }}>
        <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 6, color: 'var(--primary)' }}>📱 Install as App</div>
        <div style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.6 }}>
          <strong>Android Chrome:</strong> Tap the ⋮ menu → "Add to Home Screen"<br />
          <strong>iPhone Safari:</strong> Tap Share (□↑) → "Add to Home Screen"<br />
          <br />
          This adds FitTrack to your home screen like a real app — no Play Store needed!
        </div>
      </div>

      {/* Danger zone */}
      <div className="card" style={{ borderColor: 'var(--danger-dim)' }}>
        <div className="card-title" style={{ color: 'var(--danger)' }}>⚠️ Danger Zone</div>
        {!confirmReset ? (
          <button className="btn btn-danger btn-block" onClick={() => setConfirmReset(true)}>
            🗑️ Clear All Data
          </button>
        ) : (
          <div>
            <p style={{ fontSize: 13, color: 'var(--danger)', marginBottom: 12 }}>
              This will delete ALL your data including meals, workouts, weight logs, and photos. This cannot be undone. Export first if you want a backup!
            </p>
            <div style={{ display: 'flex', gap: 10 }}>
              <button className="btn btn-ghost btn-block" onClick={() => setConfirmReset(false)}>Cancel</button>
              <button className="btn btn-danger btn-block" onClick={handleReset}>Yes, Delete Everything</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
