import React from 'react';
import { useApp } from '../context/AppContext';

const pageTitles = {
  video: { title: 'Crear Video', subtitle: 'Genera videos automáticos para YouTube' },
  music: { title: 'Crear Música', subtitle: 'Genera tracks de fondo con IA' },
  history: { title: 'Historial de Jobs', subtitle: 'Todos tus proyectos generados' },
};

export default function Header() {
  const { currentPage, sidebarOpen, setSidebarOpen, setSettingsOpen, config } = useApp();
  const page = pageTitles[currentPage] || pageTitles.video;

  const hasConfig = config.ciberfobiaKey || config.claudeKey;

  return (
    <header className="h-[73px] flex items-center justify-between px-6 border-b border-dark-600 bg-dark-800/50 backdrop-blur-sm">
      <div className="flex items-center gap-4">
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="text-slate-400 hover:text-white transition-colors p-2 rounded-lg hover:bg-dark-700"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
        <div className="animate-slide-in">
          <h2 className="text-white font-bold text-lg leading-none">{page.title}</h2>
          <p className="text-slate-500 text-xs mt-0.5">{page.subtitle}</p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {!hasConfig && (
          <button
            onClick={() => setSettingsOpen(true)}
            className="flex items-center gap-2 text-xs text-amber-400 bg-amber-500/10 border border-amber-500/20 px-3 py-1.5 rounded-lg hover:bg-amber-500/20 transition-colors"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            Configura tus API Keys
          </button>
        )}

        {hasConfig && (
          <div className="flex items-center gap-1.5 text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 rounded-lg">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            APIs configuradas
          </div>
        )}

        <button
          onClick={() => setSettingsOpen(true)}
          className="text-slate-400 hover:text-white transition-colors p-2 rounded-lg hover:bg-dark-700"
          title="Configuración"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        </button>
      </div>
    </header>
  );
}
