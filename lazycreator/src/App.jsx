import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Toast from './components/Toast';
import SettingsModal from './components/SettingsModal';
import VideoCreator from './pages/VideoCreator';
import MusicCreator from './pages/MusicCreator';
import History from './pages/History';

function AppContent() {
  const { currentPage, sidebarOpen } = useApp();

  const renderPage = () => {
    switch (currentPage) {
      case 'video': return <VideoCreator />;
      case 'music': return <MusicCreator />;
      case 'history': return <History />;
      default: return <VideoCreator />;
    }
  };

  return (
    <div className="min-h-screen bg-dark-900 text-slate-200 flex">
      <Sidebar />

      {/* Main content */}
      <div
        className={`flex-1 flex flex-col min-h-screen transition-all duration-300 ${
          sidebarOpen ? 'lg:ml-64' : 'lg:ml-16'
        }`}
      >
        <Header />
        <main className="flex-1 p-6 overflow-auto">
          <div className="max-w-4xl mx-auto">
            {renderPage()}
          </div>
        </main>

        {/* Footer */}
        <footer className="border-t border-dark-600 px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xs text-dark-500">🚀</span>
            <span className="text-xs text-slate-600 font-medium">LazyCreator</span>
          </div>
          <p className="text-xs text-slate-700">
            Powered by Claude AI · Ciberfobia API
          </p>
        </footer>
      </div>

      <SettingsModal />
      <Toast />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
