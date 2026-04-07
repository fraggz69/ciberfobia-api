import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { generateMusic } from '../utils/api';

const GENRES = ['Lo-fi', 'Electrónica', 'Ambiental', 'Pop', 'Hip-Hop', 'Jazz', 'Clásica', 'Rock', 'R&B', 'Synthwave'];
const MOODS = ['Relajante', 'Energético', 'Melancólico', 'Motivacional', 'Misterioso', 'Alegre', 'Épico', 'Romántico', 'Oscuro', 'Upbeat'];

function SelectField({ label, value, onChange, options }) {
  return (
    <div>
      <label className="label">{label}</label>
      <div className="relative">
        <select value={value} onChange={e => onChange(e.target.value)} className="select-field">
          {options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
        </select>
        <svg className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </div>
    </div>
  );
}

function WaveformVisualizer({ active }) {
  const bars = Array.from({ length: 20 }, (_, i) => i);
  return (
    <div className="flex items-center justify-center gap-1 h-12">
      {bars.map(i => (
        <div
          key={i}
          className={`w-1.5 rounded-full ${active ? 'bg-cyan-400' : 'bg-dark-500'} transition-all`}
          style={{
            height: active ? `${Math.random() * 100}%` : '20%',
            animation: active ? `waveform ${0.5 + Math.random() * 0.5}s ease-in-out infinite alternate` : 'none',
            animationDelay: `${i * 0.05}s`,
          }}
        />
      ))}
    </div>
  );
}

export default function MusicCreator() {
  const { config, addJob, updateJob, addToast, setCurrentPage } = useApp();

  const [form, setForm] = useState({
    trackName: '',
    genre: 'Lo-fi',
    mood: 'Relajante',
    lyrics: '',
  });

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const setField = (key) => (val) => setForm(prev => ({ ...prev, [key]: val }));

  const handleGenerate = async () => {
    if (!form.trackName.trim()) return addToast('Ingresa un nombre para el track', 'warning');
    if (!config.ciberfobiaKey) return addToast('Configura tu Ciberfobia API Key en Configuración', 'warning');

    setLoading(true);
    setResult(null);

    const jid = addJob({ title: form.trackName, type: 'música', genre: form.genre, status: 'generating' });

    try {
      const res = await generateMusic({
        baseUrl: config.ciberfobiaUrl,
        apiKey: config.ciberfobiaKey,
        trackName: form.trackName,
        genre: form.genre,
        mood: form.mood,
        lyrics: form.lyrics || null,
      });

      const trackResult = {
        audioUrl: res.audio_url || res.url || null,
        duration: res.duration || null,
        jobId: res.job_id || jid,
      };

      updateJob(jid, { status: 'listo', audioUrl: trackResult.audioUrl });
      setResult(trackResult);
      addToast('¡Track generado exitosamente!', 'success');
    } catch (err) {
      updateJob(jid, { status: 'error', error: err.message });
      addToast(`Error al generar música: ${err.message}`, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setResult(null);
    setForm({ trackName: '', genre: 'Lo-fi', mood: 'Relajante', lyrics: '' });
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      {/* Form */}
      <div className="card">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-gradient-to-br from-cyan-600 to-purple-600 rounded-xl flex items-center justify-center">
            <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
            </svg>
          </div>
          <div>
            <h3 className="text-white font-bold text-lg">Nuevo Track</h3>
            <p className="text-slate-500 text-sm">Genera música original con IA</p>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="label">Nombre del track</label>
            <input
              type="text"
              value={form.trackName}
              onChange={e => setField('trackName')(e.target.value)}
              className="input-field"
              placeholder="Ej: Midnight Lofi Study Session"
              disabled={loading}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <SelectField
              label="Género musical"
              value={form.genre}
              onChange={setField('genre')}
              options={GENRES}
            />
            <SelectField
              label="Mood / Ambiente"
              value={form.mood}
              onChange={setField('mood')}
              options={MOODS}
            />
          </div>

          {/* Genre pills */}
          <div>
            <label className="label">Selección rápida de género</label>
            <div className="flex flex-wrap gap-2">
              {GENRES.map(g => (
                <button
                  key={g}
                  onClick={() => setField('genre')(g)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                    form.genre === g
                      ? 'bg-cyan-500/20 border border-cyan-500/40 text-cyan-300'
                      : 'bg-dark-700 border border-dark-500 text-slate-400 hover:border-slate-400'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="label">
              Letra temática <span className="text-slate-600">(opcional)</span>
            </label>
            <textarea
              value={form.lyrics}
              onChange={e => setField('lyrics')(e.target.value)}
              className="input-field min-h-[100px] resize-none"
              placeholder="Ingresa temática o letra para guiar la composición..."
              disabled={loading}
            />
          </div>
        </div>
      </div>

      {/* Waveform visualizer */}
      {loading && (
        <div className="card animate-fade-in">
          <p className="text-center text-sm text-slate-400 mb-3">Componiendo tu track...</p>
          <style>{`
            @keyframes waveform {
              from { transform: scaleY(0.3); }
              to { transform: scaleY(1); }
            }
          `}</style>
          <WaveformVisualizer active={true} />
          <p className="text-center text-xs text-slate-500 mt-3">
            {form.genre} · {form.mood}
          </p>
        </div>
      )}

      {/* Result */}
      {result && !loading && (
        <div className="card animate-fade-in border-cyan-500/20">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-emerald-500/20 rounded-xl flex items-center justify-center border border-emerald-500/30">
              <svg className="w-5 h-5 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <div>
              <h4 className="text-white font-semibold">Track Generado</h4>
              <p className="text-slate-500 text-sm">{form.trackName}</p>
            </div>
            {result.duration && (
              <span className="ml-auto badge bg-dark-600 text-slate-400 border border-dark-500">
                {result.duration}
              </span>
            )}
          </div>

          {result.audioUrl ? (
            <audio controls className="w-full mb-4" src={result.audioUrl}>
              Tu navegador no soporta audio.
            </audio>
          ) : (
            <div className="bg-dark-700 rounded-xl p-4 mb-4 flex items-center gap-3">
              <svg className="w-8 h-8 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
              </svg>
              <div>
                <p className="text-white text-sm font-medium">{form.trackName}</p>
                <p className="text-slate-500 text-xs">{form.genre} · {form.mood}</p>
              </div>
            </div>
          )}

          <div className="flex gap-3">
            {result.audioUrl && (
              <a href={result.audioUrl} download className="btn-primary flex-1 justify-center">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                Descargar MP3
              </a>
            )}
            <button onClick={handleReset} className="btn-secondary flex-1 justify-center">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Nuevo track
            </button>
          </div>
        </div>
      )}

      {/* Generate button */}
      {!result && (
        <button
          onClick={handleGenerate}
          disabled={loading}
          className="btn-primary w-full justify-center py-4 text-base"
          style={{ background: loading ? undefined : 'linear-gradient(135deg, #0891b2, #7c3aed)' }}
        >
          {loading ? (
            <>
              <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Generando música...
            </>
          ) : (
            <>
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
              </svg>
              Generar Música
            </>
          )}
        </button>
      )}
    </div>
  );
}
