import React, { useState } from 'react';
import { IncidentType, Incident, DisasterDNA } from '../types';
import { cn } from '../lib/utils';
import { Button, Card, Input, TextArea, Select, Label } from '../components/ui';
import { generateTitles, generateDescription, generateScenes, generateQuickConcept, generateNewsInspiration, getTrendingIncidents, searchNewsIncidents, generateVisualSample, generateT2IPrompt } from '../services/gemini';
import { Sparkles, Save, Play, Loader2, Zap, Globe, Search, TrendingUp, RefreshCw, ExternalLink, Flame, Image as ImageIcon, Download, FileText } from 'lucide-react';
import { useEffect } from 'react';

const INCIDENTS: Incident[] = [
  { id: IncidentType.FIRE, ico: '🔥', name: 'Building Fire', prompt: 'gedung terbakar, korban terjebak di dalam' },
  { id: IncidentType.CRASH, ico: '💥', name: 'Truck Explosion', prompt: 'truk tanker BBM/bahan kimia meledak di jalan raya' },
  { id: IncidentType.TRAIN, ico: '🚂', name: 'Train Derailment', prompt: 'kereta api keluar rel dan terguling di tikungan' },
  { id: IncidentType.AIRCRAFT, ico: '✈️', name: 'Aircraft Crash', prompt: 'pesawat militer/kargo jatuh di area terpencil' },
  { id: IncidentType.FLOOD, ico: '🌊', name: 'Flash Flood', prompt: 'banjir bandang memutus jalan dan menyeret kendaraan' },
  { id: IncidentType.COLLAPSE, ico: '🏗️', name: 'Structure Collapse', prompt: 'gedung/jembatan/konstruksi ambruk menimpa orang' },
  { id: IncidentType.CHEMICAL, ico: '☢️', name: 'Chemical Leak', prompt: 'tangki bahan kimia bocor mencemari area sekitar' },
  { id: IncidentType.STORM, ico: '🌪️', name: 'Tornado/Storm', prompt: 'tornado atau badai meluluhlantakkan kawasan permukiman' },
  { id: IncidentType.MULTI, ico: '🚗', name: 'Multi-Car Collision', prompt: 'tabrakan beruntun di jalan raya melibatkan banyak kendaraan' },
  { id: IncidentType.LOGGING, ico: '🪵', name: 'Logging Accident', prompt: 'kecelakaan di area penebangan hutan, pohon besar menimpa' },
  { id: IncidentType.GAS_STATION, ico: '⛽', name: 'Gas Station Blast', prompt: 'SPBU meledak akibat kebocoran gas di area padat' },
  { id: IncidentType.DOCK, ico: '⚓', name: 'Dock/Ship Incident', prompt: 'insiden di dermaga, kapal atau crane jatuh ke air' },
];

interface SetupPageProps {
  onGenerate: (scenes: any[], dna: DisasterDNA) => void;
  onSave: (episode: any) => void;
}

