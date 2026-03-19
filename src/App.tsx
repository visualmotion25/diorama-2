import React, { useState, useEffect, lazy, Suspense } from 'react';
import { ApiSettings } from './components/ApiSettings';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Episode, Scene, DisasterDNA } from './types';
import { Button } from './components/ui';
import { Copy, RefreshCw, CheckCircle2, XCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

const SetupPage = lazy(() => import('./pages/Setup').then(m => ({ default: m.SetupPage })));
const StudioProductionPage = lazy(() => import('./pages/Scenes').then(m => ({ default: m.StudioProductionPage })));
const ModulesPage = lazy(() => import('./pages/Modules').then(m => ({ default: m.ModulesPage })));
const HistoryPage = lazy(() => import('./pages/History').then(m => ({ default: m.HistoryPage })));

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function App() {
  const [activePage, setActivePage] = useState('setup');
  // ... (rest of the state and handlers remain the same)
  const [epCount, setEpCount] = useState(0);
  const [currentEpisode, setCurrentEpisode] = useState<Partial<Episode>>({
    scenes: [],
    dna: null,
    intensity: 3,
    atmosphere: 'Clear daytime',
  });
  const [episodes, setEpisodes] = useState<Episode[]>([]);
  const [notif, setNotif] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem('dps_episodes');
    if (saved) {
      const parsed = JSON.parse(saved);
      setEpisodes(parsed);
      setEpCount(parsed.length);
    }
  }, []);

  const notify = (msg: string, type: 'success' | 'error' = 'success') => {
    setNotif({ msg, type });
    setTimeout(() => setNotif(null), 3000);
  };

  const handleGenerate = (scenes: Scene[], dna: DisasterDNA) => {
    setCurrentEpisode(prev => ({ ...prev, scenes, dna }));
    setActivePage('studio');
    notify(`Generated ${scenes.length} scenes successfully!`);
  };

  const handleUpdateScene = (idx: number, updatedScene: Scene) => {
    setCurrentEpisode(prev => {
      const newScenes = [...(prev.scenes || [])];
      newScenes[idx] = updatedScene;
      return { ...prev, scenes: newScenes };
    });
  };

  const handleSave = (episodeData: any) => {
    const newEpisode: Episode = {
      ...episodeData,
      id: 'ep_' + Date.now(),
      scenes: currentEpisode.scenes || [],
      dna: currentEpisode.dna || null,
      savedAt: new Date().toISOString(),
    };

    const updated = [newEpisode, ...episodes];
    setEpisodes(updated);
    setEpCount(updated.length);
    localStorage.setItem('dps_episodes', JSON.stringify(updated));
    notify('Episode saved to history!');
  };

  const handleLoad = (id: string) => {
    const ep = episodes.find(e => e.id === id);
    if (ep) {
      setCurrentEpisode(ep);
      setActivePage('studio');
      notify(`Loaded "${ep.title}"`);
    }
  };

  const handleDelete = (id: string) => {
    const updated = episodes.filter(e => e.id !== id);
    setEpisodes(updated);
    setEpCount(updated.length);
    localStorage.setItem('dps_episodes', JSON.stringify(updated));
    notify('Episode deleted', 'error');
  };

  const getPageMeta = () => {
    switch (activePage) {
      case 'setup': return { title: 'DPS — Setup Episode', sub: 'Pilih incident → generate judul → konfigurasi → generate scene list' };
      case 'studio': return { title: 'DPS — Studio Production', sub: '51 scenes · 5 ACT structure · T2I · Action Short' };
      case 'modules': return { title: 'DPS — Master Modules', sub: 'Module 00–08B · Copy & paste ke AI' };
      case 'history': return { title: 'DPS — History', sub: 'Episode tersimpan — klik untuk lanjutkan produksi' };
      case 'api-settings': return { title: 'DPS — API Settings', sub: 'Konfigurasi API Key untuk Chatbot & Image Generation' };
      default: return { title: 'DPS', sub: '' };
    }
  };

  const meta = getPageMeta();

  return (
    <div className="flex h-screen bg-[#030305] text-[#d8d6e0] font-sans overflow-hidden select-none">
      <Sidebar 
        activePage={activePage} 
        onPageChange={setActivePage} 
        epCount={epCount} 
      />
      
      <main className="flex-1 flex flex-col min-w-0">
        <TopBar 
          title={meta.title} 
          subtitle={meta.sub} 
          actions={
            activePage === 'studio' && currentEpisode.scenes?.length ? (
              <div className="flex gap-2">
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => {
                    const text = currentEpisode.scenes?.map(s => `Scene ${s.number} — ${s.title}`).join('\n');
                    navigator.clipboard.writeText(text || '');
                    notify('All titles copied!');
                  }}
                >
                  <Copy size={14} className="mr-1.5" />
                  Copy All Titles
                </Button>
                <Button variant="ghost" size="sm" onClick={() => setActivePage('setup')}>
                  Back to Setup
                </Button>
              </div>
            ) : activePage === 'history' ? (
              <Button variant="ghost" size="sm" onClick={() => {
                const saved = localStorage.getItem('dps_episodes');
                if (saved) setEpisodes(JSON.parse(saved));
                notify('History refreshed');
              }}>
                <RefreshCw size={14} className="mr-1.5" />
                Refresh
              </Button>
            ) : null
          }
        />

        <div className="flex-1 overflow-hidden relative">
          <AnimatePresence mode="wait">
            <motion.div
              key={activePage}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              transition={{ duration: 0.15 }}
              className="h-full"
            >
              <ErrorBoundary>
                <Suspense fallback={<div className="flex h-full items-center justify-center text-zinc-500">Loading...</div>}>
                  {activePage === 'setup' && (
                    <SetupPage onGenerate={handleGenerate} onSave={handleSave} />
                  )}
                  {activePage === 'studio' && (
                    <StudioProductionPage 
                      scenes={currentEpisode.scenes || []} 
                      dna={currentEpisode.dna || null}
                      episodeTitle={currentEpisode.title || ''}
                      atmosphere={currentEpisode.atmosphere || 'Clear daytime'}
                      onUpdateScene={handleUpdateScene}
                    />
                  )}
                  {activePage === 'modules' && <ModulesPage />}
                  {activePage === 'history' && (
                    <HistoryPage 
                      episodes={episodes} 
                      onLoad={handleLoad} 
                      onDelete={handleDelete} 
                    />
                  )}
                  {activePage === 'api-settings' && <ApiSettings />}
                </Suspense>
              </ErrorBoundary>
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      <AnimatePresence>
        {notif && (
          <motion.div
            initial={{ opacity: 0, y: 20, x: 20 }}
            animate={{ opacity: 1, y: 0, x: 0 }}
            exit={{ opacity: 0, y: 20, x: 20 }}
            className={cn(
              "fixed bottom-5 right-5 px-4 py-2.5 rounded-md border flex items-center gap-2.5 z-[9999] shadow-2xl",
              notif.type === 'success' ? "bg-[#111116] border-[#34d399] text-[#34d399]" : "bg-[#111116] border-[#e84040] text-[#e84040]"
            )}
          >
            {notif.type === 'success' ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
            <span className="text-[12px] font-bold tracking-wide">{notif.msg}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
