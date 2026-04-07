import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { formatDate } from '../utils/api';

const statusConfig = {
  pending: {
    label: 'Pendiente',
    classes: 'bg-slate-500/10 text-slate-400 border-slate-500/20',
    dot: 'bg-slate-400',
  },
  generating: {
    label: 'Generando',
    classes: 'bg-violet-500/10 text-violet-400 border-violet-500/20',
    dot: 'bg-violet-400 animate-pulse',
  },
  listo: {
    label: 'Listo',
    classes: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    dot: 'bg-emerald-400',
  },
  publicado: {
    label: 'Publicado',
    classes: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    dot: 'bg-blue-400',
  },
  error: {
    label: 'Error',
    classes: 'bg-red-500/10 text-red-400 border-red-500/20',
    dot: 'bg-red-400',
  },
};

function StatusBadge({ status }) {
  const cfg = statusConfig[status] || statusConfig.pending;
  return (
    <span className={`badge border ${cfg.classes}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
      {cfg.label}
    </span>
  );
}

function TypeBadge({ type }) {
  const isVideo = type === 'video';
  return (
    <span className={`badge border ${isVideo ? 'bg-violet-500/10 text-violet-400 border-violet-500/20' : 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20'}`}>
      {isVideo ? (
        <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.723v6.554a1 1 0 01-1.447.894L15 14M3 8a2 2 0 012-2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V8z" />
        </svg>
      ) : (
        <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l12-3v13" />
        </svg>
      )}
      {type}
    </span>
  );
}

function EmptyState({ onCreateVideo, onCreateMusic }) {
  return (
    <div className="text-center py-20 animate-fade-in">
      <div className="w-20 h-20 bg-dark-700 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-dark-600">
        <svg className="w-10 h-10 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
        </svg>
      </div>
      <h3 className="text-white font-bold text-lg mb-2">Sin proyectos aún</h3>
      <p className="text-slate-500 text-sm mb-6 max-w-sm mx-auto">
        Crea tu primer video o track de música y aparecerá aquí.
      </p>
      <div className="flex gap-3 justify-center">
        <button onClick={onCreateVideo} className="btn-primary">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Crear Video
        </button>
        <button onClick={onCreateMusic} className="btn-secondary">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l12-3v13" />
          </svg>
          Crear Música
        </button>
      </div>
    </div>
  );
}

export default function History() {
  const { jobs, deleteJob, addToast, setCurrentPage } = useApp();
  const [filter, setFilter] = useState('all');
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [search, setSearch] = useState('');

  const filtered = jobs.filter(j => {
    const matchesFilter = filter === 'all' || j.status === filter || j.type === filter;
    const matchesSearch = !search || j.title.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const handleDelete = (id) => {
    deleteJob(id);
    setConfirmDelete(null);
    addToast('Trabajo eliminado', 'info');
  };

  const stats = {
    total: jobs.length,
    done: jobs.filter(j => j.status === 'listo' || j.status === 'publicado').length,
    generating: jobs.filter(j => j.status === 'generating').length,
    videos: jobs.filter(j => j.type === 'video').length,
    music: jobs.filter(j => j.type === 'música').length,
  };

  if (jobs.length === 0) {
    return (
      <EmptyState
        onCreateVideo={() => setCurrentPage('video')}
        onCreateMusic={() => setCurrentPage('music')}
      />
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total', value: stats.total, color: 'text-white' },
          { label: 'Completados', value: stats.done, color: 'text-emerald-400' },
          { label: 'Videos', value: stats.videos, color: 'text-violet-400' },
          { label: 'Tracks', value: stats.music, color: 'text-cyan-400' },
        ].map(stat => (
          <div key={stat.label} className="card py-4">
            <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
            <p className="text-slate-500 text-sm mt-0.5">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Filters & Search */}
      <div className="flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-[200px]">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Buscar por título..."
            className="input-field pl-10 py-2"
          />
        </div>

        <div className="flex gap-2 flex-wrap">
          {['all', 'video', 'música', 'listo', 'generating', 'error'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all border ${
                filter === f
                  ? 'bg-violet-600/20 border-violet-500/40 text-violet-300'
                  : 'bg-dark-700 border-dark-500 text-slate-400 hover:border-slate-400'
              }`}
            >
              {f === 'all' ? 'Todos' : f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="card p-0 overflow-hidden">
        {filtered.length === 0 ? (
          <div className="text-center py-10 text-slate-500">
            No hay resultados para tu búsqueda.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-dark-600">
                  <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-6 py-4">Título</th>
                  <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-4 py-4">Tipo</th>
                  <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-4 py-4">Estado</th>
                  <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-4 py-4 hidden sm:table-cell">Fecha</th>
                  <th className="text-right text-xs font-medium text-slate-500 uppercase tracking-wider px-6 py-4">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-dark-600">
                {filtered.map((job) => (
                  <tr key={job.id} className="hover:bg-dark-700/50 transition-colors">
                    <td className="px-6 py-4">
                      <div>
                        <p className="text-white text-sm font-medium truncate max-w-[200px]">{job.title}</p>
                        {job.niche && (
                          <p className="text-slate-500 text-xs mt-0.5">{job.niche}</p>
                        )}
                        {job.error && (
                          <p className="text-red-400 text-xs mt-0.5 truncate max-w-[200px]" title={job.error}>
                            {job.error}
                          </p>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <TypeBadge type={job.type} />
                    </td>
                    <td className="px-4 py-4">
                      <StatusBadge status={job.status} />
                    </td>
                    <td className="px-4 py-4 hidden sm:table-cell">
                      <span className="text-slate-500 text-xs">{formatDate(job.createdAt)}</span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        {/* Download */}
                        {(job.audioUrl || job.videoUrl) && (
                          <a
                            href={job.audioUrl || job.videoUrl}
                            download
                            className="text-slate-400 hover:text-white transition-colors p-1.5 rounded-lg hover:bg-dark-600"
                            title="Descargar"
                          >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                            </svg>
                          </a>
                        )}

                        {/* YouTube link */}
                        {job.youtubeUrl && (
                          <a
                            href={job.youtubeUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-red-400 hover:text-red-300 transition-colors p-1.5 rounded-lg hover:bg-dark-600"
                            title="Ver en YouTube"
                          >
                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                              <path d="M19.615 3.184c-3.604-.246-11.631-.245-15.23 0-3.897.266-4.356 2.62-4.385 8.816.029 6.185.484 8.549 4.385 8.816 3.6.245 11.626.246 15.23 0 3.897-.266 4.356-2.62 4.385-8.816-.029-6.185-.484-8.549-4.385-8.816zm-10.615 12.816v-8l8 3.993-8 4.007z" />
                            </svg>
                          </a>
                        )}

                        {/* Delete */}
                        {confirmDelete === job.id ? (
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => handleDelete(job.id)}
                              className="text-xs text-red-400 hover:text-red-300 px-2 py-1 rounded bg-red-500/10 border border-red-500/20"
                            >
                              Confirmar
                            </button>
                            <button
                              onClick={() => setConfirmDelete(null)}
                              className="text-xs text-slate-400 hover:text-white px-2 py-1 rounded hover:bg-dark-600"
                            >
                              No
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => setConfirmDelete(job.id)}
                            className="text-slate-600 hover:text-red-400 transition-colors p-1.5 rounded-lg hover:bg-dark-600"
                            title="Eliminar"
                          >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <p className="text-center text-xs text-slate-600">
        {filtered.length} de {jobs.length} trabajos · Los datos se guardan en tu navegador
      </p>
    </div>
  );
}
