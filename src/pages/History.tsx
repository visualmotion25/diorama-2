import React from 'react';
import { Episode } from '../types';
import { Button } from '../components/ui';
import { History as HistoryIcon, Trash2, ExternalLink, Film } from 'lucide-react';

interface HistoryPageProps {
  episodes: Episode[];
  onLoad: (id: string) => void;
  onDelete: (id: string) => void;
}

export const HistoryPage: React.FC<HistoryPageProps> = ({ episodes, onLoad, onDelete }) => {
  return (
    <div className="h-full overflow-y-auto bg-[#020204] custom-scrollbar">
      <div className="max-w-6xl mx-auto p-12">
        <div className="flex items-center justify-between mb-12">
          <div className="space-y-1">
            <div className="flex items-center gap-3 text-[#f43f5e] mb-2">
              <HistoryIcon size={20} />
              <h1 className="font-mono text-[14px] font-black tracking-[4px] uppercase text-[#e0e0e6]">Production History</h1>
            </div>
            <p className="text-[13px] text-[#5a5a66] font-medium uppercase tracking-wider">Archive of Generated Disaster Scenarios</p>
          </div>
          <div className="px-4 py-2 bg-[#14141c] border border-[#24242e] rounded-xl font-mono text-[11px] text-[#5a5a66]">
            {episodes.length} EPISODES
          </div>
        </div>

        {episodes.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {episodes.map((ep) => (
              <div 
                key={ep.id} 
                className="bg-[#0e0e14] border border-[#24242e] rounded-3xl p-6 hover:border-[#32323e] transition-all cursor-pointer group relative glass flex flex-col h-full"
                onClick={() => onLoad(ep.id)}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="w-10 h-10 rounded-xl bg-[#08080c] border border-[#24242e] flex items-center justify-center text-[#f43f5e]">
                    <Film size={18} />
                  </div>
                  <div className="flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button 
                      onClick={(e) => { e.stopPropagation(); onDelete(ep.id); }}
                      className="w-8 h-8 flex items-center justify-center bg-[#14141c] border border-[#24242e] text-[#5a5a66] hover:text-[#f43f5e] hover:border-[#f43f5e] rounded-lg transition-all"
                    >
                      <Trash2 size={14} />
                    </button>
                    <div className="w-8 h-8 flex items-center justify-center bg-[#14141c] border border-[#24242e] text-[#5a5a66] rounded-lg">
                      <ExternalLink size={14} />
                    </div>
                  </div>
                </div>

                <h3 className="text-[16px] font-bold text-[#e0e0e6] mb-3 leading-tight group-hover:text-[#f43f5e] transition-colors line-clamp-2">
                  {ep.title}
                </h3>

                <div className="flex gap-2 flex-wrap mb-4">
                  <span className="font-mono text-[9px] font-bold px-2 py-0.5 bg-[#14141c] text-[#5a5a66] rounded-lg border border-[#24242e] uppercase tracking-wider">
                    {ep.scenes.length} SCENES
                  </span>
                  <span className="font-mono text-[9px] font-bold px-2 py-0.5 bg-[#14141c] text-[#5a5a66] rounded-lg border border-[#24242e] uppercase tracking-wider">
                    {new Date(ep.savedAt).toLocaleDateString('id-ID')}
                  </span>
                </div>

                <p className="text-[12px] text-[#5a5a66] leading-relaxed line-clamp-3 mb-6 flex-1">
                  {ep.description}
                </p>

                <div className="pt-4 border-t border-[#24242e] flex items-center justify-between">
                  <span className="text-[10px] font-mono text-[#5a5a66] uppercase tracking-widest">Load Episode</span>
                  <div className="w-6 h-6 rounded-full bg-[#14141c] border border-[#24242e] flex items-center justify-center text-[#5a5a66] group-hover:bg-[#f43f5e] group-hover:text-white transition-all">
                    <ExternalLink size={10} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="h-[400px] flex flex-col items-center justify-center gap-6 text-[#5a5a66] border-2 border-dashed border-[#24242e] rounded-3xl bg-[#0e0e14]/50">
            <div className="w-20 h-20 rounded-3xl bg-[#14141c] border border-[#24242e] flex items-center justify-center">
              <HistoryIcon size={32} className="opacity-20" />
            </div>
            <div className="font-mono text-[12px] tracking-[4px] uppercase text-center leading-relaxed opacity-40">
              No Production History Found
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
