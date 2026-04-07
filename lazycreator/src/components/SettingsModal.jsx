import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';

function PasswordField({ label, value, onChange, placeholder }) {
  const [show, setShow] = useState(false);

  return (
    <div>
      <label className="label">{label}</label>
      <div className="relative">
        <input
          type={show ? 'text' : 'password'}
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder={placeholder}
          className="input-field pr-12"
          autoComplete="off"
        />
        <button
          type="button"
          onClick={() => setShow(!show)}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
        >
          {show ? (
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
            </svg>
          ) : (
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
          )}
        </button>
      </div>
    </div>
  );
}

export default function SettingsModal() {
  const { config, saveConfig, settingsOpen, setSettingsOpen, addToast } = useApp();
  const [form, setForm] = useState({ ...config });

  useEffect(() => {
    if (settingsOpen) setForm({ ...config });
  }, [settingsOpen, config]);

  if (!settingsOpen) return null;

  const handleSave = () => {
    saveConfig(form);
    setSettingsOpen(false);
    addToast('Configuración guardada correctamente', 'success');
  };

  const set = (key) => (val) => setForm(prev => ({ ...prev, [key]: val }));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
      <div className="bg-dark-800 rounded-2xl border border-dark-600 w-full max-w-lg shadow-2xl animate-fade-in">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-dark-600">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-violet-600/20 rounded-xl flex items-center justify-center">
              <svg className="w-5 h-5 text-violet-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
            <div>
              <h2 className="text-white font-bold text-lg">Configuración</h2>
              <p className="text-slate-500 text-xs">Las keys se guardan solo en tu navegador</p>
            </div>
          </div>
          <button
            onClick={() => setSettingsOpen(false)}
            className="text-slate-500 hover:text-white transition-colors p-1 rounded-lg hover:bg-dark-600"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5 max-h-[60vh] overflow-y-auto">
          {/* Ciberfobia section */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="h-px flex-1 bg-dark-600" />
              <span className="text-xs text-slate-500 font-medium uppercase tracking-wider px-2">Ciberfobia API</span>
              <div className="h-px flex-1 bg-dark-600" />
            </div>
            <div className="space-y-3">
              <div>
                <label className="label">API URL</label>
                <input
                  type="url"
                  value={form.ciberfobiaUrl}
                  onChange={e => set('ciberfobiaUrl')(e.target.value)}
                  className="input-field"
                  placeholder="https://ciberfobia-api-..."
                />
              </div>
              <PasswordField
                label="API Key"
                value={form.ciberfobiaKey}
                onChange={set('ciberfobiaKey')}
                placeholder="Xpvb2218..."
              />
            </div>
          </div>

          {/* Claude section */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="h-px flex-1 bg-dark-600" />
              <span className="text-xs text-slate-500 font-medium uppercase tracking-wider px-2">Claude AI</span>
              <div className="h-px flex-1 bg-dark-600" />
            </div>
            <PasswordField
              label="Claude API Key"
              value={form.claudeKey}
              onChange={set('claudeKey')}
              placeholder="sk-ant-..."
            />
          </div>

          {/* ElevenLabs section */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="h-px flex-1 bg-dark-600" />
              <span className="text-xs text-slate-500 font-medium uppercase tracking-wider px-2">ElevenLabs <span className="text-slate-600">(opcional)</span></span>
              <div className="h-px flex-1 bg-dark-600" />
            </div>
            <PasswordField
              label="ElevenLabs API Key"
              value={form.elevenLabsKey}
              onChange={set('elevenLabsKey')}
              placeholder="..."
            />
          </div>

          {/* YouTube section */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="h-px flex-1 bg-dark-600" />
              <span className="text-xs text-slate-500 font-medium uppercase tracking-wider px-2">YouTube</span>
              <div className="h-px flex-1 bg-dark-600" />
            </div>
            <div>
              <label className="label">Nombre del Canal</label>
              <input
                type="text"
                value={form.youtubeChannel}
                onChange={e => set('youtubeChannel')(e.target.value)}
                className="input-field"
                placeholder="MiCanalDeYoutube"
              />
            </div>
          </div>

          {/* Security note */}
          <div className="bg-amber-950/30 border border-amber-500/20 rounded-xl p-3 flex gap-2">
            <svg className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
            <p className="text-xs text-amber-300/80">
              Tus API keys se guardan únicamente en el localStorage de tu navegador y nunca se envían a ningún servidor externo.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 p-6 border-t border-dark-600">
          <button onClick={() => setSettingsOpen(false)} className="btn-secondary">
            Cancelar
          </button>
          <button onClick={handleSave} className="btn-primary">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            Guardar
          </button>
        </div>
      </div>
    </div>
  );
}
