import React, { useState } from 'react';
import { Scene, DisasterDNA } from '../types';
import { cn } from '../lib/utils';
import { Button, Card, TextArea, Label } from '../components/ui';
import { generateT2IPrompt, generateActionShort, regenerateSceneTitle, regenerateBatchScenes } from '../services/gemini';
import { Copy, Check, Film, MessageSquare, Video, Loader2, Zap, Download, FileText, RefreshCw, Square, CheckSquare, ClipboardList, Sparkles, TrendingUp, Image as ImageIcon, ExternalLink } from 'lucide-react';

interface ScenesPageProps {
  scenes: Scene[];
  dna: DisasterDNA | null;
  episodeTitle: string;
  atmosphere: string;
  onUpdateScene: (idx: number, updatedScene: Scene) => void;
}

export const StudioProductionPage: React.FC<ScenesPageProps> = ({ scenes, dna, episodeTitle, atmosphere, onUpdateScene }) => {
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [editingTitle, setEditingTitle] = useState<string>('');
  const [isEditing, setIsEditing] = useState(false);
  const [t2iCache, setT2ICache] = useState<Record<number, string>>({});
  const [asCache, setASCache] = useState<Record<number, string>>({});
  const [asdCache, setASDCache] = useState<Record<number, string>>({});
  const [isGeneratingT2I, setIsGeneratingT2I] = useState(false);
  const [isGeneratingAS, setIsGeneratingAS] = useState(false);
  const [isGeneratingASD, setIsGeneratingASD] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);
  const [t2iProgress, setT2iProgress] = useState(0);
  const [asProgress, setAsProgress] = useState(0);
  const [isGeneratingAllT2I, setIsGeneratingAllT2I] = useState(false);
  const [isGeneratingAllAS, setIsGeneratingAllAS] = useState(false);
  const [selectedScenes, setSelectedScenes] = useState<number[]>([]);
  const [isRegeneratingSingle, setIsRegeneratingSingle] = useState(false);
  const [isRegeneratingBatch, setIsRegeneratingBatch] = useState(false);
  const [rangeStart, setRangeStart] = useState<number>(1);
  const [rangeEnd, setRangeEnd] = useState<number>(20);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  const handleGenT2I = async (idx: number) => {
    const sc = scenes[idx];
    setIsGeneratingT2I(true);
    try {
      const res = await generateT2IPrompt(sc, dna, episodeTitle, atmosphere);
      setT2ICache(prev => ({ ...prev, [idx]: res }));
    } catch (error) {
      console.error(error);
    } finally {
      setIsGeneratingT2I(false);
    }
  };

  const handleGenAS = async (idx: number, withDialog: boolean) => {
    const sc = scenes[idx];
    if (withDialog) setIsGeneratingASD(true);
    else setIsGeneratingAS(true);
    
    try {
      const res = await generateActionShort(sc, dna, episodeTitle, atmosphere, withDialog);
      if (withDialog) setASDCache(prev => ({ ...prev, [idx]: res }));
      else setASCache(prev => ({ ...prev, [idx]: res }));
    } catch (error) {
      console.error(error);
    } finally {
      if (withDialog) setIsGeneratingASD(false);
      else setIsGeneratingAS(false);
    }
  };

  const handleGenAllT2I = async () => {
    if (scenes.length === 0) return;
    await generateT2IBatch(scenes);
  };

  const handleGenAllAS = async () => {
    if (scenes.length === 0) return;
    await generateASBatch(scenes);
  };

  const handleGenRangeT2I = async () => {
    const start = Math.max(1, rangeStart);
    const end = Math.min(scenes.length, rangeEnd);
    if (start > end) return;
    const targetScenes = scenes.slice(start - 1, end);
    await generateT2IBatch(targetScenes);
  };

  const handleGenRangeAS = async () => {
    const start = Math.max(1, rangeStart);
    const end = Math.min(scenes.length, rangeEnd);
    if (start > end) return;
    const targetScenes = scenes.slice(start - 1, end);
    await generateASBatch(targetScenes);
  };

  const handleGenSelectedT2I = async () => {
    if (selectedScenes.length === 0) return;
    const targetScenes = scenes.filter(s => selectedScenes.includes(s.number));
    await generateT2IBatch(targetScenes);
  };

  const handleGenSelectedAS = async () => {
    if (selectedScenes.length === 0) return;
    const targetScenes = scenes.filter(s => selectedScenes.includes(s.number));
    await generateASBatch(targetScenes);
  };

  const generateT2IBatch = async (targetScenes: Scene[]) => {
    if (targetScenes.length === 0) return;
    setIsGeneratingAllT2I(true);
    setT2iProgress(0);
    
    try {
      const prompts: Record<number, string> = {};
      
      for (let i = 0; i < targetScenes.length; i++) {
        const sc = targetScenes[i];
        const p = await generateT2IPrompt(sc, dna, episodeTitle, atmosphere);
        prompts[sc.number - 1] = p;
        setT2iProgress(Math.round(((i + 1) / targetScenes.length) * 100));
        
        // Add 3 second delay to avoid Rate Limit (Error 429)
        if (i < targetScenes.length - 1) {
          await new Promise(resolve => setTimeout(resolve, 3000));
        }
      }

      setT2ICache(prev => ({ ...prev, ...prompts }));
    } catch (error) {
      console.error(error);
      // If error 429 occurs, notify user
      if (error instanceof Error && error.message.includes('429')) {
        alert("Kuota API Gemini habis/terkena limit. Tunggu 1 menit sebelum mencoba lagi.");
      }
    } finally {
      setIsGeneratingAllT2I(false);
    }
  };

  const generateASBatch = async (targetScenes: Scene[]) => {
    if (targetScenes.length === 0) return;
    setIsGeneratingAllAS(true);
    setAsProgress(0);
    
    try {
      const shorts: Record<number, string> = {};
      
      for (let i = 0; i < targetScenes.length; i++) {
        const sc = targetScenes[i];
        const res = await generateActionShort(sc, dna, episodeTitle, atmosphere, false);
        shorts[sc.number - 1] = res;
        setAsProgress(Math.round(((i + 1) / targetScenes.length) * 100));

        // Add 3 second delay to avoid Rate Limit (Error 429)
        if (i < targetScenes.length - 1) {
          await new Promise(resolve => setTimeout(resolve, 3000));
        }
      }

      setASCache(prev => ({ ...prev, ...shorts }));
    } catch (error) {
      console.error(error);
      if (error instanceof Error && error.message.includes('429')) {
        alert("Kuota API Gemini habis/terkena limit. Tunggu 1 menit sebelum mencoba lagi.");
      }
    } finally {
      setIsGeneratingAllAS(false);
    }
  };

  const downloadPrompts = () => {
    const allPrompts = Object.entries(t2iCache)
      .sort(([a], [b]) => Number(a) - Number(b))
      .map(([idx, prompt]) => {
        const sc = scenes[Number(idx)];
        const cleanTitle = sc.title.replace(/^Scene\s+\d+\s*—?\s*/i, '');
        return `Scene ${sc.number} — ${cleanTitle}: ${(prompt as string).replace(/\n/g, ' ')}`;
      })
      .join('\n');
    
    if (!allPrompts) return;

    const blob = new Blob([allPrompts], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${episodeTitle.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_t2i_prompts.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const downloadActionShorts = () => {
    const allShorts = Object.entries(asCache)
      .sort(([a], [b]) => Number(a) - Number(b))
      .map(([idx, content]) => {
        const sc = scenes[Number(idx)];
        const cleanTitle = sc.title.replace(/^Scene\s+\d+\s*—?\s*/i, '');
        return `Scene ${sc.number} — ${cleanTitle}: ${(content as string).replace(/\n/g, ' ')}`;
      })
      .join('\n');
    
    if (!allShorts) return;

    const blob = new Blob([allShorts], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${episodeTitle.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_action_shorts.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const ACTS = [
    { s: 1, e: 7, label: 'ACT 1', desc: 'World Before', color: 'text-[#5b8af5]' },
    { s: 8, e: 13, label: 'ACT 2', desc: 'Impact', color: 'text-[#5b8af5]' },
    { s: 14, e: 33, label: 'ACT 3', desc: 'Journey 🔥', color: 'text-[#e84040]' },
    { s: 34, e: 43, label: 'ACT 4', desc: 'Rescue', color: 'text-[#f59e0b]' },
    { s: 44, e: 51, label: 'ACT 5', desc: 'Stabilize', color: 'text-[#34d399]' },
  ];

  const selectedScene = selectedIdx !== null ? scenes[selectedIdx] : null;

  const handleStartEdit = () => {
    if (selectedScene) {
      setEditingTitle(selectedScene.title);
      setIsEditing(true);
    }
  };

  const handleSaveTitle = () => {
    if (selectedIdx !== null && selectedScene) {
      onUpdateScene(selectedIdx, { ...selectedScene, title: editingTitle });
      setIsEditing(false);
    }
  };

  const handleRegenSingle = async () => {
    if (selectedIdx === null || !selectedScene) return;
    setIsRegeneratingSingle(true);
    try {
      const res = await regenerateSceneTitle(selectedScene, dna, episodeTitle, atmosphere);
      if (res.title) {
        onUpdateScene(selectedIdx, { ...selectedScene, title: res.title });
        setEditingTitle(res.title);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsRegeneratingSingle(false);
    }
  };

  const handleRegenBatch = async () => {
    if (selectedScenes.length === 0) return;
    setIsRegeneratingBatch(true);
    try {
      const scenesToRegen = scenes.filter(s => selectedScenes.includes(s.number));
      const res = await regenerateBatchScenes(scenesToRegen, scenes, dna, episodeTitle, atmosphere);
      if (res.updatedScenes) {
        res.updatedScenes.forEach((updated: any) => {
          const idx = updated.number - 1;
          onUpdateScene(idx, { ...scenes[idx], title: updated.title });
        });
        setSelectedScenes([]);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsRegeneratingBatch(false);
    }
  };

  const toggleSceneSelection = (num: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedScenes(prev => 
      prev.includes(num) ? prev.filter(n => n !== num) : [...prev, num]
    );
  };

  return (
    <div className="flex h-full overflow-hidden bg-[#020204]">
      {/* Left Panel: Scene List */}
      <div className="w-[360px] border-r border-[#24242e] flex flex-col overflow-hidden bg-[#08080c] glass">
        <div className="bg-[#0e0e14] border-b border-[#24242e] p-4 shrink-0 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-[#f43f5e]">
              <ClipboardList size={14} />
              <span className="font-mono text-[11px] font-bold tracking-[2px] uppercase">Production Queue</span>
            </div>
            <span className="text-[10px] font-mono text-[#5a5a66] bg-[#14141c] px-2 py-0.5 rounded border border-[#24242e]">
              {scenes.length} SCENES
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="bg-[#14141c] rounded-lg p-2 border border-[#24242e]">
              <div className="font-mono text-[9px] text-[#5a5a66] uppercase mb-1">Terrain</div>
              <div className="text-[11px] text-[#e0e0e6] truncate font-bold">{dna?.terrain || '—'}</div>
            </div>
            <div className="bg-[#14141c] rounded-lg p-2 border border-[#24242e]">
              <div className="font-mono text-[9px] text-[#5a5a66] uppercase mb-1">Vehicle</div>
              <div className="text-[11px] text-[#e0e0e6] truncate font-bold">{dna?.vehicle || '—'}</div>
            </div>
          </div>

          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <Button 
                variant="blue" 
                size="xs" 
                fullWidth
                onClick={handleGenAllT2I}
                disabled={isGeneratingAllT2I || isGeneratingAllAS || isRegeneratingBatch}
              >
                {isGeneratingAllT2I ? (
                  <><Loader2 size={12} className="animate-spin mr-1" /> {t2iProgress}%</>
                ) : (
                  <><Zap size={12} className="mr-1" /> All T2I</>
                )}
              </Button>
              <Button 
                variant="red" 
                size="xs" 
                fullWidth
                onClick={handleGenAllAS}
                disabled={isGeneratingAllT2I || isGeneratingAllAS || isRegeneratingBatch}
              >
                {isGeneratingAllAS ? (
                  <><Loader2 size={12} className="animate-spin mr-1" /> {asProgress}%</>
                ) : (
                  <><Video size={12} className="mr-1" /> All AS</>
                )}
              </Button>
            </div>

            <div className="flex gap-2 items-center bg-[#14141c] border border-[#24242e] rounded-lg p-1.5">
              <input 
                type="number" 
                className="w-10 bg-transparent text-[11px] text-center font-mono font-bold text-[#e0e0e6] focus:outline-none"
                value={rangeStart}
                onChange={(e) => setRangeStart(parseInt(e.target.value) || 1)}
                min={1}
                max={51}
              />
              <span className="text-[10px] text-[#5a5a66]">TO</span>
              <input 
                type="number" 
                className="w-10 bg-transparent text-[11px] text-center font-mono font-bold text-[#e0e0e6] focus:outline-none"
                value={rangeEnd}
                onChange={(e) => setRangeEnd(parseInt(e.target.value) || 1)}
                min={1}
                max={51}
              />
              <div className="flex gap-1.5 flex-1">
                <Button 
                  variant="ghost" 
                  size="xs" 
                  className="flex-1 text-[9px] h-7"
                  onClick={handleGenRangeT2I}
                  disabled={isGeneratingAllT2I || isGeneratingAllAS}
                >
                  T2I
                </Button>
                <Button 
                  variant="ghost" 
                  size="xs" 
                  className="flex-1 text-[9px] h-7"
                  onClick={handleGenRangeAS}
                  disabled={isGeneratingAllT2I || isGeneratingAllAS}
                >
                  AS
                </Button>
              </div>
            </div>

            {selectedScenes.length > 0 && (
              <div className="space-y-2 pt-1">
                <Button 
                  variant="amber" 
                  size="xs" 
                  fullWidth
                  onClick={handleRegenBatch}
                  disabled={isRegeneratingBatch}
                  className="h-8"
                >
                  {isRegeneratingBatch ? (
                    <><Loader2 size={12} className="animate-spin mr-2" /> REGENERATING...</>
                  ) : (
                    <><RefreshCw size={12} className="mr-2" /> REGEN {selectedScenes.length} TITLES</>
                  )}
                </Button>
                <div className="grid grid-cols-2 gap-2">
                  <Button 
                    variant="blue" 
                    size="xs" 
                    onClick={handleGenSelectedT2I}
                    disabled={isGeneratingAllT2I || isGeneratingAllAS}
                    className="h-8"
                  >
                    {isGeneratingAllT2I ? (
                      <><Loader2 size={12} className="animate-spin mr-1" /> {t2iProgress}%</>
                    ) : (
                      <><Zap size={12} className="mr-1" /> GEN T2I</>
                    )}
                  </Button>
                  <Button 
                    variant="red" 
                    size="xs" 
                    onClick={handleGenSelectedAS}
                    disabled={isGeneratingAllT2I || isGeneratingAllAS}
                    className="h-8"
                  >
                    {isGeneratingAllAS ? (
                      <><Loader2 size={12} className="animate-spin mr-1" /> {asProgress}%</>
                    ) : (
                      <><Video size={12} className="mr-1" /> GEN AS</>
                    )}
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar">
          {ACTS.map((act) => {
            const actScenes = scenes.filter(s => s.number >= act.s && s.number <= act.e);
            if (actScenes.length === 0) return null;

            return (
              <div key={act.label}>
                <div className="flex items-center gap-3 px-4 py-2.5 bg-[#08080c] border-b border-[#24242e] sticky top-0 z-10 glass">
                  <span className={cn("font-mono text-[9px] font-black tracking-[2px] uppercase", act.color)}>
                    {act.label}
                  </span>
                  <span className="text-[11px] font-bold text-[#5a5a66] uppercase tracking-wider">{act.desc}</span>
                  <span className="ml-auto font-mono text-[10px] text-[#5a5a66]">{actScenes.length} SC</span>
                </div>
                {actScenes.map((s, i) => (
                  <button
                    key={s.number}
                    onClick={() => setSelectedIdx(s.number - 1)}
                    className={cn(
                      "w-full text-left flex items-start gap-3 p-4 border-b border-[#24242e] transition-all relative group",
                      selectedIdx === s.number - 1 ? "bg-[#14141c] border-l-2 border-l-[#f43f5e] pl-[14px]" : "hover:bg-[#0e0e14]"
                    )}
                  >
                    <div 
                      className="pt-1 cursor-pointer text-[#5a5a66] hover:text-[#f43f5e] transition-colors"
                      onClick={(e) => toggleSceneSelection(s.number, e)}
                    >
                      {selectedScenes.includes(s.number) ? <CheckSquare size={16} className="text-[#f43f5e]" /> : <Square size={16} />}
                    </div>
                    <div className="font-mono text-[11px] font-bold text-[#5a5a66] pt-1 w-5 shrink-0">
                      {String(s.number).padStart(2, '0')}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className={cn(
                        "text-[13px] font-bold leading-tight mb-2 transition-colors",
                        selectedIdx === s.number - 1 ? "text-[#e0e0e6]" : "text-[#9494a0] group-hover:text-[#e0e0e6]"
                      )}>
                        {s.title.replace(/^Scene \d+ — /, '')}
                      </div>
                      <div className="flex gap-1.5 flex-wrap">
                        {s.cam && <span className="font-mono text-[8px] font-bold px-1.5 py-0.5 bg-[#1c1c26] text-[#3b82f6] rounded border border-[#3b82f6]/20 uppercase">{s.cam}</span>}
                        {s.hook && <span className="font-mono text-[8px] font-bold px-1.5 py-0.5 bg-[#f59e0b]/10 text-[#f59e0b] rounded border border-[#f59e0b]/20 uppercase">Hook</span>}
                        {s.peak && <span className="font-mono text-[8px] font-bold px-1.5 py-0.5 bg-[#f43f5e]/10 text-[#f43f5e] rounded border border-[#f43f5e]/20 uppercase">Peak</span>}
                        {t2iCache[s.number - 1] && <span className="font-mono text-[8px] font-bold px-1.5 py-0.5 bg-[#10b981]/10 text-[#10b981] rounded border border-[#10b981]/20 uppercase">T2I OK</span>}
                        {asCache[s.number - 1] && <span className="font-mono text-[8px] font-bold px-1.5 py-0.5 bg-[#3b82f6]/10 text-[#3b82f6] rounded border border-[#3b82f6]/20 uppercase">AS OK</span>}
                      </div>
                      {t2iCache[s.number - 1] && (
                        <div className="mt-2.5 p-2 bg-[#08080c] border border-[#24242e] rounded-lg text-[10px] text-[#5a5a66] font-mono line-clamp-2 italic leading-relaxed">
                          "{t2iCache[s.number - 1]}"
                        </div>
                      )}
                    </div>
                    {(s.hook || s.peak) && (
                      <div className="absolute right-3 top-4 text-[14px]">
                        {s.hook ? '🎣' : '🔥'}
                      </div>
                    )}
                  </button>
                ))}
              </div>
            );
          })}
        </div>

        <div className="p-4 bg-[#0e0e14] border-t border-[#24242e] grid grid-cols-2 gap-3 glass">
          <Button variant="blue" size="xs" fullWidth onClick={downloadPrompts} disabled={Object.keys(t2iCache).length === 0}>
            <Download size={12} className="mr-2" /> T2I .txt
          </Button>
          <Button variant="amber" size="xs" fullWidth onClick={downloadActionShorts} disabled={Object.keys(asCache).length === 0}>
            <Download size={12} className="mr-2" /> AS .txt
          </Button>
        </div>
      </div>

      {/* Right Panel: Scene Detail */}
      <div className="flex-1 overflow-y-auto bg-[#020204] custom-scrollbar">
        {selectedScene ? (
          <div className="flex flex-col h-full">
            <div className="p-8 border-b border-[#24242e] bg-[#0e0e14] glass">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-4">
                  <span className="px-3 py-1.5 bg-[#f43f5e]/10 text-[#f43f5e] font-mono text-[13px] font-black rounded-lg border border-[#f43f5e]/20 shadow-[0_0_15px_rgba(244,63,94,0.1)]">
                    SCENE {String(selectedScene.number).padStart(2, '0')}
                  </span>
                  {isEditing ? (
                    <div className="flex gap-2 min-w-[400px]">
                      <input 
                        className="flex-1 bg-[#14141c] border border-[#f43f5e] rounded-xl px-4 py-2 text-[16px] font-bold text-[#e0e0e6] focus:outline-none focus:ring-1 focus:ring-[#f43f5e]/30"
                        value={editingTitle}
                        onChange={(e) => setEditingTitle(e.target.value)}
                        autoFocus
                      />
                      <Button variant="green" size="sm" onClick={handleSaveTitle}>Save</Button>
                      <Button variant="ghost" size="sm" onClick={() => setIsEditing(false)}>Cancel</Button>
                    </div>
                  ) : (
                    <h1 
                      className="text-[28px] font-black text-[#e0e0e6] tracking-tight cursor-pointer hover:text-[#f43f5e] transition-colors"
                      onClick={handleStartEdit}
                    >
                      {selectedScene.title.replace(/^Scene \d+ — /, '')}
                    </h1>
                  )}
                </div>
                <div className="flex gap-3">
                  <Button 
                    variant="blue" 
                    size="md" 
                    onClick={() => handleGenT2I(selectedIdx!)}
                    disabled={isGeneratingT2I || isGeneratingAS}
                    className="rounded-full px-6"
                  >
                    {isGeneratingT2I ? <Loader2 size={16} className="animate-spin mr-2" /> : <Sparkles size={16} className="mr-2" />}
                    T2I PROMPT
                  </Button>
                  <Button 
                    variant="amber" 
                    size="md" 
                    onClick={() => handleGenAS(selectedIdx!, false)}
                    disabled={isGeneratingT2I || isGeneratingAS}
                    className="rounded-full px-6"
                  >
                    {isGeneratingAS ? <Loader2 size={16} className="animate-spin mr-2" /> : <Zap size={16} className="mr-2" />}
                    ACTION SHORT
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="md" 
                    onClick={handleRegenSingle}
                    disabled={isRegeneratingSingle}
                    className="rounded-full"
                  >
                    {isRegeneratingSingle ? <Loader2 size={16} className="animate-spin" /> : <RefreshCw size={16} />}
                  </Button>
                </div>
              </div>
              <div className="flex items-center gap-6 text-[#5a5a66] text-[13px] font-medium">
                <div className="flex items-center gap-2">
                  <Film size={14} className="text-[#f43f5e]" />
                  {episodeTitle}
                </div>
                <div className="w-1.5 h-1.5 rounded-full bg-[#24242e]" />
                <div className="flex items-center gap-2">
                  <TrendingUp size={14} className="text-[#3b82f6]" />
                  {atmosphere}
                </div>
              </div>
            </div>

            <div className="flex-1 p-8 space-y-8 max-w-5xl mx-auto w-full">
              <div className="grid grid-cols-1 gap-8">
                <Card className="space-y-4 bg-[#0e0e14] border-[#24242e] p-6">
                  <div className="flex items-center justify-between">
                    <Label className="mb-0 text-[#e0e0e6]">Scene Narrative & Action</Label>
                    <div className="flex gap-2">
                      {selectedScene.hook && <span className="px-2 py-0.5 bg-[#f59e0b]/10 text-[#f59e0b] text-[10px] font-bold rounded border border-[#f59e0b]/20">HOOK SCENE</span>}
                      {selectedScene.peak && <span className="px-2 py-0.5 bg-[#f43f5e]/10 text-[#f43f5e] text-[10px] font-bold rounded border border-[#f43f5e]/20">PEAK ACTION</span>}
                    </div>
                  </div>
                  <TextArea 
                    value={selectedScene.desc}
                    onChange={(e) => onUpdateScene(selectedIdx!, { ...selectedScene, desc: e.target.value })}
                    rows={5}
                    className="bg-[#08080c] border-[#24242e] text-[15px] leading-relaxed"
                  />
                </Card>

                <div className="grid grid-cols-2 gap-8">
                  <Card className="space-y-4 bg-[#0e0e14] border-[#24242e] p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-[#3b82f6]">
                        <Sparkles size={14} />
                        <Label className="mb-0 text-[#3b82f6]">T2I AI Prompt</Label>
                      </div>
                      <Button 
                        variant="ghost" 
                        size="xs" 
                        className="h-7 px-3 rounded-lg" 
                        onClick={() => handleCopy(t2iCache[selectedIdx!] || '', 't2i')}
                        disabled={!t2iCache[selectedIdx!]}
                      >
                        Copy
                      </Button>
                    </div>
                    <TextArea 
                      value={t2iCache[selectedIdx!] || ''}
                      onChange={(e) => {
                        const newCache = { ...t2iCache, [selectedIdx!]: e.target.value };
                        // Note: In a real app we'd want to persist this back to the parent state
                        // For now we'll just update the local view if possible or assume it's read-only
                      }}
                      rows={8}
                      placeholder="Awaiting T2I generation..."
                      className="bg-[#08080c] border-[#24242e] text-[13px] font-mono leading-relaxed text-[#9494a0]"
                    />
                  </Card>

                  <Card className="space-y-4 bg-[#0e0e14] border-[#24242e] p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-[#f59e0b]">
                        <Zap size={14} />
                        <Label className="mb-0 text-[#f59e0b]">Action Short Script</Label>
                      </div>
                      <Button 
                        variant="ghost" 
                        size="xs" 
                        className="h-7 px-3 rounded-lg" 
                        onClick={() => handleCopy(asCache[selectedIdx!] || '', 'as')}
                        disabled={!asCache[selectedIdx!]}
                      >
                        Copy
                      </Button>
                    </div>
                    <TextArea 
                      value={asCache[selectedIdx!] || ''}
                      onChange={(e) => {}}
                      rows={8}
                      placeholder="Awaiting Action Short generation..."
                      className="bg-[#08080c] border-[#24242e] text-[13px] font-mono leading-relaxed text-[#9494a0]"
                    />
                  </Card>
                </div>

                {/* Visual Preview */}
                <Card className="bg-[#0e0e14] border-[#24242e] p-6">
                  <div className="flex items-center gap-2 text-[#f59e0b] mb-4">
                    <ImageIcon size={16} />
                    <Label className="mb-0 text-[#f59e0b]">Visual Reference Preview</Label>
                  </div>
                  {selectedScene.visual_sample ? (
                    <div className="aspect-video rounded-2xl overflow-hidden border border-[#24242e] bg-[#020204] relative group shadow-2xl">
                      <img src={selectedScene.visual_sample} alt="Scene Preview" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-8">
                        <Button variant="ghost" size="sm" className="bg-white/10 backdrop-blur-md border-white/20 text-white" onClick={() => window.open(selectedScene.visual_sample!, '_blank')}>
                          <ExternalLink size={14} className="mr-2" /> Open Full Resolution
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="aspect-video rounded-2xl border-2 border-dashed border-[#24242e] flex flex-col items-center justify-center text-[#5a5a66] bg-[#08080c] group hover:border-[#32323e] transition-colors">
                      <ImageIcon size={48} className="mb-4 opacity-10 group-hover:opacity-20 transition-opacity" />
                      <p className="text-[12px] font-mono uppercase tracking-[4px] opacity-30">No Visual Reference Generated</p>
                    </div>
                  )}
                </Card>
              </div>
            </div>
          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center py-20 gap-6 opacity-20">
            <div className="w-24 h-24 rounded-3xl bg-[#14141c] border border-[#24242e] flex items-center justify-center">
              <ClipboardList size={48} />
            </div>
            <p className="font-mono text-[16px] font-bold uppercase tracking-[8px]">Select Scene to Begin</p>
          </div>
        )}
      </div>
    </div>
  );
};