export const SetupPage: React.FC<SetupPageProps> = ({ onGenerate, onSave }) => {
  const [selectedIncident, setSelectedIncident] = useState<IncidentType | null>(null);
  const [terrainHint, setTerrainHint] = useState('');
  const [atmosphere, setAtmosphere] = useState('Clear daytime');
  const [vehicle, setVehicle] = useState('');
  const [intensity, setIntensity] = useState(3);
  const [titles, setTitles] = useState<{ title: string; desc: string }[]>([]);
  const [epTitle, setEpTitle] = useState('');
  const [epDesc, setEpDesc] = useState('');
  const [isGeneratingTitles, setIsGeneratingTitles] = useState(false);
  const [isGeneratingDesc, setIsGeneratingDesc] = useState(false);
  const [isGeneratingScenes, setIsGeneratingScenes] = useState(false);
  const [isGeneratingConcept, setIsGeneratingConcept] = useState(false);
  const [newsQuery, setNewsQuery] = useState('');
  const [isGeneratingNews, setIsGeneratingNews] = useState(false);
  const [trendingTopics, setTrendingTopics] = useState<{ topic: string; location: string; summary: string; date: string; url: string; hotScore: number }[]>([]);
  const [isLoadingTrends, setIsLoadingTrends] = useState(false);
  const [newsError, setNewsError] = useState<string | null>(null);
  const [visualSample, setVisualSample] = useState<string | null>(null);
  const [isGeneratingVisual, setIsGeneratingVisual] = useState(false);
  const [generatedScenesData, setGeneratedScenesData] = useState<any[]>([]);
  const [generatedDna, setGeneratedDna] = useState<DisasterDNA | null>(null);

  const [newsSearchQuery, setNewsSearchQuery] = useState('');
  const [isSearchingNews, setIsSearchingNews] = useState(false);

  const fetchTrends = async () => {
    setIsLoadingTrends(true);
    setNewsError(null);
    try {
      const res = await getTrendingIncidents();
      setTrendingTopics(res);
    } catch (error: any) {
      console.error(error);
      setNewsError(error.message || 'Failed to fetch trends');
    } finally {
      setIsLoadingTrends(false);
    }
  };

  const handleSearchNewsList = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!newsSearchQuery.trim()) {
      fetchTrends();
      return;
    }
    setIsSearchingNews(true);
    setIsLoadingTrends(true);
    setNewsError(null);
    try {
      const res = await searchNewsIncidents(newsSearchQuery);
      setTrendingTopics(res);
    } catch (error: any) {
      console.error(error);
      setNewsError(error.message || 'Search failed');
    } finally {
      setIsSearchingNews(false);
      setIsLoadingTrends(false);
    }
  };

  useEffect(() => {
    fetchTrends();
  }, []);

  const handleNewsInspiration = async (query?: string) => {
    const targetQuery = query || newsQuery;
    if (!targetQuery.trim()) return;
    setIsGeneratingNews(true);
    try {
      const res = await generateNewsInspiration(targetQuery);
      setSelectedIncident(res.incidentId as IncidentType);
      setTerrainHint(res.terrain || '');
      setAtmosphere(res.atmosphere || 'Clear daytime');
      setIntensity(res.intensity || 4);
      setEpTitle(res.title || '');
      setEpDesc(res.desc || '');
      setTitles([{ title: res.title, desc: res.desc }]);
    } catch (error) {
      console.error(error);
    } finally {
      setIsGeneratingNews(false);
    }
  };

  const handleQuickConcept = async () => {
    setIsGeneratingConcept(true);
    try {
      const res = await generateQuickConcept();
      setSelectedIncident(res.incidentId as IncidentType);
      setTerrainHint(res.terrain || '');
      setAtmosphere(res.atmosphere || 'Clear daytime');
      setIntensity(res.intensity || 4);
      setEpTitle(res.title || '');
      setEpDesc(res.desc || '');
      setTitles([{ title: res.title, desc: res.desc }]);
    } catch (error) {
      console.error(error);
    } finally {
      setIsGeneratingConcept(false);
    }
  };

  const handleGenTitles = async () => {
    if (!selectedIncident) return;
    setIsGeneratingTitles(true);
    try {
      const inc = INCIDENTS.find(i => i.id === selectedIncident);
      const res = await generateTitles(inc!.prompt, terrainHint, atmosphere, intensity.toString());
      setTitles(res.titles || []);
    } catch (error) {
      console.error(error);
    } finally {
      setIsGeneratingTitles(false);
    }
  };

  const handleGenDesc = async () => {
    if (!epTitle) return;
    setIsGeneratingDesc(true);
    try {
      const inc = INCIDENTS.find(i => i.id === selectedIncident);
      const res = await generateDescription(epTitle, inc?.prompt || '');
      setEpDesc(res);
    } catch (error) {
      console.error(error);
    } finally {
      setIsGeneratingDesc(false);
    }
  };

  const handleGenScenes = async () => {
    if (!epTitle || !epDesc) return;
    setIsGeneratingScenes(true);
    try {
      const res = await generateScenes(epTitle, epDesc, intensity, atmosphere, vehicle);
      setGeneratedScenesData(res.scenes);
      setGeneratedDna(res.dna);
      onGenerate(res.scenes, res.dna);
    } catch (error) {
      console.error(error);
    } finally {
      setIsGeneratingScenes(false);
    }
  };

  const handleGenVisualSample = async () => {
    if (!epTitle || !epDesc) return;
    setIsGeneratingVisual(true);
    try {
      const res = await generateVisualSample(epTitle, epDesc);
      setVisualSample(res);
    } catch (error) {
      console.error(error);
    } finally {
      setIsGeneratingVisual(false);
    }
  };

  return (
    <div className="flex h-full overflow-hidden bg-[#020204]">
      {/* Left Panel - Configuration */}
      <div className="w-[400px] border-r border-[#24242e] flex flex-col overflow-hidden bg-[#08080c] glass">
        <div className="flex-1 overflow-y-auto p-6 space-y-8 custom-scrollbar">
          
          {/* Section: News Inspiration */}
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-[#f43f5e]">
                <TrendingUp size={14} />
                <span className="font-mono text-[11px] font-bold tracking-[2px] uppercase">Intelligence Feed</span>
              </div>
              <button 
                onClick={() => { setNewsSearchQuery(''); fetchTrends(); }} 
                disabled={isLoadingTrends}
                className="p-1.5 rounded-md hover:bg-[#14141c] text-[#5a5a66] hover:text-[#f43f5e] transition-all"
              >
                <RefreshCw size={12} className={isLoadingTrends && !isSearchingNews ? 'animate-spin' : ''} />
              </button>
            </div>

            <form onSubmit={handleSearchNewsList} className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#5a5a66]" size={14} />
              <input
                type="text"
                value={newsSearchQuery}
                onChange={(e) => setNewsSearchQuery(e.target.value)}
                placeholder="Search global incidents..."
                className="w-full bg-[#14141c] border border-[#24242e] rounded-xl pl-10 pr-4 py-2.5 text-[13px] text-[#e0e0e6] focus:outline-none focus:border-[#f43f5e] focus:ring-1 focus:ring-[#f43f5e]/20 transition-all"
              />
            </form>

            <div className="space-y-2.5">
              {newsError ? (
                <div className="p-4 rounded-xl bg-[#f43f5e]/5 border border-[#f43f5e]/20 text-center space-y-2">
                  <div className="text-[11px] font-bold text-[#f43f5e] uppercase tracking-widest flex items-center justify-center gap-2">
                    <Zap size={12} />
                    System Alert
                  </div>
                  <p className="text-[12px] text-[#e0e0e6] leading-relaxed">{newsError}</p>
                  <button 
                    onClick={() => { setNewsError(null); fetchTrends(); }}
                    className="text-[10px] font-bold text-[#f43f5e] hover:underline uppercase tracking-widest"
                  >
                    Retry Connection
                  </button>
                </div>
              ) : isLoadingTrends ? (
                <div className="flex flex-col items-center justify-center py-8 gap-3">
                  <Loader2 size={20} className="animate-spin text-[#f43f5e]" />
                  <span className="text-[10px] font-mono text-[#5a5a66] uppercase tracking-widest">Scanning Satellites...</span>
                </div>
              ) : (
                trendingTopics.slice(0, 5).map((item, idx) => (
                  <div key={idx} className="relative group">
                    <button
                      onClick={() => handleNewsInspiration(item.topic)}
                      className="w-full text-left p-3 rounded-xl bg-[#0e0e14] border border-[#24242e] hover:border-[#f43f5e] hover:bg-[#14141c] transition-all group shadow-sm"
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <div className="text-[13px] font-bold text-[#e0e0e6] group-hover:text-[#f43f5e] transition-colors flex items-center gap-2">
                          {item.topic}
                          {item.hotScore >= 8 && (
                            <span className="px-1.5 py-0.5 bg-[#f43f5e]/10 text-[#f43f5e] text-[9px] font-black rounded border border-[#f43f5e]/20 flex items-center">
                              <Flame size={10} className="mr-1" /> HOT
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] font-mono text-[#5a5a66]">{item.date}</span>
                      </div>
                      <p className="text-[11px] text-[#5a5a66] line-clamp-1 leading-relaxed">{item.location} • {item.summary}</p>
                    </button>
                  </div>
                ))
              )}
            </div>
          </section>

          <div className="h-px bg-gradient-to-r from-transparent via-[#24242e] to-transparent" />

          {/* Section: Incident Selection */}
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-[#5a5a66]">
                <span className="font-mono text-[11px] font-bold tracking-[2px] uppercase">01 · Incident Matrix</span>
              </div>
              <Button 
                variant="amber" 
                size="xs" 
                onClick={handleQuickConcept}
                disabled={isGeneratingConcept}
                className="rounded-full px-3"
              >
                {isGeneratingConcept ? <Loader2 size={12} className="animate-spin" /> : <Zap size={12} />}
                Randomize
              </Button>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              {INCIDENTS.map((inc) => (
                <button
                  key={inc.id}
                  onClick={() => setSelectedIncident(inc.id)}
                  className={cn(
                    "p-3 rounded-xl border transition-all flex flex-col items-center gap-1.5 group relative overflow-hidden",
                    selectedIncident === inc.id
                      ? "bg-[#f43f5e]/5 border-[#f43f5e] shadow-[0_0_15px_rgba(244,63,94,0.1)]"
                      : "bg-[#0e0e14] border-[#24242e] hover:border-[#32323e] hover:bg-[#14141c]"
                  )}
                >
                  <span className="text-2xl group-hover:scale-110 transition-transform">{inc.ico}</span>
                  <span className={cn(
                    "text-[10px] font-bold tracking-tight text-center leading-tight",
                    selectedIncident === inc.id ? "text-[#e0e0e6]" : "text-[#5a5a66]"
                  )}>
                    {inc.name}
                  </span>
                  {selectedIncident === inc.id && (
                    <div className="absolute top-0 right-0 w-2 h-2 bg-[#f43f5e] rounded-bl-full" />
                  )}
                </button>
              ))}
            </div>
          </section>

          {/* Section: Parameters */}
          <section className="space-y-5 bg-[#0e0e14] p-5 rounded-2xl border border-[#24242e]">
            <div>
              <Label>Environmental Terrain</Label>
              <Input 
                placeholder="e.g. Mountainous logging road, urban highway..." 
                value={terrainHint}
                onChange={(e) => setTerrainHint(e.target.value)}
                className="bg-[#08080c]"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Atmosphere</Label>
                <Select value={atmosphere} onChange={(e) => setAtmosphere(e.target.value)} className="bg-[#08080c]">
                  <option>Clear daytime</option>
                  <option>Heavy rain (Day)</option>
                  <option>Post-rain (Day)</option>
                  <option>Storm (Day)</option>
                  <option>Night (Clear)</option>
                  <option>Night (Rain)</option>
                </Select>
              </div>
              <div>
                <Label>Primary Vehicle</Label>
                <Input 
                  placeholder="e.g. C-130, Tanker" 
                  value={vehicle}
                  onChange={(e) => setVehicle(e.target.value)}
                  className="bg-[#08080c]"
                />
              </div>
            </div>

            <div>
              <Label>Disaster Intensity</Label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    onClick={() => setIntensity(n)}
                    className={cn(
                      "flex-1 py-2.5 rounded-lg border font-mono font-bold transition-all text-[13px]",
                      intensity === n
                        ? "bg-[#f43f5e] border-[#f43f5e] text-white shadow-[0_0_15px_rgba(244,63,94,0.3)]"
                        : "bg-[#08080c] border-[#24242e] text-[#5a5a66] hover:text-[#9494a0] hover:border-[#32323e]"
                    )}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>
          </section>
        </div>

        {/* Status Bar */}
        <div className="bg-[#0e0e14] border-t border-[#24242e] p-4 px-6 flex items-center justify-between glass">
          <div className="flex flex-col">
            <span className="text-[10px] font-mono font-bold text-[#5a5a66] uppercase tracking-widest">Incident</span>
            <span className="text-[14px] font-bold text-[#e0e0e6] truncate max-w-[100px]">
              {selectedIncident ? INCIDENTS.find(i => i.id === selectedIncident)?.name : 'None'}
            </span>
          </div>
          <div className="w-px h-8 bg-[#24242e]" />
          <div className="flex flex-col items-center">
            <span className="text-[10px] font-mono font-bold text-[#5a5a66] uppercase tracking-widest">Level</span>
            <span className="text-[14px] font-bold text-[#f43f5e]">{intensity}</span>
          </div>
          <div className="w-px h-8 bg-[#24242e]" />
          <div className="flex flex-col items-end">
            <span className="text-[10px] font-mono font-bold text-[#5a5a66] uppercase tracking-widest">Atmo</span>
            <span className="text-[14px] font-bold text-[#e0e0e6]">{atmosphere.split(' ')[0]}</span>
          </div>
        </div>
      </div>

      {/* Right Panel - Content Generation */}
      <div className="flex-1 overflow-y-auto p-8 bg-[#020204] custom-scrollbar">
        <div className="max-w-4xl mx-auto space-y-10">
          
          {/* Section: Title Generation */}
          <section className="space-y-6">
            <div className="flex items-center justify-between border-b border-[#24242e] pb-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-[#3b82f6]/10 flex items-center justify-center text-[#3b82f6]">
                  <Sparkles size={18} />
                </div>
                <h2 className="text-[18px] font-bold text-[#e0e0e6]">Episode Concept</h2>
              </div>
              <Button 
                variant="blue" 
                size="sm" 
                onClick={handleGenTitles}
                disabled={isGeneratingTitles || !selectedIncident}
                className="rounded-full px-5"
              >
                {isGeneratingTitles ? <Loader2 size={14} className="animate-spin mr-2" /> : <RefreshCw size={14} className="mr-2" />}
                Generate Titles
              </Button>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {titles.length > 0 ? (
                titles.map((t, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      setEpTitle(t.title);
                      if (!epDesc) handleGenDesc();
                    }}
                    className={cn(
                      "text-left p-5 rounded-2xl border transition-all group relative overflow-hidden",
                      epTitle === t.title
                        ? "bg-[#3b82f6]/5 border-[#3b82f6] shadow-lg"
                        : "bg-[#0e0e14] border-[#24242e] hover:border-[#32323e] hover:bg-[#14141c]"
                    )}
                  >
                    <div className={cn(
                      "text-[15px] font-bold mb-2 group-hover:text-[#3b82f6] transition-colors",
                      epTitle === t.title ? "text-[#3b82f6]" : "text-[#e0e0e6]"
                    )}>
                      {t.title}
                    </div>
                    <p className="text-[12px] text-[#5a5a66] leading-relaxed line-clamp-2">{t.desc}</p>
                    {epTitle === t.title && (
                      <div className="absolute top-0 right-0 w-12 h-12 bg-[#3b82f6]/10 rounded-bl-full flex items-center justify-center">
                        <Zap size={14} className="text-[#3b82f6] translate-x-1 -translate-y-1" />
                      </div>
                    )}
                  </button>
                ))
              ) : (
                <div className="col-span-2 py-12 flex flex-col items-center justify-center border border-dashed border-[#24242e] rounded-2xl bg-[#0e0e14]/50">
                  <Sparkles size={32} className="text-[#24242e] mb-4" />
                  <p className="text-[13px] font-mono text-[#5a5a66] uppercase tracking-widest">Select an incident to begin</p>
                </div>
              )}
            </div>
          </section>

          {/* Section: Title & Description Editor */}
          <section className="grid grid-cols-1 gap-8">
            <Card className="space-y-6 bg-[#0e0e14] border-[#24242e] p-8">
              <div className="space-y-2">
                <Label>Final Episode Title</Label>
                <Input 
                  value={epTitle} 
                  onChange={(e) => setEpTitle(e.target.value)}
                  placeholder="Select a title or type your own..."
                  className="text-[16px] font-bold h-12 bg-[#08080c] border-[#24242e]"
                />
              </div>

              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <Label className="mb-0">Disaster DNA (Short Description)</Label>
                  <Button 
                    variant="blue" 
                    size="xs" 
                    onClick={handleGenDesc}
                    disabled={isGeneratingDesc || !epTitle}
                    className="rounded-full"
                  >
                    {isGeneratingDesc ? <Loader2 size={12} className="animate-spin mr-2" /> : <Sparkles size={12} className="mr-2" />}
                    Auto-Refine
                  </Button>
                </div>
                <TextArea 
                  rows={5}
                  value={epDesc}
                  onChange={(e) => setEpDesc(e.target.value)}
                  placeholder="Describe the specific chaos: vehicles involved, location details, emergency conditions..."
                  className="bg-[#08080c] border-[#24242e] text-[14px] leading-relaxed"
                />
              </div>

              {/* Visual Hook Sample */}
              <div className="pt-4 border-t border-[#24242e]">
                <div className="flex justify-between items-center mb-4">
                  <div className="flex items-center gap-2 text-[#f59e0b]">
                    <ImageIcon size={16} />
                    <span className="font-mono text-[11px] font-bold tracking-[2px] uppercase">Visual Concept Hook</span>
                  </div>
                  <Button 
                    variant="amber" 
                    size="xs" 
                    onClick={handleGenVisualSample}
                    disabled={isGeneratingVisual || !epTitle || !epDesc}
                    className="rounded-full"
                  >
                    {isGeneratingVisual ? <Loader2 size={12} className="animate-spin mr-2" /> : <Zap size={12} className="mr-2" />}
                    Generate Hook
                  </Button>
                </div>
                
                {visualSample ? (
                  <div className="aspect-video rounded-2xl overflow-hidden border border-[#24242e] bg-[#08080c] relative group shadow-2xl">
                    <img src={visualSample} alt="Visual Sample" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-6">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center text-white">
                          <Play size={16} />
                        </div>
                        <div className="text-[11px] text-white font-mono uppercase tracking-widest">Cinematic Preview</div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="aspect-video rounded-2xl border-2 border-dashed border-[#24242e] flex flex-col items-center justify-center text-[#5a5a66] bg-[#08080c] group hover:border-[#32323e] transition-colors">
                    <ImageIcon size={32} className="mb-3 opacity-20 group-hover:opacity-40 transition-opacity" />
                    <span className="text-[11px] font-mono uppercase tracking-[3px] opacity-40">Awaiting Visual Data</span>
                  </div>
                )}
              </div>
            </Card>
          </section>

          {/* Section: Viral Metrics */}
          <section className="bg-[#0e0e14] border border-[#24242e] rounded-2xl p-6">
            <div className="font-mono text-[10px] font-bold tracking-[3px] uppercase text-[#5a5a66] mb-6 text-center">
              Production Analytics
            </div>
            <div className="grid grid-cols-5 gap-4">
              {[
                { val: 'S1–3', lbl: 'Hook', color: '#f59e0b', icon: Zap },
                { val: 'ACT 3', lbl: 'Core', color: '#f43f5e', icon: Flame },
                { val: 'S22–28', lbl: 'Peak', color: '#f43f5e', icon: TrendingUp },
                { val: `Lv${intensity}`, lbl: 'Intensity', color: intensity >= 4 ? '#f43f5e' : '#9494a0', icon: Zap },
                { val: '51', lbl: 'Scenes', color: '#e0e0e6', icon: FileText },
              ].map((item, i) => (
                <div key={i} className="flex flex-col items-center gap-2">
                  <div className="w-12 h-12 rounded-xl bg-[#14141c] border border-[#24242e] flex items-center justify-center mb-1">
                    <item.icon size={20} style={{ color: item.color }} />
                  </div>
                  <div className="font-mono text-[14px] font-black" style={{ color: item.color }}>{item.val}</div>
                  <div className="text-[10px] text-[#5a5a66] font-bold uppercase tracking-wider">{item.lbl}</div>
                </div>
              ))}
            </div>
          </section>

          {/* Action Footer */}
          <div className="flex gap-4 pt-6 pb-12">
            <Button 
              variant="red" 
              fullWidth 
              className="h-16 text-[16px] rounded-2xl shadow-[0_10px_30px_rgba(244,63,94,0.2)]"
              onClick={handleGenScenes}
              disabled={isGeneratingScenes || !epTitle || !epDesc}
            >
              {isGeneratingScenes ? (
                <Loader2 size={24} className="animate-spin mr-3" />
              ) : (
                <Play size={24} className="mr-3 fill-current" />
              )}
              Initialize 51 Scene Production
            </Button>
            <Button 
              variant="green" 
              className="h-16 px-10 rounded-2xl"
              onClick={() => onSave({ title: epTitle, desc: epDesc, intensity, atmosphere, vehicle, incidentId: selectedIncident })}
              disabled={!epTitle || !epDesc}
            >
              <Save size={24} />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
