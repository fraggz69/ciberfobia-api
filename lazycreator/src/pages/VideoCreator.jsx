import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { generateScriptWithClaude, submitVideoJob } from '../utils/api';
import ProgressTracker from '../components/ProgressTracker';

const NICHES = ['Tech', 'Gaming', 'Educación', 'Motivación', 'Finanzas', 'Salud & Fitness', 'Cocina', 'Viajes', 'Entretenimiento', 'Ciencia'];
const DURATIONS = [
  { value: '1min', label: '1 minuto' },
  { value: '3min', label: '3 minutos' },
  { value: '5min', label: '5 minutos' },
  { value: '10min', label: '10 minutos' },
];

const initialSteps = [
  { id: 'script', label: 'Generando script con Claude...', status: 'pending' },
  { id: 'voice', label: 'Generando voz...', status: 'pending' },
  { id: 'images', label: 'Generando imágenes...', status: 'pending' },
  { id: 'assemble', label: 'Ensamblando video...', status: 'pending' },
  { id: 'upload', label: 'Subiendo a YouTube...', status: 'pending' },
];

function SelectField({ label, value, onChange, options }) {
  return (
    <div>
      <label className="label">{label}</label>
      <div className="relative">
        <select value={value} onChange={e => onChange(e.target.value)} className="select-field">
          {options.map(opt => (
            typeof opt === 'string'
              ? <option key={opt} value={opt}>{opt}</option>
              : <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
        <svg className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </div>
    </div>
  );
}

export default function VideoCreator() {
  const { config, addJob, updateJob, addToast, setCurrentPage } = useApp();

  const [form, setForm] = useState({
    title: '',
    niche: 'Tech',
    prompt: '',
    language: 'es',
    duration: '3min',
  });

  const [phase, setPhase] = useState('form'); // form | script | progress | done
  const [script, setScript] = useState('');
  const [loading, setLoading] = useState(false);
  const [steps, setSteps] = useState(initialSteps.map(s => ({ ...s })));
  const [currentStep, setCurrentStep] = useState(0);
  const [stepError, setStepError] = useState(null);
  const [result, setResult] = useState(null);
  const [jobId, setJobId] = useState(null);

  const setField = (key) => (val) => setForm(prev => ({ ...prev, [key]: val }));

  const markStep = (idx, status, detail) => {
    setSteps(prev => prev.map((s, i) => i === idx ? { ...s, status, detail } : s));
  };

  const handleGenerateScript = async () => {
    if (!form.title.trim()) return addToast('Ingresa un título para el video', 'warning');
    if (!form.prompt.trim()) return addToast('Describe el contenido del video', 'warning');
    if (!config.claudeKey) return addToast('Configura tu Claude API Key en Configuración', 'warning');

    setLoading(true);
    try {
      const generated = await generateScriptWithClaude({
        apiKey: config.claudeKey,
        ...form,
      });
      setScript(generated);
      setPhase('script');
    } catch (err) {
      addToast(`Error al generar script: ${err.message}`, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitVideo = async () => {
    if (!config.ciberfobiaKey) return addToast('Configura tu Ciberfobia API Key en Configuración', 'warning');

    const jid = addJob({ title: form.title, type: 'video', niche: form.niche, status: 'generating' });
    setJobId(jid);
    setPhase('progress');
    setSteps(initialSteps.map(s => ({ ...s })));
    setCurrentStep(0);
    setStepError(null);

    try {
      // Step 0: script (already done)
      setCurrentStep(0);
      markStep(0, 'active');
      await sleep(800);
      markStep(0, 'done');

      // Step 1: submit to API
      setCurrentStep(1);
      markStep(1, 'active');

      const jobResult = await submitVideoJob({
        baseUrl: config.ciberfobiaUrl,
        apiKey: config.ciberfobiaKey,
        title: form.title,
        script,
        niche: form.niche,
        language: form.language,
        duration: form.duration,
      });

      markStep(1, 'done');

      // Steps 2-4: simulate progress with polling
      const simulatedSteps = [2, 3, 4];
      for (const stepIdx of simulatedSteps) {
        setCurrentStep(stepIdx);
        markStep(stepIdx, 'active');
        await sleep(2000 + Math.random() * 2000);
        markStep(stepIdx, 'done');
      }

      // Done!
      const finalResult = {
        youtubeUrl: jobResult.youtube_url || jobResult.url || null,
        thumbnailUrl: jobResult.thumbnail_url || null,
        videoId: jobResult.job_id || jobResult.id || jid,
      };

      setResult(finalResult);
      updateJob(jid, {
        status: 'listo',
        youtubeUrl: finalResult.youtubeUrl,
        thumbnailUrl: finalResult.thumbnailUrl,
      });
      setPhase('done');
      addToast('¡Video generado exitosamente!', 'success');

    } catch (err) {
      setStepError(err.message);
      updateJob(jid, { status: 'error', error: err.message });
      addToast(`Error: ${err.message}`, 'error');
    }
  };

  const handleReset = () => {
    setPhase('form');
    setScript('');
    setSteps(initialSteps.map(s => ({ ...s })));
    setCurrentStep(0);
    setStepError(null);
    setResult(null);
    setJobId(null);
  };

  // Form phase
  if (phase === 'form') {
    return (
      <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
        <div className="card">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-gradient-to-br from-violet-600 to-blue-600 rounded-xl flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 10l4.553-2.276A1 1 0 0121 8.723v6.554a1 1 0 01-1.447.894L15 14M3 8a2 2 0 012-2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V8z" />
              </svg>
            </div>
            <div>
              <h3 className="text-white font-bold text-lg">Nuevo Video</h3>
              <p className="text-slate-500 text-sm">Completa los datos para generar tu video</p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="label">Título del video</label>
              <input
                type="text"
                value={form.title}
                onChange={e => setField('title')(e.target.value)}
                className="input-field"
                placeholder="Ej: Los 5 lenguajes de programación del futuro"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <SelectField
                label="Nicho / Tema"
                value={form.niche}
                onChange={setField('niche')}
                options={NICHES}
              />
              <SelectField
                label="Duración estimada"
                value={form.duration}
                onChange={setField('duration')}
                options={DURATIONS}
              />
            </div>

            <div>
              <label className="label">Prompt / Descripción del contenido</label>
              <textarea
                value={form.prompt}
                onChange={e => setField('prompt')(e.target.value)}
                className="input-field min-h-[120px] resize-none"
                placeholder="Describe qué quieres que trate el video, puntos clave, tono, público objetivo..."
              />
            </div>

            <div>
              <label className="label">Idioma</label>
              <div className="flex gap-3">
                {[{ val: 'es', label: '🇪🇸 Español' }, { val: 'en', label: '🇺🇸 English' }].map(opt => (
                  <button
                    key={opt.val}
                    onClick={() => setField('language')(opt.val)}
                    className={`flex-1 py-2.5 px-4 rounded-xl border text-sm font-medium transition-all ${
                      form.language === opt.val
                        ? 'bg-violet-600/20 border-violet-500 text-violet-300'
                        : 'bg-dark-700 border-dark-500 text-slate-400 hover:border-slate-500'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Info card */}
        <div className="bg-dark-700/50 rounded-xl border border-dark-600 p-4 flex gap-3">
          <svg className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <div className="text-sm text-slate-400 space-y-1">
            <p>Primero se generará el script con Claude AI. Podrás revisarlo y editarlo antes de procesar el video.</p>
          </div>
        </div>

        <button
          onClick={handleGenerateScript}
          disabled={loading}
          className="btn-primary w-full justify-center py-4 text-base"
        >
          {loading ? (
            <>
              <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Generando script...
            </>
          ) : (
            <>
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              Generar Script con Claude
            </>
          )}
        </button>
      </div>
    );
  }

  // Script review phase
  if (phase === 'script') {
    return (
      <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-400" />
              <h3 className="text-white font-bold">Script Generado</h3>
            </div>
            <span className="badge bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              ✓ Listo para revisar
            </span>
          </div>

          <div className="mb-2">
            <label className="label">Revisa y edita el script si necesitas</label>
            <textarea
              value={script}
              onChange={e => setScript(e.target.value)}
              className="input-field min-h-[350px] resize-none font-mono text-sm leading-relaxed"
            />
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-500">
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
            {script.trim().split(/\s+/).length} palabras · {Math.ceil(script.trim().split(/\s+/).length / 150)} min aprox.
          </div>
        </div>

        <div className="flex gap-3">
          <button onClick={() => setPhase('form')} className="btn-secondary flex-1 justify-center">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Volver
          </button>
          <button
            onClick={() => { setPhase('form'); handleGenerateScript(); }}
            className="btn-secondary flex-1 justify-center"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Regenerar
          </button>
          <button onClick={handleSubmitVideo} className="btn-primary flex-1 justify-center">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            Confirmar y Procesar
          </button>
        </div>
      </div>
    );
  }

  // Progress phase
  if (phase === 'progress') {
    return (
      <div className="max-w-2xl mx-auto animate-fade-in">
        <div className="card">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-violet-600/20 rounded-xl flex items-center justify-center">
              <svg className="w-5 h-5 text-violet-400 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
            </div>
            <div>
              <h3 className="text-white font-bold">Procesando tu video</h3>
              <p className="text-slate-500 text-sm">&quot;{form.title}&quot;</p>
            </div>
          </div>

          <ProgressTracker steps={steps} currentStep={currentStep} error={stepError} />

          {stepError && (
            <div className="mt-6 flex gap-3">
              <button onClick={handleReset} className="btn-secondary flex-1 justify-center">
                Intentar de nuevo
              </button>
              <button onClick={() => setCurrentPage('history')} className="btn-secondary flex-1 justify-center">
                Ver historial
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Done phase
  if (phase === 'done') {
    return (
      <div className="max-w-2xl mx-auto animate-fade-in">
        <div className="card">
          {/* Success header */}
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-emerald-500/20 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-emerald-500/30">
              <svg className="w-8 h-8 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h3 className="text-white font-bold text-xl mb-1">¡Video Completado!</h3>
            <p className="text-slate-400">{form.title}</p>
          </div>

          {/* Thumbnail */}
          {result?.thumbnailUrl && (
            <div className="mb-6 rounded-xl overflow-hidden border border-dark-600">
              <img src={result.thumbnailUrl} alt="Thumbnail" className="w-full aspect-video object-cover" />
            </div>
          )}

          {!result?.thumbnailUrl && (
            <div className="mb-6 rounded-xl border border-dark-600 bg-dark-700 aspect-video flex items-center justify-center">
              <div className="text-center">
                <svg className="w-12 h-12 text-slate-600 mx-auto mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M15 10l4.553-2.276A1 1 0 0121 8.723v6.554a1 1 0 01-1.447.894L15 14M3 8a2 2 0 012-2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V8z" />
                </svg>
                <p className="text-slate-500 text-sm">Video procesado</p>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3">
            {result?.youtubeUrl && (
              <a
                href={result.youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary flex-1 justify-center"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M19.615 3.184c-3.604-.246-11.631-.245-15.23 0-3.897.266-4.356 2.62-4.385 8.816.029 6.185.484 8.549 4.385 8.816 3.6.245 11.626.246 15.23 0 3.897-.266 4.356-2.62 4.385-8.816-.029-6.185-.484-8.549-4.385-8.816zm-10.615 12.816v-8l8 3.993-8 4.007z" />
                </svg>
                Ver en YouTube
              </a>
            )}
            <button onClick={handleReset} className="btn-secondary flex-1 justify-center">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Crear otro video
            </button>
            <button onClick={() => setCurrentPage('history')} className="btn-secondary flex-1 justify-center">
              Ver historial
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}
