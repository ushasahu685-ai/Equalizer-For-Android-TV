/**
 * TRUE THEATER EQ - Cinema Presets Management View
 * Developed by Raj Parwar
 * Factory Cinema Presets and User Custom Presets (Save, Edit, Rename, Export, Import, Delete).
 * Optimized for Android TV 16:9 Landscape & Widescreen display.
 */
import React, { useState, useEffect } from 'react';
import {
  Disc,
  Check,
  Plus,
  Trash2,
  Edit2,
  Download,
  Upload,
  RotateCcw,
  Sparkles,
  Sliders,
  Tv,
} from 'lucide-react';
import { AudioEngine } from '../../audio/AudioEngine';
import { AudioEngineState, TheaterPreset } from '../../audio/types';
import { FACTORY_PRESETS } from '../../audio/presets';

interface PresetsViewProps {
  state: AudioEngineState;
  accentColor: 'blue' | 'purple' | 'gold';
}

const LOCAL_STORAGE_KEY = 'true_theater_eq_user_presets';

export const PresetsView: React.FC<PresetsViewProps> = ({ state, accentColor }) => {
  const engine = AudioEngine.getInstance();
  const [userPresets, setUserPresets] = useState<TheaterPreset[]>([]);
  const [isSavingNew, setIsSavingNew] = useState(false);
  const [newPresetName, setNewPresetName] = useState('');
  const [newPresetDesc, setNewPresetDesc] = useState('');
  const [editingPresetId, setEditingPresetId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  // Load custom presets from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (stored) {
        setUserPresets(JSON.parse(stored));
      }
    } catch (e) {
      console.warn('Could not load custom presets:', e);
    }
  }, []);

  const saveUserPresetsToStorage = (presets: TheaterPreset[]) => {
    setUserPresets(presets);
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(presets));
    } catch (e) {
      console.warn('Could not save custom presets:', e);
    }
  };

  const allPresets = [...FACTORY_PRESETS, ...userPresets];

  const filteredPresets = allPresets.filter((p) => {
    if (selectedCategory === 'all') return true;
    if (selectedCategory === 'custom') return p.isCustom;
    return p.category.toLowerCase().includes(selectedCategory.toLowerCase());
  });

  const handleApplyPreset = (preset: TheaterPreset) => {
    engine.loadPreset(preset);
  };

  const handleSaveCurrentAsPreset = () => {
    if (!newPresetName.trim()) return;
    const newPreset: TheaterPreset = {
      id: `custom_${Date.now()}`,
      name: newPresetName.trim(),
      category: 'User Custom',
      description: newPresetDesc.trim() || 'Custom user calibrated cinema DSP configuration.',
      isCustom: true,
      createdAt: new Date().toLocaleDateString(),
      state: {
        preampGain: state.preampGain,
        bassTone: state.bassTone,
        midTone: state.midTone,
        trebleTone: state.trebleTone,
        stereoWidth: state.stereoWidth,
        stereoBalance: state.stereoBalance,
        eqBands: { ...state.eqBands },
        echo: { ...state.echo },
        spatial: { ...state.spatial },
        bass: { ...state.bass },
        output: { ...state.output },
      },
    };

    const updated = [...userPresets, newPreset];
    saveUserPresetsToStorage(updated);
    setIsSavingNew(false);
    setNewPresetName('');
    setNewPresetDesc('');
    engine.loadPreset(newPreset);
  };

  const handleDeleteCustomPreset = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = userPresets.filter((p) => p.id !== id);
    saveUserPresetsToStorage(updated);
    if (state.currentPresetId === id) {
      engine.loadPreset(FACTORY_PRESETS[0]);
    }
  };

  const handleStartRename = (preset: TheaterPreset, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingPresetId(preset.id);
    setEditName(preset.name);
  };

  const handleSaveRename = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!editName.trim()) return;
    const updated = userPresets.map((p) =>
      p.id === id ? { ...p, name: editName.trim() } : p
    );
    saveUserPresetsToStorage(updated);
    setEditingPresetId(null);
  };

  const handleExportJSON = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(allPresets, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `true_theater_eq_presets_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const imported = JSON.parse(event.target?.result as string);
        if (Array.isArray(imported)) {
          const customOnly = imported.filter((p: any) => p.isCustom);
          const merged = [...userPresets, ...customOnly];
          saveUserPresetsToStorage(merged);
        }
      } catch (err) {
        alert('Invalid JSON preset file format.');
      }
    };
    reader.readAsText(file);
  };

  // Helper to generate a mini SVG sparkline for a preset's frequency curve
  const renderMiniEQSparkline = (preset: TheaterPreset, isActive: boolean) => {
    const bands = preset.state?.eqBands || {};
    const entries = Object.entries(bands);
    if (entries.length === 0) {
      return (
        <svg viewBox="0 0 100 24" className="w-full h-6">
          <line x1="0" y1="12" x2="100" y2="12" stroke={isActive ? '#00f0ff' : '#475569'} strokeWidth="1.5" />
        </svg>
      );
    }

    const points = entries.map(([freqStr, gainVal], i) => {
      const x = (i / (entries.length - 1)) * 100;
      const gain = Number(gainVal) || 0;
      const y = 12 - (gain / 12) * 10;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    }).join(' ');

    return (
      <svg viewBox="0 0 100 24" className="w-full h-6 overflow-visible">
        <line x1="0" y1="12" x2="100" y2="12" stroke="rgba(255,255,255,0.08)" strokeWidth="1" strokeDasharray="2 2" />
        <polyline
          fill="none"
          stroke={isActive ? '#00f0ff' : '#64748b'}
          strokeWidth="2"
          points={points}
          className={isActive ? 'filter drop-shadow-[0_0_4px_rgba(0,240,255,0.8)]' : ''}
        />
      </svg>
    );
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-3">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white uppercase flex items-center gap-2">
              <Disc className="w-6 h-6 text-cyan-400" />
              <span>Cinema Audio Presets</span>
            </h1>
            <span className="text-[10px] font-mono text-cyan-400 bg-cyan-950/60 border border-cyan-800/40 px-2 py-0.5 rounded font-bold">
              Developed by Raj Parwar
            </span>
            <span className="text-[10px] font-mono text-purple-400 bg-purple-950/60 border border-purple-800/40 px-2 py-0.5 rounded">
              12 Factory Standards
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Reference acoustic target curves modeled after Dolby, IMAX, and THX cinema standards.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => setIsSavingNew(true)}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-cyan-500 text-slate-950 hover:bg-cyan-400 active:scale-95 shadow-md transition-all shrink-0"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>Save Custom Preset</span>
          </button>

          <button
            onClick={handleExportJSON}
            className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-medium bg-slate-800 text-slate-300 hover:text-white border border-white/5 transition-colors shrink-0"
            title="Export Presets to JSON"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Export</span>
          </button>

          <label className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-medium bg-slate-800 text-slate-300 hover:text-white border border-white/5 cursor-pointer transition-colors shrink-0">
            <Upload className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Import</span>
            <input
              type="file"
              accept=".json"
              onChange={handleImportJSON}
              className="hidden"
            />
          </label>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        {[
          { id: 'all', label: 'All Presets' },
          { id: 'cinema', label: 'Cinema & Movie' },
          { id: 'music', label: 'Studio & Music' },
          { id: 'custom', label: 'User Custom' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setSelectedCategory(tab.id)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all border ${
              selectedCategory === tab.id
                ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/50 shadow-sm'
                : 'bg-black/40 text-slate-400 hover:text-white border-white/5 hover:bg-slate-800'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Save New Preset Modal */}
      {isSavingNew && (
        <div className="rounded-2xl border border-cyan-500/40 bg-[#090f20] p-4 sm:p-5 shadow-2xl animate-in fade-in duration-150">
          <h2 className="text-sm font-bold text-white uppercase tracking-wider mb-2 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-cyan-400" />
            <span>Save Current DSP Tuning as Custom Preset</span>
          </h2>
          <p className="text-xs text-slate-400 mb-3">
            Captures current 31-band EQ, Cinema Echo auditorium geometry, 13.1 spatial soundstage, and bass management settings.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
            <div>
              <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1">
                Preset Name *
              </label>
              <input
                type="text"
                value={newPresetName}
                onChange={(e) => setNewPresetName(e.target.value)}
                placeholder="e.g. Midnight Sci-Fi Atmos"
                className="w-full px-3 py-2 rounded-lg bg-[#060a14] border border-white/10 text-white text-xs focus:outline-none focus:border-cyan-400"
              />
            </div>
            <div>
              <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1">
                Acoustic Description
              </label>
              <input
                type="text"
                value={newPresetDesc}
                onChange={(e) => setNewPresetDesc(e.target.value)}
                placeholder="e.g. Heavy sub-bass boost with tight dialogue presence"
                className="w-full px-3 py-2 rounded-lg bg-[#060a14] border border-white/10 text-white text-xs focus:outline-none focus:border-cyan-400"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button
              onClick={() => setIsSavingNew(false)}
              className="px-3 py-1.5 rounded-lg text-xs font-medium text-slate-400 hover:text-white"
            >
              Cancel
            </button>
            <button
              onClick={handleSaveCurrentAsPreset}
              disabled={!newPresetName.trim()}
              className="px-4 py-1.5 rounded-lg text-xs font-bold bg-cyan-500 text-slate-950 hover:bg-cyan-400 disabled:opacity-40"
            >
              Save Custom Preset
            </button>
          </div>
        </div>
      )}

      {/* Presets Grid: Optimized for Android TV Landscape & Widescreen (4 Columns on XL) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3.5">
        {filteredPresets.map((preset) => {
          const isActive = state.currentPresetId === preset.id;
          const isEditing = editingPresetId === preset.id;

          return (
            <div
              key={preset.id}
              onClick={() => handleApplyPreset(preset)}
              className={`p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between group ${
                isActive
                  ? 'bg-gradient-to-br from-[#0c152a] to-[#070e1c] border-cyan-500 shadow-[0_0_20px_rgba(0,240,255,0.25)]'
                  : 'bg-[#090d18] border-white/5 hover:bg-slate-800/60 hover:border-white/15'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-cyan-400/80 font-bold truncate">
                    {preset.category}
                  </span>
                  {isActive ? (
                    <span className="flex items-center gap-1 text-[10px] font-bold font-mono text-cyan-300 bg-cyan-950 px-2 py-0.5 rounded border border-cyan-800/50 shrink-0">
                      <Check className="w-3 h-3 stroke-[3]" />
                      <span>ACTIVE</span>
                    </span>
                  ) : preset.isCustom ? (
                    <span className="text-[10px] font-mono text-purple-400 bg-purple-950/40 px-2 py-0.5 rounded border border-purple-800/40 shrink-0">
                      Custom
                    </span>
                  ) : null}
                </div>

                {isEditing ? (
                  <div className="flex items-center gap-2 mb-2" onClick={(e) => e.stopPropagation()}>
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="px-2 py-1 rounded bg-black/60 border border-cyan-400 text-white text-xs w-full focus:outline-none"
                    />
                    <button
                      onClick={(e) => handleSaveRename(preset.id, e)}
                      className="px-2 py-1 rounded bg-cyan-500 text-black text-xs font-bold"
                    >
                      Save
                    </button>
                  </div>
                ) : (
                  <h3 className="text-sm font-bold text-white mb-1 group-hover:text-cyan-300 transition-colors truncate">
                    {preset.name}
                  </h3>
                )}

                <p className="text-[11px] text-slate-400 line-clamp-2 min-h-[32px]">
                  {preset.description}
                </p>

                {/* Mini EQ Sparkline Preview */}
                <div className="mt-2.5 p-2 rounded-xl bg-black/30 border border-white/5">
                  <div className="flex items-center justify-between text-[9px] font-mono text-slate-400 mb-1">
                    <span>EQ Target Curve</span>
                    <span className={isActive ? 'text-cyan-400 font-bold' : ''}>31-Band</span>
                  </div>
                  {renderMiniEQSparkline(preset, isActive)}
                </div>
              </div>

              {/* Bottom preset details & actions */}
              <div className="mt-3 pt-2.5 border-t border-white/5 flex items-center justify-between text-xs text-slate-400">
                <span className="font-mono text-[10px] text-slate-400 truncate max-w-[130px]">
                  {preset.state.echo?.roomType?.replace('_', ' ') || 'Cinema Hall'}
                </span>

                {preset.isCustom && (
                  <div className="flex items-center gap-1.5 shrink-0" onClick={(e) => e.stopPropagation()}>
                    <button
                      onClick={(e) => handleStartRename(preset, e)}
                      className="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-700 transition-colors"
                      title="Rename Preset"
                    >
                      <Edit2 className="w-3 h-3" />
                    </button>
                    <button
                      onClick={(e) => handleDeleteCustomPreset(preset.id, e)}
                      className="p-1 rounded text-slate-400 hover:text-red-400 hover:bg-slate-700 transition-colors"
                      title="Delete Preset"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
